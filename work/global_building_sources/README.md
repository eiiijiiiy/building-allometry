# Global building datasets with footprint **and** height

### A supplementation review for the 517-city OSM building-height cohort

**Prepared:** 2026-11-30 · **Scope:** public/authoritative building datasets that provide both a
building polygon and a height (metres or floor count), screened against the eight GHSL regions
of the existing 517-city cohort · **Evidence:** three parallel research notes plus Lead
verification of the headline facts; all links are in the appendix.

---

## 0. Bottom line first

1. **The gap is real but closable.** The current cohort is 517 GHSL urban centres and
   26.2 M valid OSM records; Europe holds 326 of the cities and 90 % of Europe's heights are
   `building:levels × 3 m`, not measured heights. Sub-Saharan Africa has **5 cities and 0.005 %
   explicit heights** (5 explicit heights in 106,088 records).
2. **Use a three-tier hierarchy, not one product.**
   *Tier 1 — open per-building base:* **3D-GloBFP** (CC BY 4.0, ~1.66 B buildings, ~200 GB,
   global). It is the only global per-building product with a *complete* height layer under a fully
   reusable licence, and the practical way to add cities in every region.
   *Tier 2 — regional height fusion:* **Google Open Buildings V3 + 2.5D Temporal** for
   Sub-Saharan Africa, South Asia, South-East Asia, Latin America & the Caribbean and five North
   African countries (the only ODbL/CC BY dual-licensed height source there), and **Microsoft
   Global ML** native heights (partial, CDLA-Permissive) where Google has no coverage —
   Western Asia, Pakistan, Central Asia, China/Japan/Korea, Europe, North America, Australia/NZ.
   *Tier 3 — national/authoritative swaps:* **EUBUCCO** (Europe heights), **PLATEAU** (Japan),
   Korea and Taiwan national building data, and the European national LoD products where a city
   needs survey-grade heights.
3. **GlobalBuildingAtlas (GBA) is the best technical product but not a production base.** 2.75 B
   polygons, 2.68 B with heights, RMSE 1.5–8.9 m by continent, 3 m height maps — but the
   heights/LoD1 are **CC BY-NC 4.0**, the full archive is **36 TB**, and **Africa's height layer
   is explicitly unvalidated**. Use it for academic high-accuracy work and as the accuracy
   benchmark, not as the licence-clean backbone.
4. **No product is validated in our weakest regions.** Google's 1.5 m MAE was only evaluated in
   North America, Europe and Japan; GBA skipped Africa; 3D-GloBFP's independent city benchmark is
   North American/European/Japanese. There is **no published height validation for Sub-Saharan
   Africa, Central Asia or South Asia** for any of these products. A 3–5 city pilot per region is
   mandatory before scaling.
5. **Two caveats will decide success more than the choice of product:** (i) *height semantics* —
   GBA and 3D-GloBFP are ML roof-height estimates, GHSL/WSF-3D are 90–100 m cell averages, OSM
   `height` is a mixed bag and `levels × 3` is a discretised proxy; (ii) *duplicate footprints* —
   GBA already contains OSM/Google/Microsoft polygons and 3D-GloBFP contains Microsoft/OSM
   footprints, so naive unioning with the 26.2 M OSM records double-counts.
6. **Recommended immediate step:** run the pilot in §8.2 (three cities per weak region), with
   3D-GloBFP as the open baseline, Google/Microsoft as the height fill, EUBUCCO/PLATEAU/national
   data as references, and GBA as the accuracy benchmark. On success, expand the cohort from
   517 to the 1,919 occupancy-qualified centres (the 1,402 excluded centres all have <5,000 OSM
   records; most are expected to exceed that with a global product — the pilot measures how
   many), then to the remaining GHSL centres.

---

## 1. What we have, and where it is thin

The existing dataset is an OSM subset: 57,448,787 polygons carrying `height` or
`building:levels`; 57,100,994 pass the wall/volume validity gate. `E_Height` is the OSM `height`
(ft→m) when usable, else `3.0 × building:levels`. "Valid" for the 517-city cohort means a
footprint polygon plus `E_Height ∈ [1, 500] m`, perimeter 2–10,000 m, footprint 2–1,000,000 m².

The cohort is the 517 GHSL urban centres that pass **spatial occupancy > 50 %** and have
**≥ 5,000 valid records**; it holds 26,238,996 valid records. The full 1,919-centre
occupancy-qualified set holds 27,993,358, and OSM has 31,273,281 valid records inside all
**11,422 GHSL urban centres**. So the current analysis covers **4.5 % of all GHSL urban centres**
and 84 % of the valid OSM records that fall inside them.

![Where the OSM building-height record is thin](figures/regional_gap.png)

*Figure 1 — (a) 517 included vs 1,402 excluded GHSL urban centres (all excluded for
`n_valid < 5,000`); (b) height source of the valid records: explicit `height` vs
`building:levels × 3 m`. Source: `regional_gap.csv`.*

