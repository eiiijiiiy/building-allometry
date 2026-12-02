# Audit — GHSL city four-relation regressions (`task-4`)

**Verdict: PASS.** All 16 cities × 4 relations reproduce with an independent
implementation to ≤ 4.98 × 10⁻⁵ on a, b and R² (CSV is written rounded to 4
decimal places), far inside the 1 × 10⁻³ tolerance. No anomaly in the numbers;
modelling caveats are listed at the end.

## Inputs verified

- Script under test: `work/globe_osm/21_city_four_relations.py` (read, not imported).
- Outputs: `figures/osm/ghsl_city_relations.csv`, `figures/osm/ghsl_city_relations.md`,
  `figures/osm/city_relations_ghsl/*.png` (16 files).
- These local copies are **byte-identical to the lab copies** used for the audit:
  CSV sha256 `d5258915…d259108`, MD sha256 `7da76a57…fb6e7ea`, and the sorted
  hashes of all 16 PNGs match the lab (`city_relations_ghsl/` on
  `lab-tailscale:/media/yijie/Getea/BUILDING_3D/globe_osm`). The lab was only read;
  no lab file was modified.
- Independent recomputation: closed-form OLS on centred log₁₀ sums
  (`b = Sxy/Sxx`, `a = ȳ − b x̄`, `R² = 1 − SSres/SStot`) over
  `city_subsets/<slug>.parquet`, `wall_volume_valid` rows only. `numpy.polyfit`
  was run as a second, differently-conditioned implementation. The script under
  test was **not** imported or executed.

## 1. Convention vs code — PASS

The code documents and implements `log10(y) = a + b·log10(x)` with OLS via
`scipy.stats.linregress` (`a` = intercept in log₁₀(y), `b` = exponent,
`R² = rvalue²`; lines 13–15, 94–101, 211–214). Both axes are log₁₀: the scatter
is drawn at `10**lx, 10**ly`, contours at `10**X, 10**Y` on `xscale/yscale="log"`,
and annotations are `log10Y = a + b log10X`. It is **not** `a·log10(x)^b`. The MD
summary states the same model. My independent fit under this convention
reproduces the CSV — the convention claim is correct.

## 2. Numerical comparison (CSV − independent) — PASS

| relation | max &#124;Δa&#124; | max &#124;Δb&#124; | max &#124;ΔR²&#124; |
|---|---|---|---|
| perim_height | 4.48e-05 | 4.89e-05 | 4.67e-05 |
| foot_height | 4.92e-05 | 4.95e-05 | 4.88e-05 |
| vol_wall | 4.41e-05 | 4.95e-05 | 4.93e-05 |
| vol_foot | 4.98e-05 | 4.68e-05 | 3.66e-05 |

