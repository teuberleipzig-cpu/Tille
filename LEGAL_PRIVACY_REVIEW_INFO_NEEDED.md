# Legal / Privacy Review Info Needed

Diese Datei sammelt offene Informationen für Impressum, Datenschutz und Feedback-Formular vor dem echten Go-Live. Sie enthält keine Rechtsberatung und ersetzt keine finale fachliche/rechtliche Prüfung.

Faktenabgleich: 2026-12-10, LEGAL-P1 auf main `a3107fd3fee79f9be6304335d52d86a105e11cbb`, content/staging `9951f6661193c6b1e8b0e09866dabd5bb3ce5d8d`. Historischer fachlicher Vorgänger: [Draft-PR #123](https://github.com/teuberleipzig-cpu/Tille/pull/123). Aktueller Projektstatus: [Go-Live-Checkliste](GO_LIVE_REMAINING_CHECKLIST.md). Keine neue externe Zustellprüfung und keine rechtliche Freigabe.

## Impressum

Aktueller Stand in `impressum.html`:

- Anbieter: `Distillery`
- Name: `Steffen Kache`
- Anbieteradresse: `Parkstraße 12, 04288 Leipzig, Germany`
- Steuerangaben vorhanden
- Club-Kontakt: `Distillery Leipzig, Eggebrechtstraße 2, 04103 Leipzig`
- Telefon: `+49 341 35597400`
- Email: `club@distillery.de`

Vor LIVE zu bestätigen:

- [ ] Ist `Distillery` die korrekte Anbieterbezeichnung?
- [ ] Ist `Steffen Kache` die korrekte verantwortliche Person / der korrekte Anbieter?
- [ ] Ist `Parkstraße 12, 04288 Leipzig` die korrekte Anbieteradresse?
- [ ] Soll zusätzlich oder stattdessen die Clubadresse `Eggebrechtstraße 2, 04103 Leipzig` als Anbieteradresse verwendet werden?
- [ ] Sind Steuernummer und USt-IdNr. korrekt und sollen öffentlich sichtbar bleiben?
- [ ] Fehlen Registerangaben, Aufsichtsbehörde, redaktionell Verantwortliche Person oder sonstige Pflichtangaben?
- [ ] Soll der Hinweis `(Keine Booking-Anfragen / No Booking-Requests!)` im Impressum bleiben?

## Datenschutz

Aktueller Stand in `datenschutz.html`:

- Seite ist ausdrücklich als Arbeitsstand markiert.
- Verantwortliche Stelle ist `Distillery Leipzig, Eggebrechtstraße 2, 04103 Leipzig, club@distillery.de`.
- Serverlogs sind allgemein beschrieben, aber serverabhängig noch nicht final.
- Dokumentierter Feedback-Datenfluss: Website → FormSubmit → distillery.feedback@gmail.com → Google Apps Script → Nextcloud Deck. Repository-Nachweise und frühere Nutzerbestätigung sind unten getrennt.
- Tracking-Code ist eingebunden, aber technisch deaktiviert (TRACKING_ENABLED = false); darüber werden keine Trackingevents versendet.
- Externe Dienste sind allgemein genannt, aber noch nicht einzeln final geprüft.

Vor LIVE zu bestätigen:

- [ ] Welche Serverlogs entstehen auf dem echten LIVE-Server?
- [ ] Welche Daten stehen in den Logs: IP, User-Agent, Timestamp, URL, Referrer, Statuscode?
- [ ] Wie lange werden Serverlogs gespeichert?
- [ ] Wer hostet die LIVE-Seite?
- [ ] Gibt es Auftragsverarbeitung / AV-Vertrag mit dem Hoster?
- [ ] Wird Tracking wirklich aktiviert oder bleibt es vorerst aus?
- [ ] Falls Tracking: Welche Events werden gespeichert?
- [ ] Falls Tracking: Wo werden die Daten gespeichert?
- [ ] Falls Tracking: Werden IPs, Cookies, Fingerprints oder personenbezogene IDs gespeichert?
- [ ] Bestehende externe Medien-Embeds, ihre tatsächlich erreichbaren Routen, Ladezeitpunkte und erforderlichen Hinweise/Einwilligungen prüfen; direkte alte Resident-Routen sind nicht vollständig abgeschaltet.
- [ ] Rechtliche Bewertung der normalen Social-/Google-Maps-Links und der lokalen Contact-Karte einschließlich Attribution, Lizenz und dauerhafter Datenbereitstellung abschließen; technische Fakten siehe unten.
- [ ] CMS-Bildladeverhalten gesondert bewerten: Der bestehende News-Renderer kann erlaubte WordPress-Bild-URLs direkt laden; kein lokales Medien-Mirroring nachgewiesen. Der derzeitige Testartikel ist bildlos.
- [ ] Weitere externe Fonts, Captchas oder Spam-Schutz-Dienste einschließlich ihrer tatsächlichen Konfiguration prüfen.
- [ ] Ist ein Cookie-/Consent-Hinweis notwendig?
- [ ] Welche Aufbewahrungsfristen gelten für Kontakt- und Feedback-Anfragen?

## Repository-Nachweise: Feedback und öffentliche Links

Aktueller Stand in `feedback.html`:

- Formularziel: `https://formsubmit.co/distillery.feedback@gmail.com`
- Methode: `POST`
- Externer Dienst: FormSubmit
- Weiterleitung nach Absenden: unmittelbar vor Submit kontrolliert `window.location.origin + '/feedback-thanks.html'`; kein GitHub-Pages-Ziel.
- Optionale Reply-Mail-Adresse wird abgefragt.
- Kategorie, Nachricht, Absendezeitpunkt und Feedback-Betreff werden im Formular geführt; der Submit-Handler setzt Zeitpunkt, Betreff und Same-origin-Redirect unmittelbar vor dem Absenden.
- Datenschutz-Hinweis im Formular weist bereits auf externen Formular-Dienst und Go-Live-Prüfstatus hin.
- `assets/tracking.js` ist weiterhin technisch deaktiviert; Tests prüfen, dass darüber weder Beacon noch Fetch noch Listener-Registrierung erfolgen.

Aktueller Contact-/Footer-Stand aus UI-Paket 2:

- Contact liefert die OSM-Karte als lokale SVG samt lokalen Extraktdaten aus. Sichtbare Attribution und Daten-/Lizenzlinks sind vorhanden; keine automatisch geladenen Kartentiles oder Google-Maps-Einbettung.
- Der Adresslink öffnet Google Maps erst bei bewusster Aktivierung. Instagram, Resident Advisor und SoundCloud sind normale externe Links, keine neuen Embeds.
- Diese Karten-/Footer-Funktionen laden vor einem Klick keine neuen externen Ressourcen. Das ist keine Aussage, dass sämtliche öffentlichen Seiten frei von Drittanbieterrequests seien; bestehende Medien-Embeds und CMS-Bilder bleiben gesonderte Prüfpunkte.
- Technische Evidenz: [Contact-/Footer-Bericht](docs/PUBLIC_CONTACT_FOOTER_2026-12-07.md), [News-/WordPress-Befund](docs/WORDPRESS_NEWS_CONTRACT_2026-12-09.md). Die Instagram-News-Integration (UI4B) ist zurückgestellt und keine bestehende Funktion.

## Frühere Nutzerbestätigung zur externen Feedback-Verarbeitung

Der Nutzer bestätigte die accountseitige Verarbeitung von Mails aus `distillery.feedback@gmail.com` durch Google Apps Script und die reale Kartenerstellung in Nextcloud Deck einschließlich Label-/Datumsverarbeitung. Dies ist eine frühere Nutzerbestätigung, kein unmittelbar im Website-Repository ausführbarer Nachweis und kein neuer vollständiger Browser/FormSubmit/Gmail/Apps-Script/Nextcloud-End-to-End-Test.

Nextcloud-Basisadresse laut Projektdokumentation: `https://klaus.distillery.de`. Daraus lassen sich weder Betreiber, Hoster, berechtigte Personen noch Verträge ableiten. Das Google Apps Script liegt außerhalb dieses Repositorys. Die dokumentierte Kartenfälligkeit 14 Tage nach Eingang ist **keine Löschfrist und keine bestätigte Aufbewahrungsfrist**. Interne Board-/Stack-/Label-IDs und Zugangsdaten gehören nicht in die öffentliche Datenschutzerklärung.

## Offene technische Abnahmen

- [ ] Vollständigen aktuellen Browser → FormSubmit → Gmail → Google Apps Script → Nextcloud Deck E2E separat autorisieren, planen und abnehmen, einschließlich Same-origin-Weiterleitung und Zustellung; in LEGAL-P1 keine externe Submission.
- [ ] Tatsächlich übernommene Datenfelder, Empfänger/Zugriffsrollen, Kopien/Logs, Fehlerbehandlung und Wiederholungs-/Duplikatverhalten der externen Verarbeitung belegen, ohne Zugangsdaten offenzulegen.
- [ ] Tatsächliche FormSubmit-Spam-/Captcha-Konfiguration und Verhalten ohne Antwortadresse bestätigen; vorhandener Honeypot allein belegt nicht den externen Dienstablauf.
- [ ] Umsetzung der später festgelegten Aufbewahrungs- und Löschregeln über FormSubmit, Gmail, Apps Script und Nextcloud einschließlich Backups/Protokollen nachweisen.

## Offene rechtliche und organisatorische Entscheidungen

- [ ] Finale rechtliche Prüfung von FormSubmit.
- [ ] Gmail-/Google-Verarbeitung prüfen.
- [ ] Apps-Script-Verarbeitung prüfen.
- [ ] Nextcloud-Deck-Verarbeitung einschließlich tatsächlichem Betreiber, Hosting und Betrieb prüfen.
- [ ] Rechtsgrundlagen, Zwecke und Verantwortlichkeiten für sämtliche Verarbeitungsschritte fachlich/rechtlich festlegen; keine bloße Ableitung aus technischer Funktionsfähigkeit.
- [ ] Berechtigte Personen, Rollen und Zugriffe auf FormSubmit, Gmail, Apps Script und Nextcloud sowie interne Empfänger verbindlich festlegen.
- [ ] Aufbewahrungsfristen für Feedback-Mails, Karten, Kopien, Backups und Protokolle festlegen; Kartenfälligkeit ist keine Fristbestätigung.
- [ ] Löschprozesse, Zuständigkeiten und Nachweise über sämtliche beteiligten Dienste klären.
- [ ] Auftragsverarbeitung, tatsächliche Anbieter-/Hostingverhältnisse und gegebenenfalls weitere Empfänger/Übermittlungen prüfen; keine Verträge unterstellen.
- [ ] Awareness- und Sicherheitsmeldungen: besonders begrenzte Zugriffe, Bearbeitungs-/Eskalationszuständigkeit, Umgang mit sensiblen Inhalten und Rückmeldungen festlegen.
- [ ] Spam-Schutz/Captcha nach technischer Klärung rechtlich bewerten und notwendige Hinweise festlegen.

## Entscheidungsempfehlung ohne Rechtsbewertung

Für einen sauberen Go-Live sollten mindestens diese Punkte final geklärt werden:

1. Anbieteradresse im Impressum final bestätigen.
2. Server-/Hostingdaten klären.
3. Den technisch festgelegten Feedback-Datenfluss rechtlich/organisatorisch prüfen.
4. Same-origin-Weiterleitung im späteren freigegebenen E2E prüfen; in P1 keine externe Submission.
5. Tracking deaktiviert lassen; vor jeder Aktivierung erneut technisch/datenschutzrechtlich prüfen.
6. Datenschutzseite nach Server/Formular/Tracking-Entscheidung finalisieren lassen.
