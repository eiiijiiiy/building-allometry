# Review — EMSD Hong Kong Energy End-use Data 2026, residential tables

Reviewed 2026-11-11. Source release: **Hong Kong Energy End-use Data 2026**
(EMSD), downloaded to `data/emsd/` and recorded in `data/manifest.csv`.
All tables are annual, 2014–2024, territory-wide, in **terajoules (TJ)**.
1 TJ = 277.8 MWh = 0.2778 GWh; 3.6 TJ = 1 GWh.

---

## 1. What is in the folder

| File | EMSD table | Content | Role |
|---|---|---|---|
| `table03_residential_energy_by_fuel.csv` | 03 | Residential energy by fuel (town gas & LPG, oil & coal, electricity) + % shares | Control total by fuel |
| `table08_electricity_by_sector.csv` | 08 | Electricity by sector (residential, commercial, industrial, transport) + % | Sector context |
| `table12_electricity_by_enduse.csv` | 12 | Electricity by end-use, **all sectors combined** | Not residential — do not use for household end-use |
| `table17_residential_energy_by_segment.csv` | 17 | Total energy by housing segment (all fuels) | Segment totals |
| `table22_residential_electricity_by_segment.csv` | 22 | Electricity by housing segment | Segment electricity totals |
| `table23_public_housing_electricity_by_enduse.csv` | 23 | Public housing: electricity by end-use | End-use split |
| `table24_private_housing_electricity_by_enduse.csv` | 24 | Private housing: electricity by end-use | End-use split |
| `table25_ha_ssf_electricity_by_enduse.csv` | 25 | HA subsidised sale flats: electricity by end-use | End-use split |
| `table26_other_housing_electricity_by_enduse.csv` | 26 | Other housing: electricity by end-use | End-use split |

Segments are mutually exclusive and sum to the residential sector:
**Public Housing**, **Private Housing**, **HA Subsidized Sale Flats**,
**Other Housing**. End-uses: Cooking, Air Conditioning, Hot Water, Lighting,
Refrigeration, Office Equipment, Laundry, Others.

Not in the folder but part of the same release and relevant:
**table01** (population, GDP, per-capita indicators), **tables 18–21**
(total energy by end-use for each segment — the all-fuel counterpart of
23–26), **tables 09–11/13–14** (other fuels by sector/end-use). If the
analysis needs total *energy* end-use (gas cooking and water heating), tables
18–21 are required; this folder only supports **electricity** end-use.

---

## 2. Verification performed

- **Provenance**: all 9 files match the size and SHA-256 recorded in
  `data/manifest.csv`. `table23` was re-downloaded live from
  `emsd.gov.hk/.../2026/table23.csv` and is byte-identical.
- **Cross-table identities** (`scripts/analyse_emsd.py`,
  output `data/tidy/emsd_validation.csv`): 77 checks, **0 failures**.
  - sum of the four end-use tables = table22 segment total: max residual 2 TJ
    (2018 HA SSF).
  - sum of the four segments = table22 total = table03 electricity = table08
    residential: max residual 4 TJ (2018; rounding only).
  - table17 total = table03 total (gas + oil + electricity): max residual 1 TJ.
  - table12 end-use sum = table08 all-sector total: max residual 2 TJ.
- **Rounding scales**: segment tables are rounded independently to whole TJ,
  so ±1–2 TJ discrepancies are expected and harmless (0.01% of the total).
  Percentage columns in tables 03/08/12 are rounded to integers and can sum
  to 99–101; do not back-compute TJ from them.

**2024 headline values** (verified): residential electricity 45,558 TJ
(12,655 GWh) = 27.3% of Hong Kong electricity; residential total energy
62,771 TJ, of which electricity 72.6% and town gas/LPG 27.4%. By segment
(electricity): Public 11,789 TJ, Private 23,475 TJ, HA SSF 6,244 TJ, Other
4,049 TJ (table22 row sum 45,557 TJ — 1 TJ below table03).

