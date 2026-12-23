# Bramble painterly puppet assets

`portrait.png` is the approved transparent 1024 × 1536 portrait supplied for Bramble. It is now used for the avatar selection portrait and is the pixel source for all cutouts in `layers/`.

`layers/static-reconstruction.png` is the source-aligned static assembly used for visual comparison. It was assembled at the original canvas dimensions without resizing any body part. `source/approved-portrait-original.png` and `source/explorer-original-backup.png` preserve both source files before processing.

## Layer construction

The PNG cutouts retain the source canvas and position. The torso layer uses local inpainting under the cutout regions. The other layers contain only source pixels selected from the approved portrait. Limbs stay grouped with cuffs, paws, clothing and visible accessories where further separation would cut through painted details. The tail stays in one piece because its middle and tip are not separable in the flattened source.

Pivots, parent relationships, draw order and animation roles are documented in `rig-manifest.json`. The React rig uses restrained transforms around those source-coordinate pivots. It does not resize the separated parts.

## Eye gaze layers

`layers/head.png` has been retouched beneath the eye artwork so the original rightward iris pixels do not remain as a second gaze. The original iris/pupil/highlight pixels are rendered from `iris-left.png` and `iris-right.png`, clipped to each eye opening. The viewer-facing idle offsets are left `(-15, 5)` and right `(-7, 5)` source pixels. Desktop pointer movement and brief touch taps add at most five horizontal and three vertical source pixels. Pointer tracking is attached only to the rig SVG and is disabled for reduced-motion users.

## Mouth states

`mouth.png` is the original open smile extracted from the approved portrait and is used only for speaking and happy reactions. The head base has been inpainted beneath that opening. `mouth-neutral.png` supplies the closed relaxed idle smile, and `mouth-sad.png` supplies a small subdued frown for streak-break reactions. Neutral is the default and is restored whenever speaking ends. These two closed contours were hand-retouched to follow the original muzzle line; they are not separate source pixels because the approved portrait contains only an open smile.

`previews/bramble-neutral.png` and `previews/bramble-speaking.png` are source-aligned face composites showing the static neutral and open-speaking states.

## Known art limits

The source has no closed-eye drawing. Blinking compresses the original eye artwork against locally reconstructed eye-white areas. The neutral and sad mouth contours are small hand-retouched lines; the source does not contain those exact expressions. The underpainting behind facial features, limbs and the tail is approximated from nearby original pixels, so face and body movement remain deliberately small.
