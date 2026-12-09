export interface ProviderDirectoryItem {
  id: string;
  name: string;
  category: "Weather & Forecast" | "Hydrology & Flood" | "Historical Climate" | "Geospatial Context";
  coverage: string;
  historicalDepth: string;
  resolution: string;
  updateFrequency: string;
  license: string;
  attributionUrl: string;
  status: "Available" | "Planned";
  description: string;
  limitations: string;
}

export const DATA_PROVIDERS: ProviderDirectoryItem[] = [
  {
    id: "open-meteo-forecast",
    name: "Open-Meteo Weather Forecast API",
    category: "Weather & Forecast",
    coverage: "Global gridded coverage",
    historicalDepth: "7-day rolling short-term horizon",
    resolution: "~1 to 11 km depending on underlying NWP blend",
    updateFrequency: "Hourly / multi-model refresh",
    license: "CC BY 4.0 (attribution required; commercial key optional)",
    attributionUrl: "https://open-meteo.com/en/license",
    status: "Available",
    description:
      "Supplies daily maximum/minimum temperature, precipitation totals, and wind gust indicators at property coordinates.",
    limitations:
      "Gridded forecast models smooth localized convective storms and urban microclimates; not a substitute for official severe weather warnings.",
  },
  {
    id: "open-meteo-glofas",
    name: "Open-Meteo Flood API (GloFAS)",
    category: "Hydrology & Flood",
    coverage: "Global river network (~0.05° / 5 km grid)",
    historicalDepth: "Forecast + multi-decade hydrological baseline",
    resolution: "~5 km river grid cell",
    updateFrequency: "Daily hydrological cycle",
    license: "CC BY 4.0 / Copernicus GloFAS attribution",
    attributionUrl: "https://open-meteo.com/en/docs/flood-api",
    status: "Available",
    description:
      "Provides modeled river discharge rates (m³/s) to signal riverine flood anomalies near watershed corridors.",
    limitations:
      "Captures major river basins well, but does not model municipal storm-sewer overflows, pluvial flash drainage, or micro-topography.",
  },
  {
    id: "open-meteo-era5",
    name: "ERA5 Historical Climate Archive",
    category: "Historical Climate",
    coverage: "Global gridded reanalysis",
    historicalDepth: "Multi-year baseline window (5-year rolling reference)",
    resolution: "~25 km reanalysis grid",
    updateFrequency: "Updated with ~5-day reanalysis lag",
    license: "CC BY 4.0 / Copernicus Climate Change Service",
    attributionUrl: "https://open-meteo.com/en/docs/historical-weather-api",
    status: "Available",
    description:
      "Establishes historical heat, rainfall, and dry-day baselines at site coordinates so current forecasts can be contextualized.",
    limitations:
      "Coarse reanalysis grid averages temperature extremes across coastal transitions and dense urban heat islands.",
  },
  {
    id: "osm-context",
    name: "OpenStreetMap Nominatim & Overpass API",
    category: "Geospatial Context",
    coverage: "Global community-mapped vector database",
    historicalDepth: "Current crowd-verified spatial snapshot",
    resolution: "Building & street-level vector geometry",
    updateFrequency: "Continuous community updates (rate-limited queries)",
    license: "ODbL 1.0 — © OpenStreetMap contributors",
    attributionUrl: "https://www.openstreetmap.org/copyright",
    status: "Available",
    description:
      "Enables address geocoding, RiskMap basemap rendering, and proximity counts for emergency facilities and mapped waterways.",
    limitations:
      "Completeness varies by region; unmapped drainage ditches or private medical posts may not appear in Overpass counts.",
  },
  {
    id: "copernicus-dem-planned",
    name: "High-Resolution Terrain Elevation Layer",
    category: "Geospatial Context",
    coverage: "Global digital elevation integration",
    historicalDepth: "Static terrain reference",
    resolution: "30m target grid",
    updateFrequency: "Periodic release",
    license: "Copernicus Open Access",
    attributionUrl: "https://spacedata.copernicus.eu",
    status: "Planned",
    description:
      "Planned automated terrain slope and watershed catchment derivation to supplement user-entered floor elevation.",
    limitations:
      "Currently users enter ground floor elevation directly in each facility profile; automated DEM sampling is planned.",
  },
];

export const COVERAGE_REGIONS = [
  {
    region: "South & Southeast Asia",
    weather: "Supported (Open-Meteo)",
    hydrology: "River basins (GloFAS 5 km)",
    osmDensity: "Dense in major metros; variable in rural districts",
    notes: "Primary operational priority for monsoon flood, heatwave, and cyclone wind preparedness.",
  },
  {
    region: "Europe & UK",
    weather: "Supported (High-res regional NWP)",
    hydrology: "Supported (GloFAS / EFAS)",
    osmDensity: "High vector completeness",
    notes: "Strong coverage for municipal infrastructure, river corridors, and commercial real estate.",
  },
  {
    region: "North America",
    weather: "Supported (NOAA / Open-Meteo blend)",
    hydrology: "Supported (GloFAS 5 km)",
    osmDensity: "High urban and logistics corridor density",
    notes: "Well suited for warehouse portfolios, cold storage, and heat/storm assessments.",
  },
  {
    region: "Latin America, Africa & Middle East",
    weather: "Supported (Global ECMWF/GFS blend)",
    hydrology: "Supported along primary basins",
    osmDensity: "Growing; site verification recommended",
    notes: "Supports baseline heat, drought, and rainfall planning; verify local emergency facility counts directly.",
  },
];
