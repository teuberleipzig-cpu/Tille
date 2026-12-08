# UI-Paket 2: Contact-Karte und öffentliche Footer

## Umfang und gebundene Basen

Manueller Einzelauftrag: lokale Contact-Karte, Google-Maps-Adresslink und drei
Social-Links. Ausschließlich Featurebranches und Draft-PRs; kein Merge/Deploy.
Die bereitgestellte Projektfassung `AGENTS (1).md` wurde vollständig gelesen.

| Stand | SHA |
| --- | --- |
| Code-Basis `main` | `0ae5261c90e9bdfabeec1618f3b832c4251dda7d` |
| Content-Basis `content/staging` | `70283e45a116fb177f788de111a7e6af6708ddaa` |
| Unverändertes `content/live` | `959212c5ad09a7c999f8aa7ea8ec8bec38eccd2a` |
| Browsergeprüfte Implementierung | `ed887252cf23b6578aa85bf020bc8baec55f269f` |
| Content-Kandidat | `6660a4ccf6efc1f7f48cb79eabad59a244a36b60` |

Worktrees: `C:/dev/Tille-public-contact-footer` und
`C:/dev/Tille-public-contact-footer-content`. Haupt-Worktree und PR #123 bleiben
auf `codex/feedback-privacy-nextcloud`, `e46771a620bf7a7dbcf76523e019ab91f78ca907`.
Der abschließende Dokumentationscommit enthält keine Website-Änderung; die
PR-Beschreibung und der externe Abschlussbericht nennen seinen endgültigen SHA
und den Vergleich aller komponierten öffentlichen Git-Blobs.

## Ownership und technische Grenzen

`public/site/js/public-footer.js` liefert statische Footer-Strings und die
gemeinsamen Linkziele. Es verändert keinen DOM und startet keine Requests.
Event-, News- und Resident-Renderer verwenden dieselbe Komponente. Statische
Code-Seiten enthalten ihre vorgerenderten Links. Der Offline-Refresh verändert
nur den bestehenden Footer und `mobile-foundation-4` auf `mobile-foundation-5`.
Legal-Aktivklassen, Telefon, Mail und bestehende Anbieteradresse bleiben erhalten.

`contact.html` besitzt ausschließlich den neuen Kartenabschnitt;
`assets/contact-map.css` stylt `.contact-map` und `.contact-map-link`.
Die neuen Regeln in `assets/mobile-foundation.css` besitzen `.footer` und den
unteren Abstand der Legal-Shell. Navigation, Monatsdialog, Gallery, Formulare,
Tracking, Eventdaten und Portal-Logik wurden nicht umgebaut.

Der Adresslink enthält bewusst `style="line-height:1.8"`: Die bisherige geerbte
Desktop-Zeilenhöhe ließ seine klickbare Box mit der Telefonnummer in der nächsten
Zeile überlappen. Die lokale Angabe verhindert das auch im Zwischenstand aus
altem Code und neuem Content, ohne ein noch nicht vorhandenes CSS-Asset zu laden.
Die Social-Zeile erhält aus demselben Kompatibilitätsgrund ihren Abstand und ihre Zeilenhöhe inline. Das weitere Styling bleibt im vorhandenen gemeinsamen Stylesheet.

About/History behalten ihre bestehenden `codeFallback: true`-Regeln. WordPress
ersetzt weiterhin nur seine markierten Blöcke; künftige Seiten übernehmen den
Footer aus den Code-Templates. Alle generierten Bestandsseiten liegen ausschließlich
im Content-Featurebranch. Manifest, Deployment-Bindung und Push-Guard sind unverändert.

Die vollständige Code-Pfadklassifikation steht in
[contact-footer-paths.tsv](acceptance/contact-footer-paths.tsv).
Es gibt keine unbekannten Pfade und keine generierten Content-Outputs im Code-Diff
außer den bereits ausdrücklich erlaubten About-/History-Fallbacks.

## Karte: Herkunft, Geografie und Lizenz

