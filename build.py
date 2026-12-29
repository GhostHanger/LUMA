"""Build the static site from the assets used by the app. No external tools."""
import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "Web"
SITE = ROOT / ".build" / "site"
PROJECT_FILES = {"40C3.luma.json", "Luma-LLM.txt", "CHANGELOG.md"}


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = {"index.html", "sw.js", *PROJECT_FILES}

    def handle_starttag(self, tag, attrs):
        if tag in {"link", "script"}:
            self.files.add(dict(attrs)["href" if tag == "link" else "src"])


def collect():
    assets = Assets()
    assets.feed((WEB / "index.html").read_text(encoding="utf-8"))
    manifest = json.loads((WEB / "luma.webmanifest").read_text(encoding="utf-8"))
    assets.files.update(icon["src"] for icon in manifest["icons"])
    files = {}
    for name in sorted(assets.files):
        if name not in PROJECT_FILES and not re.fullmatch(r"[a-zA-Z0-9_-]+\.(?:js|css|html|png|webmanifest)", name):
            raise ValueError(f"Unerwarteter Dateiname im Editor: {name}")
        path = WEB / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"Datei fehlt oder ist ein Link: {name}")
        files[name] = path.read_bytes()
        if name == "Luma-LLM.txt":
            files[name].decode("utf-8")
        if name == "CHANGELOG.md":
            notes = files[name].decode("utf-8")
            releases = re.findall(r"^## (.+)$", notes, re.MULTILINE)
            if not releases or any(not re.fullmatch(r"\d+\.\d+\.\d+", v) for v in releases):
                raise ValueError("Versionsnummer im Changelog fehlt oder ist ungültig")
            numbers = [tuple(map(int, v.split("."))) for v in releases]
            if numbers != sorted(set(numbers), reverse=True):
                raise ValueError("Im Changelog muss die neueste Version zuerst stehen")
    # Distribute the repository license alongside the JavaScript when present.
    notice = ROOT / "LICENSE"
    if notice.is_file() and not notice.is_symlink():
        files["LICENSE.txt"] = notice.read_bytes()
    return files


def build(archive=False):
    files = collect()
    # Changing any asset also changes the worker, so the browser installs a fresh cache.
    digest = hashlib.sha256()
    for name, data in files.items():
        digest.update(name.encode() + b"\0" + hashlib.sha256(data).digest())
    revision = digest.hexdigest()[:16]
    worker = files["sw.js"].decode()
    worker, count = re.subn(r"^const version = prefix \+ 'local-\d+'$",
                            f"const version = prefix + '{revision}'", worker, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("Versionsmarke in sw.js fehlt")
    files["sw.js"] = worker.encode()
    SITE.mkdir(parents=True, exist_ok=True)
    for path in SITE.iterdir():
        if path.is_symlink() or path.name not in files:
            raise ValueError(f"Unerwartete Datei im Ausgabeordner: {path.name}")
    for name, data in files.items():
        (SITE / name).write_bytes(data)
    if archive:
        with ZipFile(ROOT / "Luma-Web.zip", "w", ZIP_DEFLATED, compresslevel=9) as output:
            for name in files:
                output.write(SITE / name, name)
    print(f"{len(files)} Dateien in .build/site, Offline-Version {revision}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", action="store_true", help="Auch Luma-Web.zip erstellen")
    build(parser.parse_args().zip)
