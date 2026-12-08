# UI-Paket 3: eigenständige Homepage

## Umfang und Bindung

Featurebranches `codex/public-homepage` und `codex/public-homepage-content`; ausschließlich Draft-PRs. Kein Merge, Deployment, Live-Cutover oder Schreibzugriff auf bestehende Content-Refs. PR #123 und die zuvor vorhandenen sieben Worktrees bleiben unverändert. Die bereitgestellte Projektfassung `C:/Users/pauls/Downloads/AGENTS (1).md` wurde vollständig berücksichtigt.

Basen/erste Parents:

| Ref | SHA |
| --- | --- |
| main / Code-Base | `48cf6145d0e0db7460ae7a1aee667931a3de51e5` |
| content/staging / Content-Parent | `aeff83fbab3a04d62375f380fdd2676656b7f6f6` |
| content/live, unverändert | `959212c5ad09a7c999f8aa7ea8ec8bec38eccd2a` |
| erster Code-Commit | `8e3f2e96aca7e658b7cd7ea7a214914593754c2a` |
| Browserkandidat Code | `40083f8dcb42bcb95ca5e37efaa2c760a6e8c38b` |
| Browserkandidat Content | `7d441fc21edb2fa87c2366ab039b921a7b57b2ac` |

Nachfolgende Code-Commits betreffen ausschließlich QA und Dokumentation. Der abschließende externe Bericht enthält die endgültigen PR-HEADs, deren Parent-/Tree-SHAs, CI-Ergebnisse und den Hashvergleich der auslieferbaren Dateien mit diesem Browserkandidaten.

## Architektur und URL-Vertrag

- `/` und `/index.html`: Homepage mit eigenem Titel, Description, OpenGraph und Canonical `https://www.distillery.de/`.
- `/dates.html`: bisherige vollständige Dates-Übersicht, eigener Canonical `https://www.distillery.de/dates.html`.
- `/events/<id>/`: unveränderte IDs, redaktionelle Inhalte, Canonicals und Detaildarstellung.
- `/event.html?id=<id>` bleibt funktionsfähig.

Die bisherige index.html wurde übernommen, nicht neu implementiert. Ihre Inline-Styles, Monatsnavigation, Kalender/Monatsdialog, Suche, Kategorie-/Tagfilter, Mehrtages-/Timetable-Darstellung, mobile Filter und bestehende Resident-Slideshow bleiben auf Dates. Weiterhin werden event-store-5, event-presentation-3, event-storage-model-5, event-tags-1, event-timetable-1 sowie die vorhandenen mobilen Dates-Module verwendet. Die Homepage lädt keine Resident-Slideshow.

Die alte Query-Route wird vor der Startseitenauswahl behandelt: Enthält `/` oder `/index.html` `month`, `search` oder `event`, ersetzt der Browser die Route durch `/dates.html` und übernimmt **die vollständige Query und das Fragment unverändert**. Historische Fragmente werden ebenfalls weitergeleitet; die neuen Homepage-Anker `#upcoming-dates`, `#home-news`, `#home-contact` bleiben auf Home. Andere Query-Parameter ohne Dates-Parameter bleiben auf Home. Redirects verwenden ausschließlich feste lokale Ziele. Keine fremden Redirect-URLs, Schleifen oder zusätzlichen History-Einträge.

Neue interne Dates-Links führen direkt zur neuen Route. Event-Rücklinks behalten ihren bisherigen Startmonat. Der vorhandene Fehler der alten Inline-Initialisierung bei gleichzeitigem `event` und `month` wurde eng begrenzt behoben: Das Event wird jetzt auch in diesem Fall aufgelöst. Die bisherige replaceState-basierte Dates-Navigation wurde nicht zu einem neuen History-System umgebaut; echte Seitenwechsel, Zurück/Vorwärts und Refresh sind getestet.

Untersucht wurden zusätzlich event.html, gemeinsamer Event-Renderer, News-/Resident-Renderer, WordPress-Pages-Renderer, Navigation/Admin-Writer, Footer, Manifest/Monatsdaten/Event- und Suchindizes, Composer/Deployment-Binding/Ownership, Docker-Webroot, beide Nginx-Konfigurationen, site.webmanifest, Sitemap-Familien und vorhandene Browser-Harnesses. WordPress Pages ersetzen weiterhin nur ihre markierten Inhaltsblöcke; About/History behalten Code-Fallbacks. site.webmanifest behält Start-URL/Scope. Event-, News- und Resident-Sitemap-Writer erhalten den neuen Dates-Eintrag, ohne andere Familien zu entfernen.