- max difference over all 192 a/b/R² values: **4.98 × 10⁻⁵** (≈ 20× smaller
  than the 1e-3 tolerance; it is exactly the CSV's 4-dp rounding floor of 5e-5).
- Second implementation: closed-form vs `numpy.polyfit` differ by ≤ 2.0e-15 on
  a/b; residual-based R² vs `rvalue²` differ by ≤ 1.4e-14.
- `uc_id`, `boundary_area_km2`, `n_buildings`, `n_valid`: exact match (Δ = 0).
- All 16 cities present, no NaN / null fit cells (`MIN_N = 100` never triggered).

## 3. Row filter and n counts — PASS

- `n` per relation equals `n_valid` for all 16 cities (Δ = 0), and equals the
  independently counted `wall_volume_valid` rows. **0** rows were dropped by the
  additional finite/positive guard.
- Landmarks match: Paris **n = 133,047**, Cairo **n = 2,891**.
- The valid-row filter is genuinely applied, not accidentally all rows: the
  unfiltered fit differs from the CSV by up to 0.178 in a/b (Lagos, which has
  425/4,632 invalid rows), 0.044 (Paris, 15,229/148,276 invalid), 0.011 (Berlin);
  cities with negligible invalid counts differ only at rounding level. The CSV
  therefore matches the documented `wall_volume_valid`-only convention.

## 4. Physical plausibility — PASS, with modelling notes

- `vol_wall` R²: 0.9279–0.9728 — every city **> 0.9** (min Hong Kong 0.9279).
- `vol_foot` b: 0.4958–0.7798 — every city **< 1**.
- `vol_wall` b: 0.6577–0.7870. This is *systematically below the “b≈1” rule of
  thumb*, and it is **expected from the exact column identities**
  (`wall = perimeter·H`, `volume = footprint·H`; verified to 6e-8 relative
  deviation, i.e. float32 rounding). Then `wall = volume·(P/A)` and
  `b = 1 + d log10(P/A)/d log10(volume)`. In Paris the median P/A falls
  645 → 215 (per 10³ m) over the volume range, giving ≈0.72 — exactly the fitted
  0.7217. So b<1 reflects buildings becoming more compact with size, not an error.
- Height relations are weak in every city: `perim_height` R² = 0.0605–0.4441,
  `foot_height` R² = 0.1149–0.4206; `perim_height` b = 0.264–0.940 with large
  negative intercepts (Mumbai −1.0257, Dubai −0.6007, Singapore −0.3700).
  This is the already-documented “height relations weak / saturating” issue
  (HANDOFF §5): E_Height is discrete in low-measured-share cities (mostly
  `3 × levels`, e.g. Paris median bins 3/6/9/15/18 m), so a single power law
  cannot follow the conditional ridge. It is a model-quality caveat, not a
  regression-computation error.

## 5. Plot spot-check (Paris, Cairo) — PASS

Inspected at full resolution (1870×1734). In both figures: 4 log–log panels,
titles/axis labels match the relation, and the in-panel annotation
`a / b / R² / n` matches the CSV row exactly (e.g. Paris (c): +0.4769 / +0.7217
/ 0.9606 / n=133,047; Cairo (a): +0.5812 / +0.3287 / 0.0605 / n=2,891). The fit
line follows the density ridge in (c) `vol_wall` and (d) `vol_foot`; in (a)/(b)
the OLS line does not follow the flat/saturating ridge — consistent with the low
R² above and the documented weak height relation, not a plotting error. All 16
PNGs open cleanly, same dimensions, non-trivial size.

## Anomalies / caveats (none of these break the verification)

1. **Cairo is a small, biased input sample**: 2,891 valid buildings in a
   1,674 km² urban centre = 1.7 buildings/km² (vs 27 for Mexico City, 327 for
   Tokyo); only 10.9 % of 1 km cells contain a height/levels-tagged building
   (known input-coverage limitation, HANDOFF §5 — the panel parquet contains
   only buildings with `height` or `building:levels`). Its `perim_height` /
   `foot_height` R² (0.06 / 0.12) are therefore unreliable; the vol relations
   are still strong (R² 0.938 / 0.756).
2. **Filtered invalid rows are material for Lagos/Paris**: 425/4,632 (9.2 %) and
   15,229/148,276 (10.3 %) rows dropped; the fits differ by up to 0.178 (Lagos)
   if invalid rows are included. The CSV output uses the correct filtered set.
3. Country text for Mexico City is mojibake in CSV/MD (`MÃ©xico`) — cosmetic,
   inherited from the boundary GeoJSON; numbers unaffected.
4. CSV/MD values are rounded (4 dp / 3 dp respectively); all residual
   differences are rounding-level, not numerical.

## Verdict summary

| check | result |
|---|---|
| 1. Independent recomputation (a, b, R²), all 16 cities | **PASS** (max |Δ| 4.98e-05) |
| 2. log₁₀–log₁₀ convention matches code and docs | **PASS** |
| 3. `wall_volume_valid` row filter + n counts | **PASS** (Δn = 0; Paris 133,047, Cairo 2,891) |
| 4. Physical plausibility | **PASS** (vol_wall R² min 0.9279; vol_foot b max 0.7798); notes above |
| 5. Plot spot-check, 2 cities | **PASS** (annotations/labels/axes match) |
