# citydb-solar-embree

Solar exposure for 3DCityDB **v5** building models. Buildings are split into
precomputed tiles, ray-traced with Embree, and processed by region-growing
workers that share a bounded per-tile scene cache. Results are stored as one
compact row per building.

The design follows TUM's `citydb-v4-solar` tiling scheme: 100 m surface tiles,
a 3 x 3 intersection tile (one tile of shadow buffer), and a DGM-sized
neighbourhood (`dgm_size_m`, default 20 km).

## Repository layout

| Path | Purpose |
|---|---|
| `src/citydb_solar/` | Python package: CityDB v5 readers, serial/parallel runners, tiling, scheduler, cache, result storage |
| `src/citydb_solar/parallel.py` | Region workers, coordinator, thread/writer budgets, detailed-terrain composition, main parallel entry |
| `src/citydb_solar/parallel_support.py` | Campaign manifest, sidecar import, tile SQL, result transactions |
| `src/citydb_solar/tiling.py` | TUM tile-grid math, tile SQL tables, building assignment |
| `src/citydb_solar/region_tiles.py` | Pure-Python region-growing scheduler |
| `src/citydb_solar/scene_cache.py` | Per-tile building `TileScene` cache and byte accounting |
| `src/citydb_solar/terrain_tiles.py` | Detailed local-TIN 2-hop terrain tile cache, block store and shared byte budget |
| `src/citydb_solar/database.py` | CityDB v5 adapter + compact result persistence |
| `src/citydb_solar/database_v5.py` | CityDB v5 feature/property/geometry queries, LoD1/LoD2 receivers |
| `cpp/native.cpp` | Embree `Scene`, `TileScene`, `CompositeScene` |
| `scripts/tile_citydb_v5.py` | Build the `solar_tiling` sidecar for a city |
| `scripts/coarsen_regional_terrain.py` | Replace regional TIN with a coarsened heightfield mesh (`--step-m`; 100 m in the current 218 DBs) |
| `scripts/repair_sidecar_roots.py` | Repair an older sidecar (root-only buildings + terrain catalog) |
| `scripts/run_nyc_solar_parallel_218.py` | Main parallel launcher |
| `scripts/queue_city_runs.sh` | Simple sequential queue |
| `scripts/queue_city_runs_retry.sh` | Completion-checking sequential queue with crash retry |
| `examples/*_full_218.json` | Full-city run configurations |
| `benchmarks/shading_overhead.py` | Native shading overhead benchmark |
| `viewer/` | Optional browser viewer/server |

## Install / build

```bash
conda env create -f environment.yml
conda activate citydb-solar
export CMAKE_PREFIX_PATH="$CONDA_PREFIX"
python -m pip install --no-build-isolation -e .
```

This builds `citydb_solar._native` from `cpp/native.cpp`. The native module
exposes the serial `Scene` and the tiled `TileScene` / `CompositeScene` classes.

Tests:

```bash
pytest -q                       # pure tests everywhere; DB/native tests skip without env
CITYDB_DSN='service=citydb_v5' pytest -q tests/test_parallel.py
```

## Main invocation

Parallel run (one process pool, one campaign):

```bash
export PGSERVICEFILE=/path/to/<city>/citydb-v5/pg_service.conf
export PGSERVICE=citydb_v5
export CITYDB_DSN='service=citydb_v5'

python scripts/run_nyc_solar_parallel_218.py \
  --config examples/nyc_full_218.json
```

For a detached run:

```bash
tmux new-session -d -s nyc-solar-full \
  'python scripts/run_nyc_solar_parallel_218.py --config examples/nyc_full_218.json'
```

The simple queue example is `scripts/queue_city_runs.sh`. For unattended runs
use `scripts/queue_city_runs_retry.sh`: after each city process exits it checks
the latest campaign's tiles and only moves on when there are no NEW, PROCESSING
or FAILED tiles; otherwise it relaunches the same config (up to 5 attempts,
60 s apart by default), resuming from the campaign checkpoint.