Einmaliger kleiner [OSM-Rohdatenexport](https://api.openstreetmap.org/api/0.6/map?bbox=12.3980,51.3195,12.4045,51.3235)
vom 2026-12-07, SHA-256
`d32f1a628404913e9ca647acc01e532c2cb50a909058688a2c835f1b28047bcd`.
Die zunächst angefragten Overpass-Server lieferten Kapazitäts-/Datenbankfehler;
es wurden keine Daten aus ihren Fehlerantworten verwendet. Keine Tiles, keine
Google-Bilder, kein API-Key, keine neue Abhängigkeit und kein Backend.

`scripts/maps/extract-contact-map.py` extrahiert mit der Python-Standardbibliothek
273 tatsächliche OSM-Wege (Gebäude, Straßen, Wege, Tram). Account-Metadaten werden
nicht übernommen. `render-contact-map.mjs` rendert deterministisch eine lokale SVG
mit Nordpfeil, 100-m-Maßstab und einer an die Breite angepassten Projektion.
Geometrien werden nur projiziert und am Ausschnitt abgeschnitten. Die Typografie
verwendet Systemschriften. Es gibt keine erfundenen Straßen oder Routen.

Standortprüfung:

- [OSM-Adressgebäude 1423939532](https://www.openstreetmap.org/way/1423939532):
  Eggebrechtstraße 2. Der bisherige Google-Maps-Pin aus Contact,
  `51.3211129,12.4012488`, liegt innerhalb dieses Gebäudeumrisses; geometrisch getestet.
- [OSM-Clubpunkt 10742270743](https://www.openstreetmap.org/node/10742270743):
  gleiche Adresse, Club-Website, Telefonnummer und RA-ID 5913; Startdatum 2025-08-30.
  Er liegt bei `51.3214153,12.4010055`, rund 38 m nördlich des Gebäude-Pins.
  Die Karte markiert das Adressgebäude, keinen zugesicherten Eingang.
- Die [Location-Angabe](https://rausgegangen.de/locations/distillery/) bestätigt
  Eggebrechtstraße 2 an Halle 7/Alte Messe und grenzt den früheren Standort in der
  Kurt-Eisner-Straße ab. Dieser frühere Standort wird nicht dargestellt.

Geprüfte Primärbedingungen:
[OSM Copyright](https://www.openstreetmap.org/copyright),
[Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines),
[Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/),
[API Usage Policy](https://operations.osmfoundation.org/policies/api/),
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Die SVG ist ein lokal gerendertes Produced Work. Sichtbarer OSM-Credit steht in
der SVG und als lesbare, verlinkte Bildunterschrift außerhalb des Bildes. Die
vollständige verwendete Extraktdatenbank wird als `assets/maps/contact-map-data.json`
unter ODbL 1.0 mit ausgeliefert und direkt zum Download angeboten. `README.txt`
enthält Herkunft, Lizenzlink, Reproduktion und Hinweise auf Attribution,
Share-alike und Datenzugang bei Weiterverwendung (ODbL 4.4/4.6). Diese Dateien
müssen beim späteren Publizieren zusammen erhalten bleiben.

## Linkziele und Netzwerk

Contact und Footer nutzen identisch:
`https://www.google.com/maps/search/?api=1&query=Distillery%2C%20Eggebrechtstra%C3%9Fe%202%2C%2004103%20Leipzig`.
Das ist eine adressgebundene Maps-URL nach der
[offiziellen Google-Dokumentation](https://developers.google.com/maps/documentation/urls/get-started),
ohne API-Key und ohne die alten Trackingparameter. Sie sucht ausdrücklich den
Club an der neuen Adresse. Die Standortprüfung erfolgte unabhängig von einer
Google-Kartenansicht; die externe Google-Oberfläche wurde nicht automatisiert abgenommen.

Die drei Footer-Ziele sind exakt:

- `https://www.instagram.com/distillery_leipzig/`
- `https://ra.co/clubs/5913`
- `https://soundcloud.com/distillery-leipzig`

Alle neuen Links funktionieren ohne JavaScript; neue Tabs verwenden
`rel="noopener noreferrer"`. Auf Contact lösen die Karte und Footer vor einem
bewussten Klick keine Drittanbieter-Requests aus. Die bewussten Zielaufrufe wurden
im Browser vor dem Netzwerk abgefangen und URL-genau geprüft, einschließlich
Touch und Tastatur-Enter. Tracking bleibt deaktiviert.

Bestehender, abgegrenzter Befund: Die direkte alte Resident-Ansicht
`residents.html?resident=bigalke` versucht YouTube-/SoundCloud-Embeds und
Google-Favicons zu laden. Diese unveränderten Requests werden im neuen Harness
separat protokolliert und lokal beantwortet. Sie werden weder verschwiegen noch
als neue Footer-Requests gewertet. Residents bleiben in der Navigation deaktiviert.

## Eng begrenzte, ausdrücklich genehmigte Admin-Ausnahme

Nur folgende Cache-Referenzen ändern sich; keine Admin-Logik, Gestaltung,
Speicher-, Upload- oder Berechtigungsfunktion:

| Datei | Exakter Referenzwechsel |
| --- | --- |
| `public/admin/js/core/event-image-only-save.js` | `event-seo-1` → `event-seo-2` |
| `public/admin/js/auto-github-load.js` | `event-image-only-save-6` → `event-image-only-save-7` |
| `public/admin/js/events-meta.js` | `auto-github-load.js?v=admin-public-renderer-1` → `…-2` |
| `public/admin/index.html` | `events-meta.js` und `auto-github-load.js`: `admin-public-renderer-1` → `…-2` |

`events-meta.js` lädt `auto-github-load.js` selbst über `loadExtraExtension`.
Deshalb sind seine Lade-URL und seine eigene HTML-Referenz Teil der vollständigen
Cache-Kette. Die entsprechenden Admin-Regressionstests wurden mit ausgeführt.

## Content-Erhaltungsnachweis

Der Refresh arbeitete auf einer echten temporären Kopie der gebundenen Git-Blobs,
außerhalb aller Repositories. Windows-CRLF-Checkout-Artefakte wurden nicht als
Quelldaten verwendet. Für jede geänderte Datei ergibt die inverse Transformation
der beiden Footer-Ergänzungen und des CSS-Versionswerts wieder exakt den alten
Git-Blob-Hash. Zusätzlich werden vorher/nachher SHA-256-Werte protokolliert.

- 1.855 Content-Pfade, keine hinzugefügt/entfernt, keine Mode-Änderung.
- 1.605 HTML-Dateien geändert: 1.597 Events, drei News, drei Residents, About, History.
- 250 Dateien unverändert: sämtliche Daten, Medien, Navigation, Gallery und Sitemap.
- WordPress-Block About SHA-256:
  `c6007e1b678847163ee372480a5bd3ed2b4c66c53515d8da26b82999d36dad49`.
- WordPress-Block History SHA-256:
  `df96f205c495eb69791c0631db52e225062532e47991873a925c3fb3c1c5037d`.

Alle 1.616 öffentlichen HTML-Seiten mit Footer sind in der Komposition erfasst.
Der positive COPY-Bestand umfasst 2.067 Pfade einschließlich `sitemap.xml`;
Der bestehende Staging-Docker-Build entfernt diese Sitemap. Der bisherige HTTP-Bestand von 2.061
auslieferbaren Dateien wächst deshalb um genau fünf neue öffentliche Assets
auf 2.066, ohne Löschung bestehender Dateien.

## Prüfungen und Artefakte

Lokale Regressionen: 280/280 gezielte Tests, 634/634 Vertrags-/Integrationsprüfungen
und nach den Footer-Korrekturen 171/171 betroffene Tests. Dazu gehören die
Admin-Speicher-/UI-Regressionsprüfungen, WordPress-Mockverträge, FileMaker-Intake,
Content-Komposition, Deployment-Schutz, Webroot, SEO und öffentliche Navigation.
Keine produktiven Schreibtests und kein echtes Feedback. `git diff --check` ist sauber.

Reproduzierbare Kernbefehle (im Code-Worktree; Ausgaben außerhalb des Repositories):

```powershell
node --test tests/public-footer.test.mjs tests/event-seo.test.mjs tests/resident-seo.test.mjs tests/headless-wordpress-news.test.mjs
node --test tests/admin-event-image-only.test.mjs tests/admin-event-image-only-ui.test.mjs tests/admin-staging-ui.test.mjs tests/event-multidate-storage.test.mjs tests/public-webroot.test.mjs
node scripts/content/compose-site.mjs --environment staging --code-sha ed887252cf23b6578aa85bf020bc8baec55f269f --content-ref content/staging --content-sha 6660a4ccf6efc1f7f48cb79eabad59a244a36b60 --output ABSOLUTES_NEUES_TEMPVERZEICHNIS
# PLAYWRIGHT_MODULE zeigt auf die bereits vorhandene externe Playwright-Installation.
node scripts/qa/public-footer-browser.cjs http://127.0.0.1:4190 EXTERNES_SCREENSHOTVERZEICHNIS candidate
node scripts/qa/public-navigation-browser.cjs http://127.0.0.1:4190 EXTERNES_NAVIGATIONSSCREENSHOTVERZEICHNIS
```

Chrome 156.0.8078.81, echte Browserprozesse bei 1440/390/320 px:

| Komposition | Footer-/Contact-Szenarien | Unerwartete Netzwerk-/Konsolenfehler |
| --- | --- | --- |
| Neues Code-/Content-Paar | 64/64 PASS | 0 |
| Alter Code / neuer Content | 60/60 PASS | 0 |
| Neuer Code / alter Content | 60/60 PASS | 0 |

Der zusätzliche bestehende Navigationsharness besteht 29/29 Szenarien einschließlich
Logo, Sticky-Navigation, Scrollen/URL, reduzierter Bewegung, Escape/Fokus,
Desktop-/Mobilwechsel, Monatsdialog über dem Header, Gallery-Leerzustand und
lokaler Bilderansicht. Seine absichtlich simulierten 503-Antworten und beim
Seitenwechsel abgebrochenen Requests sind im Rohprotokoll getrennt erkennbar.
Der Footer-Harness kontrolliert alle genannten Seitentypen einschließlich
historischem Event, aktuellem FileMaker-Event, Resident-/Release-Footern,
Formularwerten, Fokus, Linkgeometrie und 15 abgefangenen bewussten Zielaufrufen.
Ein zusätzlicher 320-px-Test schaltet JavaScript vollständig ab.

Die lokale Standard-Python-Vorschau hatte unter paralleler Browserlast zwei
einzelne TCP-Verbindungsablehnungen. Mit einer lokalen Accept-Queue von 128 wurden
alle drei vollständigen Prüfprogramme ohne diese Fehler wiederholt. Keine
Änderung an Website oder Serverkonfiguration des Projekts war dafür nötig.

Der interne Pfadscan umfasst 33.927 lokale Referenzen und findet ausschließlich
die unten dokumentierten zwei bereits vorhandenen News-Artikelanker. Alle neuen
Assets und Footer-Ziele sind vorhanden; keine Referenz zeigt auf unveröffentlichte
Build-/Testskripte. Die Container-CI wird auf dem endgültigen PR-HEAD automatisch
ausgeführt. Sie komponiert das unveränderte Remote-`content/staging`, nicht den
Content-Featurebranch; das Kandidatenpaar ist durch die lokalen Prüfungen gebunden.

Alle PNGs, vollständigen Hashlisten und temporären Kompositionen liegen
außerhalb des Repositorys unter:
`C:/Users/pauls/AppData/Local/Temp/tille-contact-footer-cee9e8363de444f68de8e058c9881b38/`.
Die Abschlussbelege werden zusätzlich unter
`C:/dev/Tille-contact-footer-abnahme-2026-12-07/` gesammelt. Der abschließende
Bericht nennt PRs, CI und die endgültige Preview-URL.

## Spätere Integration und offene Punkte

Noch keine Integration beauftragt. Später: Remote-Refs/Writer neu prüfen, Content
SHA-gebunden integrieren, Tree-Gleichheit nachweisen, Container-CI mit integriertem
Content wiederholen, dann Code SHA-gebunden integrieren und dessen einzelnen
automatischen Staging-Deploy verfolgen. Beide Zwischenstände werden separat
komponiert und browserseitig geprüft. Bei inzwischen neueren Inhalten muss der
Refresh auf deren exakter neuer Basis wiederholt und erneut nachgewiesen werden.

Bestehender interner Linkbefund: `/news/index.html` verwendet `<base href="../">`,
aber die beiden Artikelanker verweisen auf `distillery-news-test/`. Dadurch
zeigen sie auf den nicht vorhandenen Root-Pfad `/distillery-news-test/`.
`/news.html` und der Artikel selbst funktionieren. Dieser in der Basis bereits
vorhandene Fehler liegt außerhalb der gemeinsamen Footer-Änderungen und wurde
nicht nebenbei repariert. Keine neuen internen Linkfehler durch dieses Paket.

Vor einer allgemeinen Veröffentlichung bleibt die Betreiberprüfung der externen
Links/Datenschutzhinweise und der dauerhaften Lizenz-/Datenbereitstellung nötig.
Dieser technische Bericht behauptet keine juristische Freigabe und ändert keinen
Datenschutztext. Die Karte ist eine statische Orientierung, keine aktuelle Route.
