// ONE key light for the whole film: upper-left, slightly frontal.
// KEY points from the subject TOWARD the light (screen space, y down). Everything that shades reads from here.
const n = (x, y) => { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; };
export const KEY = n(-0.58, -0.81);
// objectBoundingBox gradient axis, from the lit side to the shadow side
export const AXIS = { x1: 0.5 + KEY.x * 0.5, y1: 0.5 + KEY.y * 0.5, x2: 0.5 - KEY.x * 0.5, y2: 0.5 - KEY.y * 0.5 };
// where cast shadows fall on the ground plane (away from the light, foreshortened in y)
export const GROUND = { x: -KEY.x, y: -KEY.y * 0.18 };
// screen-space offset for "shadow side" effects (outline underlay, cast shadows of parts onto parts)
export const AWAY = { x: -KEY.x, y: -KEY.y };
