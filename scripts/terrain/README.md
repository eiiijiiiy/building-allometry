# Four-city 30 m terrain preparation

## Zurich

`prepare_zurich_terrain.py` builds aligned 30 m local and regional baseline
terrain on `lab-tailscale`. The local layer uses the Canton Zurich 2022 DTM
WCS (`DTM2022`, 0.5 m service grid, bilinear service interpolation, EPSG:2056,
LN02) for a 1 km buffer around the existing building extent. SwissALTI3D 2 m
COGs provide the regional 20 km buffer. Its latest catalog edition per tile is
resampled directly to the shared 30 m grid before deterministic mosaicking;
NoData remains outside Swiss coverage, including across the German border.
No DSM, SwissALTIRegio or untransformed neighboring-country elevations are
mixed into either layer.

Both layers use EPSG:2056 XY metres and LN02 elevation metres without vertical
datum conversion. This is verified for the Canton DTM and SwissALTI3D source
metadata. Existing building source metadata identifies the horizontal CRS as
EPSG:2056; its vertical datum is not explicitly recorded, so LN02 compatibility
is inferred from the source vintage, coordinates and ground-sample alignment.
The terrain workflow does not transform building heights. Source rasters,
STAC snapshots, request parameters, manifests and validation reports remain in
`terrain_source/`, outside the recursive CityGML import tree.

The scripts run on `lab-tailscale` with system Python, GDAL, NumPy, lxml,
pyproj and requests. Existing building files are inputs and are not modified.

## Output locations

- NYC native-compatible CityGML: `/media/yijie/Getea/BUILDING_3D/nyc/citygml/terrain/`
- Tokyo CityGML: `/media/yijie/Getea/BUILDING_3D/tokyo/citygml/terrain/`
- Hong Kong CityGML: `/media/yijie/Getea/BUILDING_3D/hk/citygml/terrain/`
- Zurich CityGML: `/media/yijie/Getea/BUILDING_3D/zurich/citygml/terrain/`
- Source data, processing scripts, JSON manifests and QA reports: each city's
  `terrain_source/` directory, outside `citygml/`.

Keep generic JSON reports outside the CityGML directory: 3DCityDB v4 recursively
interprets JSON files as CityJSON inputs. TSV manifests inside terrain folders
list files and parent ReliefFeature IDs for configuring TIN and DGM separately.

## NYC

`prepare_nyc_terrain.py --local-resolution 30` prepares a 30-m local mesh with
a 1-km building-extent buffer and a 30-m regional mesh with a 20-km buffer.
Local elevations prioritize NOAA's 2017 Base Bare Earth DEM (native cells one
US survey foot, Z in NAVD88 US survey feet). USGS 3DEP approximately 10-m ground
data supply local gaps and the regional terrain. Direct COGs are warped
concurrently to aligned grids before local mosaicking.

Working rasters use EPSG:32118 and metre elevations for processing. Final NYC
terrain uses EPSG:2263 and NAVD88 elevations in US survey feet, matching the
existing building files. The user declined the separate metric CityGML variant;
it is excluded from the active workflow and inventory. The 30 m physical mesh
spacing corresponds to 98.425 US survey feet.

`raster_to_citygml.py` writes CityGML 2.0 ReliefFeature/TINRelief triangle
patches. Raster sample centres become mesh vertices. Tiles share boundary
vertices and omit quads touching NoData. `--self-test` checks geometry,
tiling, units and coordinate conversion. Output may be gzip-compressed.

## Tokyo

The working local and regional meshes both use a regular 30-m grid for
comparison with NYC. The detailed native TIN is retained as source data outside
the CityGML import directory. Local grid elevations are interpolated from the
native 3D triangle planes; regional GSI terrain supplies documented gaps.

`prepare_tokyo_terrain.py` retrieves only the DEM entries of the original
2020 PLATEAU archive using HTTP byte ranges, verifies CRC32/size/SHA256, and
preserves its adaptive TIN topology. Latitude/longitude are transformed to
EPSG:6691 to match existing buildings; T.P. orthometric elevations are retained.
Degenerate source triangles and triangles collapsing after rounding are removed.

`validate_tokyo_terrain.py` uses cached official OGC CityGML/GML schema
dependencies, checks all triangle geometry, measures actual TIN spacing and
compares interpolated ground elevations with sampled building base elevations.
Native TIN spacing varies; resolution quantiles are diagnostic measurements,
not an asserted uniform source-grid specification or elevation accuracy.

The separately prepared 30-m regional layer uses public GSI DEM10B elevation
tiles. See its source and validation reports for coverage and limitations.

## Hong Kong

The official CEDD 2020 LiDAR ground DTM supplies the local and regional
30 m meshes, using EPSG:2326 coordinates and HKPD heights in metres.
Numeric Float32 ImageServer exports are sampled bilinearly to the shared
30 m grid. True source NoData is retained; the regional request extends
outside the available Hong Kong terrain, so its valid coverage matches
the local source coverage. DSM elevations are not used as ground terrain.

## Packaging and local visualization

The final production format is **uncompressed CityGML 2.0 `.gml`**, one
file per local/regional role and coordinate variant, in each corresponding
Getea city terrain folder on the lab machine. Superseded derived terrain
tiles and compressed copies are deleted; original source data and processing
metadata remain available. Full datasets stay on lab.

`install_plain_terrain.py` converts the already validated consolidated
streams into exact plain XML payloads, verifies SHA-256 read-back, and
places them into their specified Getea folders. Its `cleanup-obsolete`
phase verifies the retained plain payload before removing enumerated obsolete
files. `run_plain_terrain_workflow.py` executes cleanup, placement and
documentation in sequence; `verify_plain_terrain_install.py` checks the
final directory layout and current record links.

The historical `consolidate_citygml.py` merger retained feature IDs and
ordered coordinate text. Its reports preserve the schema, count and hash
evidence used by the plain-output conversion. They remain provenance records
after the compressed derived files are deleted.

Local Azul viewing copies and their provenance are documented in
[`data/terrain_preview/README.md`](../../data/terrain_preview/README.md).
`create_hk_overlay_preview.py` creates a compact building-and-terrain
CityJSON scene without editing the production data.

## Validation interpretation

Schema/geometry tests check file validity. Building-ground comparisons diagnose
coordinate and unit alignment; they are not independent elevation-accuracy
validation. No CityDB database import or Solar irradiation run is implied by
successful terrain preparation.
