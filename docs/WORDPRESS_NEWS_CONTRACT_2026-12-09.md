# UI-Paket 4A: belegter News-Vertrag und Instagram-Vorschlag

Stand: 2026-12-09. Analyse und Linkfix; **keine Instagram-Implementierung**,
keine CMS-Änderung, kein Merge und kein Deployment. Der folgende Zielvertrag
ist ein Entwurf und benötigt eine ausdrückliche Bestätigung vor UI-Paket 4B.

## Tatsächlich geprüft

Die Repository-Variable `WORDPRESS_BASE_URL` wurde lesend über `gh variable get`
geprüft: `https://cms-test.distillery.de`. Das ist auch `url` und `home` des
öffentlichen REST-Index. Name: `Distillery CMS - TEST`, Zeitzone `Europe/Berlin`,
aktueller Offset 1. Keine Authentifizierung oder Umgehung eines Zugriffsschutzes.

Sechs GET-Abfragen, jeweils höchstens 10 Sekunden einschließlich Body, ohne
Redirects, lieferten HTTP 200: REST-Index, veröffentlichte Posts mit `_embed=1`,
Kategorien, Tags, Beitragstyp `post`, Medien. Pagination-Header bestätigen einen
Post, zwei Kategorien, null Tags und null öffentliche Medien. Kein Teilbestand
wurde als vollständiger Bestand ausgegeben. Die Medienabfrage war auf fünf,
die Post-Abfrage auf zehn Einträge begrenzt; diese Grenzen wurden nicht erreicht.

| Gegenstand | Beobachtung |
| --- | --- |
| Veröffentlichter Beitrag | ID 8, `distillery-news-test`, Status `publish` |
| Kategorie | ID 1, Slug `allgemein`, Name Allgemein, Anzahl 0 |
| Kategorie | ID 3, Slug `club-news`, Name Club News, Anzahl 1; dem Beitrag zugeordnet |
| Tags | Keine |
| Beitragsbild | `featured_media: 0`; kein eingebettetes Bild im aktuellen Beitrag |
| Datum | `date: 2026-08-21T23:39:26`, `date_gmt: 2026-08-21T21:39:26` |
| Änderung | Entsprechende lokale und GMT-Felder vorhanden |
| Öffentliches Meta | Nur `meta.footnotes: ""`; auch das veröffentlichte Routenschema nennt nur `footnotes` |
| Instagram-Kennung / Original-URL | Weder passende Kategorie noch spezifisches REST-/Meta-Feld nachgewiesen |

Nachgewiesene Post-Felder: `id`, `date`, `date_gmt`, `guid`, `modified`,
`modified_gmt`, `slug`, `status`, `type`, `link`, `title`, `content`, `excerpt`,
`author`, `featured_media`, `comment_status`, `ping_status`, `sticky`, `template`,
`format`, `meta`, `categories`, `tags`, `class_list`, `_links`, `_embedded`.
`title`, `content` und `excerpt` enthalten `rendered`; eingebettet sind Autor
und Kategorie samt ID, Slug und Namen. `link` und `guid.rendered` bezeichnen den
WordPress-Beitrag, **nicht** das Instagram-Original.

Das öffentliche Routenschema bietet `featured_media` für Posts und `alt_text`
für Medien. Der bestehende Client unterstützt eingebettetes
`wp:featuredmedia[0].source_url` und `alt_text`; lokale Fixtures belegen den
Renderer. Mangels realem Bild sind ein aktueller erfolgreicher Upload, konkrete
Bildgrößen und tatsächlicher Alt-Text nicht empirisch geprüft. Der angemeldete
Editor, Rollen, Theme-Unterstützung, Plugin-Liste und eventuell intern vorhandene,
nicht öffentlich freigegebene Felder wurden nicht eingesehen. Aus öffentlichen
REST-Namespaces wird keine vollständige Plugin-Inventur abgeleitet.

Belege außerhalb des Repositories:
`C:/dev/Tille-news-contract-linkfix-abnahme-2026-12-09/cms-configuration.json`
und `cms-rest-evidence.json`. Die Rohantworten stammen ausschließlich aus der
öffentlichen API. Keine Zugangsdaten wurden verwendet oder gespeichert.

## Bestehender Import- und Veröffentlichungsvertrag

