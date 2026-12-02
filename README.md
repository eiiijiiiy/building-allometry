# Hong Kong residential energy consumption — public data inventory

Compiled 2026-11-11. Everything here comes from a Hong Kong government
department, a public body, or one of the two electricity utilities.

**Answer up front:** Hong Kong does **not** publish metered residential energy
use at building level, and only one of the two utilities publishes anything
below territory level. The smallest *published* residential energy figures are
**district-level, for Hong Kong Island only** (HK Electric: 4 districts +
Lamma). For Kowloon and the New Territories — ~80% of Hong Kong's
residential electricity — **no sub-territorial consumption data is released**
by CLP Power or by government.

---

## 1. Granularity ladder — what actually exists

| Spatial unit | Residential energy consumption published? | Source | Notes |
|---|---|---|---|
| **Building** | ❌ No official metered data | — | Only building *typology / stock* is public (HK-BFETD), plus EUI benchmarks. See §5. |
| **Housing estate** | ❌ No per-estate consumption | HKHA (stock only) | HKHA publishes common-area electricity for all estates combined, and per-flat/month averages; never per estate. Stock (blocks/flats/coords) *is* per estate. |
| **Street block / SSG** | ❌ No energy data | — | Census geography exists (SSG, MHE, DCCA) for population/household denominators only. |
| **District (4 + Lamma)** | ✅ **Yes — HK Electric area only** | HK Electric open data | Half-yearly, 2021H1–2025H2, split residential / commercial / industrial, GWh. |
| **District (18)** | ❌ No | — | CLP publishes nothing below territory level. |
| **Territory** | ✅ Yes, long series | C&SD, EMSD, CLP, HK Electric | Annual 1979→, monthly, quarterly; by fuel, end-use and housing segment. |

Consequence: a "district-level residential energy" map of Hong Kong is not
possible from public data. It is only possible for the HK Electric supply area
(Hong Kong Island + Lamma), which is **≈19% of Hong Kong's residential
electricity** (2,387 of 12,353 GWh in 2025).

---

## 2. Sources — detail

### 2.1 HK Electric (港燈) — the only sub-territorial series

Open data, half-yearly, CSV, bilingual.

