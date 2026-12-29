"""End-to-end tests with isolated browser profiles. No physical device is opened."""
from functools import partial
from http.server import SimpleHTTPRequestHandler
import json
import os
from pathlib import Path
import re
import shutil
import struct
import sys
import tempfile
import threading
import unittest

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from start import LumaHandler, ThreadingHTTPServer, WEB

MOCK = """
(() => {
  const descriptor = [{reportId:0,items:[{reportSize:8,reportCount:64}]}]
  const device = {
    vendorId:0x0416,productId:0x5020,productName:'CH583',
    collections:[{usagePage:0xff00,usage:1,inputReports:descriptor,outputReports:descriptor}],
    opened:false,
    async open(){this.opened=true},
    async close(){this.opened=false},
    async sendReport(id,bytes){
      if(!this.opened || id!==0 || bytes.length!==64)throw Error('Invalid HID output')
      mock.writes.push([...bytes])
      if(mock.fail)throw Error('Write error')
    }
  }
  window.mock = Object.assign(new EventTarget(), {
    allowed:false,writes:[],requests:0,cancel:true,fail:false,
    async getDevices(){return this.allowed?[device]:[]},
    async requestDevice({filters}){
      this.requests++
      if(!navigator.userActivation.isActive || filters[0].vendorId!==1046 ||
        filters[0].productId!==20512)throw Error('Missing user action or device filter')
      if(this.cancel)return []
      this.allowed=true
      return [device]
    },
    unplug(){
      this.allowed=false
      this.dispatchEvent(Object.assign(new Event('disconnect'),{device}))
    }
  })
  Object.defineProperty(navigator,'hid',{value:window.mock})
})()
"""


class PagesHandler(SimpleHTTPRequestHandler):
    """Mount only the site directory, with no origin-root or SPA fallback."""
    prefix = "/LUMA/"
    extensions_map = LumaHandler.extensions_map

    def send_head(self):
        if not self.path.startswith(self.prefix):
            return self.send_error(404)
        self.path = "/" + self.path[len(self.prefix):]
        target = Path(self.translate_path(self.path)).resolve()
        if not target.is_relative_to(self.directory):
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def log_message(self, *args):
        pass


def serve(handler, cleanup):
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    cleanup(server.server_close)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    cleanup(server.shutdown)
    return f"http://127.0.0.1:{server.server_port}"