---

## 3. Data-quality and comparability cautions

1. **These end-use tables are electricity-only.** Gas cooking and water
   heating sit in tables 18–21, not here. In 2024, electricity supplied only
   42% of cooking energy in public housing, 45% in HA SSF, 60% in private and
   55% in other housing; for hot water it supplied 22%, 12%, 37% and 66%
   respectively. Reading hot-water shares from tables 23–26 alone is
   misleading.
2. **Laundry is blank for 2014–2016.** The column exists only from 2017
   (EMSD notes: Laundry was split out of "Others" from the 2019 edition).
   For a 2014–2024 series, use **Laundry + Others**; otherwise "Others"
   appears to collapse by ~50% in 2017.
3. **Visible level shift between 2016 and 2017** in several end-uses, in all
   four segments at once: lighting −11% to −16%, refrigeration −15% to −22%,
   office equipment −12% to −18%. This is consistent with a survey/revision
   break, not a real one-year behavioural change. Treat 2014–2016 as a
   separate regime, or start trend analysis in 2017. (EMSD's revision
   chronology also records that residential end-use data for 2013–2022 were
   revised in the 2025 edition; the current 2026 tables are internally
   consistent.)
4. **Office Equipment falls 31–42% over 2014–2024 in every segment** — much
   larger than any plausible appliance-efficiency effect and likely reflects
   re-estimation/definitional change. Do not present it as a finding without
   checking older editions.
5. **Small segments are volatile.** Other Housing moves −10.8% (2022) then
   +10.8% (2024); treat single-year changes there with caution.
6. **Blanks vs zeros.** Table03's oil & coal column is blank for 2022–2024
   (negligible, effectively zero); Laundry is blank 2014–2016. Read blanks as
   "not published", not as zero, when computing growth rates.
7. **Definitions / naming**: "Other Housing" is defined by EMSD as *villas,
   bungalows and the like* (HKEEUD 2026, note xii) — a slice of what C&SD
   calls private permanent housing, not temporary housing. "HA Subsidized
   Sale Flats" was formerly the "Home Ownership" segment (note vii). EMSD
   uses US spelling in this table name; government prose uses
   "subsidised".
8. **No spatial or sub-annual detail.** These are territory-wide annual
   control totals, not district or building data (see project README §1).
9. **Residential = billed domestic accounts.** Common areas of private
   buildings are normally counted under commercial in utility returns; HA
   common areas are reported separately by HKHA, so they are not inside these
   segment totals.

---

## 4. What the 2024 electricity end-use matrix says

TJ and % of each segment's electricity (computed from tables 23–26):

| End-use | Public housing | Private housing | HA SSF | Other housing | All residential |
|---|---:|---:|---:|---:|---:|
| Air conditioning | 4,821 (40.9%) | 9,279 (39.5%) | 2,664 (42.7%) | 1,592 (39.3%) | 18,356 (40.3%) |
| Cooking | 1,965 (16.7%) | 4,556 (19.4%) | 1,082 (17.3%) | 762 (18.8%) | 8,365 (18.4%) |
| Refrigeration | 1,373 (11.6%) | 2,102 (9.0%) | 679 (10.9%) | 280 (6.9%) | 4,434 (9.7%) |
| Hot water | 888 (7.5%) | 2,293 (9.8%) | 280 (4.5%) | 587 (14.5%) | 4,048 (8.9%) |
| Office equipment | 957 (8.1%) | 1,649 (7.0%) | 504 (8.1%) | 247 (6.1%) | 3,357 (7.4%) |
| Lighting | 781 (6.6%) | 1,476 (6.3%) | 421 (6.7%) | 270 (6.7%) | 2,948 (6.5%) |
| Laundry | 413 (3.5%) | 884 (3.8%) | 258 (4.1%) | 149 (3.7%) | 1,704 (3.7%) |
| Others | 592 (5.0%) | 1,236 (5.3%) | 357 (5.7%) | 161 (4.0%) | 2,346 (5.1%) |
| **Total** | **11,790** | **23,475** | **6,245** | **4,048** | **45,558** |

