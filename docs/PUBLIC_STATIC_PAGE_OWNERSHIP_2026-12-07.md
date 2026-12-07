# Ownership statischer öffentlicher Seiten

Dieser Fix ergänzt sieben **exakte CODE-Regeln** im bestehenden Manifest.
Er verändert keine öffentliche Website-Datei, keinen Content-Branch, keinen
Generator und keine Deployment-Schutzregel.

## Untersuchte Revisionen und Ursache

- Code-Merge #157: `0d25d673c8a38a6f99866d6910599443e038b218`
- Erster Parent / Push-Baseline: `6a87cb2ba06375cb8de9588025c2ce435dec6e07`
- Unverändertes `content/staging`: `70283e45a116fb177f788de111a7e6af6708ddaa`
- Unverändertes `content/live`: `959212c5ad09a7c999f8aa7ea8ec8bec38eccd2a`

Der vollständige Merge-Diff umfasst 76 Pfade, einschließlich Dokumentation und
binärer Browserbelege. [Alle Pfade mit Klassifikation und Guard-Entscheidung](acceptance/public-static-page-ownership-2026-12-07/historical-paths.tsv)
sind erfasst; `existing-CODE` bezeichnet die 61 bereits korrekt klassifizierten
Code-, Asset-, Test- und Dokumentationspfade.

`assertNoLegacyContentWrite()` prüft den vollständigen Push-Diff ohne Rename-
Erkennung. Unbekannte Pfade sowie Content ohne `codeFallback: true` werden
abgewiesen. Der historische Diff enthält **13 blockierende Pfade**: sieben
Klassifikationslücken und sechs tatsächliche generierte Content-Dateien.
Die Prüfung bricht beim ersten Pfad (`404.html`) ab und nennt deshalb im
Fehlertext nicht alle Ursachen.

| Gruppe | Pfade | Vorher → nachher | Entscheidung |
| --- | --- | --- | --- |
| A | `contact.html`, `feedback.html`, `feedback-thanks.html`, `datenschutz.html`, `impressum.html`, `404.html`, `resident-releases.html` | UNKNOWN → CODE | Exakte Regeln ergänzen |
| B | `about.html`, `history.html` | GENERATED → GENERATED, jeweils `codeFallback: true` | Bestehende Ausnahme unverändert |
| C | `news.html`, `news/index.html`, `news/distillery-news-test/index.html` | GENERATED → GENERATED, kein Fallback | Auf main weiterhin verboten |
| C | `residents/bigalke/index.html`, `residents/shuray-walle/index.html`, `residents/submod/index.html` | GENERATED → GENERATED, kein Fallback | Auf main weiterhin verboten |
| D | Keine zusätzlichen unbekannten Pfade im historischen Diff | Unbekannt bleibt verboten | Keine allgemeine HTML-Ausnahme |