`wordpress-client.mjs` liest ausschließlich veröffentlichte Posts mit `_embed=1`,
bis zu 100 pro Seite und höchstens 20 Seiten. Sein vorhandener 10-Sekunden-Timer
endet nach Empfang der Response-Header; die neue Analyseabfrage oben begrenzt
zusätzlich den Body. Diese bestehende Client-Eigenschaft wurde nicht verändert.

`news-model.mjs` normalisiert `sourceId`, `slug`, `status`, `title`, `excerpt`,
`contentHtml`, `publishedAt`, `modifiedAt`, `featuredImage`, `categories`, `tags`.
Die beiden Taxonomie-Arrays enthalten derzeit **Namen**, keine stabilen IDs/Slugs.
Ein zukünftiger Instagram-Marker muss daher ausdrücklich aus der Roh-Taxonomie
übernommen werden; ein Vergleich mit dem Anzeigenamen wäre kein stabiler Vertrag.
Der derzeitige Sortierschlüssel ist das lokale `date`-Feld absteigend, dann Slug
und ID. Slugs müssen `^[a-z0-9]+(?:-[a-z0-9]+)*$` erfüllen. Doppelte IDs/Slugs
brechen ab. Auszug: maximal 180 Zeichen, sonst Textableitung aus bereinigtem HTML.

`html-sanitize.mjs` entfernt aktive Inhalte, unter anderem Skripte und Iframes.
WordPress-Systemlinks und Links zum CMS-Ursprung werden entfernt; externe sichere
HTTP(S)-Bilder bleiben zulässig. Keine Instagram-Linkerkennung ist vorhanden.

Der aktuelle `wordpress-news-sync.yml` ist ausschließlich manuell auslösbar,
mit explizitem `environment` und `mode`. Nur Staging ist aktiviert. `validate-only`
schreibt keinen Content. `sync-pr` erstellt/aktualisiert nur einen kontrollierten
Draft auf `automation/wordpress-news/staging` gegen `content/staging`, gebunden an
aktuellen main-Code und Content-SHA, mit wiederholter Ref-Kontrolle. Es gibt keinen
Zeitplan, Webhook, automatischen Merge oder Deploy. Nach Review sind Content-Merge
und SHA-gebundener Staging-Deploy getrennte, ausdrücklich zu autorisierende Schritte.

`staging-content.mjs` komponiert isoliert, prüft News-Allowlist und nicht zu News
gehörige Sitemap-Blöcke; unveränderte Content-Blobs bleiben erhalten.
`staging-pr.mjs`/`staging-publish.mjs` prüfen Draft-Eigentümerschaft und vollständige
Dateilisten. Der alte Branch `automation/wordpress-news-sync` existiert noch
(HEAD `118ffe2cc12bd23bc09f3cc841b7735cfceab036`), hat aber keinen offenen PR.
Der neue News-Automation-Branch existierte beim Preflight nicht. Der getrennte
Pages-Branch `automation/wordpress-pages/staging` blieb unberührt.

Einige ältere Absätze in `HEADLESS_WORDPRESS_NEWS.md`/`CONTENT_OWNERS.md` beschreiben
noch den früheren main-basierten Ablauf. Maßgeblich ist die oben gelesene aktuelle
Implementierung, nicht eine stillschweigende Übernahme dieser alten Beschreibung.

## Vorgeschlagener Instagram-Vertrag — noch nicht vorhanden

Normale WordPress-Posts bleiben die einzige redaktionelle Quelle. Vorschlag:

| Eingabe | Verbindlicher zukünftiger Vertrag |
| --- | --- |
| Kennzeichnung | Neue Kategorie mit vereinbartem Slug `instagram`; tatsächliche ID erst nach separater CMS-Einrichtung erfassen. ID und Slug gemeinsam prüfen, fehlende/mehrdeutige Zuordnung abbrechen. |
| Original-URL | Neues einzelnes String-Meta `distillery_instagram_url`, REST-Pfad `meta.distillery_instagram_url`; klar beschriftet „Instagram-Original-URL“. Name ist ein Vorschlag. |
| Titel | Gewöhnlicher Pflicht-Titel, ohne HTML im normalisierten Titel |
| Kurztext | Bewusst gepflegter WordPress-Auszug; bestehendes 180-Zeichen-Limit übernehmen. Beitragsinhalt bleibt redaktionell verfügbar, wird nicht nach URLs durchsucht. |
| Bild | Ein WordPress-Beitragsbild samt verständlichem Alt-Text, keine Instagram-CDN-URL |
| Datum | WordPress-Veröffentlichung, keine Behauptung über das ursprüngliche Instagram-Datum |
| Status | Nur `publish`; Entwürfe/private Posts bleiben ausgeschlossen |

