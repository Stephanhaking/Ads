// Every material as { base, shadow, line, highlight }. Shadows are hue-shifted WARM:
// hue pushed 8–15° toward red/orange, saturation +5–10 %, lightness −15–20 %. Never black at opacity.
const hexToHsl = (hex) => { const v = parseInt(hex.slice(1), 16), r = (v >> 16) / 255, g = ((v >> 8) & 255) / 255, b = (v & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0;
  if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l]; };
const hslToHex = (h, s, l) => { h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, c = (t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return '#' + [c(h / 360 + 1 / 3), c(h / 360), c(h / 360 - 1 / 3)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
// warm shift: move hue toward 18° (orange-red) by up to `dh`
export const warmShadow = (hex, dl = 0.17, dh = 12, ds = 0.08) => { const [h, s, l] = hexToHsl(hex); const target = 18, dist = ((target - h + 540) % 360) - 180;
  return hslToHex(h + Math.sign(dist) * Math.min(Math.abs(dist), dh), s + ds, l - dl); };
export const lighten = (hex, dl = 0.1) => { const [h, s, l] = hexToHsl(hex); return hslToHex(h - 4, s - 0.04, l + dl); };
export const vary = (hex, dl) => { const [h, s, l] = hexToHsl(hex); return hslToHex(h, s, l + dl); };
const mat = (base, o = {}) => ({ base, shadow: o.shadow || warmShadow(base, o.dl, o.dh, o.ds), line: o.line || warmShadow(base, 0.34, 10), highlight: o.highlight || lighten(base, o.hl || 0.1) });
export const M = {
  // characters
  skin: mat('#f0c29c', { dl: 0.13, dh: 8, ds: 0.02 }), skinBaby: mat('#f5cdaa', { dl: 0.12, dh: 8, ds: 0.02 }),
  hairKid: mat('#5e3b22'), hairBully: mat('#2f2119', { dl: 0.1 }), hairDoc: mat('#6b452a'), hairBaby: mat('#8a5c36'),
  shirtRed: mat('#cc4b3a'), shirtGreen: mat('#4f7c42'), stripe: mat('#e7d79a', { shadow: '#b9a46c' }),
  jeans: mat('#36496f'), trousersDark: mat('#3b3337', { dl: 0.12 }), trousersGrey: mat('#4b4c58'),
  shoe: mat('#f3ede3', { dl: 0.13 }), sole: mat('#c8b9a4'),
  coat: mat('#ede9e1', { dl: 0.13 }), shirtBlue: mat('#7b9dc5'), tie: mat('#8c2c2c'),
  swaddle: mat('#a2c4e2'), sclera: mat('#fbf5ec'), irisBrown: mat('#6b4426'), irisGreen: mat('#5e7a5a'),
  ball: mat('#e8742e', { hl: 0.14 }),
  skinDeep: mat('#8f5a3c', { dl: 0.12, dh: 6, ds: 0.02 }), skinTan: mat('#d9a47a', { dl: 0.13, dh: 8, ds: 0.02 }), skinFair: mat('#f4d2b4', { dl: 0.12, dh: 8, ds: 0.02 }),
  hairBrown: mat('#6a4226'), hairBlack: mat('#2a1e18', { dl: 0.1 }), hairGrey: mat('#9a948c', { dl: 0.14 }), hairAuburn: mat('#8a4428'), hairDark: mat('#3a281c', { dl: 0.1 }),
  hoodieOrange: mat('#e8843a'), teeDark: mat('#373a44', { dl: 0.1 }), scrubs: mat('#5ca8a2'), gown: mat('#a9c9de'), sweaterTeal: mat('#3f8f8a'),
  raincoat: mat('#e6b83c'), sweaterPlum: mat('#7a4a78'), tracksuit: mat('#2f4b8c'), tankRed: mat('#d24a46'), shortsDark: mat('#2f3038', { dl: 0.1 }),
  teeBlue: mat('#4a7cd2'), white: mat('#f4f1ea', { dl: 0.12 }), headband: mat('#e8e4dc'), khaki: mat('#a8956e'), denimLight: mat('#6a86b4'),
  swaddleOrange: mat('#f2a464'), hairBlonde: mat('#c9a05a'), suitGrey: mat('#5e6470', { dl: 0.12 }), jumpsuit: mat('#d98a3a'), sweaterNavy: mat('#3c4e7a'), robeRed: mat('#9a2a34'), robePurple: mat('#5a3478'), robeBlue: mat('#2a4a8a'), robeGreen: mat('#2f6a48'), robeBlack: mat('#26222c', { dl: 0.1 }), gold: mat('#d8a838', { hl: 0.16 }), linen: mat('#e8dcc4'), velvetWine: mat('#6a2440'), concrete: mat('#9aa0a2'), lampStar: mat('#ffd36a', { hl: 0.12 }), silver: mat('#c9ccd2', { hl: 0.16 }), clipboard: mat('#c89a64'), paper: mat('#f6f1e6', { dl: 0.1 }),
  // environment (lower contrast than the characters)
  sky: { top: '#86b4da', mid: '#cfdbe0', low: '#f1dcb8' },
  brick: mat('#b95a3c'), mortar: mat('#d9c1a7'), trim: mat('#ece2d0'), glass: mat('#5c7390', { hl: 0.22 }),
  asphalt: mat('#8f857b'), fence: mat('#aaa59d'), trunk: mat('#6a4a32'), leafDark: mat('#3f6a3a'), leafMid: mat('#5b8a4a'), leafLight: mat('#8db564'),
  hospitalWall: mat('#ddd6ca'), hospitalTrim: mat('#f2ede4'), hospitalGlass: mat('#6c8aa6', { hl: 0.2 }), sign: mat('#c8453c'),
  wardWall: mat('#b7c0c4'), wardFloor: mat('#8e9a9c'), door: mat('#c9cdd0'), doorGlass: mat('#8fb0c8'),
  nurseryWall: mat('#c9b8d6'), nurseryFloor: mat('#b08a68'), cotWood: mat('#e6c48c'), blanket: mat('#f3e7d6'),
  duskTop: '#4c5a8c', duskMid: '#a07898', duskLow: '#eab48c', city: mat('#5a4c6c'),
  label: '#fbf6ee', chip: 'rgba(30,22,18,.82)',
};
