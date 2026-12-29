# How to start · Dein erstes LED-Schild

[Zurück zur README](../README.md) · [Luma öffnen](https://ghosthanger.github.io/LUMA/) · [English](english.md)

## 1. Im Browser loslegen

Öffne **[ghosthanger.github.io/LUMA](https://ghosthanger.github.io/LUMA/)**. Für Vorschau und GIFs brauchst du weder ein Schild noch ein Konto. Wenn du später über USB schreiben möchtest, nimm gleich Chrome oder Edge auf einem Computer.

Luma prüft beim Start, ob der Browser die USB-Schnittstelle WebHID anbietet. Dabei fragt Luma keine neue Gerätefreigabe an. Erscheint **USB nicht verfügbar**, kannst du über **Weiter im Editor** trotzdem gestalten.

**Schon fertig und im falschen Browser?** Klicke auf **USB-Hilfe → Kopie sichern**. Öffne Luma in Chrome oder Edge am Computer, klicke oben auf den Projektnamen und dann auf **Öffnen …**. Wähle die heruntergeladene `.luma.json` aus. So kommt die ganze Playlist mit.

![Hinweis in Firefox mit „Kopie sichern“ für einen vorhandenen Entwurf und „Weiter im Editor“](usb-browser.png)

Du siehst beim ersten Start **HALLO** und ein animiertes Herz. Hast du Luma schon einmal benutzt, erscheint eventuell dein letzter Entwurf. Lade über den Projektnamen oben und **Kopie sichern** eine Sicherung herunter, bevor du mit etwas Neuem anfängst.

## 2. Den eigenen Nick einsetzen

Am einfachsten geht es mit dem [40C3-Beispiel](https://ghosthanger.github.io/LUMA/#40c3). Klicke auf **Beispiel laden**. Das Schild bleibt dabei unangetastet.

1. Wähle das erste Motiv **40C3 ♥** in der Playlist.
2. Ersetze den Inhalt von **Anzeigetext** durch deinen Nick. Das Smiley-Symbol im Feld öffnet die Sonderzeichen.
3. Probiere **Standbild** oder **Links**. Für eine Laufschrift kannst du mit **Tempo** einstellen, wie schnell der Text vorbeizieht. Falls du lieber alles auf einmal sehen willst, probiere die Schrift **Kompakt**.
4. Klicke in der Playlist auf **Abspielen**. Mit den drei Punkten neben einem Motiv kannst du es verschieben, duplizieren oder entfernen.

![Das Beispiel mit fünf Motiven. Der erste Schriftzug ist ausgewählt und lässt sich im Feld Anzeigetext ändern.](editor.png)

Nur der Nick soll aufs Schild? Wähle oben den **Projektnamen → Neues Projekt → Neu erstellen**. Jetzt gibt es genau ein leeres Textmotiv.

### Unicode ausprobieren

Tippe Unicode-Zeichen in **Anzeigetext** oder füge sie aus dem Chat ein. Probier gleich die Katze `ᓚᘏᗢ` aus. Du findest sie auch im **Smiley-Menü → Unicode-Katze**. Luma bringt alle drei Zeichen als Pixel mit, damit die Katze auf jedem Gerät gleich aussieht.

Für weitere Zeichen wandelt dein Browser die Schriften auf deinem Gerät lokal in Pixel um. Prüfe die Vorschau auf dem Rechner, mit dem du das Schild beschreibst. Bei komplexen Schriften oder Emojis können Details fehlen. Siehst du ein `?`, fehlt dem Browser möglicherweise das Zeichen.

**Dein Schriftzug soll auf einem anderen Rechner genauso aussehen?** Wähle **Standbild** und prüfe, ob der ganze Text aufs Display passt. Dupliziere das Motiv über die drei Punkte und wähle für die Kopie **Pixel-Editor → Umwandeln**. So kannst du einzelne LEDs nachbessern und behältst den ursprünglichen Text zum Weiterbearbeiten. Zu breite Texte werden beim Umwandeln abgeschnitten.

## 3. Sichern oder als GIF teilen

| Du möchtest … | So geht es |
| --- | --- |
| Später weiterarbeiten | **Projektname → Kopie sichern** lädt die gesamte Playlist als `.luma.json` herunter. |
| Eine Datei laden | **Projektname → Öffnen** lädt eine Luma-Projektdatei. |
| Eine Animation in den Chat schicken | Wähle das Motiv und klicke unter dem Display auf **GIF**. |
| Die Vorschau anders einfärben | Klicke auf den Farbpunkt unter dem Display. Die Farbe auf dem echten Schild bleibt gleich. |

Wenn du nur ein GIF wolltest, bist du fertig. Die nächsten Schritte brauchst du für ein echtes Schild.

### Mit KI gestalten

1. Stelle unter **Einstellungen** die Displaygröße ein. Klicke oben neben dem Sendeverlauf auf **Mit KI gestalten** (auf kleinen Bildschirmen **KI**) und dann auf **Anleitung laden (.txt)**. Luma ergänzt die Anleitung um die gewählte Größe. Die Datei enthält keine persönlichen Motive.
2. Hänge `Luma-LLM.txt` an deine Nachricht in einem KI-Chat an. Schreib zum Beispiel „Zeige NIKA mit dem Effekt Laser und danach ein pulsierendes Herz. Erstelle mir eine .luma.json.“
3. Lade die fertige `.luma.json` herunter. **Du bekommst nur Text?** Kopiere das vollständige JSON vom ersten `{` bis zum letzten `}`. Speichere es als reinen Text in UTF-8 mit dem Namen `Schild.luma.json`. Prüfe, dass der Editor kein `.txt` angehängt hat.
4. Sichere deinen Entwurf mit **Kopie sichern**. Über **Projektname → Öffnen …** lädst du die neue `.luma.json`. Prüfe die Playlist mit **Abspielen**. Mit **Rückgängig** kommst du zum vorherigen Entwurf zurück.

**Luma meldet ein ungültiges Projekt?** Bitte den Chat, das JSON erneut einzulesen und jede Bildlänge per Code zu prüfen. Bei 44 × 11 LEDs braucht jedes Bild genau 484 Nullen oder Einsen, bei 48 × 12 sind es 576. Für Text und integrierte Effekte bleibt `frames` ein leeres Array.

## 4. Das Schild verbinden

Schließe **ein** Schild über ein USB-Datenkabel an. Wenn du eine andere LED-App offen hast, schließe sie vorher.

1. Klicke oben auf **USB verbinden** oder **Übertragen**.
2. Klicke auf **USB-Schild auswählen**. Im Gerätefenster des Browsers wählst du dein Schild, zum Beispiel **CH583**, und erlaubst den Zugriff.
3. Stelle die **Displaygröße** ein. Zähle im Zweifel die LED-Reihen. 11 Reihen gehören zu 44 × 11, 12 Reihen zu 48 × 12. Der Modellname allein verrät das Format nicht.
4. Klicke auf **Playlist prüfen**. Steht bereits **USB verbunden** im Editor, klick darauf und prüfe die Displaygröße. Mit **Übertragen** gelangst du direkt zur Zusammenfassung.

![Verbindungsdialog mit der Schaltfläche USB-Schild auswählen und der Displaygröße 44 × 11 LEDs](usb-verbinden.png)

## 5. Prüfen und übertragen

> [!WARNING]
> Die letzte Bestätigung überschreibt **alle Motive auf dem Schild**. Luma kann den bisherigen Inhalt nicht auslesen. Wenn du ihn noch brauchst und keine Projektkopie hast, brich hier ab.

Prüfe Modell, Größe, Helligkeit und die Liste der Motive. Das Beispiel unten zeigt nur den Text **LUMA**. Für das komplette 40C3-Beispiel sollten hier fünf Motive stehen.

![Beispiel für die Prüfung mit einem CH583. Genau ein Standbild namens LUMA ist zum Schreiben ausgewählt.](usb-pruefen.png)

Bestätige die angezeigte Anzahl der Motive. Lass das Kabel angeschlossen und den Tab im Vordergrund, bis **Per USB übertragen** erscheint. Ziehe dann das Kabel ab. Falls nur ein Motiv läuft, schalte mit der Taste am Schild bis zur Anzeige **M1–8** weiter.

## Wenn es hakt

| Was du siehst | Was du probieren kannst |
| --- | --- |
| „USB nicht verfügbar“ | Öffne den Link direkt in Chrome oder Edge am Computer. Für einen eigenen Webserver brauchst du HTTPS oder den lokalen Starter. |
| „USB-Zugriff gesperrt“ | Öffne Luma direkt im Browser und prüfe in den Websiteberechtigungen, ob HID-Geräte blockiert sind. |
| Das Schild lädt, die Liste bleibt leer | Probiere ein Kabel, mit dem du schon einmal Daten übertragen hast. Schließe das Schild direkt am Computer an und öffne die Geräteauswahl erneut. |
| Das Gerät ist in der Liste, lässt sich aber nicht öffnen | Schließe andere LED-Apps und Tabs. Unter Linux prüfe die [Geräteberechtigungen für WebHID](https://developer.chrome.com/docs/capabilities/hid). |
| Die Schrift läuft, obwohl „Standbild“ ausgewählt ist | Der Text ist zu breit. Wähle **Kompakt**, verringere den Zeichenabstand oder kürze den Text. |
| Die Speicheranzeige ist rot | Entferne ein Motiv oder kürze eine Animation im Pixel-Editor. Auf das Schild passen insgesamt 8.192 Byte. |
| Der runde Abspielknopf ist ausgegraut | Ein Standbild bewegt sich nicht. Für die ganze Playlist nimm **Abspielen** neben der Motivanzahl. |

Wenn du weitere Hilfe brauchst, [öffne einen Gerätebericht](https://github.com/GhostHanger/LUMA/issues/new?template=geraet.yml). Modell, LED-Größe, Betriebssystem und Browserversion helfen am meisten.

## Luma aktualisieren

Die Versionsnummer findest du oben neben **Luma**. Klick darauf, um die Änderungen zu lesen.

![Der kurze Update-Hinweis mit „Später“ und „Jetzt aktualisieren“](update.png)

**Später** blendet den Hinweis aus. Über **Versionsnummer → Update anzeigen** holst du ihn zurück. Mit **Jetzt aktualisieren** lädt nur dieser Tab neu. Dein im Browser gespeicherter Entwurf wird wieder geöffnet. Falls ein anderer Tab inzwischen etwas anderes gespeichert hat, kannst du zuerst eine Kopie herunterladen.

Siehst du noch keine Versionsnummer? Öffne Luma online, warte kurz und schließe alle Luma-Tabs und App-Fenster. Öffne Luma danach erneut. So übernimmt auch eine ältere Offline-Kopie die erste Version mit Update-Hinweis.

## Ohne Internet starten

Wenn die Seite einmal vollständig geladen wurde, kann der Browser sie offline bereithalten. Teste das vor der Fahrt zum Congress einmal mit ausgeschaltetem WLAN. Wenn du ganz unabhängig vom Browser-Cache sein möchtest, lade dir das Projekt vorher herunter.

1. [LUMA als ZIP herunterladen](https://github.com/GhostHanger/LUMA/archive/refs/heads/main.zip) und entpacken.
2. Öffne im entpackten Ordner mit der Datei `start.py` ein Terminal. Du brauchst Python 3. Auf dem Mac kannst du auch **Start.command** doppelt anklicken.
3. Starte unter Windows mit `py start.py`, unter macOS oder Linux mit `python3 start.py`.
4. Öffne bei Bedarf [http://127.0.0.1:8784/](http://127.0.0.1:8784/). Lass das Terminalfenster während der Nutzung offen. Mit **Strg+C** beendest du den lokalen Server.

Die lokale Adresse und die GitHub-Seite haben eigene Entwürfe. Mit **Kopie sichern** und **Öffnen** nimmst du dein Projekt mit.
