# Browserabnahme: erstes öffentliches UI-Paket

Status: am 28.11.2026 in lokalem Google Chrome 156.0.8078.81 abgenommen.
Die drei unten beschriebenen Findings sind behoben. Kein Merge, Deployment oder
echtes Feedback wurde ausgelöst. PR #157 und PR #156 bleiben Drafts.

## Revisionsbindung und Isolation

Zuerst wurde unverändert das beauftragte Paar zusammengesetzt und geprüft:

- Code `b47649f79f7d60b13ad13da5e0431066163b0c58`
- Content `0ca784532c3f3da3f4058f22fab66f8e8fc78eca`

Der erfolgreiche vollständige Wiederholungslauf und die Screenshots binden:

- Code mit allen Laufzeitkorrekturen `a7930bbfc6d7aab6e6e42197d35868e3c6bfb92c`
- Content `5f8a7119660c7bffe3ae07e6c46834c19a4a5f30`

Der nachfolgende Dokumentationscommit ergänzt nur diesen Bericht, Belege und eine
Korrektur der Testzählung (der Desktop besitzt keinen mobilen Drawer). Er ändert
keine Website-Datei. Auch sein finales Code-/Content-Paar wird vor Übergabe erneut
komponiert und mit dem Browserrunner geprüft; der exakte PR-Head und das Ergebnis
werden in der Übergabe genannt.

`C:\dev\Tille` war sauber und wurde auf seinem bisherigen Branch belassen.
In den übergeordneten Verzeichnissen sowie beiden Branches lagen keine
`AGENTS.md`-Dateien. Separate Worktrees:

- `C:\dev\Tille-public-navigation-qa`
- `C:\dev\Tille-public-navigation-content`

Alle Website-Ausgaben liegen unter einem echten temporären Verzeichnis außerhalb
der Repositories:
`C:\Users\pauls\AppData\Local\Temp\tille-public-navigation-f2de252e38754e13b9c4283f727bedf5`.
Die erste Komposition liegt in `initial`, die korrigierte in `final-candidate`.
Der Composer verlangt `--content-ref content/staging`; die explizite
`--content-sha` bindet dabei den jeweiligen Featurebranch-Commit.

## Basisbranches und Inhaltserhalt

Mehrfach per `git fetch` kontrolliert, zuletzt unmittelbar vor der Dokumentation:

| Branch | SHA | Ergebnis |
| --- | --- | --- |
| `main` | `6a87cb2ba06375cb8de9588025c2ce435dec6e07` | identisch zur ursprünglichen Paketbasis |
| `content/staging` | `8adf08416db351bd4e1fb7a0f7ee0e99853b619e` | identisch zur ursprünglichen Paketbasis |

Es war kein Rebase oder Inhaltsrefresh gegen neuere FileMaker-/WordPress-Daten
nötig. Der Vergleich der Git-Archive aller 1.855 Content-Dateien bestätigt:
1.605 HTML-Dateien mit ausschließlich Logo-Link und zwei Asset-Versionen;
250 übrige Dateien bytegleich; keine hinzugefügten oder entfernten Dateien.
Das Rückgängigmachen dieser drei Shell-Ersetzungen reproduziert jede originale
HTML-Datei bytegenau. Weder Daten/Medien noch Navigation-JSON, Sitemap oder
redaktionelle Inhalte wurden geändert. Keine Generator-/WordPress-Neuabfrage.

[Nachweis Inhaltserhalt](acceptance/public-navigation-2026-11-28/content-preservation.json)
und [Kompositionsprotokoll](acceptance/public-navigation-2026-11-28/final-composition.json).

## Festgestellte und behobene Fehler

1. **Fokusverlust beim Ansichtswechsel.** Browser können den Fokus bereits beim
   CSS-Ausblenden auf `body` zurücksetzen. Die Navigation merkt sich deshalb ihren
   Fokuszustand über den Breakpointwechsel, schließt Untermenüs und fokussiert nach
   Abschluss der Layoutänderung den sichtbaren mobilen Toggle bzw. Desktop-Eintrag.
   Desktop → Mobil → Desktop mit fokussiertem Unterlink erneut bestanden, auch im
   sichtbaren Chrome-Fenster. Kein doppeltes Logo/Scroll-Control, keine Scrollsperre.