## Startseitenkonfiguration und freigegebene Admin-Ausnahme

Der bisherige Vertrag `schemaVersion: 1`, `homePage: <registrierte aktive Seite>`, `pages[]` bleibt. Neu ist die feste ID `home` mit `Homepage (Logo)` und `index.html`. Alte Konfigurationen ohne diesen Eintrag werden ergänzt, ihre gespeicherte Startseitenauswahl bleibt aber erhalten. Öffentlich wird die Home-ID nicht als zusätzlicher Menüpunkt ausgegeben. Der öffentliche Adapter bildet alte Dates-Links `index.html` auf `dates.html` ab. Das Logo bleibt auf sämtlichen Seiten `index.html`.

Die Content-Migration ergänzt Home und ändert die bisherige Standardauswahl `dates` zu `home`; eine zwischenzeitlich anders gewählte Startseite wird nicht überschrieben. Sonstige Felder, Reihenfolge, Sichtbarkeit und unbekannte Root-/Seitenfelder bleiben erhalten. Residents bleiben deaktiviert. Alle vorhandenen Admin-Startseitenoptionen bleiben auswählbar. Kein Speicher-/Upload-/Berechtigungs-/Portal-Code wurde geändert.

Der Nutzer hat die in `C:/dev/Tille-homepage-abnahme-2026-12-08/ADMIN_SCOPE_PROPOSAL.md` konkret beschriebenen Ausnahmen ausdrücklich freigegeben. Exakter zusätzlicher Admin-Diff:

| Datei | Änderung |
| --- | --- |
| public/admin/js/features/site-navigation/site-navigation.js | Import `site-navigation-model.js` → `site-navigation-model.js?v=site-navigation-model-2` |
| public/admin/index.html | Navigation-Loader `admin-staging-1` → `admin-staging-2` |
| public/admin/js/core/event-image-only-save.js | `event-seo-2` → `event-seo-3` |
| public/admin/js/auto-github-load.js | `event-image-only-save-7` → `event-image-only-save-8` |
| public/admin/js/events-meta.js | dynamischer auto-github-load-Import `admin-public-renderer-2` → `admin-public-renderer-3` |
| public/admin/index.html | beide events-meta-/auto-github-load-Referenzen `admin-public-renderer-2` → `admin-public-renderer-3` |

Die funktionale Erweiterung entsteht allein durch das gemeinsam verwendete Navigationsmodell. Der Admin-Renderer und seine Save-/SHA-Prüflogik bleiben gleich. Ein echter Browser mit lokalem AdminStaging-Mock prüft neue/alte Auswahl, Aktivierungsschutz, Reihenfolge, unbekannte Felder und die Ablehnung eines konkurrierenden SHA. Sämtliche Schreibaufrufe dieses Tests bleiben im Arbeitsspeicher.

Öffentliche Cache-Kette: `site-navigation-11` → `site-navigation-model-2`; neue Homepage-Module/CSS beginnen bei Version 1. Event-Renderer `event-seo-3` einschließlich Node-Reexport. Sämtliche Code-Hüllen und generierten Content-Hüllen erhalten die neue Navigationsreferenz. Unveränderte JS-/CSS-Dateien werden nicht pauschal erhöht.

## Bild

Original: `C:/Users/pauls/Downloads/IMG_2078.jpg`, tatsächliches JPEG, 5184×3456, Orientierung 1, 3.681.369 Bytes. SHA-256 `eacaadee9951bd9ce941a8d8930f7bdf89bc071f56af25f219f7aa04511da3e4`; vor und nach Bearbeitung identisch.

Deterministische lokale Kopien über vorhandenes Windows System.Drawing, JPEG-Qualität 82, keine neue Dependency/Optimierungs-API:

| Code-Asset | Auflösung | Bytes |
| --- | --- | ---: |
| assets/images/homepage-wohnzimmer-540.jpg | 540×360 | 36.038 |
| assets/images/homepage-wohnzimmer-810.jpg | 810×540 | 73.471 |
| assets/images/homepage-wohnzimmer-1080.jpg | 1080×720 | 119.939 |

Originalproportion 3:2, ohne Beschnitt; Wohnzimmer-Schriftzug und Motiv bleiben auch bei 320 px vollständig sichtbar. width/height und aspect-ratio reservieren den Platz. srcset/sizes begrenzen mobile Downloads; bei DPR 1 wird die 36-KB-Datei geladen. Die Kopien enthalten keine EXIF-/GPS-/IPTC-Metadaten. Vollständige Metadaten-/Hashprüfung: externes `photo.json`.

## Upcoming Dates und News

