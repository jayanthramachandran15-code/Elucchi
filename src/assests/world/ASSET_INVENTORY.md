# Elucchi Phase 7 — Stage A World Asset Inventory

All accepted assets are stored in `src/assests/world/` in a cohesive hand-painted ink-and-watercolor storybook style (muted sage, moss green, warm oak, cream, and golden sunlight) with consistent isometric 3/4 perspective.

## Accepted Assets

| Filename | Dimensions (px) | Format & Transparency | Intended Use |
| --- | --- | --- | --- |
| `woodland-glade-map.png` | 1152 × 864 (4:3) | PNG (RGBA, full-bleed opaque) | Primary full-screen woodland clearing backdrop with cobblestone path, arched wooden footbridge, lily-pad stream/pond, ferns, wildflowers, mushrooms, mossy rocks, and layered forest edges. |
| `cottage-cutaway.png` | 808 × 805 | PNG (RGBA, transparent background) | Companion's isometric timber-framed fantasy cottage with mossy shingled roof, stone chimney, glowing amber windows, covered porch, hanging lantern, and flower boxes. |
| `prop-oak-tree.png` | 848 × 859 | PNG (RGBA, transparent background) | Large oak tree prop with mossy rocks and wildflowers at roots for foreground/midground depth layering. |
| `prop-pine-tree.png` | 561 × 886 | PNG (RGBA, transparent background) | Medium woodland pine tree prop with mossy stones at base for depth layering around the clearing. |
| `prop-flowering-tree.png` | 676 × 715 | PNG (RGBA, transparent background) | Small flowering woodland tree with cream/peach blossoms for garden/porch accents. |
| `prop-wooden-lantern.png` | 358 × 799 | PNG (RGBA, transparent background) | Wooden garden post lantern with warm glowing amber glass and climbing ivy for pathway/porch lighting. |
| `cottage-interior-storybook.png` | 1536 × 1024 | PNG (RGBA, edge-connected white background removed) | Permanent Cottage interior architecture: timber-framed plaster walls, arched windows, built-in shelves, fireplace, sunlight, and detailed wooden floor. Movable furniture and Bramble remain separate interactive layers. |

## Quality Control Notes
- **Background removal**: All isolated props (`cottage-cutaway.png`, `prop-oak-tree.png`, `prop-pine-tree.png`, `prop-flowering-tree.png`, `prop-wooden-lantern.png`) were processed via edge-seeded flood-fill + 2px anti-aliased edge feathering so interior cream highlights (plaster walls, blossoms, lantern glow) remain intact without white halos.
- **Composite check**: `cottage-cutaway.png` was test-composited onto `woodland-glade-map.png` (`stage-a-map-cottage-preview.png`) to verify isometric perspective alignment with the cobblestone path and footbridge.
- **Remaining optional props**: `garden flower patch`, `mossy rocks`, `decorative garden fence`, and `small bushes and mushrooms` could not be generated individually because the image-generation quota reached `RESOURCE_EXHAUSTED` (HTTP 429) after the 4th prop batch. Note that `woodland-glade-map.png` already includes richly illustrated mossy rocks, bushes, ferns, wildflowers, and mushrooms directly in the base landscape.