2. **Mobiler Header über Monatsdialog.** Der Header blieb anklickbar und konnte
   einen zweiten Dialog darüber öffnen. Die Monatsauswahl liegt nun mit z-index 80
   über Header/Drawer und Scrollbutton. Trefferprüfung und Tastaturbedienung bei
   390 und 320 px bestanden.
3. **Tastatur verließ die Bilderansicht.** Tab erreichte darunterliegende Navigation
   und Scrollbutton. Die Bildansicht begrenzt nun Tab/Shift+Tab auf ihre Buttons,
   verhindert Seitenscrollen durch Pfeiltasten und gibt beim Schließen den Fokus
   an das öffnende Bild zurück. Bildwechsel und Escape erneut bestanden.

Die Korrekturen liegen im Code-Featurebranch; der Content-Featurebranch aktualisiert
die korrespondierenden Cache-Versionen: `site-navigation-10`, CSS
`mobile-navigation-9`, Modul `mobile-navigation-7`, `navigation-links-2`,
`gallery-page.js?v=gallery-2`. `page-controls-1` und `mobile-foundation-4` bleiben.

[Ursprünglicher Lauf](acceptance/public-navigation-2026-11-28/before/report.json):
22 erfolgreiche Szenarien und 8 reproduzierte Fehler in den drei Fehlergruppen.
Die Desktop-Drawer-Zeile war damals ein nicht anwendbarer, leerer Prüffall.

## Browserergebnisse

Google Chrome wurde tatsächlich lokal gestartet; zusätzlich zur automatisierten
Prüfung wurden Ansichtswechsel und Screenshots im sichtbaren Browser kontrolliert.
Desktop: 1440 px; Mobil: 390 und 320 px mit Touch-Emulation. Standardhöhen 900/844 px;
bei kurzen echten Seiten wurde die Browserhöhe auf 420 px reduziert, um echtes
Scrollen zu prüfen. Keine künstliche Verlängerung von Seiteninhalten.

| Prüfpunkt | Desktop | 390 px | 320 px |
| --- | --- | --- | --- |
| Logo: Startseite und tiefe Event-/News-URL → `index.html` | PASS | PASS | PASS |
| Navigation beim Scrollen, kein horizontaler Überlauf | PASS | PASS | PASS |
| Nach oben: erreichbar, Scrollziel 0, URL und Inhalt unverändert | PASS | PASS | PASS |
| Reduzierte Bewegung: `instant`, Tastaturaktivierung | PASS | PASS | PASS |
| Contact/Feedback: Klick/Touch, Enter, Tab, Escape, Außenklick, Fokuswechsel | PASS | PASS | PASS |
| Drawer: Fokusloop, versteckte Unterlinks übersprungen, Escape-Reihenfolge | entfällt | PASS | PASS |
| Desktop/Mobil-Wechsel, sichtbarer Fokus, kein offener Altzustand | PASS | PASS | PASS |
| Formularwerte nach Dropdown, Drawer, Scrollbutton und Resize erhalten | PASS | PASS | PASS |
| Monatsdialog liegt über den Navigationscontrols; Escape/Fokus-Rückgabe | PASS | PASS | PASS |
| Gallery-Leerzustand und Bildansicht mit lokalen Testdaten | PASS | PASS | PASS |
| HTTP-503 der Navigationskonfiguration: statische Links, Logo, Scrollbutton | PASS | PASS | PASS |

Besuchte reale Seiten: Dates November 2026, Contact, Feedback, About, History,
News-Übersicht, `/news/distillery-news-test/`, aktuelles FileMaker-Event
`/events/fm-1c359311-79ac-4bea-ad63-b5d29e01558f/`, langes Archiv-Event
`/events/2014-11-04-krasscore-pres-rockstah/`, Gallery.

Formularwerte waren ausschließlich erkennbare Testtexte und
`browser-test@example.invalid`. Kein Submit-Klick; die Netzwerksperre protokollierte
**0 POST-Versuche**.

Die reale Gallery enthält **keine veröffentlichten Playlists**. Ihr Leerzustand
ist geprüft. Für die Bildansicht ersetzte nur Playwright die Gallery-JSON-Antwort
durch zwei lokale Logo-Bilder. Diese Testdaten wurden weder gespeichert noch
publiziert. Die Prüfung ist eine Browser-Funktionsabnahme des Dialogs, keine
redaktionelle Abnahme späterer Gallery-Fotos.