Einzige Eventquelle ist der vorhandene öffentliche Store mit Manifest und Monatsdateien. Der aktuelle Kalendertag wird mit `Intl.DateTimeFormat` für Europe/Berlin bestimmt. Aktueller und folgende Manifestmonate werden chronologisch geladen, bis vier passende Events bekannt sind. Vergangene Monate werden nicht abgefragt. Laufende mehrtägige Events sind durch den vorhandenen Speichervertrag in jedem betroffenen Monat enthalten.

Auswahl: letzter Veranstaltungstag mindestens heute, Status nicht `archived`, Deduplizierung per bestehender effektiver Event-ID, Sortierung nach Startdatum, maximal vier. Es gibt keinen Titel-Filter. Farben/Datumsbereiche stammen aus event-presentation; Line-up und vorhandene Timetables aus dem Bestand. Optionale Bilder werden nur aus dem lokalen Event-Medienbaum verwendet, ohne erfundene Platzhalter. Fehlende/defekte Daten ergeben einen Fehlerzustand; ein erfolgreich leerer Bestand ergibt einen getrennten Leerzustand. Der Programm-Link bleibt immer verfügbar.

Am 08.12.2026: Proper Pull (11.12.), FJAAK // New Kids (12.12.), Last Bass Mess (18.12.), Leider 9 + Kosmos + Altinbas (19.12.). Bestandsauffälligkeit: `Webtest`, ID `fm-6500a8e8-a7b2-4c8a-9a07-a300f9ada8c9`, 20.02.2027, bleibt ausdrücklich unverändert und ungefiltert.

News ist ein kompakter Zugang zu `news.html`. Ziel und Weiterleitung zum ersten vorhandenen Artikel sind browsergeprüft. Keine strukturierte Zweitquelle, kein HTML-Scraping, kein WordPress-/Instagram-Import. Die zwei bekannten falschen Artikelanker der separaten `/news/`-Übersicht bleiben als Bestand offen.

## Content-Erhalt und Ownership

Frisch gebundener Content-Parent ist oben angegeben. Die Migration liest eine isolierte temporäre Git-Archivkopie außerhalb des Repositories und prüft jeden Quellblob sowie jeden Target-Bytebestand vor dem ersten Schreiben. Windows-CRLF-Konvertierung wird für das Archiv deaktiviert.

Ergebnis: 1.855 Dateien, davon 1.605 HTML-Dateien einschließlich 1.597 Eventseiten. 1.607 Änderungen: HTML-Navigationshüllen, Navigation-JSON, ein zusätzlicher Sitemap-Eintrag. 248 andere Dateien sind vollständig bytegleich, darunter alle Veranstaltungsdaten/Indizes, Medien und sonstigen Konfigurationen. Für jedes HTML bleibt der gesamte Bereich außerhalb der exakt begrenzten Navigation-/Rücklink-/Versionsreferenz bytegleich. Keine Event-Neugenerierung. `content-preservation.json` enthält Vorher-/Nachher-SHA-256 sowie redaktionelle Hashes für jede Datei.

`dates.html` ist **exakt** als CODE klassifiziert. Keine allgemeine HTML-Ausnahme. Neue Module, Styles und Fotoassets liegen im Code-Branch; generierte Seiten und Config/Sitemap im Content-Branch. About/History-Fallbacks behalten ihre explizite Ausnahme. `deployment-binding.mjs`, Push-Guard, Docker- und Nginx-Schutzregeln sind unverändert. Der reale Guard akzeptiert den gesamten Code-Diff; Content-Pfade werden separat gegen die bestehende Allowlist validiert.

## Sichere spätere Integration

1. Refs, laufende Writer/Deploys und beide Feature-HEADs neu binden. Neuere Daten erhalten, bei Drift gezielt neu prüfen.
2. **Code zuerst**: Neue Route/Parser sind verfügbar. Mit altem Content bleibt die bisherige Startseitenwahl Dates erhalten. Bei 1440/390/320 px geprüft.
3. **Content danach**: Home-Auswahl, direkte Dates-Links und Versionsreferenzen aktivieren die Homepage. Nur das gebundene Paar gilt als abgenommen.
4. Bei Rücknahme zuerst Content auf den kompatiblen vorherigen Stand, erst anschließend alten Code.

**Content zuerst ist unzulässig.** Dieser Mischstand wurde tatsächlich komponiert und im Browser geprüft: alter Parser kennt `home` nicht, `dates.html` liefert HTTP 404. Es wird keine unsichere Integration erzwungen. Keine der Integrationen oder Deploys wurde in diesem Auftrag ausgeführt.