```bash
bash scripts/queue_city_runs_retry.sh              # Zurich -> NYC -> Tokyo
bash scripts/queue_city_runs_retry.sh 5 60 nyc zurich tokyo
```

Progress is written to `<output_dir>/status.json`, `progress.jsonl`, and the
campaign tables.

Campaign identity is the database + CRS frame + tiling parameters + year +
selection settings. A stopped campaign resumes by using the same config:
`reset_interrupted` turns abandoned PROCESSING tiles back into NEW tiles;
DONE/EMPTY tiles are skipped.

## Tiling

### Scheme

- 100 m x 100 m surface tiles (`tile_size_m`), metric frame.
- 3 x 3 intersection tile = one tile of shadow buffer.
- DGM tile = `(2N+1)^2` tile block, `N = ceil(dgm_size_m / tile_size_m)`.
- Tile ids are row-major and **0-based**: `tile_id = tile_row * n_cols + tile_col`.
- A building belongs to exactly one tile: the tile containing the centroid of
  its CityDB `feature.envelope`.

Only root `bldg:Building` features are tiled. `bldg:BuildingPart` is not a
separate solar building; it is handled through the root's descendants.

### Sidecar tables (`solar_tiling` schema)

| Table | Meaning |
|---|---|
| `grid` | grid provenance: x0/y0, n_cols/n_rows, tile_w/tile_h, hops, SRID, building_scope, completion |
| `building_centroid` | one envelope centroid per root building |
| `building_tile` | building_id -> tile_row/tile_col/tile_id |
| `tile_buildings` | tile_id -> ordered building_id array |
| `tile` | occupied tiles: id/row/col, native bbox, `status` (`pending`/`done`) |
| `block` | terrain blocks intersecting the grid: objectid, role (`local`/`regional`), bbox, tile range |
| `tile_blocks` | tile_id -> block_id array, dilated by `hops` tiles |
| `terrain` | grid-independent catalog of **all** relief features (local/regional) |
| `unassigned_building` | buildings without an envelope/tile |
| `meta` | centroid scope, extent, provenance |

`tile.status` is the durable resume state: it is set to `done` only in the
same transaction that writes all results for that tile and marks the campaign
tile DONE/EMPTY. A rollback leaves it pending for retry.

### Building tiling procedure

1. Read all root `bldg:Building` envelopes in one scan and compute centroids
   and the envelope extent.
2. Build the 100 m metric grid anchored at the envelope minimum.
3. Assign each root to a tile by centroid arithmetic (clamped at the grid edge).
4. Build `tile_buildings` arrays and the occupied `tile` rows.
5. Read detailed terrain (`dem:TINRelief`) envelopes; map each block bbox to a
   tile range; store the block and its `hops`-dilated `tile_blocks` arrays.
6. Write `terrain` from **all** `relief_features.tsv` rows, independent of the
   grid, so the far-field coarse layer can be loaded in full.
7. Record the grid key and mark the grid complete.

Command:

```bash
python scripts/tile_citydb_v5.py \
  --service-file /path/to/<city>/citydb-v5/pg_service.conf \
  --city <city> --tile-size 100 --hops 1 [--rebuild] [--skip-blocks]
```

If the sidecar already exists and is complete, the script reuses it. The
parallel pipeline imports this sidecar instead of scanning `citydb.feature`
again; if the sidecar is missing/incompatible it falls back to the scan.

### Regional replacement terrain

`scripts/coarsen_regional_terrain.py` replaces every regional TIN with a
heightfield mesh of a configurable step, preserving the CityDB
feature/property links. The current 218 databases use 100 m for the three
cities (`--step-m 100` is the production value; the script default remains
500 m for other data):

```bash
python scripts/coarsen_regional_terrain.py \
  --service-file .../pg_service.conf --city <city> --step-m 100 --apply
```

It backs up originals to `solar_tiling.terrain_regional_backup`, records
applied geometry ids in `terrain_regional_coarse`, and prints the restore SQL.
The regional layer is loaded once per worker as a static `_native.TileScene`
and composed into every target scene. It is deliberately outside the tile caches
and is not part of the detailed local-TIN cache; the coarse-beyond-2-hop split
is the remaining integration step (see below).

