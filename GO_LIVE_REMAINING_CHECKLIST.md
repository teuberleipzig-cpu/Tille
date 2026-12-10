# Distillery — Remaining Go-Live Checklist

Aktualisierung: 2026-12-10, LEGAL-P1. Diese aktive Liste trennt den heutigen Projektstatus von der historischen [P3-Prüfgrundlage](docs/PRELIVE_P3_FINAL_AUDIT.md).
Diese Checkliste ersetzt den alten Juni-Arbeitsstand; sie erteilt keine Veröffentlichungsfreigabe.

## Aktueller Ausgangsstand vor LEGAL-P1 (2026-12-10)

- main: `a3107fd3fee79f9be6304335d52d86a105e11cbb`, Tree `2776b1d11e92212c548905604268c227c7852ef9`.
- content/staging: `9951f6661193c6b1e8b0e09866dabd5bb3ce5d8d`, Tree `610c3ed2487c03d930ef90ad65b9b8dc2ab43ddb`.
- content/live: `959212c5ad09a7c999f8aa7ea8ec8bec38eccd2a`, unverändert.
- [Letzter erfolgreicher Staging-Deploy 48527955308](https://github.com/teuberleipzig-cpu/Tille/actions/runs/48527955308) auf diesem Code-/Content-Paar. Registry-Digest: `sha256:f857a71d22cc8f356e56a68634b09534eb07cc80f627d3fcdeb126f2f559f876`.
- [Letzte Container-CI 48317966667, Attempt 2](https://github.com/teuberleipzig-cpu/Tille/actions/runs/48317966667/attempts/2): 1.275 PASS, 0 FAIL, 0 SKIP; Code-Feature `33f1c2d4a2b5ea6e0312c12cbf9bcd217284af25` (Tree-identisch zu main), aktueller Content-SHA oben.
- Globaler Fahrplan bleibt **Step 3/6 – Rechtliches finalisieren**; UI-Fortschritt **8/9**. UI4B (automatische Instagram-News-Integration) ist ausdrücklich zurückgestellt.
- Kein allgemeiner Livegang autorisiert. LEGAL-P1 bereitet ausschließlich einen neuen Code-Draft vor; kein Merge oder Deployment und keine rechtliche Freigabe.

## Integrierte Pakete und vorhandene Abnahmen

- [x] P3/P4 integriert: PRs [#119](https://github.com/teuberleipzig-cpu/Tille/pull/119), [#120](https://github.com/teuberleipzig-cpu/Tille/pull/120), [#121](https://github.com/teuberleipzig-cpu/Tille/pull/121), [#122](https://github.com/teuberleipzig-cpu/Tille/pull/122); WordPress About/History auf Staging. Keine pauschale redaktionelle/rechtliche Freigabe.
- [x] UI1 Navigation abgeschlossen: PRs [#157](https://github.com/teuberleipzig-cpu/Tille/pull/157)/[#156](https://github.com/teuberleipzig-cpu/Tille/pull/156); [Browserabnahme](docs/PUBLIC_NAVIGATION_BROWSER_ACCEPTANCE_2026-11-28.md).
- [x] Ownership-Fix [#159](https://github.com/teuberleipzig-cpu/Tille/pull/159) abgeschlossen; Code-/Content-Schutzregeln bleiben verbindlich.
- [x] UI2 Contact und Footer abgeschlossen: PRs [#161](https://github.com/teuberleipzig-cpu/Tille/pull/161)/[#160](https://github.com/teuberleipzig-cpu/Tille/pull/160); [technischer Bericht](docs/PUBLIC_CONTACT_FOOTER_2026-12-07.md), spätere Staging-Abnahme vom 2026-12-08.
- [x] UI3 Homepage abgeschlossen: PRs [#163](https://github.com/teuberleipzig-cpu/Tille/pull/163)/[#162](https://github.com/teuberleipzig-cpu/Tille/pull/162); [lokale Abnahme](docs/PUBLIC_HOMEPAGE_ACCEPTANCE_2026-12-08.md), finale Staging-Abnahme vom 2026-12-09.
- [x] UI4A News-Linkfix abgeschlossen: PRs [#164](https://github.com/teuberleipzig-cpu/Tille/pull/164)/[#165](https://github.com/teuberleipzig-cpu/Tille/pull/165), finale Staging-Abnahme vom 2026-12-10: 2.076 öffentliche Quellen / 2.075 HTTP-Dateien hashgleich, 18/18 gezielte Browserfälle; Deploy und Paar-CI oben.

Die zugehörigen externen Staging-Belege liegen unter `C:/dev/Tille-staging-abnahme-2026-12-07`, `C:/dev/Tille-ownership-merge-abnahme-2026-12-07`, `C:/dev/Tille-contact-footer-staging-abnahme-2026-12-08`, `C:/dev/Tille-homepage-final-staging-abnahme-2026-12-09` und `C:/dev/Tille-news-linkfix-staging-abnahme-2026-12-10`. Die verlinkten Implementierungsberichte behalten ihren damaligen Draft-Status als historische Evidenz. Dies sind vorhandene Abnahmen, keine in LEGAL-P1 neu ausgeführten Tests.

## Historischer P3-Snapshot (2026-10-08; kein aktueller Stand)

- main: `292af3767d1037ddd823908d237ec0db738f6b82` (P2 / PR #118).
- content/staging: `2b907632c17dfbeefce4fce4f70d6e63e9e9134b`.
- content/live: `959212c5ad09a7c999f8aa7ea8ec8bec38eccd2a`.
- Staging: https://www-test.distillery.de/ — Deploy `37750519074` erfolgreich inklusive Remote-Verify.
- Zum damaligen Prüfzeitpunkt waren P3-Fixes noch Featurebranch-Code; dieser Veröffentlichungsstatus ist durch die Integration oben überholt.

## CODE DONE / technische Nachweise aus P3 vom 2026-10-08

- [x] C1–C4-Verträge für dates[], Kategorien, Tags, kombinierte Filter und Timetable implementiert und getestet.
- [x] Staging HTTPS, noindex-Header, Disallow / und Sitemap-404 geprüft.
- [x] Positive Docker-Webroot-Grenze: interne Repositorydateien ausgeschlossen.
- [x] Öffentliche Seiten Desktop/Mobile read-only geprüft; kein TEST-BUILD-Badge.
- [x] Feedbackziel `distillery.feedback@gmail.com`; same-origin Thanks-Redirect.
- [x] Tracking deaktiviert; keine Trackingaktivierung für Launch nötig.
- [x] Event-/Resident-SEO und Sitemap-Konsistenz geprüft.
- [x] P3: Admin-Renderer-Import aus gesperrtem scripts/-Pfad in öffentlichen Shared-Modulpfad verlegt; Server-Wrapper bleibt kompatibel.
- [x] P3: Legacy event.html Legal-Footer an aktuellen Websitevertrag angeglichen.
- [x] P3: aktuelle Statusdokumentation und historische Abgrenzung korrigiert.

## P0 — BRAUCHT PHILLIP / USER / EXTERNAL/LEGAL

- [ ] Anbieter-/Adress-/Vertretungsangaben, Datenschutz und Medienrechte verbindlich abnehmen.
- [ ] Serverlog-Felder, Aufbewahrung, Zugriff, Hosting/Empfänger und reale Drittanbieter-Datenflüsse bestätigen.
- [ ] Live-Ziel, DNS/TLS, Redirects, Code-/Content-Paar, Writerpause, Rollback und explizite Cutoverfreigabe festlegen.
- [ ] Nach später autorisiertem Cutover echte Live-Abnahme durchführen. LEGAL-P1 veröffentlicht nichts.
- [ ] Aktive [Legal-/Privacy-Prüfliste](LEGAL_PRIVACY_REVIEW_INFO_NEEDED.md) einschließlich vollständigem Feedbackweg, lokaler OSM-Karte/Lizenz/Attribution, externer Links, vorhandener Embeds und CMS-Bildladeverhalten fachlich/rechtlich abschließen.
- [ ] GitHub Pages ist nach bisherigem Stand weiterhin aktiviert; Abschaltung und Umgang mit alten URLs separat vor Live entscheiden und abnehmen, nicht in LEGAL-P1.

## P1 — vor Launch abnehmen

- [x] P3 integriert und auf Staging veröffentlicht. Spätere UI-Abnahmen belegen öffentliche Footer; eine authentifizierte Admin-Abnahme folgt daraus nicht automatisch.
- [ ] Gezielte Remote-Abnahme des Admin-Imports belegen, soweit nicht separat dokumentiert; bestehende authentifizierte Admin-Gates bleiben offen.
- [x] FileMaker: Anlegen und Löschen, idempotente Verarbeitung und tatsächliche Bestandsänderung sind im bisherigen Projektstand nachgewiesen (im LEGAL-P1-Auftrag erneut bestätigt). Keine neuen FileMaker-Tests in diesem Patch.
- [ ] STEFFEN: spezifische echte FileMaker-Tests für Mehrtage/dates[], Tags, Timetable, Kombinationen und Bild-Erhalt bei Updates weiterhin belegen. Vorhandener Anlegen-/Löschen-/Update-Nachweis ersetzt keine Abnahme jedes Feldvertrags; gezieltes Clear und freigegebenes Cleanup bleiben, soweit nicht gesondert belegt, offen.
- [ ] STEFFEN/USER: Testevents, mögliche RA-/FM-Dubletten und Platzhalter-Lineups fachlich entscheiden; keine automatische Datenbereinigung.
- [ ] USER: Vollständigen aktuellen Feedback-E2E Browser → FormSubmit → distillery.feedback@gmail.com → Google Apps Script → Nextcloud Deck separat autorisieren und abnehmen. Frühere accountseitige Nutzerbestätigung ersetzt diesen Nachweis nicht.
- [ ] USER/PHILLIP: authentifizierte Admin-Save-, Media-, Reload-, Konflikt- und Berechtigungs-E2Es separat freigeben und belegen; Portal-Gates siehe Zurückstellung unten.
- [ ] Direkte alte Resident-Routen vollständig abschalten beziehungsweise für den ersten Livegang verbindlich behandeln. Deaktivierte Navigation und LOCKED Access allein belegen keine vollständige Abschaltung; bestehende Embeds bleiben relevant.

## POST-LIVE / kein aktueller Featureauftrag

- Historischer P3/C2-Befund: Suchfeld verlor beim Desktop→Mobile-Wechsel Fokus ohne Textverlust. UI1 hat später den Navigationsfokus über Breakpointwechsel korrigiert und abgenommen ([UI1-Bericht](docs/PUBLIC_NAVIGATION_BROWSER_ACCEPTANCE_2026-11-28.md)). Der alte Suchfeldfall ist ein anderer DOM-Scope; daraus folgt weder ein aktueller Fehlernachweis noch eine pauschale Erledigung dieses speziellen Falls. Kein neuer Suchfeld-Test in LEGAL-P1; historische Evidenz entsprechend eingeordnet.
- Admin-Desktopoberfläche hat auf 390px bestehenden Overflow; kein öffentlicher Mobile-Layoutfehler.
- Windows-CRLF-empfindliche historische Tests: gegen LF-Gitobjekte grün, nicht blind repariert.
- Zusätzliche Legacy-event.html-Social-Metadaten, Social-Preview-Optimierung und SEO-Kampagnen.
- WordPress About/History sind integriert; DE/EN und weitere Produktpakete benötigen separate Aufträge.
- Residents und Resident Portal bleiben bis zum ersten Update nach dem ersten allgemeinen Livegang zurückgestellt; Access bleibt LOCKED. Vor Freischaltung weiterhin offen: authentifizierte Portal-Save-/Media-/Reload-/Konflikt-/Berechtigungs-E2Es, fachliche Inhalte und SUBMOD-Bookingziel `mailto:main` (keine Adresse erfinden). Die Behandlung direkter Alt-Routen bleibt ein separates Gate oben.
- UI4B bleibt zurückgestellt; kein automatischer Instagram-Import oder neues Rendering beauftragt.
- Event-CSV, Trackingbackend/-Dashboard und globale Tagverwaltung sind KEINE Launchpflicht.

## Keine falschen Erledigt-Meldungen

Historischer P3-Bestandsscan vom 2026-10-08: 1.568 eindeutige Staging-Events; damals 0 eigene dates[]-, tags- und timetable-Felder. Kein erneuter Bestandsscan in LEGAL-P1.
Code-/Fixturetests ersetzen deshalb keinen echten FileMaker-E2E.
WordPress validate-only war in P3 read-only erfolgreich; damals keine Veröffentlichung getestet. Die späteren P4-/UI-Integrationen sind oben getrennt belegt.
Keine echten Saves, Feedbacksubmission, Contentwrites, Livewrites oder Deployments in P3.

Feedback: Laut früherer Nutzerbestätigung funktionieren accountseitige Verarbeitung und Nextcloud-Deck-Kartenerstellung samt Label-/Datumsverarbeitung. Der aktuelle vollständige externe E2E sowie rechtliche/organisatorische Entscheidungen bleiben offen. Eine Kartenfälligkeit von 14 Tagen ist keine Lösch- oder Aufbewahrungsfrist. Fachliche Fortschreibung des alten Drafts #123 auf aktuelle Basis; #123 und der ausgeschlossene Trello-API-PR #12 bleiben unangetastet.

**Empfehlung: NOT READY für Live**, bis die oben zugeordneten Freigabe-/Abnahmegates geschlossen sind.
