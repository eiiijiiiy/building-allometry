# Azul terrain previews

These are local visualization copies of the lab data. Production building
and terrain files on the lab machine are not changed by these previews.

## Hong Kong buildings and terrain

Use **File → New** before opening the Hong Kong scene if another city's
model is already loaded: the preview cities use different coordinate
systems. Open `hong_kong_buildings_terrain_30m.city.json` in Azul. It combines a
sample of 450 complete Building hierarchies around Central and Mid-Levels
with a cropped 30 m terrain mesh from the CEDD 2020 ground DTM. The source
objects, their attributes and surface semantics are retained. The sample
contains 2,020 BuildingParts and 3,042 terrain triangles; it is not an
inventory of all buildings in the area. The scene has been opened in Azul
and both components render together.

Both components use EPSG:2326 coordinates in metres. Terrain elevations use
HKPD. The building source does not explicitly name its vertical datum;
building elevations are retained without a vertical shift. A visual overlay
alone does not establish vertical-datum agreement or elevation accuracy.

The companion `hong_kong_buildings_terrain_30m_report.json` records the
source paths, selection rule, bounds, terrain grid and coordinate precision.
Terrain Z values match production's 0.001 m serialization. The common
CityJSON transform adds at most 0.46 micrometres of coordinate rounding.
All geometry indices are in range and all retained object relationships
are reciprocal. The combined file is 3,341,422 bytes with SHA-256
`43099b1758188f8514f15a4e8d3eab18c7f9b260eaf9e3b49d6cbdea141ead36`.
The reproducible helper is `scripts/terrain/create_hk_overlay_preview.py`
in this project; it runs on the lab machine with GDAL, NumPy and pyproj.

In Azul, use **Colour Mode → By Type** to distinguish buildings and terrain.
Turn **Edges** off for a clearer surface view, or on to inspect the mesh.

## Terrain-only copies

- `zurich_local_30m.city.json`: the complete Zurich local terrain, converted
  from the validated consolidated CityGML without changing its coordinates.
- `hong_kong_hills_30m_preview.city.json`: a single existing 30 m terrain
  tile in the Hong Kong hills.

The corresponding `.gml.gz` files are downloaded CityGML sources; `.gml`
files are their decompressed copies. CityJSON is provided because Azul's
file picker on this Mac accepts that extension directly. The terrain-only
converter is `scripts/terrain/terrain_citygml_to_cityjson.py`.