Eine Kategorie plus ein explizites URL-Feld reichen für die Unterscheidung aus;
kein neuer Beitragstyp und keine Instagram-API sind nötig. Ein URL-Wert ohne
Instagram-Kategorie ist als Konfigurationsfehler sichtbar zu melden, nicht als
implizite Kennzeichnung zu interpretieren. Zusätzliche gewöhnliche Kategorien
dürfen bestehen bleiben.

Minimaler technischer Weg nach separater Freigabe: das einzelne Feld auf dem Typ
`post` mit `register_post_meta` registrieren (`type: string`, `single: true`,
`show_in_rest` mit eindeutigem String-Schema), passende Sanitisierung/Validierung
und Schreibrechte nur für Bearbeiter des Beitrags. `custom-fields`-Unterstützung
und ein verständliches Editor-Feld müssen im tatsächlich verwendeten Editor
geprüft werden. Registrierung allein garantiert keine brauchbare Eingabeoberfläche.
Eine bestehende, versionierte CMS-Erweiterung wäre der Ort; deren Existenz ist
nicht belegt. Falls sie fehlt, braucht eine kleine CMS-Erweiterung einen eigenen
Auftrag. Kein Plugin wurde installiert oder als notwendig/vorhanden unterstellt.
Nur dieses öffentliche Meta darf exponiert werden, keine pauschale Meta-Freigabe.
Siehe [WordPress Meta-Registrierung](https://developer.wordpress.org/reference/functions/register_post_meta/)
und [REST-Erweiterungsvertrag](https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/).

### Validierung und Fehlerfälle

- Nur absolute HTTPS-URLs mit exaktem Host `www.instagram.com` oder `instagram.com`,
  ohne Credentials, fremden Port, Backslashes, Steuerzeichen oder kodierte Pfadtrenner.
  Pfad ausschließlich `/p/<shortcode>/`, `/reel/<shortcode>/` oder `/tv/<shortcode>/`;
  Shortcode aus ASCII-Buchstaben, Ziffern, `_` und `-`, Groß-/Kleinschreibung erhalten.
  Keine Profile, Stories, Explore-, Share-/Redirect- oder Shortener-URLs.
- Einheitlich `https://www.instagram.com/<typ>/<shortcode>/` speichern. Query und
  Fragment nach erfolgreicher Host-/Pfadprüfung ausdrücklich als Trackingzusätze
  entfernen; das normalisierte Ziel in der redaktionellen Vorschau anzeigen.
  Keine URL per Request verfolgen oder „auflösen“; Erreichbarkeit/Privatstatus des
  Instagram-Posts bleibt eine redaktionelle Prüfung.
- Fehlende/ungültige URL bei markiertem Post: klare Meldung mit WordPress-ID/Slug,
  gesamte geplante Veröffentlichung abbrechen, bisherigen öffentlichen Bestand
  beibehalten. Kein stiller Ausschluss, kein Ersatzlink und kein gewöhnlicher Artikel
  als versteckter Fallback.
- Fehlendes Bild oder Alt-Text bei markiertem Post: gleiches kontrolliertes Abbrechen;
  kein erfundenes Platzhalterbild. Gewöhnliche News dürfen weiterhin ohne Bild erscheinen.
- Vorhandene ID-/Slug-Duplikatprüfung erhalten. Zusätzlich gleiche normalisierte
  Instagram-URL als Fehler melden. Gleicher Shortcode unter verschiedenen Typ-Pfaden
  verlangt redaktionelle Klärung; keine automatische Löschung oder Zusammenführung.
- Gemischte Übersicht: normale News behalten interne Artikelziele und sämtliche
  Canonicals/NewsArticle-Daten. Instagram-Titel/Bild/„Zu Instagram“ verweisen eindeutig
  extern; kein Embed/SDK, keine Verbindung zu Instagram vor einem bewussten Klick.
  Bei neuem Tab `noopener noreferrer`, zusätzlich `referrerpolicy="no-referrer"`.
- Chronologie: intern einen eindeutigen Zeitwert aus `date_gmt` verwenden, sichtbaren
  Kalendertag in Europe/Berlin. Den bisherigen SEO-Inhalt gewöhnlicher Artikel nicht
  nebenbei ändern. Gemischte Reihenfolge samt Sommer-/Winterzeit in der Folgephase testen.
- Für **neue** Instagram-Einträge keine zusätzliche lokale Artikelseite, kein
  NewsArticle-JSON-LD und kein Artikel-Sitemap-Eintrag; Newsübersicht bleibt vorhanden.
  Bereits veröffentlichte gewöhnliche Artikel nicht durch Umkategorisierung still
  entfernen. Eine solche Umwandlung braucht eine gesonderte URL-/Bestandsmigration.

## Bildabrufe und Datenschutz — technischer Befund

Aktuell werden `source_url` des WordPress-Beitragsbilds und erlaubte Inline-Bilder
direkt in öffentliche HTML-`img` übernommen. Es gibt kein Media-Mirroring, keine
explizite Freigabeklick-Schranke und keine Host-Allowlist für diese Bilder. Bei einem
bildhaltigen Artikel/Teaser kann der Browser deshalb den externen Bildhost schon
beim Seitenaufruf kontaktieren. Der aktuelle echte Testartikel ist bildlos.
Eingebettete Autoren-/Gravatar-URLs werden vom Modell verworfen und nicht gerendert.

Auch ein manuell nach WordPress hochgeladenes Instagram-Motiv kann daher einen
CMS-Bildabruf verursachen; „kein Instagram-Request“ bedeutet nicht „keine externen
Requests“. Bevorzugte spätere Lösung: kontrollierte lokale Bildkopien mit eigenem
Ownership-/Sync-Vertrag. Das ist noch nicht implementiert und bedarf separater
Freigabe. Alternativ muss die bewusste Nutzung des CMS als Bildhost bestätigt werden.
Bildrechte, Personenbezug und die rechtliche Bewertung bleiben redaktionell zu klären.
Kein direkter Instagram-/CDN-Abruf, Scraping oder automatischer Post-Import ist vorgesehen.

## Redaktioneller Ablauf — Entwurf nach Einrichtung und Freigabe

1. Einen gewöhnlichen Beitrag als Entwurf anlegen, Titel und kurzen Auszug schreiben.
2. Die vereinbarte Instagram-Kategorie wählen; Original-URL in das beschriftete Feld kopieren.
3. Ein rechtmäßig verfügbares Motiv in WordPress hochladen, als Beitragsbild wählen,
   Alt-Text setzen. Keine Instagram-URL in ein Bildfeld kopieren.
4. Normalisiertes Instagram-Ziel, Kurztext, Bild und Veröffentlichungsdatum kontrollieren.
5. In WordPress veröffentlichen. Das allein veröffentlicht noch nichts auf Distillery-Staging.
6. Kontrollierten Staging-News-Sync zunächst mit `validate-only` prüfen, anschließend
   `sync-pr`; Draft-Diff redaktionell/technisch prüfen. Merge und Deploy bleiben getrennt.

Offen sind Bestätigung von Kategorie/Meta-Name, Einrichtung durch einen CMS-Verantwortlichen,
Editor-/Rollenprüfung, Bildauslieferung, Fehlerpolitik und Behandlung künftiger
Umkategorisierungen. Ein geeigneter **bestehender** Instagram-Datenvertrag ist nicht
nachgewiesen; diese Lücke wird durch den Linkfix nicht geschlossen.

## Gestalterische Referenz

[Pfeffi Presse / Newsfeed-Archiv](https://www.pfeffi.de/presse/#news) zeigt öffentlich
datierte Motive, kurze Texte und „Zu Instagram“-Links. Das ist eine brauchbare
redaktionelle Orientierung. Aus der sichtbaren Seite wurde weder ein WordPress-
Feldschema noch ein Import-/Plugin-Verfahren abgeleitet oder übernommen.