## LoD handling (Tokyo and mixed data)

`database_v5.receivers(..., lod1_fallback=True)` implements:

- **LoD1 only** -> LoD1 solid is converted to roof/wall receivers.
- **LoD2 only** -> LoD2 semantic surfaces are used.
- **both LoD1 and LoD2** -> **only LoD2** is used; LoD1 is excluded because the
  root has a higher-LoD property.

Enable fallback with `"lod1_receiver_fallback": true` (Tokyo config). Zurich is
LoD2, so it is off.

## Native Embree layer

`cpp/native.cpp` contains:

- `Scene` — serial whole-city scene (unchanged public API).
- `TileScene` — one immutable Embree scene per tile. Vertices are stored
  centred/float32; owner arrays carry polygon/building/kind per triangle.
- `CompositeScene` — one top-level scene with an identity instance per member
  `TileScene`; rays are transformed across instances and nearest hits are
  attributed to the owning instance.

Filter/query behaviour:

- nearest valid hit across instances;
- source-polygon exclusion (the emitting polygon does not shadow itself);
- blocker classification: other building / terrain / self / unclassified;
- direct and diffuse integration with the same sky directions.

The C++ module is wrapped by `scene_cache.TileSceneCache`, which builds a
`TileScene` once per cached tile and accounts Python+native bytes.

## Region growing and cache

`region_tiles.py` implements a deterministic region scheduler:

- seed tile, then a queue ordered by cached-neighbour count (cache score),
  Manhattan distance, row/column;
- admission controlled by `queue_max` and `cache_cap_tiles` with low-water
  hysteresis;
- when the local queue is exhausted, it jumps to the nearest claimable pending
  tile using indexed campaign SQL.

The target scene is `CompositeScene` of the target tile plus its cached k-hop
building neighbours. Only target-tile buildings are receivers. This avoids
building merged scenes per target and avoids duplicate copies of the same
neighbour geometry. Stale scenes are evicted with the scheduler keep-set.

### Terrain ownership

Terrain is split by distance from the target, with separate caches:

| Layer | Extent | Cache | Config |
|---|---|---|---|
| Buildings | target + `hops` (default 1) tile neighbours | process-local `TileSceneCache` | `parallel.hops`, `cache_cap_tiles` |
| Detailed local TIN | target + `terrain_hops` (default 2) tile neighbours = a 5 x 5 x 100 m block | process-local `DetailedTerrainCache`, shared byte budget | `parallel.terrain_hops`, `parallel.cache_cap_bytes` |
| Coarse regional | always resident, global | one static `_native.TileScene` per process, outside the caches | `parallel.coarse_terrain` |

The detailed cache source is **local `dem:TINRelief` only** (`solar_tiling.block`
role `local`; the grid-independent `solar_tiling.terrain` catalog / `terrain_tsv`
local rows are used when blocks are absent and also supplement blocks outside
the building grid). Regional geometry never enters the detailed cache: one
terrain-only native `TileScene` is built per 100 m tile and target scenes
compose the `(2*terrain_hops+1)^2 = 25` tiles of that patch.

Extraction contract: local TIN triangles are assigned to the 100 m grid cell
containing their XY centroid (the same axial metric grid as the building
tiles). Every triangle therefore belongs to exactly one terrain tile and the
patch is covered without duplicate triangles. A triangle can straddle the
patch boundary by its own extent (the current CityDB local TINs use ~30 m
triangles); beyond the patch the coarse regional layer is responsible for the
far field. The detailed cache is byte-accounted together with the building
tiles: `parallel.cache_cap_bytes` (default 1 GiB per worker) covers building
scenes + detailed terrain scenes + parsed local TIN blocks. Stale detailed
terrain is evicted after every tile: the current target and every terrain tile
within `terrain_hops` of a tile still in the scheduler queue are retained;
parsed local blocks not needed by that keep set are released too. Raising
`terrain_hops` widens the patch and the retained working set.