| GHSL region | cities in | excluded (<5k) | valid records | explicit `height` | reading |
|---|---:|---:|---:|---:|---|
| Europe | 326 | 733 | 7,521,306 | 9.95 % | dominant in cities, but heights are mostly `levels × 3` |
| Latin America & Caribbean | 56 | 143 | 5,656,953 | 84.83 % | good explicit heights; city coverage the constraint |
| Northern America | 44 | 121 | 8,273,773 | 86.80 % | good explicit heights; city coverage the constraint |
| Eastern & South-Eastern Asia | 43 | 150 | 3,842,036 | 79.21 % | Japan-dominated; China/Korea/Taiwan/SE Asia thin |
| Central & Southern Asia | 22 | 85 | 375,581 | 7.85 % | very thin in both records and explicit heights |
| Northern Africa & Western Asia | 13 | 135 | 208,963 | 33.51 % | worst inclusion ratio (8.8 % of qualified centres) |
| Australia & New Zealand | 8 | 15 | 254,296 | 47.92 % | small cohort, adequate heights |
| Sub-Saharan Africa | 5 | 14 | 106,088 | **0.005 %** | effectively no explicit heights anywhere |
| Oceania (other) | 0 | 6 | 0 | — | no occupancy-qualified centre |

The regional city counts in the attached 517-city slide figure (Europe 326, Latin America 56,
Northern America 44, East & South-Eastern Asia 43, Central & Southern Asia 22, North Africa &
Western Asia 13, Australia & NZ 8, Sub-Saharan Africa 5) are the same numbers as Table 1; the
table adds the 1,402 excluded centres and the height-source split, which the slide does not show.

The city count is therefore limited by **height tagging**, not by the absence of OSM
footprints: 1,402 occupancy-qualified centres were excluded solely because fewer than 5,000 of
their buildings carry a usable height. That is exactly the gap a height-bearing global product
can fill.

---

## 2. How candidates were judged

A product was considered a candidate only if it can produce a **record = polygon + height**
usable inside a GHSL urban centre. Six tests were applied:

1. **Native geometry + native height.** Polygon (or point/height attributes that can be joined
   to a polygon) *and* a height in metres or floors. Footprint-only products are kept only as
   fusion sources; raster-only products only as height priors.
2. **Regional coverage** of the eight GHSL regions, at country granularity.
3. **Height quality and semantics**: measured (LiDAR/DSM/survey) vs ML/stereo vs floors vs
   cell-average; published RMSE/MAE; whether the height is per building or per cell.
4. **Licence**: ODbL-compatible, attribution-only, non-commercial, permissive, or commercial.
5. **Access and volume**: download vs API vs cloud; GB/TB; tiling; whether city subsets are
   practical.
6. **Integration risk**: CRS, vintage, overlap with OSM, conflation rules, double counting.

The full matrix is [`dataset_region_matrix.csv`](dataset_region_matrix.csv) (56 rows, one row
per product/coverage variant, including documented negative results). The shortlist and
per-region summary are in [`region_dataset_summary.csv`](region_dataset_summary.csv) and
[`region_plan.csv`](region_plan.csv).

![Dataset × region coverage](figures/dataset_region_matrix.png)

*Figure 2 — Polygon/point products with native height vs the eight gap regions. `yes` =
region-wide; `partial` = one/few countries or a city subset. † = height for only a subset of
buildings; ‡ = height from a coarse 100 m zonal raster. Raster-only fusion products are in the
CSV.*

---

## 3. The candidate landscape

### 3.1 Global per-building products (ready to use)

| Product | Geometry + height | Buildings | Published height accuracy | Licence | Best role |
|---|---|---|---|---|---|
| **3D-GloBFP** (Che et al., ESSD 2024; v3 2025) | polygon + `Height` (m), 2020 | ~1.66 B (2024); v3 adds footprints | RMSE 1.9–14.6 m / R² 0.66–0.96 (33 subregions); ≥50 m RMSE 25.5 m; completeness 52–90 % in GBA's test | **CC BY 4.0** | global open base, all regions |
| **GlobalBuildingAtlas** (Zhu et al., ESSD 2025) | polygon + LoD1 height (m), 2019; 3 m height maps | 2.75 B polygons, 2.68 B with heights (>97 %) | RMSE 1.5–8.9 m by continent (Asia 5.9, Europe 4.1, N America 5.3, S America 8.9, Oceania 1.5; global 5.5); **Africa not evaluated** | split: ODbL polygons; **CC BY-NC 4.0** heights/LoD1 | academic benchmark / high-accuracy subsets |
| **Microsoft Global ML** (rolling, 2026-11) | polygon + `height` (m) for a subset | 1.4 B footprints, 225 regions; heights ~15–20 % (174 M of 1.2 B at 2023-06) | none published | **CDLA-Permissive-2.0** | permissive fill where Google absent; footprint densifier |
| **Google Open Buildings V3 + 2.5D Temporal** (2023/2024) | V3 polygon + 2.5D `building_height` raster, 4 m effective, annual 2016–2023 | 1.8 B V3 polygons | MAE 1.5 m, but **only evaluated in N America/Europe/Japan**; height capped at 100 m | **CC BY 4.0 or ODbL 1.0 (dual)** | primary height source for SSA / S Asia / SE Asia / LatAm / five N African countries |
| **Overture Maps buildings** (2026-11-18.0) | polygon + `height`, `num_floors` (partial) | 2.544 B buildings | no field-level coverage statistic published | **ODbL 1.0** | conflated footprint backbone; not a reliable height source for the Global South |
| **GHS-OBAT R2024A** (JRC) | polygon (Overture-linked) + `height_m` from 100 m GHS-BUILT-H; also age/function/shape | 2.3 B footprints | inherits GHS-BUILT-H (MAE 2.27 m at 100 m) | **ODbL 1.0** (table) | ODbL fallback + function/age attributes; height is cell-average |