Read-outs:

- **Air conditioning is the dominant use in every segment** (39–43% of
  electricity) and its share is still rising in public housing: 31.0% (2014)
  → 40.9% (2024). Per person, AC electricity in 2024 was 605 kWh (public),
  674 (HA SSF), 752 (private), 561 (other), 678 all-HK. It rose 9–36% between
  2016 and 2021 and fell 4–8% in 2024 — the same weather/COVID hump as total
  electricity (Figure 4).
- **Cooking is the second-largest use** (17–19%). Electricity's share of
  cooking rose from 37.0% in 2014 to 51.9% in 2024 while *total* cooking
  energy was flat (16,125 → 16,127 TJ) — i.e. electrification of cooking,
  not more cooking. This is invisible if only tables 23–26 are used.
- **Hot water differs sharply by segment** — 4.5% of electricity in HA SSF
  vs 14.5% in Other Housing — but that is largely a fuel-choice artefact:
  HA SSF uses gas for water heating (electricity = 12% of hot-water energy),
  whereas 66% of hot-water energy in Other Housing is electric.
- **Public housing uses proportionally more refrigeration and office
  equipment** than private housing, and has the lowest per-capita
  electricity (see §6).
- **Segment growth 2014–2024** (electricity): Public +7.3%, Private +3.3%,
  HA SSF −0.9%, Other +19.4%; total +4.9%. The 2020–2021 COVID peak
  (46,675 → 47,464 TJ) was followed by a 2022–2023 dip and a 2024 rebound.
- **Biggest end-use changes** (all residential, 2014→2024): cooking +40.0%,
  air conditioning +16.7%, hot water −5.0%, lighting −9.1%, refrigeration
  −7.1%, office equipment −32.7%, laundry+others −8.9%.

---

## 5. Using these tables well

1. For **electricity** end-use by segment: tables 23–26 are clean and
   internally consistent — use them directly.
2. For **total energy** end-use (cooking, hot water especially): fetch tables
   18–21 from the same release; do not infer gas from 23–26.
3. For a **time series**, use 2017–2024 for end-use shares, or aggregate
   Laundry + Others and annotate the 2017 break and the office-equipment
   revision.
4. These are **control totals**, not building data. For building-level work
   they are the segment-level constraints described in README §5.

---

## 6. Population for each segment

C&SD publishes population by type of housing only at census/by-census years
(2006, 2011, 2016, 2021); for other years the Housing Bureau publishes
population *shares* by housing type. There is **no published annual population
series for EMSD's four segments**, and EMSD's segments are not identical to the
census housing types:

- **Public Housing** ≈ public rental housing (HA PRH + interim housing,
  HKHS rental + SEN, LPH from 2025).
- **HA Subsidized Sale Flats** = HA-only share of subsidised sale flats
  (~95.4%); HKHS/URA sale flats go with private housing.
- **Private Housing** ≈ private residential flats + HKHS/URA subsidised sale
  flats.
- **Other Housing** ≈ villas/bungalows/village houses *plus* the residual
  quarters with nowhere else to go (staff quarters, non-domestic quarters,
  temporary housing). Only the villas/bungalows part is documented by EMSD
  (HKEEUD 2026, note xii); the rest is an inference.

The mapping follows the population research task
(`data/population/notes.md`, `sources.md`); it is a considered inference, not
an EMSD definition. The tables below use published population where it exists
and state the derivation everywhere else.

### 6.1 Population by official housing type (thousands)