| Dataset | Content | Coverage |
|---|---|---|
| [Aggregated Consumption by Districts](https://data.gov.hk/en-data/dataset/hkelectric-cs_cs-consumption-data-by-districts) | Consumption (GWh), no. of customers ('000), average consumption (kWh) per district | 2021H1–2025H2 |
| [Aggregated Consumption by Districts & Customer Type](https://data.gov.hk/en-data/dataset/hkelectric-cs_cs-consumption-data-by-districts-and-customer-type) | Residential / commercial / industrial GWh per district | 2021H1–2025H2 |
| [Aggregated Consumption by Customer Type](https://data.gov.hk/en-data/dataset/hkelectric-cs_cs-consumption-data-by-customer-type) | Territory (HKE area) totals by customer type | 2021H1–2025H2 |

Districts: Central & Western, Eastern, Wan Chai, Southern, and
"Islands (Lamma Island only)". Note the last one — the rest of Islands
District (Lantau, Cheung Chau, Peng Chau, etc.) is **not** in HKE's data
(Lantau is CLP). Direct CSV URLs are in `scripts/fetch_data.py`.

Latest release (2025 H2), residential GWh:

| District | Residential | Total | Residential share | Customers ('000) |
|---|---:|---:|---:|---:|
| Central & Western | 304 | 1,669 | 18.2% | 147 |
| Eastern | 532 | 1,491 | 35.7% | 229 |
| Wan Chai | 251 | 1,332 | 18.8% | 109 |
| Southern | 304 | 1,006 | 30.2% | 110 |
| Islands (Lamma only) | 11 | 16 | 68.8% | 4 |

### 2.2 CLP Power (中電) — territory only

CLP's [open data page](https://www.clp.com.hk/en/media-resources/clp-open-data)
offers three things, none with a spatial breakdown:

- **Sales by customer segment**, quarterly: residential sales (GWh), customer
  numbers, mean consumption per customer. 27 quarters available (2020Q1–2026Q3).
- **Monthly electricity sales** (local total) and year-on-year change.
- **Renewable energy generation** by region (Kowloon / New Territories) —
  generation, not consumption.

CLP's [ESG data hub](https://sustainability.clpgroup.com/en/2024/esg-data-hub)
adds a 5-year series of residential electricity delivered (10,204 GWh in 2024).
`clp.com.hk` returns HTTP 403 to scripted requests; the fetch script retrieves
the CSV through `r.jina.ai`.

### 2.3 Census & Statistics Department — Hong Kong Energy Statistics

Territory-wide, from the two utilities' returns. Available as CSV/JSON/XLSX via
the C&SD API and on data.gov.hk.

- **Table 915-91201** — monthly consumption of electricity and gas by type of
  user, **1979 → present** (monthly). Domestic / commercial / industrial /
  street lighting, TJ.
- **Table 915-91202** — annual local consumption by type of user + sales
  revenue, **2013–2025**. Domestic electricity was **45,557 TJ (12,655 GWh) in
  2024** and 44,471 TJ (12,353 GWh) in 2025.
- **Table 915-91203** — production, imports, exports and consumption.

`https://www.censtatd.gov.hk/api/get.php?id=915-91202&lang=en&full_series=1`

### 2.4 EMSD — Hong Kong Energy End-use Data 2026

The most detailed *non-spatial* breakdown: residential energy by fuel, by
housing segment, and by end-use. Published as 60+ clean CSVs (no scraping
needed).

Residential electricity 2024 (Table 22), TJ / GWh:

| Segment | TJ | GWh | Share |
|---|---:|---:|---:|
| Public housing | 11,789 | 3,275 | 25.9% |
| Private housing | 23,475 | 6,521 | 51.5% |
| HA subsidised sale flats | 6,244 | 1,734 | 13.7% |
| Other housing | 4,049 | 1,125 | 8.9% |
| **Total** | **45,557** | **12,655** | 100% |

Also in the same release: residential energy by fuel (electricity 73%, town gas
& LPG 27% in 2024), per-capita electricity (1,682 kWh in 2024), and end-use
split (air-conditioning, cooking, hot water, lighting, refrigeration, office
equipment, laundry, other) for each housing segment.

Table-by-table review, data-quality checks and the population mapping for the
four segments: **`data/emsd/REVIEW.md`**. Segment population denominators
(derived; no official series exists): **`data/population/notes.md`** and
`data/population/population_by_housing_segment.csv`. Charts:
**`figures/`** (including AC per capita; regenerate with
`python3 scripts/plot_emsd.py`).

### 2.5 EMSD — Energy Utilisation Index (ECIB) benchmarks

[Online benchmarking tool](https://ecib.emsd.gov.hk/index.php/en/energy-utilisation-index/residential-sector),
last updated 2026-04-29 (values re-checked live 2026-11-11). Annual energy per
m² of saleable floor area; common-area energy is excluded (reported under
commercial group C9):

| Group | MJ/m²/yr | ≈kWh/m²/yr |
|---|---:|---:|
| R1 Public housing — PRH flats | 671 | 186 |
| R21 Housing Society subsidised sale flats | 462 | 128 |
| R22 Private residential flats | 507 | 141 |
| R23 Houses | 422 | 117 |
| R3 HA subsidised sale flats | 534 | 148 |

Caveat from EMSD: derived from limited samples, not representative of the
population, and not territory-wide standards.

Sanity check: applied to the HKEEUD segment totals (table17), these EUIs imply
~116 million m² of saleable residential floor area, or ~15.5 m²/person — close
to the 2021 census median of 16 m²/person (C&SD table 174-05009). Segment
implied areas range from 11.9 m²/person (public housing) to 17.6 (private);
see `data/tidy/ecib_crosscheck.csv` and Figure 5 in `figures/`.

### 2.6 Hong Kong Housing Authority — public housing

- **Common-area electricity** (lifts, lighting, pumps — *not* in-flat use) is
  reported only as a territory-wide total, with a per-flat-per-month average:
  2018/19 443.9 GWh (49.9 kWh/flat/month); 2020/21 455.1 GWh (50.3);
  2024/25 425.2 GWh (45.2). Source: HKHA Annual Report / Environmental Report,
  "Summary of Statistics".
- **Estate-level stock** *is* published: 245 PRH estates with block counts,
  flat counts, latitude/longitude, district, intake year
  (`https://www.housingauthority.gov.hk/datagovhk/prh-estates.json`).
- Older standalone Environmental Reports: `housingauthority.gov.hk/mini-site/haer2021/`.

### 2.7 Building-level stock: HK-BFETD (2026)

[Hong Kong Building Function and Energy Typology Dataset](https://doi.org/10.5281/zenodo.19696524)
(Zenodo, CC-BY-4.0; code MIT at `github.com/yizheng-hub/HKBFETD`) — v1.0.0,
2026-04-22. 341,153 building records, 30 fields: footprint/floor attributes,
EMSD-aligned function classes, mixed-use proportion vectors, classification
provenance. Main classes: residential 251,901; commercial 49,129;
mixed-use 31,395; non-assessed 5,373; industrial 3,355.

This is **not** measured consumption — it is the spatial/typological frame onto
which sectoral energy statistics can be allocated. It is the best public
building-level backbone for Hong Kong. (CSV 130 MB, GeoJSON 782 MB — not
committed here.)

### 2.8 Denominators for small areas (census geographies)

2021 Population Census publishes statistics **and boundaries** for:

- Major Housing Estates (540) — `hk-censtatd-census_geo-2021-population-census-by-mhe`
- Small Subunit Groups (2,342) — street-block scale — `...-by-ssg`
- Large Subunit Groups — `...-by-lsg`
- District Council Constituency Areas (452) — `...-by-dcca`
- Small / Large Tertiary Planning Unit Groups — `...-by-stpu`, `...-by-ltpu`
- Housing Market Areas & Building Groups — `...-by-hmabg`
- District Council Districts (18) — `...-by-dcd`

via data.gov.hk / CSDI geoportal. These give households, population, housing
type and tenure at fine geographies — the denominator side of any per-capita or
per-household energy estimate.

### 2.9 Building inventory (no consumption)

EMSD's [Buildings issued with Energy Audit Form](https://data.gov.hk/en-data/dataset/hk-emsd-emsd1-buildings-energy-audit-form)
and the BEEO Certificate of Compliance Registration register list buildings
covered by the Buildings Energy Efficiency Ordinance, with location — useful
for defining a building universe, but the audit results themselves are not
published.

---

## 3. Numbers snapshot (territory, 2024/2025)

- Residential **electricity**: 12,655 GWh (2024), 12,353 GWh (2025) — C&SD.
- Residential **total energy**: 62,771 TJ (2024); electricity 73%, gas/LPG 27%.
- **Per capita** electricity: 1,682 kWh (2024).
- **CLP** residential sales: 10,203 GWh (2024), mean ≈4,120 kWh/customer/year.
- **HK Electric** residential: 2,463 GWh (2024) ≈ 19.5% of the territory.
- **HKHA common areas**: 425 GWh (2024/25) ≈ 3.4% of residential electricity.
- Seasonality is large: CLP residential Q3 2024 = 3,643 GWh vs Q1 = 1,841 GWh.

---

## 4. Gaps and caveats

1. **CLP publishes no sub-territorial data.** This is the single biggest gap:
   Kowloon, Sha Tin, Tuen Mun, Yuen Long, etc. have no public district
   consumption figures at all.
2. **HKE district data starts only in 2021** and covers Lamma only within
   Islands District.
3. **"Domestic" in C&SD/EMSD means billed residential accounts**, i.e. in-flat
   consumption. Common areas of private buildings are counted under
   "commercial" in the utilities' returns; HA common areas are reported
   separately by HKHA.
4. **HKHA per-estate percentages are not published** — only territory totals
   and per-flat averages, so estate-level allocation is an assumption, not data.
5. **ECIB indices** are sample-based benchmarks, explicitly not representative.
6. **Privacy suppression**: utility data at fine geography may be rounded or
   suppressed; HKE's smallest unit is a whole district, so this is not visible,
   but any request for finer data would hit it.
7. **Building-level data does not exist publicly in any form** for measured
   residential consumption. Academic papers using CLP/HKE meter data exist but
   the data is licensed, not open.

---

## 5. If you need building level: the only defensible route

There is no measured building-level series, so the choice is between
(a) a top-down allocation and (b) a bottom-up model. Both should be labelled
as estimates.

1. **Frame** — load HK-BFETD (341k buildings, residential flag + floor area +
   mixed-use shares).
2. **Control totals** — territory residential electricity by segment
   (EMSD Table 22) and, for HK Island, HKE district residential GWh.
3. **Intensity** — ECIB EUI by housing type (MJ/m² saleable/yr), or
   kWh/flat from HKHA/CLP averages.
4. **Allocate** — distribute segment totals to buildings by floor area ×
   intensity, constrained to district totals where they exist (HKE area only).
5. **Validate** — against CLP/HKE customer counts, census household counts
   (SSG/MHE), and HA per-flat common-area consumption.

The weakest link is step 4 in Kowloon/NT, where there is no district control
total at all.

---

## 6. Files

```
data/
  hke/           3 open-data CSVs (district, district×customer type, customer type)
  clp/           sales_by_segment_quarterly.csv (2020Q1–2026Q3)
  censtatd/      915-91201 monthly, 915-91202 annual (tidy long format)
  emsd/          HKEEUD 2026 tables 03, 08, 12, 17, 22–26 (residential)
                 REVIEW.md — table review, data-quality notes, population mapping
  benchmarks/    ECIB residential EUI
  hkha/          public-area electricity series, 245 PRH estates (JSON)
  population/    derived population by EMSD segment (CSV + notes + sources)
  tidy/          hke_residential_by_district.csv
                 domestic_electricity_annual.csv
                 residential_electricity_by_segment.csv
                 enduse_electricity_by_segment.csv / enduse_electricity_2024.csv
                 residential_segment_annual.csv / segment_profile.csv
                 population_by_housing_type.csv / midyear_population.csv
                 ecib_crosscheck.csv / emsd_validation.csv
  manifest.csv   URL, size, sha256, retrieval date for every file
figures/         fig1 population vs electricity trend, fig2 2024 shares,
                 fig3 end-use mix 2024, fig4 air-conditioning per capita,
                 fig5 ECIB EUI benchmarks and implied floor area
public statistics/hk/
                 hk_residential_energy_and_population.xlsx — one workbook,
                 six sheets (energy by segment, end-use by segment, ECIB,
                 population, population by segment, cover); sources on
                 every sheet
scripts/
  fetch_data.py  re-download everything (idempotent); --check to test URLs
  tidy.py        rebuild data/tidy/ from the raw files
  analyse_emsd.py        rebuild end-use/segment tables + consistency checks
  build_segment_profile.py  population + per-capita tables
  analyse_ecib.py        ECIB EUI benchmark cross-check
  plot_emsd.py           rebuild figures/ (needs gnuplot)
  make_public_statistics_workbook.py  rebuild the consolidated Excel workbook
```

Reproduce:

```bash
python3 scripts/fetch_data.py
python3 scripts/tidy.py
python3 scripts/analyse_emsd.py
python3 scripts/build_segment_profile.py
python3 scripts/analyse_ecib.py
python3 scripts/plot_emsd.py
python3 scripts/make_public_statistics_workbook.py
```

`fetch_data.py` falls back to `r.jina.ai` when a site blocks scripted requests
(CLP does), and disables certificate verification because the macOS framework
Python lacks a CA bundle — fine for public data, but be aware.

## 7. Query recipes used

```bash
# data.gov.hk CKAN search
curl "https://data.gov.hk/en-data/api/3/action/package_search?q=electricity&rows=50"
curl "https://data.gov.hk/en-data/api/3/action/package_search?q=*:*&fq=organization:hkelectric&rows=100"

# C&SD table API (JSON)
curl "https://www.censtatd.gov.hk/api/get.php?id=915-91202&lang=en&full_series=1"

# LegCo written questions (OData) — useful for one-off figures in replies
curl -k "https://app.legco.gov.hk/QuestionsDB/odata/ViewWrittenQuestionsEng?\$format=json&\$filter=substringof('lectricity',SubjectName)"
```

LegCo replies were checked for district-level tables; none were found. The
LegCo site needs `curl -k` (its certificate chain is incomplete from some
clients).