**The key distinction for our use case:** **GBA** and **3D-GloBFP** are the only products that
combine a global building-polygon layer with a height for the large majority of buildings; Google
2.5D is a raster that must be joined to V3 polygons; Microsoft's height is per-building but partial
(≈15–20 %); Overture's is partial and unquantified; GHS-OBAT's height is a 100 m cell value
repeated on every building in the cell.

### 3.2 Global raster height (fusion priors, never "valid records" on their own)

| Product | Resolution / vintage | Accuracy | Licence | Use |
|---|---|---|---|---|
| **GHS-BUILT-H R2023A** (JRC) | 100 m ANBH, 2018 | MAE 2.27 m at 100 m; independent city RMSE 3.83–8.46 m | EC reuse notice (attribution) | most stable raster prior; city means, bias checks |
| **WSF-3D** (DLR) | 90 m height + volume, ~2019 | MAE 0.83–13.61 m, RMSE 1.07–21.10 m (19 sites); underestimates 13/19; >30 m unreliable | CC BY 4.0 | independent regional prior |
| **GBH2020** (Ma et al. 2024) | 150 m urban, ~2020 | map r=0.71, RMSE 4.73 m; GEDI ±51.6° | CC BY 4.0 (data) | coarse independent check |

These can supply a city-level prior or a sanity check, but they cannot support within-city
height variation, which is what the allometric relations need.

### 3.3 National / regional authoritative products

| Region | Product | Height | Licence | Note |
|---|---|---|---|---|
| Europe | **EUBUCCO v1.1** (322 M buildings; EU-27 + NO/CH/UK) | m and floors; 43.2 % ground truth, 56.7 % ML | ODbL 1.0 (Prague CC BY-SA, Abruzzo CC BY-NC exceptions) | best continental height-enrichment source; ML share must be flagged |
| Europe | 3DBAG (NL), BD TOPO (FR), LoD1-DE (DE), swissBUILDINGS3D (CH), Catastro (ES) | measured m (and floors for FR/ES) | CC BY 4.0 / Etalab 2.0 / DL-DE-BY-2.0 / free OGD | national survey-grade swaps |
| Japan | **PLATEAU** (~250 cities; target ~500 by FY2027) | `bldg:measuredHeight` (m), CityGML | **CC BY 4.0** (or equivalent open) | best non-European national reference |
| South Korea | **GIS Building Integrated Information** (14,388,656 records) | m + floors | KOGL Type 1 (verify) | government NDI report criticises height accuracy → pilot first |
| Taiwan | **NLSC 3D National Base Map** (~4.4 M buildings) | m + floors (approximate LoD1) | OGDL 1.0 (verify) | annual updates; download route to verify |
| China | **CNBH-10m** raster (10 m, 2020) | m (RMSE 6.1 m, MAE 5.2 m) | open (Zenodo) | no open vector product; fusion only |
| USA | **USACE NSI** (points with `bldheight`, `num_story`), **USA Structures** (footprints) | m + floors (NSI) | US federal public domain (verify) | NSI is fusion-only; join rules needed |
| Australia / NZ | **Geoscape Buildings** (AU, commercial), **Vicmap Buildings** (VIC, open, 0.5–1.0 m vertical accuracy), **NZ Building Outlines + NZ LiDAR** | m | commercial / CC BY 4.0 | AU technically solvable; NZ needs DSM fusion |
| Sub-Saharan Africa | **EO4Kigali** (211,458 buildings, 2015) | measured stereo m | CC BY 4.0 | only city-level measured reference in SSA |

**Documented negatives** (important, because they bound the plan): no open national
per-building footprint+height product was found for **India, Pakistan, Bangladesh, Uzbekistan,
Kazakhstan, Nepal, Sri Lanka, Turkey, Iran, the Gulf, Israel, Morocco/Algeria/Egypt/Iraq/Jordan/
Lebanon, any Sub-Saharan African country except Rwanda's Kigali, Brazil/Mexico/Chile/Colombia/
Argentina/Peru/Ecuador, Canada, or the UK/Czechia/Italy/Finland**. The remaining leads (Dubai
Land Department API, Turkey TUCBS/TKGM, Bogotá IDECA) are unverified and one-day checks, not
planned sources. This is why MENA, Central & Southern Asia and Latin America must rely on the
global products.

---

## 4. Region-by-region supplementation