| Year | Total | Public rental | Subsidised sale flats | Private permanent | Temporary | Non-domestic | Basis |
|---|---:|---:|---:|---:|---:|---:|---|
| 2014 | 7,229.5 | 2,111.0 | 1,192.9 | 3,882.2 | 43.4 | – | derived: HB shares × mid-year pop |
| 2016 | 7,336.6 | 2,131.6 | 1,161.2 | 3,901.7 | 54.6 | 87.5 | 2016 by-census, exact |
| 2021 | 7,413.1 | 2,175.4 | 1,161.1 | 3,921.8 | 62.4 | 92.4 | 2021 census, exact |
| 2024 | 7,524.1 | 2,212.1 | 1,151.2 | 4,108.2 | 52.7 | – | derived: HB shares × mid-year pop |
| 2025 | 7,498.9 | 2,195.0 | 1,146.2 | 4,090.3 | 67.4 | – | derived: HB shares × mid-year pop |

Sources: census/by-census exact from C&SD table 174-05002; 2014/2024 shares
from Housing Bureau *Housing in Figures 2025*, 2025 shares from *2026*;
mid-year population from C&SD table 110-01001. Census-year totals include
non-domestic housing; derived years do not separate it. The 2016 and 2021
totals equal the mid-year population estimates to within 0.1%, which is a
useful consistency check.

### 6.2 Mapping to EMSD segments, 2024

| EMSD segment | Population | Pop. share | Electricity GWh | Elec. share | kWh per person |
|---|---:|---:|---:|---:|---:|
| Public Housing | 2,212,085 | 29.4% | 3,274.7 | 25.9% | **1,480** |
| HA Subsidized Sale Flats | 1,097,773 | 14.6% | 1,734.4 | 13.7% | **1,580** |
| Private Housing | 3,425,882 | 45.5% | 6,520.8 | 51.5% | **1,903** |
| Other Housing | 788,360 | 10.5% | 1,124.7 | 8.9% | **1,427** |
| **Total** | **7,524,100** | **100%** | **12,654.7** | **100%** | **1,682** |

Mapping (full derivation in `data/population/notes.md`):

- **Public Housing** = C&SD public rental housing: HA PRH + interim housing,
  HKHS rental + Senior Citizen Residences Scheme (LPH from 2025). EMSD's own
  ECIB glossary defines R1 as "Housing Authority Rental Flat or Housing
  Society Rental Flat", which supports including HKHS.
- **HA SSF** = HA-only share of C&SD subsidised sale flats (HOS/TPS/PSPS/
  MIHS/BRO/MSS/GSH): 95.36% of the SSF population, solved from 2021 census
  occupancy rates (2,796 vs 2,918 occupants per 1,000 units for HA vs HS).
- **Private Housing** = private residential flats + HKHS/URA subsidised sale
  flats. ECIB R2 ("Private Housing") contains R21 HS SSF + R22 private flats +
  R23 houses; since EMSD puts houses in Other, R2 less R23 gives this block.
- **Other Housing** = villas/bungalows/modern village houses + simple stone/
  traditional village houses + staff quarters + non-domestic quarters +
  temporary housing. Only the houses/village houses part is documented
  (HKEEUD note xii); the rest is the residual assumption needed to make the
  four segments cover the whole population.

The all-Hong-Kong figure reproduces EMSD's published 1,682 kWh exactly
(45,557 TJ ÷ 7,524,100), confirming that (a) EMSD's per-capita denominator is
the total population and (b) the four segments are meant to partition it.

### 6.3 Per-capita electricity trend (kWh/person)

| Segment | 2016 | 2021 | 2024 |
|---|---:|---:|---:|
| Public Housing | 1,381 | 1,553 | 1,480 |
| Private Housing | 1,871 | 2,036 | 1,903 |
| HA Subsidized Sale Flats | 1,512 | 1,629 | 1,580 |
| Other Housing | 1,427 | 1,511 | 1,427 |
| Total (all HK) | 1,633 | 1,779 | 1,682 |

