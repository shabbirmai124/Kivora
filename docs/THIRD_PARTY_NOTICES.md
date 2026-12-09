# Third-Party Notices

Kivora includes open-source libraries and accesses externally operated data services. Their names, software, datasets, and hosted services have separate owners and license terms. Keep their notices and attribution with redistributed builds and review the terms again before a commercial launch.

## Direct software dependencies

These are the direct dependencies declared by the web and API projects. The lockfiles identify the resolved versions. Keep the upstream license files with distributed packages; this inventory is a guide and is not a substitute for checking every resolved transitive dependency.

| Component | License | Notice / source |
| --- | --- | --- |
| Next.js | MIT | [Project](https://github.com/vercel/next.js) |
| React and React DOM | MIT | [Project](https://github.com/facebook/react) |
| Tailwind CSS | MIT | [Project](https://github.com/tailwindlabs/tailwindcss) |
| Lucide React icons | ISC | [License](https://github.com/lucide-icons/lucide/blob/main/LICENSE) |
| MapLibre GL JS | BSD-3-Clause | [License](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt) |
| FastAPI | MIT | [Project](https://github.com/fastapi/fastapi) |
| SQLAlchemy | MIT | [Project](https://github.com/sqlalchemy/sqlalchemy) |
| Pydantic and pydantic-settings | MIT | [Project](https://github.com/pydantic/pydantic) |
| HTTPX | BSD-3-Clause | [Project](https://github.com/encode/httpx) |
| PyJWT | MIT | [Project](https://github.com/jpadilla/pyjwt) |
| ReportLab | BSD license; see the included upstream `license.txt` | [Official licensing FAQ](https://docs.reportlab.com/developerfaqs/#licensing) |
| Psycopg | LGPL-3.0-only | [License](https://github.com/psycopg/psycopg/blob/master/LICENSE.txt) |
| Uvicorn | BSD-3-Clause | [Project](https://github.com/encode/uvicorn) |

MIT, ISC, BSD, and LGPL licenses have conditions. Preserve the relevant copyright and license notices when distributing copies or binaries. Psycopg is LGPL-licensed; review its requirements for the exact binary distribution and deployment method. Lockfiles and installed package license files should be included in release review.

## Data and hosted services

### Open-Meteo

The Open-Meteo API data is offered under CC BY 4.0 and needs suitable attribution, including an indication when data has been changed. Kivora links provider names from the provenance view. The free API service is **non-commercial only**; commercial use requires an Open-Meteo subscription, customer endpoint, and API key. Kivora switches to the customer endpoints when `OPEN_METEO_API_KEY` is configured and refuses to start in production mode without it. Historical API product access may require the appropriate paid tier. See the current [terms](https://open-meteo.com/en/terms), [data license](https://open-meteo.com/en/license), and [pricing and API plan details](https://open-meteo.com/en/pricing).

The key is a server-side secret. Never prefix it with `NEXT_PUBLIC_`, put it in a browser URL, or commit it to source control.

### OpenStreetMap

Map display and geocoding use OpenStreetMap data. Display the attribution **© OpenStreetMap contributors** with a link to the [copyright and license page](https://www.openstreetmap.org/copyright). OSM data is provided under the ODbL, which includes attribution and share-alike terms for qualifying derivative databases. The current map attribution is visible directly on the map.

The public `tile.openstreetmap.org` tile service is best-effort, has no service-level guarantee, and has usage requirements. Keep requests user-driven, honor HTTP caching, do not prefetch/bulk-download, retain the referrer, and review the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). For a commercial deployment, configure a map provider whose plan and data terms fit the expected traffic, or operate a suitable tile service; do not promise map availability based on the public tile server.

The public Nominatim geocoder has a strict maximum of one request per second and must receive an identifying User-Agent. Kivora applies a per-process delay and endpoint rate limit; this does not coordinate limits across replicas. Before scaling or relying on it commercially, use a permitted provider or self-hosted service, implement shared throttling/caching, and follow the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/). Do not submit confidential or personal data to public OSM services.

Open-Meteo, OpenStreetMap, GloFAS, OpenMapTiles, and other upstream providers do not sponsor or endorse Kivora.

## Kivora-created assets

The ten README illustrations in `docs/images/` are original vector diagrams created for this project. The Kivora mark and product interface are project assets. The icon glyphs used by the interface come from Lucide React and remain subject to its license above.

## Review before release

This file records the direct dependencies and provider terms identified for this repository. It does not certify legal compliance, inventory every transitive dependency, grant permission to use a trademark, or replace review of current terms, attribution placement, map-provider usage, data-processing/privacy requirements, and redistribution obligations for the exact release.