The logic is the same everywhere: **3D-GloBFP adds the cities** (open, global, per-building),
**Google/Microsoft add heights where they exist**, **GBA/national products validate and upgrade**,
and **EUBUCCO/national LoD replaces heights in Europe and East Asia**.

| Region | Primary supplement | Secondary / fill | Reference for validation | Candidate added centres | Main risk |
|---|---|---|---:|---|---|
| **Europe** | EUBUCCO v1.1 height enrichment (ODbL) | GBA LoD1; 3D-GloBFP; Microsoft ML | 3DBAG, BD TOPO, OSM explicit | +733 (mostly small centres) | 90 % of current heights are `levels × 3`; EUBUCCO ML share must be flagged |
| **Latin America & Caribbean** | Google V3 + 2.5D (ODbL) | GBA; 3D-GloBFP; Microsoft ML | OSM explicit heights (84.8 % of records); GBA cross-check | +143 | Google heights unvalidated in the Global South; dense high-rise overestimation |
| **Northern America** | Microsoft ML native heights | GBA; 3D-GloBFP; OSM explicit | OSM explicit + 3DEP LiDAR; NSI | +121 | Microsoft accuracy unpublished; NSI point joins |
| **Eastern & South-Eastern Asia** | PLATEAU / Korea / Taiwan national data; Google 2.5D for SE Asia | GBA; 3D-GloBFP; Microsoft; CNBH raster for China | PLATEAU `measuredHeight`; Korea/Taiwan records | +150 | China has no open vector product; Korean accuracy disputed; Taiwan licence/access |
| **Central & Southern Asia** | Google V3 + 2.5D (South Asia; **not** Pakistan/Central Asia) | GBA; 3D-GloBFP; Microsoft (Pakistan/Central Asia) | OSM explicit (7.9 %) + inter-product comparison | +85 | no national reference; almost no explicit OSM heights |
| **Northern Africa & Western Asia** | GBA LoD1/Height | 3D-GloBFP; Microsoft; Google only DZA/EGY/TUN/SDN/MRT | OSM explicit (33.5 %); no regional LiDAR benchmark | +135 | Google has no Western Asia, no Morocco/Libya; conflict-zone exclusions |
| **Australia & New Zealand** | Geoscape (AU, commercial) or Vicmap (VIC, open) | GBA; 3D-GloBFP; Microsoft; NZ LiDAR DSM | Vicmap vertical accuracy; Geoscape | +15 | Geoscape commercial; NZ needs fusion |
| **Sub-Saharan Africa** | **Google V3 + 2.5D — the only ODbL-compatible height source** | GBA (Africa unvalidated); 3D-GloBFP; Microsoft | **EO4Kigali** (measured stereo) | +14 occupancy centres; many more if all 11,422 centres are targeted | no validated heights; 100 m cap; 0.005 % explicit heights cannot self-calibrate |

**How far does Google actually reach?** Cross-tabulating the 517 + 1,402 city countries against
the Google Open Buildings V3 / 2.5D country list (the same 113 entries for both products) gives a
hard number: Google covers **78 of the 517 current cities (15 %)** and **282 of the 1,402 excluded
cities (20 %)** — all of Latin America and Sub-Saharan Africa, but only ~20–25 % of the cities in
Central & Southern Asia, North Africa & Western Asia and East & South-Eastern Asia, and **none** in
Europe, Northern America or Australia/NZ. This is why a global product is needed even where Google
is available.

| Region | current cities in V3 countries | excluded cities in V3 countries |
|---|---|---:|
| Latin America & Caribbean | 56 / 56 | 141 / 143 |
| Sub-Saharan Africa | 5 / 5 | 12 / 14 |
| East & South-Eastern Asia | 9 / 43 | 57 / 150 |
| Central & Southern Asia | 5 / 22 | 23 / 85 |
| North Africa & Western Asia | 3 / 13 | 49 / 135 |
| Europe | 0 / 326 | 0 / 733 |
| Northern America | 0 / 44 | 0 / 121 |
| Australia & NZ | 0 / 8 | 0 / 15 |
| **Total** | **78 / 517** | **282 / 1,402** |

Source: [`google_v3_coverage.csv`](google_v3_coverage.csv) (country-list match; it says nothing about
data quality or height availability inside those countries).

Read `region_plan.csv` for the machine-readable version. Three region-specific comments:

* **Europe is not actually the easy case.** Its 326 cities look dominant, but 90 % of the
  heights are `levels × 3`. EUBUCCO's 322 M buildings (100 % height coverage, 43.2 % ground
  truth) is the single biggest quality upgrade available, and it is ODbL — i.e. licence-clean
  with the existing ODbL cohort. For solar/energy work, the national LoD products
  (3DBAG, swissBUILDINGS3D for roof shape, BD TOPO) are better per city.
* **Sub-Saharan Africa is the hard case.** Google 2.5D is the only height source whose licence
  is compatible with an ODbL database, but it is a 4 m raster, capped at 100 m, and validated
  only in the Global North; GBA is globally complete but says Africa is unvalidated; 3D-GloBFP
  has no African city in its independent benchmark. GBA's footprint assessment also found Google
  polygons better than OSM in Africa and South America, so for SSA the Google V3 polygons should
  be the base layer, not OSM. EO4Kigali (211 k measured buildings) is the only ground truth in
  the region — use it as the SSA calibration city.
