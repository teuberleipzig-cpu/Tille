Contact map — Distillery Leipzig, Eggebrechtstraße 2, 04103 Leipzig

Map data: © OpenStreetMap contributors.
https://www.openstreetmap.org/copyright
The extracted database contact-map-data.json is made available under the
Open Database License (ODbL) 1.0:
https://opendatacommons.org/licenses/odbl/1-0/

The complete extracted database used to render contact-map.svg is provided in
this directory, including geometry, OSM object IDs, source URL and SHA-256.
Redistribution or modification of this database must retain attribution and
the ODbL notice. Public use of derivative databases is subject to ODbL
share-alike and access obligations (sections 4.4 and 4.6).

One small OSM XML export was retrieved on 2026-12-07. No tiles or Google imagery
were downloaded. The SVG is a locally rendered Produced Work, not a live map.
The source extract contains no OSM contributor account metadata.

Reproduction (repository tools; no network access):
  python scripts/maps/extract-contact-map.py INPUT.osm assets/maps/contact-map-data.json
  node scripts/maps/render-contact-map.mjs
The renderer applies an equirectangular local projection with longitude scaled
by cos(latitude), clips the view and draws actual ways without invented geometry.

The marker is the existing Contact Google Maps pin (51.3211129, 12.4012488),
inside OSM address building way/1423939532 (Eggebrechtstraße 2).
OSM nightclub node/10742270743 is approximately 38 metres north, at
51.3214153, 12.4010055, and carries the same address, club website and RA ID.
The marker identifies the address building, not a verified entrance or route.
The older Kurt-Eisner-Straße location is not shown.

The website shows attribution beside the map and within the SVG itself.
Keep this attribution and the data download available when publishing the map.
The SVG uses only local geometry and system fonts; no external resources load.
