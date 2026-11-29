// Line system: warm dark brown, never #000. Three weights at 1080p, in SCREEN pixels whatever the camera zoom
// (vector-effect=non-scaling-stroke). Silhouette 3.5 px, part separations 2.2 px, interior details 1.2 px.
export const OUT = '#2e221c', DETAIL = '#6b4d3d';
const NS = 'vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"';
// closed filled shapes: the stroke is painted under the fill, so only the outer half shows (= 3.5 px outside)
export const SIL = `stroke="${OUT}" stroke-width="7" paint-order="stroke" ${NS}`;
export const PART = `stroke="${OUT}" stroke-width="4.4" paint-order="stroke" ${NS}`;
// open strokes (seams, folds drawn as strokes, lids)
export const partLine = (c = OUT) => `stroke="${c}" stroke-width="2.2" fill="none" ${NS}`;
export const detailLine = (c = DETAIL, w = 1.2) => `stroke="${c}" stroke-width="${w}" fill="none" ${NS}`;
// background: thin, low-contrast, or none
export const envLine = (c, op = 0.5) => `stroke="${c}" stroke-opacity="${op}" stroke-width="1.2" ${NS}`;
export const NONSCALE = NS;