* **The Middle East / Central Asia / Latin America cannot be solved nationally.** No open
  national product was found for any of them; they need GBA/3D-GloBFP/Microsoft, with Google
  only for five North African countries and South/SE Asia.

---

## 5. Making the records "valid": harmonisation protocol

The existing validity gate is source-agnostic and can be reused, but the supplement needs four
extra pieces of metadata on every record.

**5.1 Record schema (minimum).** `source_dataset`, `source_version`, `source_record_id`,
`source_licence`, `geometry`, `footprint_m2`, `perimeter_m`, `centroid`, `height_m`,
`height_unit_original`, `height_type`, `height_uncertainty_m`, `levels`, `city_id` (GHSL
`uc_id`), `country_iso`, `region`, `match_to_osm` (`none`/`iou`/`centroid`), `match_iou`,
`duplicate_of`, `record_valid`, `invalid_reason`.

**5.2 Validity gates.**
* Common envelope: footprint 2–1,000,000 m²; perimeter 2–10,000 m; height 1–500 m; finite
  geometry; polygon valid.
* Source gates: Google 2.5D heights ≤ 100 m and only where `building_presence` passes the
  chosen threshold; GBA/3D-GloBFP drop non-positive heights; Overture remove `height ≥ 900 m`
  (provider rule); GHS-OBAT flag `height_type = zonal_100m` and mark the record as
  *city-mean only*, not suitable for within-city allometry.
* Never accept a height imputed from the city mean or from another building in the same cell
  as "per-building"; that is exactly the failure mode of a 100 m zonal product.

**5.3 Height precedence (per building).**
1. measured national/LoD height (EUBUCCO ground truth, PLATEAU, 3DBAG, BD TOPO, Catastro,
   Korea/Taiwan, Kigali);
2. OSM explicit `height` (crowd-sourced but often surveyed); OSM remains the footprint master,
   but a measured LoD height outranks an OSM height field when both cover the same building;
3. modelled/ML per-building height (GBA, 3D-GloBFP, Microsoft, Google 2.5D, USACE NSI);
4. OSM `levels × 3 m`;
5. cell-average raster (GHS-BUILT-H/WSF-3D) — only for city means, never as a building height.

Keep the source flag even after the merge: the report must be able to say what fraction of the
records are measured, ML-derived, floor-derived or zonal.

**5.4 Footprint precedence and de-duplication.**
* Use OSM polygons as master where they exist (best currency/quality), then GBA/Google/Microsoft.
  **Exception:** GBA's cross-continent footprint assessment found OSM the best base layer
  everywhere *except* South America and Africa, where Google Open Buildings polygons were
  better. For SSA and South America, prefer Google V3 polygons as the base layer and treat OSM
  as the supplement.
