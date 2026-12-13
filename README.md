# Reading Modes for VS Code

[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/alialp.reading-modes?label=VS%20Code%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=alialp.reading-modes)
[![Installs](https://img.shields.io/visual-studio-marketplace/i/alialp.reading-modes)](https://marketplace.visualstudio.com/items?itemName=alialp.reading-modes)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/kmliblnpnencpflmnbgbdnmckgcmllhj?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/reading-modes/kmliblnpnencpflmnbgbdnmckgcmllhj)
[![Firefox Add-ons](https://img.shields.io/amo/v/reading-modes?label=Firefox%20Add-ons)](https://addons.mozilla.org/firefox/addon/reading-modes/)

**[Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=alialp.reading-modes)**, or run `code --install-extension alialp.reading-modes`.

Dyslexia, autism and ADHD reading modes for VS Code: the editor, the Markdown preview and the terminal.
The modes draw on published reading guidance for each group. Needs overlap and differ from person to person,
so turn on whichever modes help you, whatever their name.

![Reading Modes: the Markdown preview and the terminal change as the dyslexia, autism and ADHD modes are switched on](https://raw.githubusercontent.com/alicommit-malp/reading-modes/main/media/demo.gif)

## Use

- Click the eye in the status bar (or run "Reading Modes: Choose Modes") and tick the modes you want.
- Terminal: press Ctrl+Alt+R in the terminal, or the book icon in the terminal panel title,
  to open its text in a reader panel styled by your modes. `r` refreshes, `gg`/`G` jump to top/bottom.
- Editor: select text and press Ctrl+Alt+R (or right-click, "Read Selection").
- The Markdown preview follows your modes automatically.

## What each mode changes

| Mode | Reader panel and Markdown preview | The rest of VS Code |
|------|-----------------------------------|---------------------|
| Dyslexia | letter spacing 0.12em, word spacing 0.42em, line height 1.8, lines of about 68 characters, left-aligned, bold instead of italics, cream background, Atkinson Hyperlegible | wider terminal letter spacing; Markdown and plain text: wider letter spacing and line height, reading font, wrap at 68 |
| Autism | muted colours | reduce motion, no cursor blink, no smooth scrolling |
| ADHD | the hovered block stays sharp and the rest dims, bold terms highlighted, reading progress bar | Markdown and plain text: every paragraph except the cursor's is dimmed |

With any mode on, links in the reader and preview are underlined and nothing animates.

Settings are written to your user settings. Your own values are saved and come back when the
mode is turned off; a setting you change by hand while a mode is on keeps your new value.

Run "Reading Modes: Turn All Modes Off" before uninstalling, or the changed settings stay.

## What the evidence says

Not everything here is equally well supported. In short:

- **Spacing** has the best evidence. Extra letter spacing reduced reading errors for children with dyslexia
  ([Zorzi et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3396504/)). The values follow
  [WCAG 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) for letter spacing and the
  British Dyslexia Association style guide for word spacing (about 3.5 times the letter spacing).
- **Short left-aligned lines, no italics, a cream background** follow the British Dyslexia Association style guide,
  [WCAG 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html) and the
  [UK Home Office posters](https://accessibility.blog.gov.uk/2016/09/02/dos-and-donts-on-designing-for-accessibility/).
  Research on background colour is mixed.
- **Atkinson Hyperlegible** is a legibility font designed for low vision. It has not been tested as a dyslexia aid,
  and trials of specialist "dyslexia fonts" found no benefit over plain sans-serif fonts
  ([Kuster et al. 2018](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5934461/)). It is here because it is clear,
  not because it is proven to help.
- **Calm colours and no motion** follow the UK Home Office guidance and the W3C
  [cognitive accessibility guidance](https://www.w3.org/TR/coga-usable/design_guide.html). Preferences vary a lot.
- **Paragraph dimming and the progress bar** are untested conveniences; I know of no study on them. Dimmed text stays
  at 70% opacity, which keeps a 4.5:1 contrast on the cream and calm backgrounds and on VS Code's default themes.

## Limits

- The terminal grid has one font and spacing for every line, so the full reading styles are in
  the reader panel, not the terminal itself.
- Reading the terminal copies it through the clipboard and puts your clipboard text back.
  An image on the clipboard is lost.
- The editor uses Atkinson Hyperlegible only if it is installed on your system; otherwise Verdana.

## Build

    npm install
    npm run package   # typecheck, tests, bundle, reading-modes-<version>.vsix
    code --install-extension reading-modes-<version>.vsix

## Browser extension (Chrome, Firefox, Safari)

`browser/` holds the same three modes as one Manifest V3 extension for Chrome and Edge (121+),
Firefox (140+) and Safari. Plain JavaScript, nothing leaves the browser.

Install from the **[Chrome Web Store](https://chromewebstore.google.com/detail/reading-modes/kmliblnpnencpflmnbgbdnmckgcmllhj)** (also Edge) or **[Firefox Add-ons](https://addons.mozilla.org/firefox/addon/reading-modes/)**.

- Click the toolbar icon (Alt+Shift+M) and tick the modes. The choice is kept in the browser's
  synced storage and applies to every open tab at once.
- **On/Off and sites**: the switch at the top of the popup (Alt+Shift+O) turns the modes off on
  every site and keeps your ticked modes for when it is on again. The button under it shows the
  current site and turns the modes off or on there (Alt+Shift+S). "Site list" in the popup edits
  the list, one site per line; a site also covers its subdomains (`example.com` covers
  `news.example.com`). The modes run everywhere except on the listed sites, or, with "Only on
  listed sites" ticked, only on them: the same list, its meaning flipped. Synced storage fits
  about 400 sites. The reader view ignores the switch and the list.
- **Reader view**: "Read this page" in the popup, Alt+Shift+R, or right-click → "Read selection /
  page with Reading Modes". It opens the selection, or the page's main article (found with Mozilla
  Readability), in a tab styled by `media/modes.css`, the stylesheet of the VS Code reader panel:
  the full dyslexia styles (cream background, 68-character lines), headings marked and the
  paragraph under the pointer in focus for ADHD, `gg`/`G` to jump. The page's markup is reduced to
  plain text structure, links and images before it is shown.

On ordinary web pages the modes are lighter, because the page's own layout has to keep working:

| Mode | Web pages |
|------|-----------|
| Dyslexia | WCAG 1.4.12 text spacing (line height 1.5, letter spacing 0.12em, word spacing 0.16em, 2em after paragraphs), Atkinson Hyperlegible on text, left-aligned, bold instead of italics; code is left alone |
| Autism | colours desaturated to 70% |
| ADHD | the text block under the pointer stays sharp and the others dim to 70%, bold terms highlighted, reading progress bar |

With any mode on, nothing animates and links inside text are underlined.

Build and load:

    npm install
    npm run build:browser     # copies modes.css, the font and Readability into browser/
    npm run lint:browser      # web-ext lint (expected warnings: Firefox ignores
                              # background.service_worker; innerHTML inside Readability)

- **Chrome / Edge**: `chrome://extensions` → Developer mode → Load unpacked → `browser/`.
- **Firefox**: `about:debugging#/runtime/this-firefox` → Load Temporary Add-on →
  `browser/manifest.json`. For a permanent install, `npm run package:browser` builds the zip in
  `dist-browser/` to sign on addons.mozilla.org.
- **Safari** (macOS, Xcode): `xcrun safari-web-extension-converter browser/`, build the generated
  app, then enable the extension in Safari → Settings → Extensions.

Limits: pages can override styles in ways no extension can predict, so an odd layout is possible
with dyslexia mode on. Turn the modes off for such a site with the site button (Alt+Shift+S), or use the reader view there. Browser pages
(`chrome://`, the extension stores) and some PDFs cannot be read or restyled. A page with a strict
style policy can block the reading font; the text then falls back to Verdana. The reader keeps the
20 newest documents until the browser closes.

## Privacy

Nothing is collected or sent anywhere. See [PRIVACY.md](PRIVACY.md).
