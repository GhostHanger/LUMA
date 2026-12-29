# Bei Luma mitmachen

## Hardware testen

[Ein Gerätebericht](https://github.com/GhostHanger/LUMA/issues/new?template=geraet.yml) hilft uns auch dann, wenn alles funktioniert. Nenne Modell, LED-Größe, Betriebssystem und Browser. Unterscheide zwischen Erkennung, Erfolgsmeldung im Browser und dem Motiv, das nach Abziehen des Kabels tatsächlich erscheint. Veröffentliche keine Seriennummern oder persönlichen Entwürfe.

Ein Test mit echter Hardware ist freiwillig. Schon die erste bestätigte Übertragung ersetzt den gesamten Inhalt des Schilds.

## Eigene Motive und Änderungen

Starte mit `python3 start.py`. Der Starter liefert nur die Web-App auf dem eigenen Rechner aus. In `Web/congress.js` findest du Beispiele für Animationen. Die Reihenfolge der Skripte ergibt sich aus `Web/index.html`. Prüfe neue Motive bei beiden Auflösungen und wähle eine eindeutige ID, damit Favoriten erhalten bleiben. Passe die Anzahl in den Tests und der Dokumentation an, wenn du Vorlagen ergänzt.

- `Web/engine.js` erzeugt die Vorschau und die vom Schild erwarteten Datenblöcke.
- `Web/badge-hid.js` prüft die HID-Schnittstelle und sendet nach der Bestätigung. Die Gerätekennung allein genügt nicht.
- `Web/browser-files.js` verwaltet Downloads, lokale Entwürfe und Sendeverlauf.
- `Web/gif-encoder.js` erzeugt animierte GIFs ohne externe Bibliotheken.

Technische Referenzen sind die Protokollbeschreibungen von [led-name-badge-ls32](https://github.com/jnweiger/led-name-badge-ls32#animations) und [lsled-badge](https://github.com/aeble/lsled-badge#lsled-protocol).

## Tests ausführen

Du brauchst Node.js ab 20 und Python 3.11. Für die Browser-Tests empfiehlt sich eine virtuelle Python-Umgebung. Alle automatisierten USB-Tests verwenden simulierte Geräte.

```sh
node --test Tests/*.cjs
python3 -m pip install playwright==1.58.0
python3 -m playwright install chromium firefox webkit
python3 build.py
LUMA_SITE_DIR=.build/site python3 -B Tests/browser.py
```

Der letzte Befehl prüft unter anderem die erzeugte Website im Unterverzeichnis `/LUMA/`, den Offline-Start und das 40C3-Beispiel. Ohne `LUMA_SITE_DIR` verwendet dieser Test die Dateien aus `Web/`.

## Eine neue Version vorbereiten

Schreibe den neuesten Eintrag oben in [Web/CHANGELOG.md](Web/CHANGELOG.md) unter die Hauptüberschrift. Die erste Versionsüberschrift bestimmt die angezeigte Web-Version. Verwende das Format `## 1.0.1` und je Änderung eine Zeile wie `- Vorschau · Ein kurzer Satz zur Änderung.` Die Nummern müssen von oben nach unten absteigen. Die Formatversion in Projektdateien bleibt davon unabhängig.

Der Build gibt jeder Änderung an der Website eine eigene Offline-Version. Wenn du zwischen zwei Veröffentlichungen nur den Code änderst, erscheint der Hinweis ohne neue Versionsnummer. Der Browsertest simuliert zwei Veröffentlichungen und prüft das Update mit zwei offenen Tabs.

## Website bereitstellen

In **Settings → Pages → Build and deployment → Source** wählst du einmalig **GitHub Actions**. Der [Workflow](.github/workflows/pages.yml) testet Pushes und Pull Requests. Nach erfolgreichen Tests veröffentlicht er bei einem Push auf den Standardbranch nur die fertige Website. Bei Bedarf lässt sich der Workflow **Luma Web** über **Actions → Run workflow** erneut starten. Die Zieladresse steht im Deployment. Siehe [GitHubs Anleitung](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Für eigenes Hosting erstellt `python3 build.py --zip` die Website in `.build/site/` und zusätzlich `Luma-Web.zip`. Stelle den entpackten Inhalt einschließlich der Lizenz auf einem HTTPS-Webserver bereit. Bei lokaler Entwicklung ohne Build kannst du die Service-Worker-Registrierung in den Browser-Entwicklertools deaktivieren.

Bitte bringe nur Inhalte ein, die du unter der [GNU GPLv3](LICENSE) weitergeben darfst.