* Match every supplement to OSM by IoU ≥ 0.5 (Overture's own conflation threshold) plus a
  centroid-distance guard; do not stack polygons from two sources.
* GBA.Polygon and 3D-GloBFP already contain OSM/Microsoft polygons; Overture already contains
  711.7 M OSM buildings; EUBUCCO is 17.4 % OSM and 20.4 % Microsoft footprints. De-duplicate by
  `osm_id`/`sources[].record_id`/GERS/EGID before adding.
* Keep unmatched supplements as new records with `match_to_osm = none`; this is how a city with
  <5,000 OSM heights grows.

**5.5 Floor-count conversion.** Use 3.0 m per level to stay consistent with the current
`E_Height` definition; store the original `levels` and the source so the assumption can be
revisited (3.2 m, ground-floor height, etc.).

**5.6 City accounting.** Per GHSL urban centre, report `n_osm`, `n_supplement`, `n_valid_total`,
`n_measured`, `n_ml`, `n_floors`, `n_zonal`, `coverage_1km_pct`, `match_rate`. A city becomes
eligible when `n_valid_total ≥ 5,000`, but also require a minimum *variation* (e.g. ≥ 50 distinct
height values) so a zonal product cannot pass as a valid city.

---

## 6. Height quality, bias, and how to validate cheaply

**The published evidence is uneven and regionally skewed.**

| Product | Published validation | Where it was validated | Weakness |
|---|---|---|---|
| GBA | RMSE 1.5–8.9 m by continent; global 5.5 m | 28 cities, five continents; **Africa not evaluated** | NC licence; 36 TB; highest-roof-point semantics |
| 3D-GloBFP | RMSE 1.9–14.6 m / R² 0.66–0.96 (33 subregions) | global model; independent 5-city test (ORNL 2026) | ≥50 m RMSE 25.5 m; overestimates dense high-rise (NY +11.35 m, RMSE 18.63 m; SF +8.71 m); 52–67 % completeness in EU/Asia |
| Google 2.5D | MAE 1.5 m (provider) | **provider evaluation only N America, Europe, Japan** | Global-South accuracy unvalidated by provider; GBA's South America test found RMSE 8.6 m / MAE 5.1 m; 100 m cap; 4 m raster smearing |
| Microsoft ML | none published by provider | GBA's cross-product test: Europe RMSE 3.9 m, N America 6.4 m; no height entries for Asia or South America | partial coverage; no provider uncertainty |
| WSF-3D | MAE 0.83–13.61 m, RMSE 1.07–21.10 m (19 sites) | global sites | underestimates 13/19; >30 m unreliable |
| GHS-BUILT-H | MAE 2.27 m at 100 m | global | cell average, not per building |

**Three cheap validations are available without buying data.**

1. **OSM explicit heights as a reference sample.** 23.8 M valid records have an explicit
   `height`; 84.8 % of LatAm and 86.8 % of Northern America records do. Sample ML heights onto
   those footprints and compute per-city median bias, RMSE, and the slope of ML vs OSM height.
   This is not independent ground truth (OSM is crowd-sourced) but it is a powerful *relative*
   calibration and catches gross regional bias.
2. **National references as anchors.** PLATEAU (Japan), 3DBAG (Netherlands), BD TOPO (France),
   Korea/Taiwan building records, Vicmap (Victoria), NSI/3DEP (USA), and **EO4Kigali** (the only
   measured SSA reference). Use 1–2 cities per product to estimate a per-product offset and
   slope, then apply it regionally with explicit uncertainty.
3. **Inter-product agreement.** For each city, compare GBA vs 3D-GloBFP vs Google 2.5D vs
   Microsoft on the same footprints (median difference, IQR, share within ±3 m). Cities with
   large disagreement should be flagged `height_quality = low` and excluded from
   slope-sensitive analyses, or analysed with source as a covariate.

**Expected pattern to test in the pilot:** GBA is best where validated; 3D-GloBFP is acceptable
for low/mid-rise but biased high in dense high-rise; Google 2.5D is smooth and conservative for
low-rise SSA/South Asia but capped and unvalidated; Microsoft is a permissive fallback with
unknown bias; GHS-BUILT-H is the most stable raster for city means.

---

## 7. Licensing: what can be mixed, and what cannot

| Licence tier | Datasets | Consequence |
|---|---|---|
| **ODbL 1.0** | OSM, Overture, GHS-OBAT table, EUBUCCO, GBA.ODbLPolygon | share-alike on the combined database; compatible with the existing cohort's origin but not with a CC BY-only redistribution |
| **CC BY 4.0** | 3D-GloBFP, PLATEAU, 3DBAG, BD TOPO (Etalab), GHSL (EC reuse), WSF-3D, GBH2020, EO4Kigali, Vicmap | attribution; can be included with attribution, but the combined ODbL database still propagates ODbL — legal review before release |
| **CDLA-Permissive-2.0** | Microsoft Global ML | permissive with attribution; easiest to combine |
| **CC BY-NC 4.0** | GBA heights/LoD1 (and EUBUCCO's Abruzzo exception) | non-commercial only; cannot be redistributed in a commercial or open CC BY product; internal academic analysis only |
| **Commercial** | Geoscape Buildings (AU) | purchase required |
| **Verify** | Korea KOGL, Taiwan OGDL, Norway FKB, Turkey TUCBS, Dubai API, US NSI public-domain status | obtain licence text before promotion |

**Practical recommendation:** build two products from one pipeline — (i) an **internal/academic**
version that may include GBA and other NC data, and (ii) a **redistributable** version limited
to ODbL/CC BY/CDLA sources after legal review. Keep the licence of every source in the
provenance table; never silently relicense NC data as ODbL.

---

## 8. Recommended implementation

### 8.1 Where the gain is

* **1,402 occupancy-qualified centres** are excluded only for `<5,000` valid records (table in
  §1). With a global per-building product, many can cross 5,000 — the cohort could grow from
  **517 to up to 1,919** cities (3.7×), subject to the pilot's completeness results.
* **9,503 further GHSL centres** are not even occupancy-qualified (11,422 − 1,919). They are
  the reserve tranche, not phase 1.
* Records: a city-level supplement at 10⁴–10⁵ buildings per centre implies the merged table
  could grow from 26 M to **order 10⁸ records** — plan partitioned processing (city bbox /
  5° tile) from the start; do not attempt a single in-memory global union.

### 8.2 Pilot first (2–3 weeks)

Three cities per weak region, chosen to have a reference:

| Region | Pilot cities | Reference |
|---|---|---|
| Sub-Saharan Africa | Lagos, Nairobi, Dar es Salaam (+ Kigali) | EO4Kigali for Kigali; none elsewhere → inter-product only |
| Central & Southern Asia | Dhaka, Kathmandu, Colombo (+ Tashkent/Almaty) | OSM explicit (limited) / inter-product |
| Northern Africa & Western Asia | Cairo, Istanbul, Dubai | OSM explicit / inter-product |
| Eastern & South-Eastern Asia | Tokyo, Seoul, Taipei (+ Jakarta) | PLATEAU / Korea / Taiwan |
| Latin America | Mexico City, São Paulo, Bogotá | OSM explicit (84.8 %) |
| Northern America | New York, Los Angeles | OSM explicit + 3DEP |
| Europe | Berlin, Amsterdam, Paris | 3DBAG / BD TOPO / OSM explicit |
| Australia & NZ | Melbourne, Sydney, Auckland | Vicmap / Geoscape / NZ LiDAR |

Metrics: match rate to OSM, duplicate rate, median height bias and RMSE vs reference, share of
buildings with native height, completeness inside the GHSL urban centre, and runtime/storage
per city. Acceptance: a product advances only if it is within ~5 m RMSE (or a stable offset
that can be corrected) and ≥ 60 % completeness in the pilot city.

### 8.3 Phases

| Phase | Work | Volume | Licence outcome |
|---|---|---|---|
| **0** | Pilot (§8.2), settle height precedence and dedupe rules | city subsets | mixed (internal) |
| **1** | **3D-GloBFP** global ingest; assign to the 1,919 occupancy-qualified centres first, then the remaining GHSL centres; recompute city metrics | ~200 GB, tiled ShapeFiles | CC BY 4.0 → open baseline |
| **2** | **Google V3 + 2.5D** fusion for SSA, South Asia, SE Asia, LatAm, five N African countries | 178 GB V3 + raster tiles; heavy compute | ODbL/CC BY dual → ODbL-compatible |
| **3** | **Microsoft** native heights + **Overture/GHS-OBAT** as footprint/height fallback; de-dupe | hundreds of GB (tiles) | CDLA / ODbL |
| **4** | **GBA** subsets for accuracy benchmarking and high-value academic cities (NC only, 5° tiles) | 36 TB full → subset | CC BY-NC 4.0 (internal) |
| **5** | **National/EUBUCCO** swaps: Europe (EUBUCCO, 3DBAG, BD TOPO, LoD1-DE), Japan/Korea/Taiwan, AU/NZ, US NSI | ~100 GB + national portals | ODbL/CC BY/commercial |
| **6** | Merge, provenance, re-run city allometry (517 vs 1,919 vs full), publish methods + licence registry | partitioned | two products (internal / redistributable) |

**Do not start with GBA.** It is the most accurate product but the 36 TB download, NC licence
and unvalidated Africa layer make it a benchmarking layer, not the first ingestion. 3D-GloBFP
is the cheapest path to a global, licence-clean, per-building baseline.

### 8.4 What to report when the work is done

* the city table with `n_osm`, `n_supplement`, `n_valid_total`, `n_measured`, `n_ml`,
  `n_floors`, `n_zonal`, `coverage`, `match_rate`;
* the height-source mix per region (the figure in §1 is the template);
* per-product bias/RMSE against the pilot references;
* a licence registry and a clear statement of which output is redistributable;
* a re-run of the 517-city allometry on the supplemented set, with source as a covariate, so the
  effect of the supplement is visible rather than assumed.

---

## 9. Direct answers to the question

**"Find other records like Google / Microsoft / the global building atlas."**
They are listed in §3.1: **3D-GloBFP** is the open-licence global per-building base;
**Google V3 + 2.5D** is the ODbL-compatible height source for the Global South;
**Microsoft Global ML** is the permissive global footprint + partial-height filler;
**GBA** is the best per-building height product but non-commercial and Africa-unvalidated;
**GHS-OBAT** is an ODbL global attribute table with a coarse (100 m) height;
**EUBUCCO/PLATEAU/Korea/Taiwan/national LoD** are the high-quality regional swaps.

**"Do they supplement all the other regions?"**
Yes, but not uniformly: 3D-GloBFP and GBA cover every region; Google covers SSA, South Asia,
SE Asia, LatAm and five North African countries but **not** Western Asia, Pakistan,
Afghanistan, Central Asia, China/Japan/Korea, Morocco or Libya; Microsoft covers the globe but
its heights are partial; national products only exist for Europe, Japan, Korea, Taiwan,
Australia (partly), New Zealand (LiDAR), the US (points) and Kigali. MENA, Central/Southern
Asia and LatAm have no national product and must use the global products.

**"Both polygon and height should be available."**
All products in §3.1 except Google 2.5D (raster) and GHS-OBAT (height = cell average) provide a
native per-building polygon + height *for at least part of their buildings*; GBA and 3D-GloBFP
do so for the large majority, Microsoft/Overture only for a subset. Google 2.5D must be joined to
V3 polygons; GHS-OBAT's height is a 100 m cell value and must be flagged as such. The recommended
validity gate and provenance schema are in §5.

**"What should we do next?"**
Run the pilot in §8.2, then ingest 3D-GloBFP globally (phase 1) and Google/Microsoft fills
(phases 2–3). Use GBA as the benchmark, EUBUCCO/PLATEAU/national data as the quality anchors.
Do not promise a merged product until the licence and de-duplication rules in §5 and §7 are
settled.

---

## Appendix A — file map

| File | Content |
|---|---|
| [`BUILDING_LEVEL_SOURCES.md`](BUILDING_LEVEL_SOURCES.md) / [`building_level_sources.csv`](building_level_sources.csv) | building-level-only source table (global / regional / national / sub-national / city), with the excluded raster/footprint-only products and reasons |
| [`dataset_region_matrix.csv`](dataset_region_matrix.csv) | 56 rows × 29 columns: every product/variant, coverage flags, height semantics, licence, accuracy, role, confidence, duplicate flag |
| [`region_dataset_summary.csv`](region_dataset_summary.csv) | per region: shortlisted products with native height + licence |
| [`region_plan.csv`](region_plan.csv) | per region: current stats, primary/secondary/national sources, validation reference, candidate gain, risk, pilots |
| [`regional_gap.csv`](regional_gap.csv) | the 517/1,402/26.2 M gap table and height-source shares |
| [`google_v3_coverage.csv`](google_v3_coverage.csv) | share of cohort cities whose country is in the Google V3/2.5D list |
| [`research_google_ms.md`](research_google_ms.md) | cloud/ML products: method, per-dataset notes, evidence table |
| [`research_global_models.md`](research_global_models.md) | GBA, 3D-GloBFP, GHSL, WSF-3D, GBH2020, cross-validation |
| [`research_national.md`](research_national.md) | national/regional scan, country notes, negatives, evidence table |
| [`RESEARCH_CONTRACT.md`](RESEARCH_CONTRACT.md) | schema and evidence rules used by all three workstreams |
| [`global_building_sources.xlsx`](global_building_sources.xlsx) | companion workbook: Summary, Dataset\_matrix, Region\_plan, Regional\_gap, Google\_coverage, Evidence |
| [`make_workbook.py`](make_workbook.py) | builds the Excel companion from the CSVs |
| [`build_matrix.py`](build_matrix.py) | merges the workstream CSVs into the matrix + figure |
| [`regional_gap.py`](regional_gap.py) | computes the gap table + Figure 1 |
| `figures/regional_gap.png` | Figure 1 |
| `figures/dataset_region_matrix.png` | Figure 2 |

## Appendix B — key sources

**Existing cohort:** `work/globe_osm/allometry_517_min5000/README.md` (517 cities, 26,238,996
valid records) and `work/globe_osm/allometry_1919/README.md` (1,919 centres, 31,273,281 valid
records in all 11,422 GHSL urban centres).

**Global per-building:** 3D-GloBFP — ESSD 16, 5357–5374 (2024), <https://doi.org/10.5194/essd-16-5357-2024>,
data <https://doi.org/10.5281/zenodo.15459025>; GBA — ESSD 17, 6647–6668 (2025),
<https://doi.org/10.5194/essd-17-6647-2025>, data <https://doi.org/10.14459/2025mp1782307>,
licence notice <https://github.com/zhu-xlab/GlobalBuildingAtlas>; Microsoft —
<https://github.com/microsoft/GlobalMLBuildingFootprints>; Google V3 —
<https://sites.research.google/gr/open-buildings/>, 2.5D —
<https://sites.research.google/gr/open-buildings/temporal/>, Earth Engine
<https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1>;
Overture — <https://docs.overturemaps.org/guides/buildings/>; GHS-OBAT —
<https://data.jrc.ec.europa.eu/dataset/f41a22f1-5741-4c41-86eb-6384654f6927>,
<https://doi.org/10.1016/j.dib.2025.111751>.

**Raster:** GHS-BUILT-H <https://doi.org/10.2905/JRC.0QXQQJ8>;
WSF-3D <https://doi.org/10.1016/j.rse.2021.112877>, <https://geoservice.dlr.de/web/datasets/wsf_3d>;
GBH2020 <https://doi.org/10.1038/s41597-024-04237-5>.

**National/regional:** EUBUCCO <https://docs.eubucco.com/latest/>; PLATEAU
<https://www.mlit.go.jp/plateau/en/> and <https://www.mlit.go.jp/plateau/faq/>; Korea
<https://www.data.go.kr/data/15083092/fileData.do>; Taiwan <https://www.nlsc.gov.tw/>; CNBH-10m
<https://zenodo.org/records/7923866>; USACE NSI
<https://usace-rmc.github.io/RMC-Software-Documentation/>; Vicmap
<https://metashare.maps.vic.gov.au/>; LINZ <https://data.linz.govt.nz/layer/101290-nz-building-outlines/>;
EO4Kigali <https://zenodo.org/records/3239271>.

## Appendix C — how to read the evidence

*Numbers attributed to providers/papers are as stated in those sources. The GBA per-continent RMSEs,
the 3D-GloBFP completeness figures and the ORNL five-city benchmark come from the cited
publications (GBA's validation is Sect. 5.2.1 and Table 3; it states explicitly that Africa
could not be evaluated for lack of reference data); the pilot is designed to confirm them on our
own cities. The matrix's `confidence`
column is `high` where the primary page/paper was read, `medium` for a primary PDF/portal
snippet, `low` for inference. The known unverified items are listed at the end of
`research_national.md` (Korea/Taiwan licence text, Norwegian height attributes, Turkey/Dubai
access, EUBUCCO version mapping) and in the GBA terms-of-use note of `research_global_models.md`.