`parallel.py` owns the process workers; `parallel_support.py` owns the
campaign/tile SQL, sidecar import and local-TIN parsing. `compose_target_scene`
is the single composition point (building 1-hop + detailed terrain 2-hop +
`terrain_provider` extras + coarse scene); the lead-owned coarse-beyond-2-hop
layer will replace the coarse append there. `terrain_provider(target,
required_tiles)` remains an extra-scene hook. The centroid-boundary assumption
above is the one approximation of the current extraction; clipping TIN
triangles to the tile cell is the future refinement if a city has local TIN
triangles larger than the patch boundary tolerance.

## Parallelism

There are three separate mechanisms:

1. **Tiles** — `parallel.tile_workers` worker processes; each owns a region
   and processes one tile at a time. Implemented by `region_worker`,
   `RegionWalker`, and the process pool in `parallel.py`.
2. **Rays** — `parallel.threads` is the **total** ray-thread budget; it is
   partitioned across `tile_workers`. Each worker sets `OMP_NUM_THREADS` and
   its CPU affinity, and Embree/OpenMP parallelizes the rays of the current
   building. Buildings inside a tile are processed sequentially.
3. **Result writes** — `parallel.database_writers` write slots; each commits
   one tile transaction. `database_work_mem` sets the PostgreSQL `work_mem`
   for every reader/writer connection.

Oversubscription is allowed (e.g. 24 workers x 100 ray threads on 96 cores),
but this is a throughput/CPU trade-off, not a requirement. The validated
full-city configs use queue 48, 64 cached tile scenes, 1 GB work_mem, and
8 writers.

## Result storage

The current schema has one compact row per building run in
`solar_embree.building_points` (no `point_monthly` / point-balance tables):

```text
building_points(
  run_id uuid, building_id bigint, point_count int, months smallint[],
  points jsonb,
  full_direct real[], blocked_other_direct real[], blocked_terrain_direct real[],
  blocked_self_direct real[], blocked_unclassified_direct real[],
  full_diffuse real[], blocked_other_diffuse real[], blocked_terrain_diffuse real[],
  blocked_self_diffuse real[], blocked_unclassified_diffuse real[],
  sky_factor real[], sky_visible_fraction real[])
```

Point order is fixed: sorted by `(thematic_id, polygon_id, original_index)`.
`points` contains, in that order, `point_index`, x/y/z, `polygon_id`,
`thematic_id`, and `area_m2`.

Each numeric array is flattened point-major over 12 months:

```text
array_index = point_index * 12 + (month - 1)
```

`received` is **not stored**:

```text
received_direct  = full_direct
                 - blocked_other_direct - blocked_terrain_direct
                 - blocked_self_direct  - blocked_unclassified_direct
received_diffuse = full_diffuse - the same four diffuse blockers
```

The engine validates this closure before saving. `runs` stores metadata/timings,
`polygon_sources` maps polygon identities to CityDB geometry, and
`surface_monthly` / `surface_solar_balance_monthly` / the
`building_solar_balance_monthly` view retain small per-surface and per-building
aggregates for export and CityDB attribute attachment.

Writes are implemented in `database.py`:

- `save_tile_results(...)` — one transaction for all buildings of a tile;
- `persist_tile_results(...)` — inserts results, marks the campaign tile
  DONE/EMPTY, and sets `solar_tiling.tile.status='done'` in the same transaction;
- `ensure_results_schema(...)` — creates the compact schema once before workers start.

## Collecting and plotting results

`scripts/collect_solar_results.py` aggregates
`<schema>.surface_solar_balance_monthly` to one row per building, writes a CSV
plus a summary JSON, and renders the distributions of the full potential and of
each blocking category. It works for every city produced by the pipeline; only
the schema names and the connection change.