## Prüfungen und Reproduktion

Alle Browser laufen in echtem lokalem Chrome über vorhandenes Playwright, bei 1440/390/320 px. Keine produktiven Testdaten, kein Feedbackversand. Fixtures werden ausschließlich als lokale Browserantworten bereitgestellt.

- Homepage-Harness: 22 Szenarien einschließlich Berlin-Jahreswechsel, laufendem Mehrtagesevent, Deduplikaten/Archiven, weniger als vier, leer/Fehler, alten Queries/Fragmenten, Refresh/History, Monatsdialog, Filter, Suche, Timetable und Admin-Mocks.
- Bestehender Navigationsharness: 29 Szenarien, erweitert um direkte Homepage und Dates. Logo, Scroll, Dropdown per Maus/Touch/Tastatur, Escape/Fokus/Viewportwechsel, reduzierte Bewegung, Monatsdialog-Layer, Gallery-Fixure, Config-Ausfall, Formwerterhalt.
- Bestehender Footerharness: 64 Szenarien auf sämtlichen Seitenfamilien; Contact-Karte, echte lokale Assets, Footer/Social-Ziele, Legal/404, Feedback ohne Absenden. Bestehende externe Resident-Embed-Requests werden abgefangen und separat protokolliert; neue Homepage hat keine Drittanbieterrequests.
- Gemischte Paare: neuer Code/alter Content erfolgreich; alter Code/neuer Content nachweislich blockiert.
- Breitsuite `node --test tests/*.test.mjs`: ein unveränderter Bestandsfehler in `tests/deploy-prod-workflow.test.mjs` erwartet `vps03`, während der unveränderte Workflow `containerhost01` nennt. Keine Änderung dieses Live-Bereichs. Windows-Zeilenenden wurden bei unveränderten Dateien auf Git-Blobbytes gebracht; Assertions bleiben bestehen. Die neue Dates-Importkette wird ausdrücklich am neuen Einstieg geprüft.
- CI ist die bestehende **Staging container smoke test**, ausschließlich PR/read-only, mit ergänzten Homepage-Tests. Sie bindet den aktuellen `content/staging`-SHA und prüft damit den Code-zuerst-Zwischenstand. Docker-Builds und beide HTTP-Sicherheitsmatrizen werden dort ausgeführt; lokal ist Docker nicht installiert. CI-Run und tatsächliches Paar stehen im abschließenden Bericht/PR.

Vollständige Befehle/Logs, Screenshots, Hashinventuren und Browserprotokolle liegen außerhalb des Repositories:

`C:/dev/Tille-homepage-abnahme-2026-12-08/`

```powershell
cd C:/dev/Tille-public-homepage
node --test tests/*.test.mjs
node --test tests/homepage-events.test.mjs tests/homepage-routing.test.mjs tests/homepage-shell.test.mjs tests/homepage-navigation.test.mjs
node --test tests/content-composition-workflow.test.mjs tests/event-multidate-storage.test.mjs tests/site-navigation.test.mjs tests/mobile-navigation.test.mjs
git diff --check
$env:PLAYWRIGHT_MODULE='C:/Users/pauls/AppData/Local/Temp/tille-staging-integration-20261207-3e4017d4d97c436093ba4367987fff69/browser-tools/node_modules/playwright'
node scripts/qa/public-homepage-browser.cjs http://127.0.0.1:4204 C:/dev/Tille-homepage-abnahme-2026-12-08/browser-final-1
node scripts/qa/public-navigation-browser.cjs http://127.0.0.1:4204 C:/dev/Tille-homepage-abnahme-2026-12-08/browser-final-2
node scripts/qa/public-footer-browser.cjs http://127.0.0.1:4204 C:/dev/Tille-homepage-abnahme-2026-12-08/browser-3
```

Exakter Start der bereits gebundenen Kandidatenvorschau (Port nur einmal belegen):

```powershell
python C:/dev/Tille-contact-footer-abnahme-2026-12-07/preview-server.py C:/Users/pauls/AppData/Local/Temp/tille-homepage-0c35f4ba95304bb7970bd2011aade332/candidate 4204
```

Homepage: `http://127.0.0.1:4204/` und `http://127.0.0.1:4204/index.html`.
Dates: `http://127.0.0.1:4204/dates.html` und `http://127.0.0.1:4204/dates.html?month=2026-12`.

Der neue Code bewahrt die vorhandene reduzierte Gestaltung, das Desktop-Raster, Logo, Schrift/Farben und gemeinsamen Footer. Keine Resident-Freischaltung, keine neue Dependency und kein weiterer UI-Auftrag.
