"""Start Luma on loopback. Only the static files in Web/ are served."""
import subprocess
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen

WEB = Path(__file__).resolve().parent / "Web"
ADDRESS = ("127.0.0.1", 8784)
URL = "http://%s:%d/" % ADDRESS


class LumaHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".txt": "text/plain; charset=utf-8",
                      ".webmanifest": "application/manifest+json", ".js": "text/javascript"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def send_head(self):
        target = Path(self.translate_path(self.path)).resolve()
        if target != WEB and (
            target.parent != WEB or not target.is_file()
            or (target.name not in {"40C3.luma.json", "Luma-LLM.txt", "CHANGELOG.md"} and
                target.suffix not in {".js", ".css", ".png", ".html", ".webmanifest"})
        ):
            return self.send_error(404)
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Luma-App", "local")
        super().end_headers()

    def log_message(self, *args):
        pass


def launch():
    if "--no-browser" in sys.argv:
        return
    if sys.platform == "darwin" and Path("/Applications/Google Chrome.app").exists():
        if subprocess.call(["open", "-a", "Google Chrome", URL]) == 0:
            return
    webbrowser.open(URL)


def main():
    try:
        server = ThreadingHTTPServer(ADDRESS, LumaHandler)
    except PermissionError:
        raise SystemExit("Keine Berechtigung für den lokalen Server auf 127.0.0.1:8784.")
    except OSError:
        try:
            with urlopen(URL, timeout=1) as response:
                if response.getheader("X-Luma-App") == "local":
                    launch()
                    return
        except OSError:
            pass
        raise SystemExit("Port 8784 ist belegt. Bitte schließe den anderen lokalen Server.")
    with server:
        print(f"Luma läuft unter {URL}   Zum Beenden Ctrl+C drücken.", flush=True)
        launch()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
