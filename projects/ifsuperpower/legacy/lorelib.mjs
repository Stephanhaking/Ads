const INK = '#1a1210', SK = '#e8b48a', SKS = '#b9805e', SKH = '#f6cfa8';
const L = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const defs = `<defs>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.22"/></feComponentTransfer></filter>
<filter id="soft"><feGaussianBlur stdDeviation="14"/></filter><filter id="soft4"><feGaussianBlur stdDeviation="4"/></filter>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.72"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a78"/><stop offset="0.45" stop-color="#8a6a9a"/><stop offset="0.75" stop-color="#d89a8a"/><stop offset="1" stop-color="#e8b88a"/></linearGradient>
<radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb860" stop-opacity="0.95"/><stop offset="0.5" stop-color="#d0702a" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<filter id="paint" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 1.4 -0.45"/></filter>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a9ad0"/><stop offset="1" stop-color="#d8e8f0"/></linearGradient>
<linearGradient id="grey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a96a6"/><stop offset="1" stop-color="#d4d8dc"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2838"/><stop offset="1" stop-color="#34465a"/></linearGradient>
<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab060"/><stop offset="1" stop-color="#6a8a40"/></linearGradient>
</defs>`;
const fin = () => `<rect width="1920" height="1080" filter="url(#paint)" opacity=".55" style="mix-blend-mode:soft-light"/><rect width="1920" height="1080" fill="url(#vig)"/><rect width="1920" height="1080" filter="url(#grain)" style="mix-blend-mode:overlay"/>`;
const serif = (x, y, t, s = 92, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="${s}" letter-spacing="6" fill="#f4ecdc" stroke="#1a1210" stroke-width="10" paint-order="stroke">${t}</text>`;
const hand = (x, y, t, ax, ay, bx, by) => `<text x="${x}" y="${y}" font-family="Liberation Sans" font-weight="bold" font-size="58" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" transform="rotate(-2 ${x} ${y})">${t}</text><path d="M ${ax} ${ay} Q ${(ax + bx) / 2 - 60} ${(ay + by) / 2 + 40} ${bx} ${by}" stroke="#000" stroke-width="16" fill="none" stroke-linecap="round" opacity=".5"/><path d="M ${ax} ${ay} Q ${(ax + bx) / 2 - 60} ${(ay + by) / 2 + 40} ${bx} ${by}" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M ${bx - 40} ${by - 26} L ${bx} ${by} L ${bx - 46} ${by + 16}" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const chip = (t) => `<rect x="70" y="960" width="${t.length * 24 + 60}" height="64" rx="32" fill="rgba(20,16,14,.78)"/><text x="100" y="1003" font-family="Liberation Sans" font-weight="bold" font-size="34" fill="#f4ecdc">${t}</text>`;
// --- a cel-shaded adult face, front 3/4. o.coat: white coat (doctor) ---
function man(cx, cy, s = 1, o = {}) {
  const P = (x, y) => `${(cx + (x - 960) * s).toFixed(1)} ${(cy + (y - 560) * s).toFixed(1)}`;
  const g = (d) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => P(+x, +y));
  const hair = o.hair || '#4a3020', hairS = o.hairS || '#2a1a10';
  let v = '';
  // shoulders / coat
  v += `<path d="${g('M 520 1120 C 540 900 700 840 860 800 L 1060 800 C 1220 840 1380 900 1400 1120 Z')}" fill="${o.coat ? '#e8e4dc' : '#5a6a3a'}" ${L}/>`;
  v += `<path d="${g('M 1120 830 C 1250 880 1370 930 1400 1120 L 1180 1120 C 1170 980 1140 900 1120 830 Z')}" fill="${o.coat ? '#b8b2a8' : '#3e4a28'}"/>`;
  if (o.coat) v += `<path d="${g('M 880 800 L 960 960 L 1040 800 L 1010 790 L 960 880 L 910 790 Z')}" fill="#7a9ac0" ${L}/><path d="${g('M 945 880 L 975 880 L 990 1120 L 930 1120 Z')}" fill="#7a2a2a" ${L}/><path d="${g('M 860 800 L 940 1000 L 880 1120 M 1060 800 L 980 1000 L 1040 1120')}" fill="none" ${L}/><path d="${g('M 1150 960 C 1200 1000 1200 1060 1170 1100')}" fill="none" stroke="#8a8a8a" stroke-width="${10 * s}"/>`;
  else v += `<path d="${g('M 860 800 L 960 900 L 1060 800 L 1090 880 L 960 960 L 830 880 Z')}" fill="#6a7a48" ${L}/>`;
  // neck
  v += `<path d="${g('M 890 700 L 890 820 Q 960 860 1030 820 L 1030 700 Z')}" fill="${SK}" ${L}/><path d="${g('M 960 760 L 1030 720 L 1030 820 Q 1000 840 960 845 Z')}" fill="${SKS}"/>`;
  // ears
  v += `<ellipse cx="${P(782, 560).split(' ')[0]}" cy="${P(782, 560).split(' ')[1]}" rx="${28 * s}" ry="${52 * s}" fill="${SK}" ${L}/><ellipse cx="${P(1138, 560).split(' ')[0]}" cy="${P(1138, 560).split(' ')[1]}" rx="${28 * s}" ry="${52 * s}" fill="${SKS}" ${L}/>`;
  // head
  v += `<path d="${g('M 792 470 C 792 296 1128 296 1128 470 C 1132 600 1092 700 1020 750 Q 960 784 900 750 C 828 700 788 600 792 470 Z')}" fill="${SK}" ${L}/>`;
  // cel shadow (light from the left)
  v += `<path d="${g('M 1010 380 C 1100 410 1132 520 1124 610 C 1100 700 1040 748 962 770 C 1020 712 1036 640 1028 560 C 1022 480 1000 430 1010 380 Z')}" fill="${SKS}"/>`;
  v += `<path d="${g('M 830 470 C 840 430 880 410 900 420 C 870 440 850 470 840 520 Z')}" fill="${SKH}" opacity=".8"/>`;
  // stubble
  v += `<path d="${g('M 830 640 C 870 720 920 752 960 760 C 1000 752 1050 720 1090 640 C 1060 700 1010 720 960 724 C 910 720 860 700 830 640 Z')}" fill="#6a4a3a" opacity=".35"/>`;
  // hair: a full cap over the skull with a real hairline, side part and strands
  v += `<path d="${g('M 782 548 C 756 420 790 296 960 288 C 1132 296 1166 420 1138 548 C 1130 480 1116 446 1094 430 C 1052 404 1000 414 968 412 C 930 416 900 396 860 414 C 822 432 800 476 782 548 Z')}" fill="${hair}" ${L}/>`;
  v += `<path d="${g('M 1000 300 C 1100 320 1160 420 1138 548 C 1128 480 1114 446 1094 430 C 1060 404 1030 410 1010 410 C 1050 380 1050 330 1000 300 Z')}" fill="${hairS}"/>`;
  v += `<path d="${g('M 880 410 C 900 360 960 330 1020 320 M 930 412 C 950 370 1000 350 1060 350 M 840 430 C 850 380 890 340 940 320')}" fill="none" stroke="${hairS}" stroke-width="${4 * s}" stroke-linecap="round"/>`;
  v += `<path d="${g('M 820 340 C 860 310 900 300 940 298')}" fill="none" stroke="#a07a5a" stroke-width="${6 * s}" stroke-linecap="round" opacity=".7"/>`;
  v += `<path d="${g('M 786 520 L 800 600 L 812 600 L 808 520 Z M 1134 520 L 1120 600 L 1108 600 L 1112 520 Z')}" fill="${hairS}"/>`;
  // rim light from the warm side + eye bags + chin
  v += `<path d="${g('M 796 470 C 794 580 830 680 900 740')}" fill="none" stroke="#ffd8a8" stroke-width="${6 * s}" opacity=".7"/>`;
  v += `<path d="${g('M 945 752 Q 960 744 975 752')}" fill="none" stroke="${SKS}" stroke-width="${4 * s}"/>`;
  // brows
  v += `<path d="${g('M 838 508 L 930 498 L 934 516 L 842 528 Z')}" fill="${hairS}" ${L}/><path d="${g('M 990 498 L 1082 508 L 1078 528 L 986 516 Z')}" fill="${hairS}" ${L}/>`;
  // eyes
  for (const [x0, x1] of [[850, 925], [995, 1070]]) { const m = (x0 + x1) / 2;
    v += `<path d="${g(`M ${x0} 552 Q ${m} 528 ${x1} 552 Q ${m} 568 ${x0} 552 Z`)}" fill="#f2ece0" ${L}/><circle cx="${P(m + 4, 550).split(' ')[0]}" cy="${P(m + 4, 550).split(' ')[1]}" r="${12 * s}" fill="${o.iris || '#4a6a8a'}"/><circle cx="${P(m + 4, 550).split(' ')[0]}" cy="${P(m + 4, 550).split(' ')[1]}" r="${5 * s}" fill="${INK}"/><path d="${g(`M ${x0 - 4} 548 Q ${m} 522 ${x1 + 4} 548`)}" fill="none" stroke="${INK}" stroke-width="${8 * s}" stroke-linecap="round"/>`;
    v += `<path d="${g(`M ${x0 + 6} 572 Q ${m} 584 ${x1 - 6} 572`)}" fill="none" stroke="${SKS}" stroke-width="${4 * s}"/>`; }
  // nose
  v += `<path d="${g('M 968 560 L 990 640 Q 975 656 950 650')}" fill="none" ${L}/><path d="${g('M 968 560 L 990 640 Q 1000 620 990 590 Z')}" fill="${SKS}"/><path d="${g('M 926 650 Q 940 662 952 652 M 996 646 Q 1004 660 1016 650')}" fill="none" stroke="${INK}" stroke-width="${4 * s}"/>`;
  // folds + mouth
  v += `<path d="${g('M 905 640 Q 892 680 908 712 M 1030 640 Q 1046 680 1030 712')}" fill="none" stroke="${SKS}" stroke-width="${5 * s}"/>`;
  v += `<path d="${g(o.smile ? 'M 910 700 Q 960 730 1010 700' : 'M 912 708 Q 960 698 1008 708')}" fill="none" ${L}/><path d="${g('M 930 722 Q 960 734 990 722')}" fill="none" stroke="${SKS}" stroke-width="${5 * s}"/>`;
  return v;
}
// --- a cel-shaded baby (frowning, adult attitude) in a cot ---
function babyFace(cx, cy, s) {
  const P = (x, y) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`;
  const g = (d) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => P(+x, +y));
  let v = `<path d="${g('M -260 360 C -300 120 -200 40 0 40 C 200 40 300 120 260 360 Z')}" fill="#9ab8d8" ${L}/><path d="${g('M 60 60 C 200 60 290 140 260 360 L 120 360 C 140 220 110 120 60 60 Z')}" fill="#7090b4"/>`;
  v += `<ellipse cx="${P(-200, -40).split(' ')[0]}" cy="${P(-200, -40).split(' ')[1]}" rx="${34 * s}" ry="${46 * s}" fill="${SK}" ${L}/><ellipse cx="${P(200, -40).split(' ')[0]}" cy="${P(200, -40).split(' ')[1]}" rx="${34 * s}" ry="${46 * s}" fill="${SKS}" ${L}/>`;
  v += `<path d="${g('M -200 -60 C -200 -260 200 -260 200 -60 C 204 60 120 130 0 130 C -120 130 -204 60 -200 -60 Z')}" fill="${SK}" ${L}/>`;
  v += `<path d="${g('M 60 -230 C 170 -200 210 -100 200 -40 C 190 60 120 124 20 130 C 100 80 120 0 110 -80 C 100 -160 80 -200 60 -230 Z')}" fill="${SKS}"/>`;
  v += `<path d="${g('M -30 -228 C -10 -260 30 -250 20 -220 C 50 -250 80 -220 50 -200')}" fill="none" stroke="#7a5030" stroke-width="${7 * s}" stroke-linecap="round"/>`;
  // furious adult brows + eyes
  v += `<path d="${g('M -150 -80 L -40 -50 L -44 -30 L -150 -58 Z M 150 -80 L 40 -50 L 44 -30 L 150 -58 Z')}" fill="#6a4a2a" ${L}/>`;
  v += `<path d="${g('M -130 -20 Q -85 -42 -40 -20 Q -85 -4 -130 -20 Z M 40 -20 Q 85 -42 130 -20 Q 85 -4 40 -20 Z')}" fill="#f2ece0" ${L}/><circle cx="${P(-80, -22).split(' ')[0]}" cy="${P(-80, -22).split(' ')[1]}" r="${11 * s}" fill="#3a2a1a"/><circle cx="${P(80, -22).split(' ')[0]}" cy="${P(80, -22).split(' ')[1]}" r="${11 * s}" fill="#3a2a1a"/>`;
  v += `<path d="${g('M -134 -26 Q -85 -48 -36 -26 M 36 -26 Q 85 -48 134 -26')}" fill="none" stroke="${INK}" stroke-width="${8 * s}" stroke-linecap="round"/>`;
  v += `<path d="${g('M -10 10 Q 0 40 20 34')}" fill="none" ${L}/><path d="${g('M -40 80 Q 0 62 40 80')}" fill="none" ${L}/><ellipse cx="${P(-130, 40).split(' ')[0]}" cy="${P(-130, 40).split(' ')[1]}" rx="${34 * s}" ry="${18 * s}" fill="#e07a6a" opacity=".45"/>`;
  return v;
}
export { INK, SK, SKS, SKH, L, defs, fin, serif, hand, chip, man, babyFace };
