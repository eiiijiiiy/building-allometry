# Figure caption / definitions — CityGML vs OSM area & volume distributions

**CGM (CityGML)** — detailed 3-D building models imported into 3DCityDB v5 and
decomposed with MorphCut2; per-building values from the MorphCut2 metrics
SQLite databases (`/home/yijie/MorphCut2/batch2/out/<city>/**/*.db`):
`wall_area_m2` (exterior wall area of the solid), `roof_surface_m2`
(true 3-D area of the semantic `con:RoofSurface`), `volume_m3` (solid volume).
Only buildings where MorphCut produced a solid (wall, roof and volume
available) enter the comparison.

**OSM (OpenStreetMap)** — the enriched global OSM building dataset
(`buildings_vertical_EVA_geo.parquet`, buildings carrying `height` or
`building:levels`), clipped to each city's GHSL urban centre:
`wall_area_m2 = perimeter_m × E_Height`, roof equivalent = `footprint_m2`
(planimetric footprint), `volume_m3 = footprint_m2 × E_Height`.
`E_Height` = OSM height tag (feet converted), otherwise 3 × `building:levels`.
Only `wall_volume_valid` buildings enter the comparison.

**KS (Kolmogorov–Smirnov distance)** — for each metric (wall area, roof area,
volume) and city, let `F_CGM(x)` and `F_OSM(x)` be the empirical cumulative
distribution functions of the log10 values (x = log10 area [m²] or volume [m³]).
Then

    KS = max_x | F_CGM(x) − F_OSM(x) |

i.e. the largest absolute vertical gap between the two cumulative curves.
Range 0–1: 0 = identical distributions, 1 = no overlap. KS = 0.08 means that at
some area threshold the two building shares differ by at most 8 percentage
points. Values here are computed on 70 log10 bins of 0.1 decade (10⁰–10⁷), so
they are a binned approximation of the exact two-sample KS statistic. No
p-values are reported: with 22 k–1.8 M buildings per city every difference is
formally significant, so the distance (effect size) is the meaningful quantity.

Rules of thumb: KS < 0.05 ≈ almost identical, 0.05–0.15 ≈ close, > 0.2 ≈
substantially different.

## Values shown in the figure (rows NYC / Tokyo / Zurich)

    KS =  Wall 0.03 / 0.08 / 0.08   ·   Roof 0.01 / 0.07 / 0.11
          Volume 0.02 / 0.08 / 0.11      (NYC / Tokyo / Zurich)

Medians and means (CGM / OSM), from `area_stats_summary.csv`:

| city | wall median | wall mean | roof median | roof mean | volume median | volume mean |
|---|---|---|---|---|---|---|
| NYC | 347 / 339 | 498 / 494 | 89 / 90 | 147 / 150 | 741 / 727 | 1,826 / 2,023 |
| Tokyo | 251 / 254 | 425 / 393 | 62 / 62 | 114 / 115 | 475 / 467 | 1,614 / 1,580 |
| Zurich | 668 / 579 | 812 / 871 | 191 / 196 | 250 / 363 | 1,920 / 1,925 | 3,225 / 4,877 |

Units: areas in m², volumes in m³. Extents differ (CityGML: Zurich city, NYC
boroughs, Tokyo tiles; OSM: each GHSL urban centre), so levels are comparable
but the city footprints are not identical.