```bash
# aggregate and render on the database server
python scripts/collect_solar_results.py all \
  --city zurich \
  --service-file /path/to/<city>/citydb-v5/pg_service.conf \
  --service citydb_v5 \
  --output-dir /path/to/<city>/citydb-v5/solar-analysis

# or collect once (psycopg) and plot anywhere (matplotlib only)
python scripts/collect_solar_results.py collect --city zurich ... --output-dir out/
python scripts/collect_solar_results.py plot --city zurich \
  --from-csv out/zurich_building_annual.csv --output-dir out/ \
  --exclude-unclassified
```

`--exclude-unclassified` drops the unclassified blocking category from the
figures (the collected CSV/summary still contain it).

Outputs:

| File | Content |
|---|---|
| `<city>_building_annual.csv` | per-building annual kWh totals (direct/diffuse split), area, derived intensities and blocked shares |
| `<city>_summary.json` | city totals and shares, per-building quantiles, balance closure check |
| `<city>_distributions_energy.png` | full potential and each blocked component, MWh per building (log axes) |
| `<city>_distributions_intensity.png` | the same normalised by surface area (kWh/m2/yr) |
| `<city>_blocked_shares.png` | fraction of the potential blocked per building, ECDF, average blocking |
| `<city>_map.png` | maps of potential intensity and of the terrain/other/self shares |

All histogram panels use a logarithmic y axis showing the **fraction of the
city's buildings in each bin** (count / total building population), so cities
with different building counts are directly comparable. The city balance bar
and the ECDF stay absolute shares.

`plot` also accepts a raw CSV collected earlier; use `--no-map` when centroids
are not available.

### Coarse-terrain overlap check

`terrain-check` is a geometry-overlap diagnostic for result schemas produced
before the coarse and detailed terrain layers were separated (or for checking a
new city's coarse mesh before a run):

```bash
python scripts/collect_solar_results.py terrain-check --city zurich \
  --service-file ... --service citydb_v5 \
  --output-dir /path/to/<city>/citydb-v5/solar-analysis
```

It writes `<city>_coarse_terrain_check.{csv,json,png}` with the fraction of
buildings whose base/top is below the coarse surface, the offset quantiles, and
the correlation between that overlap and `blocked_terrain`. With the separated
design the coarse layer is excluded inside the detailed terrain ring by
construction, so the check is only needed for legacy results or as a sanity
test that a coarse mesh does not sit above buildings where it is still used.

## Efficiency reports

Measured on 218 (`24 workers x 100 ray threads`, queue 48, 8 DB writers,
1 GB work_mem, compact storage):

| City | Status | Buildings | Rate | Notes |
|---|---|---:|---:|---|
| NYC | stopped/resumable | 57,754 results | ~2,250 buildings/min | 4,195 done tiles; compact rows; resume queued |
| Zurich | full run in progress | 6,576 results | ~530 buildings/min | 732 done tiles; 57,132 roots; ETA <2 h |
| Tokyo | stopped for tuning | 0 after wipe | 37 -> 1,700 buildings/min observed | huge LoD1 solids: median 350 points, p99 ~236k; 1 m spacing impractical |

CPU/behaviour:

- CPU footprint of the run measured around **49 cores of 96 (~51%)** with
  external jobs active; load average fluctuated 130–314.
- The 2,400-thread oversubscription gives high load and makes throughput
  sensitive to other users' CPU work.
- Tile scene cache: ~77 KB/tile in NYC; 64-tile cap is ~5 MB/worker.
- Coarse regional scene (500 m mesh measurement): Zurich ~2.3 MB / 21.7k
  triangles; Tokyo ~4 MB / 38k; NYC ~5.5 MB / 53k.
- Tokyo's limit is point count, not I/O: LoD1 block solids at 1 m spacing can
  produce hundreds of thousands of points per building. Use larger
  `spacing_m` (2–5 m) for Tokyo-scale LoD1 data.

## Notes and limitations

- Old point tables, per-building checkpoints, v4 adapters and the legacy
  queue runner have been removed.
- `examples/*_test_*.json` were removed; use the `*_full_218.json` configs.
- The DB/native integration tests require the built extension and a CityDB v5
  DSN; pure scheduler/cache/geometry tests run without either.
- Large LoD1 buildings dominate runtime; consider spacing or point caps before
  long full-city runs.
