# Globe OSM — building height, wall area and volume pipeline

Global OSM buildings carrying **height** or **building:levels**, enriched with
geodesic footprint metrics, a harmonised `E_Height`, wall area and volume, plus
plotting tools.

Working directory on the lab machine:
`/media/yijie/Getea/BUILDING_3D/globe_osm/`

## Data prerequisites

| file | what |
|---|---|
| `planet-latest.osm.pbf` | OSM planet snapshot (95.9 GB, 2026-11-16) |
| `buildings_all.osm.pbf` | all `building=*` objects (28 GB) |
| `buildings_vertical.osm.pbf` | buildings with `height` or `building:levels` (3.4 GB) |
| `buildings_vertical.geojsonl` | export of those buildings, all tags (31 GB) |
| `admin_boundaries.geojsonl` | all `boundary=administrative` relations (9.4 GB) |
| `buildings_vertical_E_geo.parquet` | enriched buildings (8.6 GB) |
| `buildings_vertical_EVA_geo.parquet` | + wall area, volume, validity (9.2 GB) |
| `ghsl/ucdb/GHS_UCDB_GLOBE_R2024A.gpkg` | GHSL Urban Centre Database R2024A, V1.2 (272 MB, from `GHS_UCDB_GLOBE_R2024A_V1_2.zip`, 264 MB) |
| `ghsl/smod_uc/*.shp` | GHSL SMOD 2023A urban-centre polygons (1 km, E2020), 14 MB zip — cross-check only |

## Pipeline (numbered order)

| # | script | input → output |
|---|---|---|
| 00a | `00a_filter_buildings.sh` | planet → `buildings_all.osm.pbf` (osmium tags-filter) |
| 00b | `00b_export_geojsonl.sh` | buildings → `buildings_vertical.osm.pbf` + GeoJSONL (all tags) |
| 01 | `01_enrich.py` | GeoJSONL → enriched Parquet (tags, geodesic area/perimeter, height/levels parsing, country) |
| 02 | `02_to_geoparquet.py` | Parquet → GeoParquet (`geo` metadata, EPSG:4326, bbox) |
| 03 | `03_add_eheight.py` | adds `E_Height` = measured height, else `3 × levels`; + source flag |
| 04 | `04_wall_volume.py` | adds `wall_area_m2 = perimeter × E_Height`, `volume_m3 = footprint × E_Height`, validity flag; per-country CSV + summary |
| 05 | `05_diagnose_wall_volume.py` | outlier diagnostic used before 04 (bad levels, degenerate polygons) |
| 06 | `06_global_density_map.py` | world centroid-density map (0.5°, log) |
| 07 | `07_global_perimeter_height.py` | global log₁₀(perimeter) vs log₁₀(E_Height), 3 panels by source |
| 08 | `08_region_loglog.py` | same for one region (`--name --bbox`) |
| 09 | `09_city_panels.py` | multi-city extent + log-log panels |
| 10 | `10_find_high_measured_cities.py` | select cities with ≥90 % measured heights |
| 11 | `11_verify_cities.py` | verify measured share for candidate city centres |
| 12 | `12_high_measured_cities_map.py` | world map of the selected cities |
| 13 | `13_city_loglog_fits.py` | per-city log-log plots + `city_loglog_fits.csv` (scipy.stats.linregress) |
| 14 | `14_city_coverage.py` | city coverage ratio (E_Height vs ALL buildings) |
| 15 | `15_city_map.py` | city comparison grid (rows: 5 metrics, columns: cities) on satellite imagery, clipped to **GHSL urban-centre boundaries**; collects per-city building subsets, writes `ghsl_city_metrics.csv` |
| 16 | `16_loglog_relations.py` | four global log-log relations (P–H, A–H, V–wall, V–footprint) with scipy.stats.linregress → `loglog_relations.png`, `loglog_fits.csv` (a, b, R²) |
| 17 | `17_city_relations.py` | same four relations per valid city, scipy.stats.linregress → `city_relations.csv` (a, b, R²) |
| 18 | `18_allometric_panels.py` | allometric 2-D density contour panels (P–A, P–H, P–V, A–H, A–V, V–H) → `allometric_contours.png` |
| 19 | `19_density_relations.py` | the four investigated relations in density-contour style with scipy linregress fit → `density_relations.png` |
| 20 | `20_ghsl_city_boundaries.py` | GHSL UCDB R2024A → `ghsl_city_boundaries.geojson` + `ghsl_city_selection.csv` (city-centre boundaries of the 16-city panel) |
| 22 | `22_city_relations_by_class.py` | the same five relations and three estimators, split by building function (residential/commercial/industrial/civic) → `city_relations_by_class/<class>/<city>.png` + `_pooled.png` + `ghsl_city_relations_by_class.csv` |
| 21 | `21_city_four_relations.py` | five log-log relations per GHSL city (perimeter→area, perimeter→height, footprint→height, volume→wall, volume→footprint) with **three estimators**: OLS (`scipy.stats.linregress`), Huber M-estimator (IRLS, 1.345σ, MAD scale) and ODR orthogonal distance regression (`scipy.odr`, default sd-proportional error scales = RMA-equivalent; `--odr-weights equal` reproduces the scipy default) → `city_relations_ghsl/<city>.png` (density-band scatter, Fig.-4 style; `--style contours` for the older look), pooled figure, `ghsl_city_relations.csv` / `.md` |