class BrowserApp(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.url = serve(LumaHandler, cls.addClassCleanup) + "/"
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)

    def visit(self, engine="chromium", inject=None, width=1160, height=800, url=None):
        browser = getattr(self.pw, engine).launch(headless=True)
        self.addCleanup(browser.close)
        self.page = browser.new_context(viewport={"width":width,"height":height}, locale="de-DE").new_page()
        # With a cold cache, Linux WebKit can need more than 7 s for stable frames.
        self.page.set_default_timeout(30_000 if engine == "webkit" and sys.platform == "linux" else 7_000)
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        if inject:
            self.page.add_init_script(inject)
        self.page.goto(url or self.url)
        self.el = self.page.locator
        expect(self.el("#text")).to_have_value("HALLO")
        expect(self.el(".entry")).to_have_count(2)
        return self.page

    def tearDown(self):
        if hasattr(self, "errors"):
            self.assertEqual(self.errors, [])

    def click(self, *actions):
        for action in actions:
            self.el(f'[data-a="{action}"]:visible').click()

    def download_guide(self, size):
        before = self.page.evaluate("localStorage.luma")
        self.el("header").get_by_role("button", name="Mit KI gestalten").click()
        expect(self.el("#aiGuide")).to_contain_text(size)
        with self.page.expect_download() as save:
            self.click("downloadGuide")
        self.assertEqual(save.value.suggested_filename, "Luma-LLM.txt")
        text = save.value.path().read_text(encoding="utf-8")
        guide = (WEB / "Luma-LLM.txt").read_text(encoding="utf-8")
        header, body = text.split("\n\n", 1)
        self.assertIn(size, header)
        self.assertEqual(body, guide)
        self.assertNotIn(json.loads(before)["items"][0]["text"], header)
        self.page.keyboard.press("Escape")
        self.assertEqual(self.page.evaluate("localStorage.luma"), before)
        return text

    def exercise(self, engine):
        p = self.visit(engine)
        if engine != "chromium":
            expect(self.el("#dialogTitle")).to_have_text("USB nicht verfügbar")
            expect(self.el("#usbNotice")).to_contain_text("Chrome oder Edge am Computer")
            expect(self.el("#usbNotice [data-a=save]")).to_have_count(0)
            expect(self.el("#usbNotice .primary")).to_be_focused()
            self.el("#usbNotice .primary").click()
            self.click("send")
            expect(self.el("#usbNotice")).to_contain_text("WebHID")
            expect(self.el('[data-a="confirmSend"]')).to_have_count(0)
            p.keyboard.press("Escape")
        else:
            expect(self.el("#status")).to_have_attribute("data-state", "permission")
            expect(self.el("#modal")).not_to_be_visible()
        # The cat has its own bitmaps. These other letters require the local font renderer.
        self.el("#text").fill("ᓚᘏᗢ")
        self.assertEqual(p.evaluate("[selected().mode,selected().missing,selected().empty]"), [4, False, False])
        self.el("#text").fill("ΩЖç")
        expect(self.el("#hint")).to_be_hidden()
        self.assertTrue(p.evaluate("""() => {
            const draw = text => ledText(LED.item({text}),11).pixels.join('')
            return new Set(['Ω','Ж','ç','?'].map(draw)).size===4 && !selected().empty
        }"""))
        self.el("#text").fill("Grüße!")
        self.click("effect:left", "settings")
        expect(self.el("#usbDiagnosis")).to_have_count(0)
        expect(self.el("#sizeNote")).to_be_hidden()
        self.el("#panelSize").select_option("48")
        expect(self.el("#sizeNote")).to_be_hidden()
        self.el("#tint").select_option("Blau")
        self.el("#appearance").select_option("dark")
        self.click("apply")
        p.reload()
        if engine != "chromium":
            expect(self.el("#usbNotice [data-a=save]")).to_be_visible(timeout=30_000)
            self.el("#modal .close").click()
        expect(self.el("#text")).to_have_value("Grüße!")
        self.click("settings")
        self.el("#panelSize").select_option("44")
        expect(self.el("#sizeNote")).to_be_hidden()
        self.click("cancel")
        expect(self.el("#dims")).to_have_text("48 × 12 px")
        expect(self.el("html")).to_have_attribute("data-theme","dark")
        self.download_guide("48 × 12 LEDs")
        with p.expect_download() as save:
            self.click("project", "save")
        saved = save.value
        self.assertTrue(saved.suggested_filename.endswith(".luma.json"))
        raw = saved.path().read_bytes()
        self.assertEqual(json.loads(raw), p.evaluate("JSON.parse(localStorage.luma)"))
        self.click("project", "new", "newYes")
        for content in [b"{}", raw]:
            with p.expect_file_chooser() as picker:
                self.click("project", "open")
            picker.value.set_files({"name":"Test.luma.json", "mimeType":"application/json", "buffer":content})
            if content == b"{}":
                expect(self.el("#toast")).to_contain_text("ungültig")
                expect(self.el(".entry")).to_have_count(1)
        expect(self.el("#text")).to_have_value("Grüße!")
        expect(self.el(".entry")).to_have_count(2)
        self.click("select:1")
        with p.expect_download() as export:
            self.click("gif")
        data = export.value.path().read_bytes()
        self.assertTrue(data.startswith(b"GIF89a") and data.endswith(b";"))
        self.assertEqual(struct.unpack("<HH", data[6:10]), (528,132))
        self.assertGreater(data.count(b"\x21\xf9\x04"),1)
        self.click("sets")
        self.el("#setSearch").fill("Kettenpanzer")
        expect(self.el("#setResults .setCard")).to_have_count(1)
        self.click("loadSet")
        expect(self.el("#modal")).not_to_be_visible()
        self.click("undo", "tab:art")
        self.el("#search").fill("Raketenflug")
        expect(self.el(".art")).to_have_count(1)
        self.el(".star").first.click()
        self.el(".art").first.click()
        self.assertTrue(p.evaluate("JSON.parse(localStorage.lumaViewer).favorites.length===1"))
        expect(self.el(".entry")).to_have_count(3)

    def test_chromium(self):
        self.exercise("chromium")

    def test_webkit(self):
        self.exercise("webkit")

    def test_firefox(self):
        self.exercise("firefox")

    def test_unicode_cat_editor_and_usb(self):
        p = self.visit(inject=MOCK + "mock.allowed=true")
        cat = "\u14da\u160f\u15e2"
        p.goto(self.url + "#katze")
        expect(self.el("#text")).to_have_value(cat)
        expect(self.el(".entry")).to_have_count(1)
        original = p.evaluate("LED.preview(selected(),0).join('')")
        self.assertIn("1", original)
        self.el("#text").fill("A"*254)
        self.el("#text").evaluate("el => el.setSelectionRange(254,254)")
        self.click("symbols", "symbol:"+cat)
        expect(self.el("#toast")).to_contain_text("zu wenig Platz")
        expect(self.el("#text")).to_have_value("A"*254)
        self.el("#text").evaluate("el => el.setSelectionRange(253,254)")
        self.click("symbols", "symbol:"+cat)
        expect(self.el("#text")).to_have_value("A"*253+cat)
        self.el("#text").fill("Bleibt")
        p.goto(self.url + "#katze")
        self.click("cancel")
        expect(self.el("#text")).to_have_value("Bleibt")
        p.goto(self.url + "#katze")
        self.click("catDemo")
        self.assertEqual(p.evaluate("mock.writes"), [])
        self.assertEqual(p.evaluate("JSON.parse(localStorage.luma).items[0].text"), cat)
        self.assertEqual(p.evaluate("LED.preview(selected(),0).join('')"), original)
        self.click("send")
        expect(self.el(".transferItem")).to_contain_text(cat)
        self.click("confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Per USB übertragen")
        reports = p.evaluate("mock.writes")
        self.assertEqual(list(map(len, reports)), [64,64,64])
        payload = sum(reports, [])
        pixels = "".join(str((payload[64+(x//8)*11+y] >> (7-x%8)) & 1)
                         for y in range(11) for x in range(44))
        self.assertEqual(pixels, original)
        self.el("#modal .primary").click()
        self.click("tab:pixel", "convert")
        self.assertEqual(p.evaluate("current().frames"), [original])

    def test_unicode_without_canvas_readback(self):
        p = self.visit(inject=MOCK + """
            mock.allowed=true
            CanvasRenderingContext2D.prototype.getImageData = () => { throw Error('Readback denied') }
        """)
        self.el("#text").fill("ᓚᘏᗢ")
        expect(self.el("#hint")).to_be_hidden()
        self.el("#text").fill("👩🏽‍💻")
        expect(self.el("#hint")).to_contain_text("Fehlende Zeichen")
        self.assertTrue(p.evaluate("""() => LED.preview(selected(),0).join('')===
            LED.preview(LED.plan(LED.item({text:'?'}),44,11),0).join('')"""))
        self.click("send")
        expect(self.el(".transferItem").first).to_contain_text("Fehlende Zeichen")
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_move_draft_from_firefox_to_chromium(self):
        firefox = self.visit("firefox")
        self.el("#usbNotice .primary").click()
        self.el("#text").fill("Moin ♥")
        self.click("effect:left")
        original = firefox.evaluate("JSON.parse(localStorage.luma)")
        firefox.reload()
        with firefox.expect_download() as save:
            self.el("#usbNotice [data-a=save]").click()
        file = save.value
        self.assertTrue(file.suggested_filename.endswith(".luma.json"))
        raw = file.path().read_bytes()
        self.assertEqual(json.loads(raw), original)
        expect(self.el("#modal")).not_to_be_visible()
        expect(self.el("#toast")).to_be_hidden()
        self.assertEqual(self.errors, [])
        chromium = self.visit(inject=MOCK)
        expect(self.el("#status")).to_have_attribute("data-state", "permission")
        expect(self.el("#modal")).not_to_be_visible()
        with chromium.expect_file_chooser() as picker:
            self.click("project", "open")
        picker.value.set_files({"name":file.suggested_filename, "mimeType":"application/json", "buffer":raw})
        expect(self.el("#text")).to_have_value("Moin ♥")
        self.assertEqual(chromium.evaluate("JSON.parse(localStorage.luma)"), original)
        self.assertEqual(chromium.evaluate("[mock.requests, mock.writes.length]"), [0, 0])

    def test_unsupported_demo_and_no_storage(self):
        p = self.visit(width=320, height=568, url=self.url+"#40c3", inject="""
            Object.defineProperty(navigator, 'hid', {get(){throw new DOMException('Denied', 'SecurityError')}})
            Object.defineProperty(window, 'localStorage', {get(){throw new DOMException('Denied', 'SecurityError')}})
        """)
        expect(self.el("#usbNotice")).to_be_visible()
        self.assertTrue(self.el("#modal").evaluate("el => el.scrollWidth <= el.clientWidth"))
        p.keyboard.press("Escape")
        expect(self.el("#dialogTitle")).to_have_text("40C3 in Hamburg")
        self.click("congressDemo")
        expect(self.el(".entry")).to_have_count(5)
        self.click("usb")
        with p.expect_download() as download:
            p.keyboard.press("Control+s")
        self.assertEqual(len(json.loads(download.value.path().read_bytes())["items"]), 5)

    def test_usb_policy_blocked(self):
        p = self.visit(inject=MOCK+"""
          mock.getDevices = async () => { throw new DOMException('Blocked', 'SecurityError') }
        """)
        expect(self.el("#dialogTitle")).to_have_text("USB-Zugriff gesperrt")
        expect(self.el("#usbNotice")).to_contain_text("Websiteberechtigungen")
        self.assertEqual(p.evaluate("mock.requests"), 0)
        self.el("#usbNotice .primary").click()
        self.el("#text").fill("Weiter")
        self.click("send")
        expect(self.el("#usbNotice [data-a=save]")).to_be_visible()

    def test_narrow_editor(self):
        p = self.visit(width=390, height=844)
        self.el("#text").fill("LUMA")
        for width in (320, 390, 768, 932):
            p.set_viewport_size({"width":width, "height":760})
            self.assertTrue(p.evaluate("""() => ['body','main','#editor','#panel'].every(id => {
                const el = document.querySelector(id)
                return el.scrollWidth <= el.clientWidth + 1
            })"""), width)
        p.set_viewport_size({"width":390, "height":844})
        self.click("tab:art")
        self.el("#search").fill("Raketenflug")
        self.el(".art").first.click()
        expect(self.el(".entry")).to_have_count(3)

    def test_ai_button_and_project_menu(self):
        p = self.visit(inject=MOCK)
        self.el("#text").fill("NIKA")
        before = p.evaluate("localStorage.luma")
        button = self.el("header").get_by_role("button", name="Mit KI gestalten")
        for width in (320, 390, 540, 761, 960, 1180):
            p.set_viewport_size({"width":width, "height":780})
            expect(button).to_be_in_viewport()
            self.assertTrue(self.el("header").evaluate("el => el.scrollWidth <= el.clientWidth + 1"), width)
        p.set_viewport_size({"width":390, "height":780})
        button.click()
        expect(self.el("#dialogTitle")).to_have_text("Mit KI gestalten")
        dialog = self.el("#aiGuide").inner_text()
        p.keyboard.press("Escape")
        self.click("project")
        self.el('#menu [data-a="aiGuide"]').click()
        expect(self.el("#aiGuide")).to_have_text(dialog)
        self.assertEqual(p.evaluate("localStorage.luma"), before)
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_long_text_hint_and_scroll_direction(self):
        p = self.visit(inject=MOCK + "mock.allowed=true")
        self.el("#text").fill("LUMA HACKCENTER")
        self.click("effectPage:0", "effect:wave")
        expect(self.el("#hint")).to_contain_text("als zweiten Effekt")
        self.click("effectPage:-1", "effect:still", "layer:2", "effectPage:-1", "effect:right")
        self.el("#text").fill("I")
        expect(self.el("#hint")).to_be_hidden()
        self.assertEqual(p.evaluate("selected().mode"), 1)
        self.click("send")
        expect(self.el(".transferItem").first).to_contain_text("Laufschrift rechts")
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_effect_rows_and_remix(self):
        p = self.visit(inject=MOCK)
        self.el("#text").fill("LUMA")
        tracks = self.el("#panel .effectTrack")
        expect(tracks).to_have_count(2)
        for row in (0,1):
            expect(tracks.nth(row).locator("button")).to_have_count(12)
        expect(self.el(".effecthead select")).to_have_count(0)
        self.assertEqual(p.evaluate("art.length"),1000)
        expect(self.el("#setLibrary b")).to_have_text("119")
        before = p.evaluate("JSON.stringify(project)")
        self.el("#panel .effectTrack").get_by_text("Wetter", exact=True).click()
        self.assertEqual(p.evaluate("JSON.stringify(project)"),before)
        self.click("effect:wx-flurry", "layer:2")
        self.el("#panel .effectTrack").get_by_text("Schrift", exact=True).click()
        self.click("effect:ink-line")
        p.reload()
        expect(self.el('#panel .effectTrack [aria-pressed=true]')).to_have_text("Wetter")
        self.assertEqual(p.evaluate("[current().effect,current().secondEffect,data.issue]"),
                         ["wx-flurry","ink-line",""])
        self.click("layer:2")
        expect(self.el('#panel .effectTrack [aria-pressed=true]')).to_have_text("Schrift")
        self.el("#panel .effectTrack").get_by_text("Zeit", exact=True).click()
        expect(self.el(".timing button")).to_have_count(4)
        self.click("select:1","remix")
        expect(self.el("#modal .effectTrack")).to_have_count(2)
        self.el("#modal .effectTrack").get_by_text("Weltall", exact=True).click()
        original = p.evaluate("current().frames")
        self.click("mix:space-warp", "saveRemix")
        self.assertNotEqual(p.evaluate("current().frames"),original)
        self.click("undo")
        self.assertEqual(p.evaluate("current().frames"),original)
        self.assertEqual(p.evaluate("mock.writes"),[])

    def test_scroll_effect_rows_independently(self):
        p = self.visit(width=390, height=844)
        p.emulate_media(reduced_motion="reduce")
        rows = self.el("#panel .effectRow")
        right = rows.nth(1).locator(".step").last
        left = rows.nth(1).locator(".step").first
        expect(right).to_be_enabled()
        expect(left).to_be_disabled()
        right.click()
        expect(left).to_be_enabled()
        self.assertEqual(rows.first.locator(".effectTrack").evaluate("el=>el.scrollLeft"),0)
        for _ in range(5):
            if not right.is_enabled():
                break
            right.click()
        expect(right).to_be_disabled()
        rows.nth(1).get_by_text("Elemente",exact=True).click()
        self.click("effect:elem-vines")
        p.reload()
        active = self.el('#panel .effectTrack [aria-pressed=true]')
        expect(active).to_have_text("Elemente")
        self.assertTrue(active.evaluate("""el=>{
            const track=el.parentElement
            return el.offsetLeft>=track.scrollLeft &&
                el.offsetLeft+el.offsetWidth<=track.scrollLeft+track.clientWidth+1
        }"""))
        p.set_viewport_size({"width":1280,"height":820})
        expect(right).to_be_hidden()
        self.assertEqual(p.evaluate("current().effect"),"elem-vines")

    def test_keyboard_and_blocked_storage(self):
        p = self.visit(inject="""Object.defineProperty(window,'localStorage',{
            get(){ throw new DOMException('Storage blocked','SecurityError') }
        })""")
        self.el("#text").fill("Mein Projekt")
        expect(self.el("#saved")).to_have_text("Nicht gesichert")
        with p.expect_download() as save:
            p.keyboard.press("Control+s")
        draft = json.loads(save.value.path().read_bytes())
        self.assertEqual(draft["items"][0]["text"], "Mein Projekt")
        self.click("settings")
        self.el("#panelSize").select_option("48")
        self.el("#appearance").select_option("dark")
        self.click("apply")
        expect(self.el("#dialogTitle")).to_have_text("Einstellungen nicht gesichert")
        expect(self.el("#dims")).to_have_text("44 × 11 px")

    def test_offline_reload_and_draw(self):
        p = self.visit()
        self.el("#text").fill("OFFLINE")
        p.evaluate("""() => new Promise((resolve, reject) => {
            const service = navigator.serviceWorker
            if (service.controller) return resolve()
            service.addEventListener('controllerchange', () => resolve(), { once: true })
            setTimeout(() => reject(Error('Offline cache unavailable')), 20000)
        })""")
        p.context.set_offline(True)
        p.reload()
        expect(self.el("#text")).to_have_value("OFFLINE")
        self.assertEqual(p.evaluate("art.length"),1000)
        self.click("add","blank")
        self.el("#led").click(position={"x":15,"y":12})
        self.click("copyFrame","move:down")
        frames = p.evaluate("JSON.parse(localStorage.luma).items.at(-1).frames")
        self.assertEqual(len(frames),2)
        self.assertEqual(frames[0].count("1"),1)
        self.assertEqual(frames[1],"0"*44+frames[0][:-44])

    def test_pages_subpath(self):
        """Check the static Pages artifact, or Web/ when no build is specified."""
        site = Path(os.environ.get("LUMA_SITE_DIR") or WEB).resolve()
        self.assertTrue((site / "index.html").is_file(), f"Missing index.html in {site}")
        origin = serve(partial(PagesHandler, directory=str(site)), self.addCleanup)
        scope = origin + PagesHandler.prefix
        p = self.visit(inject=MOCK, url=scope)
        self.el("#text").fill("Unterpfad")
        self.click("effect:left")
        p.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=30_000)
        self.assertEqual(p.evaluate("""async () =>
            (await navigator.serviceWorker.getRegistrations()).map(r => r.scope)
        """), [scope])
        self.assertFalse(p.evaluate("""async () =>
            !!(await navigator.serviceWorker.getRegistration('/other-project/'))
        """))

        p.context.set_offline(True)
        self.assertTrue(p.reload().from_service_worker)
        expect(self.el("#text")).to_have_value("Unterpfad")
        expect(self.el("#version")).to_have_text(re.compile(r"^v\d+\.\d+\.\d+$"))
        self.click("changelog")
        expect(self.el("#changelog")).to_contain_text("Mit KI gestalten")
        expect(self.el("#changelog")).to_contain_text("Unicode-Katze")
        self.el("#modal .close").click()
        expect(self.el('[data-a="effect:left"]')).to_have_attribute("aria-pressed", "true")
        # Check the offline manifest and *all* referenced files, including icons
        # that a particular browser might never request during a page load.
        assets = p.evaluate("""async () => {
            const href = document.querySelector('link[rel=manifest]').href
            const manifest = await (await fetch(href)).json()
            const resolve = path => new URL(path, href).href
            const files = new Set([...document.querySelectorAll('script[src],link[href]')]
              .map(element => element.src || element.href))
            for (const icon of manifest.icons) files.add(resolve(icon.src))
            const missing = []
            for (const url of files) {
              const response = await caches.match(url)
              if (!url.startsWith(location.href) || !response?.ok || !(await response.blob()).size)
                missing.push(url)
            }
            return {start:resolve(manifest.start_url), scope:resolve(manifest.scope), missing}
        }""")
        self.assertEqual(assets, {"start":scope, "scope":scope, "missing":[]})
        guide = self.download_guide("44 × 11 LEDs")
        example = guide.split("```json\n", 1)[1].split("```", 1)[0].encode("utf-8")
        with p.expect_file_chooser() as picker:
            self.click("project", "open")
        picker.value.set_files({"name":"KI.luma.json", "mimeType":"application/json", "buffer":example})
        expect(self.el("#project")).to_have_text(json.loads(example)["title"])
        self.assertEqual(p.evaluate("JSON.parse(localStorage.luma)"), json.loads(example))
        self.assertEqual(p.evaluate("data.issue"), "")
        self.click("undo")
        expect(self.el("#text")).to_have_value("Unterpfad")
        self.click("tab:art")
        self.el("#search").fill("Raketenflug")
        expect(self.el(".art")).to_have_count(1)
        self.el(".art").first.click()
        expect(self.el(".entry")).to_have_count(3)
        self.assertTrue(p.goto(scope + "index.html").from_service_worker)
        expect(self.el(".entry")).to_have_count(3)
        p.goto(scope + "index.html#40c3")
        expect(self.el("#dialogTitle")).to_have_text("40C3 in Hamburg")
        self.click("cancel")
        expect(self.el(".entry")).to_have_count(3)
        p.goto(scope + "index.html#40c3")
        self.click("congressDemo")
        expect(self.el("#text")).to_have_value("40C3 ♥")
        expect(self.el(".entry")).to_have_count(5)
        self.assertEqual(p.evaluate("data.issue"), "")
        self.assertLessEqual(p.evaluate("data.size"), 8192)
        self.click("undo")
        expect(self.el(".entry")).to_have_count(3)
        p.goto(scope + "index.html#katze")
        self.click("catDemo")
        expect(self.el("#text")).to_have_value("ᓚᘏᗢ")
        self.el("#text").fill("ᓚᘏᗢ Ω")
        self.assertTrue(p.reload().from_service_worker)
        expect(self.el("#text")).to_have_value("ᓚᘏᗢ Ω")
        self.assertFalse(p.evaluate("selected().missing"))
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_service_worker_update(self):
        """Publish a second build at the same URL while two tabs are open."""
        source = Path(os.environ.get("LUMA_SITE_DIR") or WEB).resolve()
        site = Path(self.enterContext(tempfile.TemporaryDirectory())).resolve() / "site"
        shutil.copytree(source, site, copy_function=shutil.copyfile)
        notes, worker = site / "CHANGELOG.md", site / "sw.js"
        # HTTP modification dates have one-second precision, even on a fast CI run.
        for path in (notes, worker):
            os.utime(path, (1_600_000_000, 1_600_000_000))
        original = notes.read_text(encoding="utf-8")
        heading = re.search(r"^## (\d+\.\d+\.\d+)\b", original, re.MULTILINE)
        self.assertIsNotNone(heading)
        current = "v" + heading.group(1)
        origin = serve(partial(PagesHandler, directory=str(site)), self.addCleanup)
        scope = origin + PagesHandler.prefix
        p = self.visit(inject=MOCK, url=scope)
        p.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=30_000)
        expect(self.el("#version")).to_have_text(current)
        expect(self.el("#updateNotice")).to_be_hidden()
        self.el("#text").fill("BLEIBT ♥")
        self.click("effect:left")
        draft = p.evaluate("JSON.parse(localStorage.luma)")

        other = p.context.new_page()
        other.add_init_script(MOCK)
        other.goto(scope)
        expect(other.locator("#text")).to_have_value("BLEIBT ♥")
        other.evaluate("window.beforeUpdate = true")

        notes.write_text(original.replace(heading.group(), "## 9.9.9", 1), encoding="utf-8")
        new_worker, count = re.subn(
            r"^const version = prefix \+ '[^']+'", "const version = prefix + '9999999999999999'",
            worker.read_text(encoding="utf-8"), flags=re.MULTILINE)
        self.assertEqual(count, 1)
        worker.write_text(new_worker, encoding="utf-8")
        p.evaluate("async () => { const r = await navigator.serviceWorker.ready; await r.update() }")
        notice = self.el("#updateNotice")
        expect(notice).to_be_visible(timeout=30_000)
        expect(notice).to_contain_text("9.9.9")
        expect(notice).not_to_contain_text("Was ist neu")
        expect(notice.locator("button")).to_have_text(["Später", "Jetzt aktualisieren"])
        expect(self.el("#changelog")).to_be_hidden()
        expect(self.el("#version")).to_have_text(current)
        self.click("send")
        expect(notice).to_be_hidden()
        p.keyboard.press("Escape")
        expect(notice).to_be_visible()
        self.click("updateLater")
        expect(notice).to_be_hidden()
        self.assertEqual(p.evaluate("JSON.parse(localStorage.luma)"), draft)
        self.click("changelog", "showUpdate")
        expect(notice).to_be_visible()
        self.click("updateLater")

        p.reload()
        expect(self.el("#version")).to_have_text(current)
        expect(notice).to_be_visible(timeout=15_000)
        expect(notice).to_contain_text("9.9.9")
        with p.expect_event("domcontentloaded", timeout=30_000):
            self.click("updateNow")
        expect(self.el("#version")).to_have_text("v9.9.9", timeout=15_000)
        expect(notice).to_be_hidden()
        expect(self.el("#text")).to_have_value("BLEIBT ♥")
        expect(self.el('[data-a="effect:left"]')).to_have_attribute("aria-pressed", "true")
        self.assertEqual(p.evaluate("JSON.parse(localStorage.luma)"), draft)
        self.assertTrue(other.evaluate("window.beforeUpdate"))
        self.el("#version").click()
        expect(self.el("#modal #changelog")).to_be_visible()
        expect(self.el("#modal #changelog")).to_contain_text("9.9.9")
        self.el("#modal .close").click()

        # A stale tab must not overwrite the newer draft or lose its own copy.
        self.el("#text").fill("NEUER ENTWURF")
        other.locator('[data-a="updateNow"]').click()
        expect(other.locator("#updateConflict")).to_be_visible()
        with other.expect_download() as save:
            other.locator('#modal [data-a="save"]').click()
        self.assertEqual(json.loads(save.value.path().read_bytes()), other.evaluate("project"))
        with other.expect_event("domcontentloaded", timeout=30_000):
            other.locator('[data-a="updateWithCopy"]').click()
        expect(other.locator("#text")).to_have_value("NEUER ENTWURF")
        expect(other.locator("#version")).to_have_text("v9.9.9")
        expect(other.locator("#updateNotice")).to_be_hidden()

    def test_playlists_show_duration_and_draft_replacement(self):
        self.visit(inject=MOCK)
        self.click("history")
        expect(self.el("#logBody")).to_contain_text("Noch keine Playlists übertragen.")
        self.click("cancel", "sets")
        self.el("#setSearch").fill("Mitternacht 2027")
        expect(self.el("#setInfo")).to_contain_text("4 Motive · ")
        self.assertRegex(self.el("#setInfo").inner_text(), r"^4 Motive · [0-9,]+ s$")
        expect(self.el("#modal")).to_contain_text("Laden ersetzt deinen aktuellen Entwurf.")
        self.click("cancel", "tab:art")
        self.el("#search").fill("Raketenflug")
        self.click("random")
        self.assertRegex(self.el("#setInfo").inner_text(), r"^1 Motiv · [0-9,]+ s$")
        expect(self.el("#modal")).to_contain_text("Laden ersetzt deinen aktuellen Entwurf.")

    def test_size_warning_only_when_pixels_would_be_lost(self):
        p = self.visit(inject=MOCK)
        self.click("settings")
        self.el("#panelSize").select_option("48")
        self.click("apply","settings")
        self.el("#panelSize").select_option("44")
        expect(self.el("#sizeNote")).to_be_hidden()
        self.click("cancel")
        p.evaluate("""() => {
            const draft=JSON.parse(localStorage.luma)
            const frames=draft.items[1].frames
            frames[frames.length-1]='1'+frames.at(-1).slice(1)
            window.lumaEvent('open',JSON.stringify(draft))
        }""")
        self.click("usb")
        self.el("#panelSize").select_option("44")
        expect(self.el("#sizeNote")).to_be_visible()
        expect(self.el("#sizeNote")).to_contain_text("Randpixel")
        self.el("#panelSize").select_option("48")
        expect(self.el("#sizeNote")).to_be_hidden()
        self.click("cancel")
        expect(self.el("#dims")).to_have_text("48 × 12 px")

    def test_effect_only_transfer(self):
        p = self.visit(inject=MOCK + "mock.allowed=true")
        self.click("add", "blank")
        self.el("#panel .effectTrack").get_by_text("Technik", exact=True).click()
        self.click("effect:tech-jet")
        expect(self.el(".entry.selected")).to_contain_text("Überflug")
        expect(self.el(".entry.selected")).to_contain_text("Nur Effekt")
        expect(self.el("#gif")).to_be_enabled()
        self.assertEqual(p.evaluate("mock.writes"), [])
        self.click("send")
        expect(self.el(".transferItem").nth(2)).to_contain_text("Überflug")
        expect(self.el(".transferItem").nth(2)).to_contain_text("24 Bilder")
        self.click("confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Per USB übertragen", timeout=15000)
        payload = sum(p.evaluate("mock.writes"), [])
        self.assertEqual(payload[10] & 15, 5)
        self.assertEqual(payload[20:22], [0,144])
        offset = 64 + 11 * sum(payload[i]*256 + payload[i+1] for i in [16,18])
        self.assertFalse(any(payload[offset:offset+66]))
        self.assertTrue(any(payload[offset+66:offset+24*66]))
        self.el("#modal .primary").click()
        self.click("project", "new", "newYes", "send")
        expect(self.el("#dialogTitle")).to_have_text("Leeres Motiv")
        self.click("cancel")
        self.el("#panel .effectTrack").get_by_text("Technik", exact=True).click()
        self.click("effect:tech-jet", "tab:pixel")
        self.assertEqual(p.evaluate("[current().effect, data.issue]"), ["tech-jet", ""])
        self.assertEqual(p.evaluate("mock.writes.flat()"), payload)

    def test_transfer_requires_unchanged_reviewed_project(self):
        p = self.visit(inject=MOCK + "mock.allowed=true")
        self.el("#text").fill("ALT")
        self.click("entry:0", "name:0")
        self.el("#name").fill("Begrüßung")
        self.click("renamed:0", "send")
        expect(self.el("#modal")).to_contain_text("Begrüßung · ALT")
        p.evaluate("""() => {
            const next={...project,w:48,h:12,items:[LED.item({text:'NEU'})]}
            window.lumaEvent('open',JSON.stringify(next))
        }""")
        expect(self.el("#dialogTitle")).to_have_text("Entwurf geändert")
        expect(self.el('[data-a="confirmSend"]')).to_have_count(0)
        self.click("cancel", "send")
        expect(self.el("#modal")).to_contain_text("NEU")
        expect(self.el("#modal")).to_contain_text("48 × 12")
        p.evaluate("project.items[0].text='SPÄTER'")
        self.click("confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Entwurf geändert")
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_reading_project_blocks_usb(self):
        p = self.visit(inject=MOCK + """
          mock.allowed=true
          const read=File.prototype.arrayBuffer
          File.prototype.arrayBuffer=function(){
            return new Promise(resolve=>window.finishImport=()=>resolve(read.call(this)))
          }
        """)
        draft = p.evaluate("JSON.stringify({...project,title:'Neuer Entwurf'})").encode()
        with p.expect_file_chooser() as picker:
            self.click("project", "open")
        picker.value.set_files({"name":"Neu.luma.json", "mimeType":"application/json", "buffer":draft})
        p.wait_for_function("() => !!window.finishImport")
        self.click("send")
        expect(self.el("#modal")).not_to_be_visible()
        expect(self.el("#toast")).to_contain_text("noch geöffnet")
        p.evaluate("window.finishImport()")
        expect(self.el("#project")).to_have_text("Neuer Entwurf")
        self.assertEqual(p.evaluate("mock.writes"), [])

    def test_history_opt_out_cannot_be_overridden_by_another_tab(self):
        p = self.visit(inject=MOCK + "mock.allowed=true")
        other = p.context.new_page()
        other.add_init_script(MOCK)
        other.goto(self.url)
        other.evaluate("localStorage.setItem('lumaRemember','false')")
        p.wait_for_function("() => !Transfers.enabled")
        self.click("send")
        expect(self.el("#recordStatus")).to_contain_text("Ohne Eintrag")
        other.evaluate("localStorage.setItem('lumaRemember','true')")
        p.wait_for_function("() => Transfers.enabled")
        expect(self.el("#recordStatus")).to_contain_text("Ohne Eintrag")
        self.click("confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Per USB übertragen")
        self.assertIsNone(p.evaluate("localStorage.getItem('lumaHistory')"))

    def test_usb_confirmation_failure_and_history(self):
        p = self.visit(inject=MOCK)
        self.assertTrue(p.evaluate("navigator.hid===window.mock"))
        self.click("project","new","newYes")
        self.el("#text").fill("LUMA")
        self.click("send","chooseBadge")
        expect(self.el("#usbDiagnosis")).to_contain_text("Kein Schild ausgewählt")
        p.evaluate("mock.cancel=false")
        self.click("chooseBadge","review")
        expect(self.el("#modal")).to_contain_text("1 · LUMA")
        p.evaluate("mock.unplug()")
        expect(self.el("#dialogTitle")).to_have_text("USB-Verbindung geändert")
        self.assertEqual(p.evaluate("mock.writes"),[])
        p.get_by_role("button", name="Verstanden").click()
        self.click("send","chooseBadge","review","cancel")
        self.assertEqual(p.evaluate("mock.writes"),[])
        p.evaluate("mock.fail=true")
        self.click("send","confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Übertragung fehlgeschlagen")
        self.assertIsNone(p.evaluate("localStorage.getItem('lumaHistory')"))
        p.evaluate("mock.fail=false; mock.writes=[]")
        self.click("cancel","send","confirmSend")
        expect(self.el("#dialogTitle")).to_have_text("Per USB übertragen")
        self.assertEqual(p.evaluate("mock.writes.map(b=>b.length)"),[64,64,64])
        self.assertTrue(p.evaluate("mock.writes.flat().every((b,i)=>i>=38&&i<44||b===data.bytes[i])"))
        p.get_by_role("button", name="Fertig", exact=True).click()
        p.reload()
        p.evaluate("mock.allowed=true;mock.dispatchEvent(Object.assign(new Event('connect'),{device:{vendorId:1046,productId:20512}}))")
        expect(self.el("#status")).to_have_attribute("data-state", "ready")
        expect(self.el("#modal")).not_to_be_visible()
        expect(self.el("#toast")).to_be_hidden()
        self.click("history")
        expect(self.el("#logItems")).to_contain_text("LUMA")
        self.click("clearHistory","clearLog")
        self.assertIsNone(p.evaluate("localStorage.getItem('lumaHistory')"))
        expect(self.el("#text")).to_have_value("LUMA")


if __name__ == "__main__":
    unittest.main(verbosity=2)