Der ununterbrochene Ressourcenlauf über zehn Seiten meldete **keine Konsolenfehler,
keine HTTP-Fehler und keine defekten Bilder**. Im Interaktionsprotokoll erscheinen
erwartete 503-Meldungen der absichtlich gestörten Konfiguration und
`net::ERR_ABORTED` bei unmittelbar aufeinanderfolgenden Navigationen. Diese sind
gesondert dokumentiert und keine fehlenden Assets.

[Browserprotokoll](acceptance/public-navigation-2026-11-28/final/report.json) ·
[Ununterbrochener Asset-/Konsolenlauf](acceptance/public-navigation-2026-11-28/asset-audit.json)

## Screenshots

| Ansicht | Beleg |
| --- | --- |
| Desktop 1440 × 900, Sticky-Navigation und Dropdown | [Screenshot](acceptance/public-navigation-2026-11-28/final/desktop-1440x900-sticky-dropdown.png) |
| Mobil 390 × 844, Contact/Feedback | [Screenshot](acceptance/public-navigation-2026-11-28/final/mobile-390x844-dropdown.png) |
| Mobil 320 × 844, Logo, Dates und Nach oben | [Screenshot](acceptance/public-navigation-2026-11-28/final/mobile-320x844-dates.png) |
| Monatsdialog vor / nach Korrektur | [Vorher](acceptance/public-navigation-2026-11-28/before/month-dialog-390.png) · [Nachher](acceptance/public-navigation-2026-11-28/final/390-month-dialog.png) |
| Formularwerte bei 320 px | [Screenshot](acceptance/public-navigation-2026-11-28/final/320-feedback-preserved.png) |
| Tiefe Event-URL, reduzierte Bewegung bei 320 px | [Screenshot](acceptance/public-navigation-2026-11-28/final/320-deep-event-top-reduced-motion.png) |
| Konfigurationsfehler, statischer Fallback bei 320 px | [Screenshot](acceptance/public-navigation-2026-11-28/final/320-failed-config-fallback.png) |
| Bilderansicht, ausdrücklich lokale Testdaten | [Screenshot](acceptance/public-navigation-2026-11-28/final/1440-gallery-lightbox-fixture.png) |

Weitere Zielgrößen und Zustände sind im selben Belegverzeichnis enthalten.

## Wiederholung und automatische Tests

```powershell
node scripts/content/compose-site.mjs --environment staging `
  --code-sha <CODE-SHA> --content-ref content/staging `
  --content-sha 5f8a7119660c7bffe3ae07e6c46834c19a4a5f30 `
  --output <NEUES-VERZEICHNIS-AUSSERHALB-DES-REPOS>
python -m http.server 4175 --bind 127.0.0.1 --directory <AUSGABE>
# In einer zweiten Konsole; Playwright außerhalb des Repositorys installieren:
$env:PLAYWRIGHT_MODULE = '<PLAYWRIGHT-PAKETPFAD>'
$env:CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node scripts/qa/public-navigation-browser.cjs http://127.0.0.1:4175 <BELEGVERZEICHNIS>
```

Der Runner akzeptiert ausschließlich Loopback-Ziele und blockiert POST.
Die 349 fokussierten Node-Tests aus dem Implementierungsbericht sind vollständig
grün; [Testlog](acceptance/public-navigation-2026-11-28/verified-unit-tests.log).
Für die bestehenden bytegenauen SVG-/Resident-Tests wurden die vier betroffenen
Dateien im isolierten Worktree direkt aus den Git-Blobs mit LF gelesen: Windows
`core.autocrlf=true` hatte zuvor ausschließlich diese Byteprüfungen scheitern lassen.
Die Assertions wurden nicht abgeschwächt. `git diff --check` ist sauber.

## Verbleibende Grenzen

Keine offenen Findings in diesem UI-Paket. Touch wurde in Chrome emuliert;
physische Mobilgeräte und Safari/Firefox sind nicht Gegenstand dieses Nachweises.
Noch nicht veröffentlichte Gallery-Inhalte können erst nach ihrer Veröffentlichung
inhaltlich abgenommen werden. Vor einem späteren Merge sind Basisbranches und das
tatsächlich zu veröffentlichende Code-/Content-Paar erneut zu kontrollieren.