## Regression convention

All fits are ordinary least squares on log₁₀ values, computed with
`scipy.stats.linregress` (slope = exponent b, intercept = a, R² = rvalue²).
Only `a`, `b`, `R²` are reported; the correlation `r` is not written to tables.

## City-centre boundaries (GHSL)

City boundaries follow the study design (`global_urban_city_selection.md`,
section *Use consistent urban boundaries*): the **GHSL Urban Centre Database
R2024A** (V1.2, JRC; DOI 10.2905/1a338be6-7eaf-480c-9664-3a8ade88cbcd).
An *urban centre* is the contiguous 1 km grid cells of the Degree of
Urbanisation layer with ≥ 1 500 inhabitants/km² and ≥ 50 000 inhabitants in
total — the globally harmonised operational definition of a city centre.
Urban-centre polygons are stored in World Mollweide (ESRI:54009) and are
reprojected to EPSG:4326 by `20_ghsl_city_boundaries.py` (name + nearest-centroid
matching against the panel's conventional city-centre coordinates).

Download (JRC FTP, no authentication):

```
https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_UCDB_GLOBE_R2024A/
    GHS_UCDB_GLOBE_R2024A/V1-2/GHS_UCDB_GLOBE_R2024A_V1_2.zip
```

`15_city_map.py` reads `ghsl_city_boundaries.geojson`, collects every building
whose centroid falls inside the polygon, caches it in `city_subsets/<slug>.parquet`
and plots/derives the five per-building metrics. Re-run
`20_ghsl_city_boundaries.py` only when the panel or the UCDB version changes.

Plate options: `--max-cols N` cities per plate (default 8), `--panel-height`
(inches per panel, default 2.45), `--dpi`, and `--compact` (one short
per-panel subtitle). The 16-city panel renders as two 8-column overview plates
(`ghsl_city_metrics_grid_1/2.png`); with `--panel-height 1.2 --dpi 300 --compact`
it renders as two A3-ready plates (`print/ghsl_city_metrics_grid_A3_*.png`).
Colour limits (log, pooled across cities) are written to
`ghsl_city_metrics_limits.json`; the E_Height row uses 1 m–99.9th percentile so
tall buildings stay distinguishable.

## Conventions

- Geometry and CRS: **WGS 84 lon/lat (EPSG:4326)**; areas and perimeters are
  **geodesic** on the WGS 84 ellipsoid (pyproj `Geod`), in m² and m.
- `E_Height` (m): OSM `height` when parseable (feet converted ×0.3048),
  otherwise `3.0 × building:levels`; null when neither is usable.
- Validity bounds for wall/volume: height 1–500 m, perimeter 2–10 000 m,
  footprint 2–1 000 000 m²; rows outside are flagged invalid and get null values.
- `perimeter_m` includes interior rings; `footprint_m2` subtracts holes.
- Basemap in `15_city_map.py`: **Esri World Imagery** (free, attribution shown).
  Google satellite tiles are not scraped (requires the official Tiles API + key).

## Outputs

- `buildings_vertical_E_geo.parquet` — enriched Parquet
- `buildings_vertical_EVA_geo.parquet` — + wall area / volume / validity
- `wall_volume_by_country.csv`, `wall_volume_summary.json`
- `ghsl_city_boundaries.geojson`, `ghsl_city_selection.csv` — GHSL urban-centre
  boundaries of the 16-city panel and their match diagnostics
- `ghsl_city_odr_summary_by_class.csv` / `ghsl_city_odr_b_r2_by_class.csv` /
  `ghsl_city_odr_b_by_class.csv` — ODR fits (a, b, orthogonal R²) by city and
  building class (all / residential / industrial / commercial / civic)
- `ghsl_city_odr_by_relationship.xlsx` — the same ODR results as an Excel
  workbook, one sheet per relationship (`perimeter-area`, `perimeter-height`,
  `area-height`, `volume-wall`, `volume-area`)
- `ghsl_city_relations.csv` / `.md`, `city_relations_ghsl/<slug>.png` — five
  fitted log-log relations (a, b, R²) per city of the GHSL panel, for OLS,
  Huber (`*_huber_a/_huber_b/_huber_r2`) and ODR (`*_odr_a/_odr_b/_odr_r2`,
  orthogonal R²; `*_odr_r2_vert` is the vertical R² of the ODR line)
- `ghsl_city_metrics.csv` — per-city building counts and statistics of the five
  metrics inside each urban centre
- `city_subsets/<slug>.parquet` — buildings collected inside each urban centre
- `city_loglog_fits.csv`, `city_loglog/` — 103 city fits and plots
- `figures/osm/` (in the workspace) — maps and summary figures