Private housing has the highest per-capita electricity (1,903 kWh in 2024,
about 29% above public housing); HA SSF sits in between; Other Housing is
lowest, but that number is the least certain because it depends on the
residual allocation. The 2021 peak and 2022–2024 fall are visible in every
segment — the 2024 values are back close to, or below, their 2016 levels
except for private housing.

**Mapping uncertainty.** The segment names pin down Public Housing and HA SSF
well; the Private/Other split is an inference. The population research
document lists these 2024 alternatives (total unchanged):

| 2024 population | Primary | HS/URA SSF → Other | Staff quarters → Private | Both |
|---|---:|---:|---:|---:|
| Private Housing | 3,425,882 | 3,372,467 | 3,498,492 | 3,445,077 |
| Other Housing | 788,360 | 841,775 | 715,750 | 769,165 |
| → implied Other kWh/person | 1,427 | 1,336 | 1,571 | 1,462 |

A narrower reading, in which only villas/bungalows/village houses count as
"Other Housing" and staff quarters, non-domestic and temporary quarters are
outside the four segments, gives Other Housing ≈0.57m people and ≈1,980 kWh
per person. Treat the Other Housing per-capita figure as a range of roughly
1,300–2,000 kWh, not a point estimate. Other caveats: HIF shares are rounded
to 0.1 pp (±~3,800 persons); 2016/2021 rows are pinned to census totals (so
they test the arithmetic, not the mapping); "Public Housing" is
HA+HS+LPH (subtract 75,258 for HKHA-only); and population is the resident
population while energy is billed domestic consumption (vacant flats /
institutions create small scope differences).

---

## 7. ECIB energy use intensity benchmarks

EMSD's Energy Utilisation Index (ECIB) is a separate, sample-based benchmarking
tool from the HKEEUD. The values below were re-checked live on 2026-11-11
(page last updated 29 Apr 2026); they match
`data/benchmarks/ecib_residential_eui.csv`.

| ECIB group | ECIB definition (glossary) | MJ/m²/yr | ≈kWh/m²/yr |
|---|---|---:|---:|
| R1 Public housing — PRH | HA rental flat or HKHS rental flat | 671 | 186 |
| R21 HS subsidised sale flats | Housing Society subsidised sale flat | 462 | 128 |
| R22 Private residential flats | private developed housing | 507 | 141 |
| R23 Houses | villas, bungalows, modern/traditional village houses | 422 | 117 |
| R3 HA subsidised sale flats | HA Home Ownership Scheme flat | 534 | 148 |

Notes: energy in common areas is excluded from the residential groups and
reported under commercial group C9; EUI is annual energy per m² of **saleable**
floor area. EMSD cautions that the indices come from "a limited size of
samples" and "should not be construed as representative energy consumption
levels of the population, nor as territory-wide standards". The page does not
explicitly state the fuel scope; the all-energy reading is the consistent one
(see below).

**Mapping.** ECIB independently supports the segment mapping used in §6:
R1 covers HA **and** HKHS rental; R3 is HA-only HOS; R2's R21+R22 correspond to
EMSD Private Housing and R23 (houses) to EMSD Other Housing.

**What the benchmarks imply.** Applying each group's EUI to the 2024 segment
total energy (table17) gives an implied saleable floor area:

| EMSD segment | ECIB group | EUI MJ/m² | Total energy 2024, TJ | Implied floor area, million m² | Implied m²/person |
|---|---|---:|---:|---:|---:|
| Public Housing | R1 | 671 | 17,673 | 26.3 | 11.9 |
| HA SSF | R3 | 534 | 9,585 | 17.9 | 16.4 |
| Private Housing | R22 | 507 | 30,516 | 60.2 | 17.6 |
| Other Housing | R23 | 422 | 4,996 | 11.8 | 15.0 |
| **All HK** | weighted | 540 | 62,770 | 116.3 | 15.5 |

