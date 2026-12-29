# LUMA · LED name badges in your browser

**[Open the editor](https://ghosthanger.github.io/LUMA/)** · **[Try the 40C3 playlist](https://ghosthanger.github.io/LUMA/#40c3)** · [Deutsch](../README.md)

The interface is in German. You can design a badge, preview animations and export GIFs without any hardware or account.

If you see **USB nicht verfügbar** on startup, choose **Weiter im Editor** to keep designing. To transfer an existing draft, click **Kopie sichern** in the dialog. Open Luma in desktop Chrome or Edge, click the project name, choose **Öffnen …** and select the downloaded `.luma.json` file.

1. Replace **HALLO** with your handle. Long text scrolls automatically.
2. Select **Vorlagen** and search for `CCC` or `40C3`. Click a design to add it. **Abspielen** plays the entire playlist.
3. Click the project name and choose **Kopie sichern** to download an editable project. **Öffnen** loads a project. **GIF** exports the selected animation.

[![The Luma editor with a five-item 40C3 playlist](editor.png)](https://ghosthanger.github.io/LUMA/#40c3)

**Try [the Unicode cat](https://ghosthanger.github.io/LUMA/#katze).** Paste `ᓚᘏᗢ` into **Anzeigetext** or click the smiley and choose **Unicode-Katze**. Luma includes pixel patterns for all three characters, so the cat looks the same on every device.

You can type or paste other Unicode characters too. For characters outside the built-in set, your browser turns local fonts into pixels. Check the preview on the device you'll use to write the badge. Fonts vary, complex scripts and emoji can lose detail, and missing characters may appear as `?`. To preserve a short **Standbild** on another device, make sure it fits, then duplicate it via **… → Duplizieren** and choose **Pixel-Editor → Umwandeln** on the copy. This keeps the original text editable.

**Try a short film.** Open **Fertige Playlists**, choose **40C3** and select **Blinkenlights im Taschenformat**. **Als Film ansehen** plays all four scenes. **Als Entwurf laden** replaces the current draft. Use the undo arrow to go back.

**Create a project with an AI chat.** Set your display size in **Einstellungen**, then choose **Mit KI gestalten** (**KI** on smaller screens) in the top bar and click **Anleitung laden (.txt)**. Attach the German instructions to your chat and describe your design in your preferred language. The download includes the selected size. Your draft stays in the browser. Save a copy before opening the generated `.luma.json` via **Öffnen …**. Preview the result with **Abspielen**.

**Updates.** Click the version number next to Luma for the [changelog](../Web/CHANGELOG.md). Choose **Später** to keep editing. Click the version number and **Update anzeigen** to bring the notice back. **Jetzt aktualisieren** reloads just the current tab.

## Write to a badge

> [!WARNING]
> Confirming the transfer replaces everything on the badge. Luma cannot read back or restore the previous contents.

Use desktop Chrome or Edge and a USB data cable. Click **USB verbinden → USB-Schild auswählen** and select your badge. Choose the correct **Displaygröße** manually, either 44 × 11 or 48 × 12 LEDs. Click **Playlist prüfen** or **Übertragen** and check the summary before confirming. Keep the tab open and the cable connected until you see **Per USB übertragen**. Unplug the badge and select **M1–8** on the badge to cycle through the playlist.

We tested a real CH583 with 44 × 11 LEDs on macOS in Chrome. CH546, LS32 and the 48 × 12 layout have been tested in simulation. The hardware needs a compatible HID interface with USB ID `0416:5020`. [Share your results](https://github.com/GhostHanger/LUMA/issues/new?template=geraet.yml).

Drafts and up to ten successful transfers are stored in the browser. On a shared computer, use a private window, download your project and close all private windows afterwards. The app does not upload your designs. [GitHub Pages logs IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

To run locally, download the repository, extract it and run `python3 start.py` or `py start.py` on Windows. The app is distributed under [GNU GPLv3](../LICENSE).
