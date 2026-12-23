# Cottage architecture foundation

- Asset: `cottage-architecture-foundation.png`
- Source: user-approved attachment, copied without resampling or recoloring.
- Source/final size: 1536 × 1024 pixels.
- Format: RGBA PNG. The supplied file already has transparency; no color-key removal was applied. Alpha range is 0–254 and the non-zero alpha bounds are approximately `(90, 0)` to `(1454, 1013)`.
- Scene placement: `(0, 0)` at native size in the 1536 × 1024 SVG scene.
- Contents: continuous floor and connected wall structure, window, fireplace/chimney, built-in bookshelf, doorway, fixed wall decor and two fixed mats. Bramble and catalog furniture are not part of this layer.

## Floor projection anchors

Clockwise bilinear floor mapping used by rendering and navigation:

| Anchor | Scene pixel |
| --- | ---: |
| Back wall corner | `(696, 455)` |
| Right wall / entry end | `(1448, 724)` |
| Front floor tip | `(784, 1010)` |
| Left wall end | `(94, 706)` |

These anchors preserve the existing 4 × 4 saved placement schema while the 16 × 16 navigation grid is projected inside the new floor quad.

## Fixed collision regions

Scene-space polygons are declared in `src/engine/cottageGeometry.ts` for the fireplace hearth/base, bookshelf plinth, and entry threshold. Two additional polygons identify the baked hearth and doorway mats so movable rug placements do not duplicate them. The boundary of the floor quad excludes movement outside the floor.

The collision polygons are conservative hand-measured footprints from the approved illustration. They may need a small visual adjustment after live browser inspection.