Die sieben Ergänzungen machen den historischen Merge **nicht guard-konform**.
Auch mit dem korrigierten Manifest wird genau dieser Merge weiter abgewiesen;
die sechs Dateien aus Gruppe C bleiben blockierend. Der damalige automatische
[Lauf](https://github.com/teuberleipzig-cpu/Tille/actions/runs/47865641057)
und der anschließend ausdrücklich freigegebene manuelle
[Staging-Deploy](https://github.com/teuberleipzig-cpu/Tille/actions/runs/47875268524)
werden dadurch nicht umgedeutet.

## Nachweis der sieben Code-Ownerships

Alle sieben Pfade liegen außerhalb des Replacement-Scope, fehlen im gebundenen
Content-Inventar und werden bereits vor dem Fix aus dem Code-Snapshot übernommen.
`projectContent()` schließt sowohl UNKNOWN als auch CODE aus der Content-Projektion
aus. Die neue Klassifikation ändert somit die Schreibberechtigung auf main,
nicht die bisherigen Composer-Ausgabebytes. Docker übernimmt diese Root-HTML-
Dateien über seine bestehende positive Publish-Liste unverändert.

| Datei | Tatsächlicher Owner / Datenfluss |
| --- | --- |
| `contact.html` | Statische, im Repository gepflegte Kontaktseite; kein Generator-Ausgabepfad und kein WordPress-Page-Mapping |
| `feedback.html` | Im Repository gepflegte Formular-Shell mit browserseitiger Submit-Metadatenlogik; kein Content-Writer erzeugt diese Datei |
| `feedback-thanks.html` | Statische Rückkehrseite des Formulars; kein generierter Content |
| `datenschutz.html` | Im Repository gepflegte statische Seite; kein WordPress-Page-Mapping; Text bleibt unverändert |
| `impressum.html` | Im Repository gepflegte statische Seite; kein WordPress-Page-Mapping |
| `404.html` | Statische Fehlerseite für nginx; kein Content-Generator |
| `resident-releases.html` | Code-Shell mit eingebettetem Browser-Renderer und `fetch('public/residents/data/residents.json')`; das gelesene JSON bleibt MUTABLE, die generierten `residents/<id>/index.html` bleiben GENERATED |

Verifizierte Grenzen der Generatoren:

- `scripts/news/generate-news.mjs` erzeugt `news.html`, `news/index.html` und
  `news/<slug>/index.html`; `scripts/news/news-render.mjs` besitzt deren Shell.
- `scripts/residents/resident-seo.mjs` und `prepare-resident-seo.mjs` erzeugen
  `residents/<id>/index.html` und Sitemap-Anteile, nicht `resident-releases.html`.
- `public/site/js/event-seo.js` (reexportiert durch `scripts/events/event-seo.mjs`)
  erzeugt die Shell für `events/<id>/index.html`; Eventdaten bleiben Content.
- `scripts/wordpress-pages/contract.mjs` bindet exakt `about.html` und `history.html`.
  `staging-content.mjs` liest deren Templates aus dem unveränderlichen Code-Snapshot,
  `page-render.mjs` ersetzt die markierten WordPress-Blöcke. Der Composer verwendet
  Content, sobald vorhanden, und ausschließlich die expliziten Fallback-Templates
  bei fehlendem Content. Daran ändert dieser Fix nichts.

## Künftige Änderungen an generierten HTML-Shells

1. Renderer, Browsermodule, Styles und tatsächlich statische Code-Seiten im
   Code-Featurebranch ändern. Generierte News-/Event-/Resident-HTML-Dateien nicht
   als Nebeneffekt auf main committen. Auch reine Logo-/Asset-Versionsänderungen
   machen solche Outputs nicht zu Code.
2. Gegen einen gebundenen aktuellen Content-SHA in einer isolierten Komposition
   arbeiten. Die zuständigen Generatoren mit den erhaltenen aktuellen Inhalten
   ausführen; ausschließlich erlaubte Content-Ausgaben in einen separaten
   Content-Featurebranch übernehmen. Neuere Daten und fremde Sitemap-Familien
   vollständig erhalten und den Diff prüfen.
3. Beide Feature-SHAs zusammen komponieren und die betroffenen Funktionen prüfen.
   Nach einer zulässigen Content-Integration den Code-Container erneut gegen
   genau den integrierten Content-SHA prüfen; Ref-Bewegungen erneut bewerten.
4. Bei WordPress-Seiten bleibt die explizite Doppelrolle erhalten: Template auf
   main, daraus erzeugte veröffentlichte Seite im Content-Branch. Ein vorhandener
   Content-Stand überlagert das Template; dessen Änderung allein aktualisiert
   die veröffentlichte Seite nicht.

Dies ist eine Arbeitsregel für spätere separat autorisierte Pakete; dieser Fix
führt weder Generatoren gegen redaktionelle Quellen noch Content-Schreibzugriffe,
Merge oder Deployment aus.

## Regressionen und Abnahme

Die ergänzten Tests prüfen alle sieben exakten statischen Seiten: Änderungen auf
main erlaubt, auf beiden Content-Refs verboten, Bytes bei der Komposition erhalten
und Einschleusen über einen Content-Snapshot abgewiesen. Ähnliche unbekannte
HTML-Pfade bleiben verboten. Bestehende Tests prüfen Event-/News-/Resident-/Gallery-
Content, WordPress-Fallbacks, volle Push-Spannen, Force-Push-, Abstammungs- und
SHA-Schutz, Composition sowie HTTP-Sicherheitsgrenzen unverändert weiter.

```powershell
node --test tests/content-foundation.test.mjs tests/content-deployment.test.mjs tests/content-composition.test.mjs
node --test tests/content-bootstrap.test.mjs tests/content-composition-workflow.test.mjs tests/content-deployment-cli.test.mjs tests/content-deployment-e2e.test.mjs tests/content-deployment-workflow.test.mjs tests/staging-cutover-integration.test.mjs tests/staging-acceptance.test.mjs tests/public-webroot.test.mjs
node --test tests/wordpress-pages.test.mjs tests/wordpress-pages-content.test.mjs tests/wordpress-pages-pr.test.mjs tests/wordpress-pages-workflow.test.mjs tests/wordpress-news-sync.test.mjs tests/wordpress-staging-content.test.mjs tests/wordpress-staging-pr.test.mjs tests/headless-wordpress-news.test.mjs tests/news-seo.test.mjs
git diff --check
```

Die sieben neuen Klassifikationstests wurden vor dem Fix rot nachgewiesen.
Der bestehende Windows-Checkout mit `core.autocrlf=true` benötigt für die
LF-spezifischen Assertions in `wordpress-news-sync.test.mjs` die unveränderten
Git-Blob-Bytes von `.github/workflows/wordpress-news-sync.yml`; keine Assertion
und keine Workflow-Datei wurde im Commit geändert.

Der finale Feature-HEAD wird mit demselben Content-SHA wie die Basis in echte
temporäre Verzeichnisse außerhalb des Repositories komponiert. Verglichen werden
Pfadmenge und SHA-256 jeder tatsächlich auslieferbaren Datei nach der bestehenden
Docker-Publish-Liste, einschließlich der Staging-Transformation von robots/sitemap.
Der Draft-PR bindet Feature-SHA, Vergleichsergebnis und den bestehenden
`Staging container smoke test`: Container-Build, nginx und beide HTTP-Matrizen
laufen ausschließlich lokal im CI-Runner, ohne Registry-Push oder Server-Deploy.
