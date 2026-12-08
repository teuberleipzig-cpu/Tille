"""One-off, offline OSM XML extraction; no tile service or network access."""
import hashlib
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

source = Path(sys.argv[1])
target = Path(sys.argv[2])
root = ET.fromstring(source.read_bytes())
nodes = {n.attrib['id']: [float(n.attrib['lat']), float(n.attrib['lon'])]
         for n in root.findall('node')}
keys = {'name', 'building', 'highway', 'railway', 'addr:street',
        'addr:housenumber', 'addr:city', 'addr:postcode'}
features = []
for way in root.findall('way'):
    tags = {t.attrib['k']: t.attrib['v'] for t in way.findall('tag')}
    if not any(k in tags for k in ('building', 'highway', 'railway')):
        continue
    features.append({'id': int(way.attrib['id']),
                     'tags': {k: v for k, v in tags.items() if k in keys},
                     'geometry': [nodes[n.attrib['ref']] for n in way.findall('nd')]})
data = {
    'attribution': '© OpenStreetMap contributors',
    'license': 'https://opendatacommons.org/licenses/odbl/1-0/',
    'source': 'https://api.openstreetmap.org/api/0.6/map?bbox=12.3980,51.3195,12.4045,51.3235',
    'retrieved': '2026-12-07',
    'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
    'bounds': [12.3980, 51.3200, 12.4045, 51.3230],
    'club': {'name': 'Distillery', 'lat': 51.3211129, 'lon': 12.4012488,
             'addressBuildingWay': 1423939532, 'osmPoiNode': 10742270743,
             'osmPoiLat': 51.3214153, 'osmPoiLon': 12.4010055},
    'features': features
}
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print(json.dumps({'features': len(features), 'sha256': data['sourceSha256']}))
