import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function mapProjection(bounds) {
  const [west, south, east, north] = bounds;
  const cosine = Math.cos((south + north) / 2 * Math.PI / 180);
  const width = 720, scale = width / ((east - west) * cosine);
  return { width, height: (north - south) * scale,
    point: ([lat, lon]) => [(lon - west) * cosine * scale, (north - lat) * scale],
    hundredMetres: 100 / 111320 * scale };
}

function roadWidth(type) {
  if (['primary', 'secondary', 'tertiary'].includes(type)) return 16;
  if (['residential', 'unclassified'].includes(type)) return 10;
  return ['footway', 'path', 'cycleway', 'steps'].includes(type) ? 2 : 5;
}

function featureMarkup(feature, projection) {
  const points = feature.geometry.map(point => projection.point(point).map(n => n.toFixed(2)).join(',')).join(' ');
  const tags = feature.tags, id = feature.id;
  if (tags.building) return `<polygon data-osm-way="${id}" points="${points}" fill="${id === 1423939532 ? '#e49a78' : '#cececa'}" stroke="#aaa" stroke-width="1"/>`;
  if (tags.highway) return `<polyline data-osm-way="${id}" points="${points}" fill="none" stroke="#fff" stroke-width="${roadWidth(tags.highway)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (tags.railway === 'tram') return `<polyline data-osm-way="${id}" points="${points}" fill="none" stroke="#aaa" stroke-width="1" stroke-dasharray="3 4"/>`;
  return '';
}

function labels(projection, data) {
  // Label anchors sit on the named OSM ways; no invented roads or route lines.
  const specs = [[4880237, 51.32213, 12.3992, 27], [249674537, 51.32078, 12.40115, -50],
    [1459210891, 51.32230, 12.40310, -71]];
  return specs.map(([id, lat, lon, angle]) => {
    const feature = data.features.find(f => f.id === id);
    if (!feature?.tags.name) throw new Error(`Missing label way ${id}`);
    const [x, y] = projection.point([lat, lon]);
    return `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" transform="rotate(${angle} ${x.toFixed(2)} ${y.toFixed(2)})" text-anchor="middle" font-size="21" paint-order="stroke" stroke="#f4f4ef" stroke-width="5">${escape(feature.tags.name)}</text>`;
  }).join('\n');
}

export function renderContactMap(data) {
  const p = mapProjection(data.bounds), h = p.height.toFixed(2);
  const [x, y] = p.point([data.club.lat, data.club.lon]);
  const buildings = data.features.filter(f => f.tags.building);
  const roads = data.features.filter(f => !f.tags.building);
  const map = [...buildings, ...roads].map(f => featureMarkup(f, p)).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${h}" viewBox="0 0 720 ${h}" role="img" aria-labelledby="map-title map-desc">
<title id="map-title">Distillery an der Alten Messe Leipzig</title>
<desc id="map-desc">Karte aus OpenStreetMap-Daten. Markiert ist das Adressgebäude Eggebrechtstraße 2 südlich der Philipp-Rosenthal-Straße. Norden ist oben. Keine Routendarstellung.</desc>
<metadata>© OpenStreetMap contributors; ODbL 1.0: https://opendatacommons.org/licenses/odbl/1-0/; source data: contact-map-data.json; extracted 2026-12-07.</metadata>
<defs><clipPath id="map-clip"><rect width="720" height="${h}"/></clipPath></defs>
<g clip-path="url(#map-clip)" font-family="Arial,Helvetica,sans-serif" fill="#222">
<rect width="720" height="${h}" fill="#f4f4ef"/>
${map}
${labels(p, data)}
<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="11" fill="#000" stroke="#fff" stroke-width="4"/>
<path d="M${(x-10).toFixed(2)},${y.toFixed(2)} H${(x-35).toFixed(2)}" stroke="#000" stroke-width="2"/>
<rect x="${(x-224).toFixed(2)}" y="${(y-22).toFixed(2)}" width="190" height="45" fill="#000"/>
<text x="${(x-213).toFixed(2)}" y="${(y+8).toFixed(2)}" fill="#fff" font-size="27" font-weight="bold">DISTILLERY</text>
<g transform="translate(674 30)"><text text-anchor="middle" font-size="23" font-weight="bold">N</text><path d="M0 10 L-9 33 L0 28 L9 33 Z"/></g>
<rect x="0" y="${(p.height-39).toFixed(2)}" width="720" height="39" fill="#fff"/>
<path d="M20 ${(p.height-25).toFixed(2)} v10 h${p.hundredMetres.toFixed(2)} v-10" fill="none" stroke="#222" stroke-width="2"/>
<text x="24" y="${(p.height-23).toFixed(2)}" font-size="17">100 m</text>
<text x="700" y="${(p.height-13).toFixed(2)}" text-anchor="end" font-size="18">© OpenStreetMap contributors</text>
</g></svg>\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = new URL('../../assets/maps/', import.meta.url);
  const data = JSON.parse(readFileSync(new URL('contact-map-data.json', root), 'utf8'));
  writeFileSync(new URL('contact-map.svg', root), renderContactMap(data));
}
