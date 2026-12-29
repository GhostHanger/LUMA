"""End-to-end tests with isolated browser profiles. No physical device is opened."""
from functools import partial
from http.server import SimpleHTTPRequestHandler
import json
import os
from pathlib import Path
import struct
import sys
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
        self.page = browser.new_page(viewport={"width":width,"height":height}, locale="de-DE")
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
        self.el("#text").fill("Grüße!")
        self.click("effect:left", "settings")
        self.el("#panelSize").select_option("48")
        self.el("#tint").select_option("Blau")
        self.el("#appearance").select_option("dark")
        self.click("apply")
        p.reload()
        if engine != "chromium":
            expect(self.el("#usbNotice [data-a=save]")).to_be_visible(timeout=30_000)
            self.el("#modal .close").click()
        expect(self.el("#text")).to_have_value("Grüße!")
        expect(self.el("#dims")).to_have_text("48 × 12 px")
        expect(self.el("html")).to_have_attribute("data-theme","dark")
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
        self.assertEqual(p.evaluate("mock.writes"), [])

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
        self.click("history")
        expect(self.el("#logItems")).to_contain_text("LUMA")
        self.click("clearHistory","clearLog")
        self.assertIsNone(p.evaluate("localStorage.getItem('lumaHistory')"))
        expect(self.el("#text")).to_have_value("LUMA")


if __name__ == "__main__":
    unittest.main(verbosity=2)