Derived in `data/tidy/ecib_crosscheck.csv`. The all-housing implied
15.5 m²/person is close to the 2021 census median of 16 m²/person of
accommodation (C&SD table 174-05009), which is a useful sanity check. It is
not a validation: the mapping, the ECIB sample and the population denominators
all carry uncertainty. If ECIB were electricity-only rather than all-energy,
the implied area would fall to ~84 million m² (~11.2 m²/person), much less
plausible against the census median. At segment level the public-housing
implied area (11.9 m² saleable/person) is below the Housing Bureau's average
living space for HA PRH tenants (14.3 m² IFA/person, 2026; not directly
comparable, IFA vs saleable), suggesting the R1 sample may overstate intensity
relative to the territory average, or that scopes differ.

**Use.** ECIB is a per-m² benchmark for comparing and allocating energy
(README §5 step 3), not a control total. Do not scale segment totals by EUI on
the assumption that the benchmark is representative. Figure 5 shows the five
group EUIs and the implied floor area per person.

## 8. Figures

Generated by `scripts/plot_emsd.py` (gnuplot, PNG):

| Figure | What it shows |
|---|---|
| `figures/fig1_population_vs_electricity.png` | 2×2: total electricity vs population (2014=100), electricity by segment (annual), population by segment (2016/2021/2024 anchors joined), electricity per capita by segment |
| `figures/fig2_segment_shares_2024.png` | 2024 population share vs electricity share, and kWh per person by segment |
| `figures/fig3_enduse_mix_2024.png` | 2024 electricity end-use mix by segment |
| `figures/fig4_ac_per_capita.png` | Air-conditioning electricity per capita by segment (2016/2021/2024) and annual AC electricity by segment |
| `figures/fig5_ecib_eui.png` | ECIB benchmark EUI by residential group, and the floor area per person implied by applying the benchmarks to the 2024 segment totals |

![Population and electricity trends](../../figures/fig1_population_vs_electricity.png)
![2024 segment comparison](../../figures/fig2_segment_shares_2024.png)
![2024 end-use mix](../../figures/fig3_enduse_mix_2024.png)
![Air-conditioning per capita](../../figures/fig4_ac_per_capita.png)
![ECIB EUI benchmarks](../../figures/fig5_ecib_eui.png)

## 9. Files produced by this review

| File | Content |
|---|---|
| `data/tidy/emsd_validation.csv` | 77 consistency checks (value vs reference, residual, status) |
| `data/tidy/enduse_electricity_by_segment.csv` | long format: 2014–2024 × 4 segments × 8 end-uses, TJ and % of segment |
| `data/tidy/enduse_electricity_2024.csv` | 2024 matrix, TJ |
| `data/tidy/residential_segment_annual.csv` | year × segment: electricity TJ/GWh, non-electric TJ, total energy, electricity share, segment share |
| `data/tidy/population_by_housing_type.csv` | population by official housing type, selected years, with basis/source |
| `data/tidy/segment_profile.csv` | EMSD segments × population, households, electricity, kWh per capita and AC kWh per capita for 2016/2021/2024 |
| `data/tidy/ecib_crosscheck.csv` | ECIB EUI by segment, implied floor area and implied m²/person (2024) |
| `data/population/population_by_housing_segment.csv` | population denominators by EMSD segment (derived; research deliverable) |
| `data/population/notes.md` | mapping evidence, arithmetic, sensitivity and caveats |
| `data/population/sources.md` | every source with exact table/report, URL and retrieval date |
| `scripts/analyse_emsd.py` | rebuilds the three energy tables + checks |
| `scripts/build_segment_profile.py` | rebuilds population + per-capita tables |
| `data/tidy/midyear_population.csv` | C&SD mid-year population, 2014–2025 |
| `scripts/analyse_ecib.py` | rebuilds the ECIB cross-check table |
| `scripts/plot_emsd.py` | rebuilds the five figures (needs gnuplot) |
| `figures/*.png` | the five charts above |

Reproduce:

```bash
python3 scripts/analyse_emsd.py
python3 scripts/build_segment_profile.py
```
