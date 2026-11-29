# IFSUPERPOWER test: phase 0 audit (before any edits)

The pipeline is plain JavaScript that writes SVG per frame and screenshots it in Chromium (Playwright). It does not use Remotion or React.
- Stills come from our own renderer instead of `npx remotion still`.
- "Components" here are JS functions that return SVG strings.

The before stills are in `renders/polish/*_before.png`, made with the legacy scripts in `legacy/`.

## Scenes (current v3 cut, 23.5 s)
| # | Scene | Duration | Built by | Components |
|---|---|---|---|---|
| 1 | portrait (Dr. R. Hale, dusk, spaced title) | 4.0 s | legacy/loreanim.mjs + lorelib.mjs | `man()` bust, dusk sky + blurred ellipses, title text, chip |
| 2 | walkout (doctor leaves the hospital) | 4.5 s | loreanim | `hospitalV1()` facade, `doctor()` = `man()` + clipped body, doors, "MARCH 2031" |
| 3 | door (nursery door slams) | 2.4 s | loreanim | inline door set, `puff()`, shake |
| 4 | playground (7 cuts: tease, eyes, charge, reverse, leap, landing, MINE) | 8.45 s | legacy/playfront_* | `front()` kid/bully, `headFront()`, `yard()`, `ball()`, `puff()`, `hand()` labels |
| 5 | nursery (ECU baby eyes, then pull back) | 4.5 s | loreanim | `babyFace()`, inline cot/room |

## What is shared and what is hard-coded
- Shared:
  - `INK`, `SK`, `SKS` and `L` (a 5 px world-unit stroke) in lorelib.
  - `defs` (grain, paint, vignette filters), `fin()`, `serif()`, `hand()`, `chip()`.
- Hard-coded per scene:
  - Nearly all colours: wall greys, door, sky, clothes and brick.
  - Stroke widths (3–16 px, mixed).
  - Shadows: `#000` at 0.15–0.3 opacity.
  - Camera maths and lighting (none).
- Two separate character systems:
  - `man()` / `babyFace()`, with cel polygons, used in scenes 1, 2, 3 and 5.
  - `front()` / `headFront()`, the polished kid and bully, used in scene 4.
- Outline weight changes with camera zoom: in close-ups a 5 px world stroke becomes 17 px on screen.
- Grain and the paint filter use live `feTurbulence` over the full frame every frame.

## Gaps per scene (against the section 9 checklist)
**portrait**
- Black outlines in one weight, no tapered lines.
- Flat cel polygon shadows that are not hue-shifted.
- No contact or cast shadow; the light direction is only implied.
- The background is two flat gradients with blurred ellipses: no depth planes and no texture.
- Only a blink and a push for animation, no breathing.

**walkout**
- Flat grey facade with high-contrast black outlines everywhere, the same weight as the character, so nothing separates.
- The doctor's head is too big for his body; legs are rigid tubes.
- No haze, no foreground, dead asphalt.
- Black drop shadow.

**door**
- Flat grey set with no light and no planes.
- Dust puffs are black-outlined circles.
- Nothing alive on screen.

**playground**
- Milky haze: brick lost its mid-values.
- Ghost trails (the translucent copies of the kid) read as artifacts. Cause: the `ghost()` helper draws past poses at 8–16 % opacity.
- Shadows are not hue-shifted toward warm (the shift went toward violet).
- Lines are uniform; stripes are flat.
- Empty asphalt at the bottom; characters on one line.
- No breathing, no blinks, no follow-through.
- Full-frame `feTurbulence` grain.

**nursery**
- The old `babyFace()` is bald, with a big flat polygon shadow.
- The room is three flat rectangles.
- The cot is a translucent box with black bars.
- No contact shadow, no texture, no depth planes.

## What can be global and what stays per scene
- Global:
  - Palette tokens, line tokens, key light, gradients and cel-shadow fills.
  - Eye, mouth, tapered line, capsule limbs, contact and cast shadows.
  - Layer/parallax camera, haze, texture, grade, vignette, motion blur, seeded random, blink and breathing.
- Per scene:
  - The set (yard, hospital exterior, ward door, nursery room, dusk window).
  - Blocking, camera path and labels.
