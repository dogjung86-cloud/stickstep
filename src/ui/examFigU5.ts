// @ts-nocheck
// 중1 Ⅴ 힘의 작용 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고 기호, 힘의 크기, 눈금, 수는 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.forces, earth, spring, fgraph, gauge, surface, tank, track, balance),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l7_…)이다. 화살표의 길이, 눈금, 용수철의 길이, 잠긴 깊이는 인자에서 계산해 그린다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u5(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
const FIG: any = (function () {
  'use strict';
  const INK = '#2b3545', SUB = '#667085', RED = '#e5484d', BLUE = '#2f7fe0', GREEN = '#2f9e5b', ORANGE = '#e8590c', PURPLE = '#7a5af5', BROWN = '#a9743b';
  const FONT = "'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif";
  const r2 = n => Math.round(n * 100) / 100;

  // 그라데이션, 무늬 정의. figs 파일에서 K.addDefs('<linearGradient id="g-..."> ... ')로 보탠다(id는 g-로 시작, 겹치지 않게).
  const DEF_ITEMS = [
    '<linearGradient id="g-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3f6fa"/></linearGradient>',
    '<linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe9f9" stop-opacity=".8"/><stop offset=".5" stop-color="#f3fafe" stop-opacity=".5"/><stop offset="1" stop-color="#bfe0f5" stop-opacity=".85"/></linearGradient>',
    '<linearGradient id="g-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#d5dbe3"/><stop offset="1" stop-color="#9ea8b5"/></linearGradient>',
  ];
  const defs = () => `<defs>${DEF_ITEMS.join('')}</defs>`;
  function addDefs(s) { if (!DEF_ITEMS.includes(s)) DEF_ITEMS.push(s); }

  function svg(W, H, body, label) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="${label || '문항 그림'}">${defs()}<svg x="0" y="0" width="${W}" height="${H}">${body}</svg></svg>`; // 안쪽 svg가 캔버스 밖으로 나간 그림을 잘라 준다(칸이 그림보다 넓을 때 옆으로 새어 보이지 않게)
  }
  // 글자. 기본 크기 15, 흰 테두리(halo)가 붙어 선 위에 놓여도 읽힌다. o: size, weight, fill, anchor('start'|'middle'|'end'), halo(false면 테두리 없음)
  function T(x, y, s, o = {}) {
    const halo = o.halo === false ? '' : ` stroke="#fff" stroke-width="${o.haloW || 4}" stroke-linejoin="round" paint-order="stroke"`;
    return `<text x="${r2(x)}" y="${r2(y)}" font-size="${o.size || 15}" font-weight="${o.weight || 600}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central"${halo}>${s}</text>`;
  }
  // 화살표. o: color, w(두께), head(촉 크기), dash
  function arrow(x1, y1, x2, y2, o = {}) {
    const c = o.color || INK, w = o.w || 2.4, h = o.head || (w * 3.4 + 3);
    const a = Math.atan2(y2 - y1, x2 - x1), ca = Math.cos(a), sa = Math.sin(a);
    const bx = x2 - h * ca, by = y2 - h * sa, px = -sa * h * 0.52, py = ca * h * 0.52;
    return `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(bx + ca)}" y2="${r2(by + sa)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>` +
      `<polygon points="${r2(x2)},${r2(y2)} ${r2(bx + px)},${r2(by + py)} ${r2(bx - px)},${r2(by - py)}" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`;
  }
  function poly(pts, fill, o = {}) {
    return `<polygon points="${pts.map(p => r2(p[0]) + ',' + r2(p[1])).join(' ')}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round"/>`;
  }
  function line2(pts, color, w, o = {}) {
    return `<polyline points="${pts.map(p => r2(p[0]) + ',' + r2(p[1])).join(' ')}" fill="none" stroke="${color || INK}" stroke-width="${w || 2}" stroke-linejoin="round" stroke-linecap="${o.cap || 'round'}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  }
  // 이름표를 잇는 가는 지시선
  const leader = (x1, y1, x2, y2) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${SUB}" stroke-width="1.3"/>`;
  // 판 아래에 붙이는 굵은 이름((가), (나), A 지역 등)
  const caption = (x, y, s) => T(x, y, s, { size: 15, weight: 700 });
  // 둥근 사각 상자. o: fill, stroke, sw, r
  const box = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${o.r == null ? 8 : o.r}" fill="${o.fill || '#fff'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  // 기호 배지(A, B, ㉠ 등): 흰 원 안에 굵은 글자
  const badge = (x, y, s, o = {}) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${o.r || 11}" fill="${o.fill || '#fff'}" stroke="${o.stroke || INK}" stroke-width="1.6"/>` + T(x, y + 0.5, s, { size: o.size || 14, weight: 800, halo: false, fill: o.color || INK });
  const scaleAt = (x, y, k, body) => `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${body}</g>`;
  const move = (x, y, body) => `<g transform="translate(${r2(x)} ${r2(y)})">${body}</g>`;
  // 판 여러 개를 옆으로 나란히 놓는다. panels: [{w, h, body}] → {w, h, body}
  function rowOf(panels, gap) {
    const g = gap == null ? 8 : gap; let x = 0, h = 0, s = '';
    panels.forEach(p => { s += `<g transform="translate(${x} 0)">${p.body}</g>`; x += p.w + g; h = Math.max(h, p.h); });
    return { w: x - g, h, body: s };
  }

  const FIG = {};
  Object.defineProperty(FIG, 'defs', { get: defs, enumerable: false }); // 페이지 맨 위에 한 번 넣어 둔다
  FIG.kit = { INK, SUB, RED, BLUE, GREEN, ORANGE, PURPLE, BROWN, FONT, r2, addDefs, svg, T, arrow, poly, line2, leader, caption, box, badge, scaleAt, move, rowOf };

  return FIG;
})();

/* ====================== 여러 레슨이 함께 쓰는 그림 ====================== */
// 공용 그림. 두 묶음(common-a.js, common-b.js)을 이어 붙인 파일이다. 쓰는 법은 figs/COMMON.md.
// ===== 묶음 a (figs/common-a.js) =====
// 중1 Ⅴ 힘의 작용, 여러 레슨이 함께 쓰는 그림 묶음 a. FIG.이름 = p => svg문자열 꼴이다. 쓰는 법은 figs/COMMON-a.md.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 힘 화살표는 모두 한 가지 색(K.RED), 두께 3, 촉 크기 고정이다.
//   FIG.forces  obj, objW, objH, objLabel, grid, cell, unitN, legend, surface, arrows[{at, dir, n, label, showN, offset, color}], dots, motion{dir, label}, view, small
//   FIG.earth   R, center, centerLabel, items[{ang, kind, h, label}], arrows[{item, dir, len, label}], cand, small
//   FIG.spring  dir, L0, pxPerCm, coils, cmPerN, springs[{ext, n, end, endLabel, label, arrows[{dir, len, label}]}], baseline, ruler, showExt, showL0, small
//   FIG.fgraph  xMax, xStep, yMax, yStep, xLabel, yLabel, ticks, gridLines, lines[{kind, slope, y0, xEnd, label, color}], points, guides, small, xShort, yShort
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-ca-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfc0"/><stop offset="1" stop-color="#d9bb8c"/></linearGradient>');
  K.addDefs('<radialGradient id="g-ca-ball" cx=".36" cy=".32" r=".9"><stop offset="0" stop-color="#eef2f7"/><stop offset="1" stop-color="#9aa7b8"/></radialGradient>');
  K.addDefs('<radialGradient id="g-ca-sea" cx=".38" cy=".34" r=".9"><stop offset="0" stop-color="#d8eefb"/><stop offset="1" stop-color="#8fc3e8"/></radialGradient>');
  K.addDefs('<linearGradient id="g-ca-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cfa3"/><stop offset="1" stop-color="#c9a36b"/></linearGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => String(+(+v).toFixed(2));
  const tw = (s, size) => { let w = 0; for (const ch of String(s || '')) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : 0.62; return w * (size || 14); };
  const warn = m => { if (typeof console !== 'undefined') console.warn('[common-a] ' + m); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const circ = (x, y, r, fill, sw) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${fill}" stroke="${INK}" stroke-width="${sw == null ? 2 : sw}"/>`;
  const rect = (x, y, w, h, fill, r) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r || 0}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
  const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="3" fill="${INK}"/>`;
  const FA = c => ({ color: typeof c === 'string' && c ? c : K.RED, w: 3, head: 11 }); // 힘 화살표
  const put = (x, y, t) => ([...t].length === 1 ? badge(x, y, t) : T(x, y, t, { size: 14, weight: 700 }));
  const DV = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const one = t => [...t].length === 1;
  const hitB = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  // ═════════ 1. 물체와 힘 화살표 ═════════
  FIG.forces = p => {
    p = obj(p);
    const sm = !!p.small, W = sm ? 170 : 360, H = sm ? 140 : 230, grid = !!p.grid;
    const kind = ['box', 'ball', 'book', 'cup', 'none'].includes(p.obj) ? p.obj : 'box', none = kind === 'none';
    const bw = none ? 0 : clamp(Math.round(num(p.objW, 4)), 2, 6), bh = none ? 0 : clamp(Math.round(num(p.objH, grid ? 2 : 3)), 2, 6);
    const unit = num(p.unitN, 1) > 0 ? num(p.unitN, 1) : 1;
    let cx = bw / 2, cy = bh / 2;
    if (grid) { cx = Math.floor(cx); cy = Math.floor(cy); } // 모눈에서는 시작점을 교차점에 맞춘다
    const pt = at => (Array.isArray(at) ? [cx + num(at[0], 0), cy + num(at[1], 0)] : at === 'left' ? [0, cy] : at === 'right' ? [bw, cy] : at === 'top' ? [cx, 0] : at === 'bottom' ? [cx, bh] : [cx, cy]);
    const seen = {};
    const AR = arr(p.arrows).filter(a => a && typeof a === 'object').map(a => {
      const d = DV[a.dir] || DV.right, len = (num(a.n, 1) > 0 ? num(a.n, 1) : 1) / unit, off = Math.round(num(a.offset, 0)), s = pt(a.at);
      const A = [s[0] + (d[0] ? 0 : off), s[1] + (d[1] ? 0 : off)];
      if (grid && Math.abs(len - Math.round(len)) > 1e-6) warn('forces: 화살표 길이가 정수 칸이 아니다');
      const key = A.join(',') + '|' + d.join(','); if (seen[key]) warn('forces: 같은 자리, 같은 방향의 화살표가 겹친다'); seen[key] = 1;
      const lb = [esc(a.label), a.showN ? fmt(num(a.n, 1)) + ' N' : ''].filter(Boolean).join(' ');
      return { A, B: [A[0] + d[0] * len, A[1] + d[1] * len], d, lb, color: a.color };
    });
    const DOTS = arr(p.dots).map(pt), surf = ['floor', 'table', 'shelf', 'hand'].includes(p.surface) && !none ? p.surface : 'none';
    const mo = p.motion && DV[obj(p.motion).dir] ? { d: DV[p.motion.dir], lb: esc(p.motion.label) } : null;
    const legend = (p.legend == null ? grid : !!p.legend) && grid;
    // 그릴 범위(칸)
    let X0 = 0, X1 = bw, Y0 = 0, Y1 = bh;
    const ext = (x, y) => { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); };
    AR.forEach(a => { ext(a.A[0], a.A[1]); ext(a.B[0], a.B[1]); }); DOTS.forEach(d => ext(d[0], d[1]));
    if (surf !== 'none') { ext(-0.8, bh + 1); ext(bw + 0.8, bh + 1); }
    if (mo) ext(cx, -1.4);
    const pad = sm ? 0.4 : 0.8; X0 -= pad; X1 += pad; Y0 -= pad; Y1 += pad;
    const V = arr(p.view); if (V.length === 4 && V.every(v => isFinite(+v)) && +V[2] > +V[0] && +V[3] > +V[1]) { X0 = +V[0]; Y0 = +V[1]; X1 = +V[2]; Y1 = +V[3]; }
    if (grid) { X0 = Math.floor(X0); Y0 = Math.floor(Y0); X1 = Math.ceil(X1); Y1 = Math.ceil(Y1); }
    const lw = Math.max(0, ...AR.map(a => (a.d[0] ? tw(a.lb, 14) + 16 : 0))), lh = AR.some(a => a.lb && a.d[1]) ? 22 : 0;
    const mL = 6 + lw, mT = (legend ? 26 : 6) + lh, mB = 6 + lh + (p.objLabel && surf === 'none' ? 0 : 0);
    const c = Math.min(clamp(num(p.cell, sm ? 14 : 20), 8, 24), (W - 2 * mL) / (X1 - X0), (H - mT - mB) / (Y1 - Y0));
    const ox = mL + (W - 2 * mL - (X1 - X0) * c) / 2 - X0 * c, oy = mT + (H - mT - mB - (Y1 - Y0) * c) / 2 - Y0 * c;
    const px = x => ox + x * c, py = y => oy + y * c;
    let s = '';
    if (grid) {
      for (let x = X0; x <= X1; x++) s += seg(px(x), py(Y0), px(x), py(Y1), '#cfd6df', 1);
      for (let y = Y0; y <= Y1; y++) s += seg(px(X0), py(y), px(X1), py(y), '#cfd6df', 1);
    }
    // 받침
    const fy = py(bh), fx0 = px(-0.8), fx1 = px(bw + 0.8);
    if (surf === 'floor') { s += seg(Math.max(4, px(X0)), fy, Math.min(W - 4, px(X1)), fy, INK, 2); for (let x = Math.max(8, px(X0) + 4); x < Math.min(W - 6, px(X1)); x += 10) s += seg(x, fy + 7, x + 5, fy + 1, SUB, 1.2); }
    if (surf === 'table') s += rect(fx0, fy, fx1 - fx0, 7, 'url(#g-ca-wood)', 2) + rect(fx0 + 6, fy + 7, 6, c * 0.9, '#c9a36b') + rect(fx1 - 12, fy + 7, 6, c * 0.9, '#c9a36b');
    if (surf === 'shelf') s += rect(fx0 - 6, fy - c * 1.2, 6, c * 2.1, '#dfe4ea') + rect(fx0, fy, fx1 - fx0, 7, 'url(#g-ca-wood)', 2) + poly([[fx0, fy + 7], [fx0 + c, fy + 7], [fx0, fy + 7 + c * 0.7]], '#b9c2ce');
    if (surf === 'hand') s += `<path d="M${r2(fx0)},${r2(fy + 1)} L${r2(fx1 - 8)},${r2(fy + 1)} Q${r2(fx1 + 2)},${r2(fy + 3)} ${r2(fx1 - 6)},${r2(fy + 9)} L${r2(px(cx))},${r2(fy + 9)} Q${r2(px(cx) - 6)},${r2(fy + 17)} ${r2(fx0)},${r2(fy + 17)} Z" fill="#f6d9c0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    // 물체
    const x = px(0), y = py(0), w = bw * c, h = bh * c;
    if (kind === 'box') s += rect(x, y, w, h, 'url(#g-ca-card)', 3) + seg(x + w / 2, y + 1, x + w / 2, y + h * 0.28, '#b89a68', 3);
    if (kind === 'ball') s += `<ellipse cx="${r2(x + w / 2)}" cy="${r2(y + h / 2)}" rx="${r2(w / 2)}" ry="${r2(h / 2)}" fill="url(#g-ca-ball)" stroke="${INK}" stroke-width="2"/>`;
    if (kind === 'book') s += rect(x, y, w, h, '#b9cdea', 3) + rect(x + 4, y + h - Math.min(8, h * 0.3), w - 5, Math.min(8, h * 0.3) - 1, '#fff') + seg(x + 7, y + 1, x + 7, y + h - 9, INK, 1.4);
    if (kind === 'cup') s += `<path d="M${r2(x + w * 0.8)},${r2(y + h * 0.25)} Q${r2(x + w * 1.08)},${r2(y + h * 0.5)} ${r2(x + w * 0.78)},${r2(y + h * 0.7)}" fill="none" stroke="${INK}" stroke-width="4"/>` + poly([[x, y], [x + w * 0.85, y], [x + w * 0.72, y + h], [x + w * 0.13, y + h]], '#eef2f7');
    if (p.objLabel && !none) s += T(x + w / 2, y + h * 0.72, esc(p.objLabel), { size: 14 });
    const OB = []; // 이름표가 피할 상자 [x0, y0, x1, y1]: 물체(안의 글자 포함), 받침, 운동 방향 글자
    if (!none) OB.push([x, y, x + w, y + h]);
    if (surf === 'shelf') OB.push([fx0 - 6, fy - c * 1.2, fx0, fy + c * 0.9]);
    if (surf === 'floor') OB.push([0, fy, W, fy + 7]); else if (surf !== 'none') OB.push([fx0, fy, fx1, fy + (surf === 'hand' ? 17 : 7)]);
    if (mo) { const my = py(-1.1), hx = mo.d[0] || 1; s += arrow(px(cx) - hx * 1.4 * c, my, px(cx) + hx * 1.4 * c, my, { color: SUB, w: 2, dash: '5 4' }); if (mo.lb) { s += T(px(cx), my - 12, mo.lb, { size: 14, fill: SUB }); const mw = tw(mo.lb, 14) / 2 + 2; OB.push([px(cx) - mw, my - 21, px(cx) + mw, my + 4]); } }
    DOTS.forEach(d => { s += dot(px(d[0]), py(d[1])); });
    const SG = AR.map(a => [px(a.A[0]), py(a.A[1]), px(a.B[0]), py(a.B[1])]);
    AR.forEach((a, i) => { const g = SG[i]; s += arrow(g[0], g[1], g[2], g[3], FA(a.color)) + dot(g[0], g[1]); });
    const PL = [];
    AR.forEach((a, i) => {
      if (!a.lb) return;
      const [x1, y1, x2, y2] = SG[i], d = a.d, hw = one(a.lb) ? 11 : tw(a.lb, 14) / 2 + 2, hh = one(a.lb) ? 11 : 9, ex = tw(a.lb, 14) / 2 + 9, ey = 14;
      const obs = OB.concat(PL, SG.filter((g, j) => j !== i).map(g => [Math.min(g[0], g[2]) - 3, Math.min(g[1], g[3]) - 3, Math.max(g[0], g[2]) + 3, Math.max(g[1], g[3]) + 3]));
      const bx = q => [q[0] - hw, q[1] - hh, q[0] + hw, q[1] + hh], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, sd = d[0] ? hh + 8 : hw + 8;
      // 자리 후보: 촉 너머 → 시작점 뒤 → 물체를 지난 바깥 → 화살표 옆
      const cands = [[x2 + d[0] * ex, y2 + d[1] * ey], [x1 - d[0] * ex, y1 - d[1] * ey],
        [d[0] ? (d[0] > 0 ? x + w + ex : x - ex) : x2, d[1] ? (d[1] > 0 ? y + h + ey : y - ey) : y2],
        [mx - d[1] * sd, my - Math.abs(d[0]) * sd], [mx + d[1] * sd, my + Math.abs(d[0]) * sd]];
      const ok = (q, k) => { const b = bx(q); return !obs.some(o => hitB(b, o)) && (k === 0 || (b[0] >= 0 && b[2] <= W && b[1] >= 0 && b[3] <= H)); };
      const q = cands.find(ok) || cands[0];
      PL.push(bx(q)); s += put(q[0], q[1], a.lb);
    });
    if (legend) s += seg(8, 14, 8 + c, 14, INK, 2) + seg(8, 10, 8, 18, INK, 2) + seg(8 + c, 10, 8 + c, 18, INK, 2) + T(14 + c, 14, `한 칸: ${fmt(unit)} N`, { size: 14, anchor: 'start' });
    return svg(W, H, s, '물체와 화살표');
  };

  // ═════════ 2. 지구와 주변의 물체 ═════════
  FIG.earth = p => {
    p = obj(p);
    const sm = !!p.small, W = sm ? 170 : 360, H = sm ? 150 : 250, cand = !!p.cand, k = sm ? 0.65 : 1;
    let items = arr(p.items).filter(q => q && typeof q === 'object'); if (!items.length) items = [{ ang: 40 }, { ang: 160 }, { ang: 250 }];
    const KD = ['ball', 'apple', 'drop', 'tree', 'dot'];
    const IT = items.map(q => ({ th: num(q.ang, 0) * Math.PI / 180, kind: KD.includes(q.kind) ? q.kind : 'ball', h: clamp(num(q.h, 22), 0, 40) * k, lb: esc(q.label) }));
    const ARW = arr(p.arrows).filter(a => a && typeof a === 'object' && IT[Math.round(num(a.item, 0))]).map(a => ({ i: Math.round(num(a.item, 0)), it: IT[Math.round(num(a.item, 0))], dir: a.dir == null ? 'center' : a.dir, len: clamp(num(a.len, 30), 20, 40) * (sm ? 0.75 : 1), lb: esc(a.label) }));
    const cnt = IT.map(() => 0); ARW.forEach(a => { cnt[a.i]++; });
    const multi = cnt.some(v => v > 1);
    // 한 물체에 화살표가 여럿이면 가장 긴 화살표와 기호가 지구 밖에 놓일 만큼 물체를 띄운다
    IT.forEach((it, i) => { if (cnt[i] > 1 && it.kind !== 'tree') it.h = Math.max(it.h, Math.max(...ARW.filter(a => a.i === i).map(a => a.len)) + 20); });
    const uOf = (th, dir) => { const o = [Math.sin(th), -Math.cos(th)]; if (typeof dir === 'number' && isFinite(dir)) { const a = dir * Math.PI / 180; return [Math.sin(a), -Math.cos(a)]; } return dir === 'out' ? o : dir === 'pageDown' ? [0, 1] : dir === 'pageUp' ? [0, -1] : dir === 'pageLeft' ? [-1, 0] : dir === 'pageRight' ? [1, 0] : dir === 'tangent' ? [Math.cos(th), Math.sin(th)] : [-o[0], -o[1]]; };
    const pos = (it, R) => { const d = it.kind === 'tree' ? R + 15 * k : R + it.h + 7; return [d * Math.sin(it.th), -d * Math.cos(it.th)]; }; // 지구 중심 기준
    const dps = (c, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = clamp(((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(c[0] - a[0] - t * vx, c[1] - a[1] - t * vy); };
    // 지구 중심을 (0, 0)으로 두고 물체, 화살표, 기호의 자리를 정한다
    const lay = R => {
      const P = IT.map(it => pos(it, R)), LB = [], pts = [[-R - 2, 0, 0], [R + 2, 0, 0], [0, -R - 2, 0], [0, R + 2, 0]];
      IT.forEach((it, i) => { pts.push([P[i][0], P[i][1], it.lb ? 30 : 12]); if (it.lb) LB.push([P[i][0] + Math.cos(it.th) * 19, P[i][1] + Math.sin(it.th) * 19, 11]); });
      const SH = ARW.map(a => { const q = P[a.i], u = uOf(a.it.th, a.dir); return { q, u, e: [q[0] + u[0] * a.len, q[1] + u[1] * a.len] }; });
      const out = ARW.map((a, j) => {
        const { u, e } = SH[j]; if (!a.lb) { pts.push([e[0], e[1], 4]); return null; }
        let c = [e[0] + u[0] * 13, e[1] + u[1] * 13], rad = 13;
        if (cnt[a.i] > 1) {
          const rr = one(a.lb) ? 11 : tw(a.lb, 14) / 2 + 2, n = [-u[1], u[0]], g = rr + 5; rad = rr + 2;
          const at = (f, sdv) => [e[0] + u[0] * f + n[0] * sdv, e[1] + u[1] * f + n[1] * sdv];
          // 자리 후보: 촉 너머 → 촉 옆(양쪽) → 더 멀리 → 촉 뒤쪽 옆
          const cands = [at(rr + 2, 0), at(0, g), at(0, -g), at(rr + 14, 0), at(rr + 2, g), at(rr + 2, -g), at(-8, g), at(-8, -g)];
          const ok = q => Math.hypot(q[0], q[1]) >= R + rr + 1 && LB.every(l => Math.hypot(q[0] - l[0], q[1] - l[1]) >= rr + l[2] + 2) && P.every(t => Math.hypot(q[0] - t[0], q[1] - t[1]) >= rr + 9) && SH.every((h, m) => m === j || dps(q, h.q, h.e) >= rr + 2);
          c = cands.find(ok) || cands[0];
          LB.push([c[0], c[1], rr]);
        }
        pts.push([c[0], c[1], rad]); return c;
      });
      const b = [Math.min(...pts.map(q => q[0] - q[2])), Math.max(...pts.map(q => q[0] + q[2])), Math.min(...pts.map(q => q[1] - q[2])), Math.max(...pts.map(q => q[1] + q[2]))];
      return { P, SH, out, b };
    };
    let R = sm ? 46 : clamp(num(p.R, 68), 50, 80), cx = W / 2, cy = H / 2, L;
    for (;;) {
      L = lay(R); const b = L.b;
      if (b[0] + W / 2 >= 0 && b[1] + W / 2 <= W && b[2] + H / 2 >= 0 && b[3] + H / 2 <= H) break;
      // 화살표가 여럿 달린 물체가 있으면 지구를 줄이기 전에 먼저 지구를 옮겨 자리를 낸다
      if (multi && b[1] - b[0] <= W && b[3] - b[2] <= H) { cx = clamp(W / 2, -b[0], W - b[1]); cy = clamp(H / 2, -b[2], H - b[3]); break; }
      if (R <= 28) break; R -= 2;
    }
    let s = circ(cx, cy, R, 'url(#g-ca-sea)');
    [[-0.45, -0.3, 0.3, 0.22, -20], [0.35, 0.1, 0.26, 0.34, 15], [-0.2, 0.5, 0.24, 0.14, 10]].forEach(l => { s += `<ellipse cx="${r2(cx + l[0] * R)}" cy="${r2(cy + l[1] * R)}" rx="${r2(l[2] * R)}" ry="${r2(l[3] * R)}" transform="rotate(${l[4]} ${r2(cx + l[0] * R)} ${r2(cy + l[1] * R)})" fill="#bfe0b4" stroke="#7fae78" stroke-width="1.2"/>`; });
    if (p.center !== false) { s += dot(cx, cy); if (p.centerLabel !== false) s += T(cx, cy + 14, '지구 중심', { size: 14 }); }
    IT.forEach((it, i) => {
      const q = [cx + L.P[i][0], cy + L.P[i][1]], deg = it.th * 180 / Math.PI, g = b => `<g transform="translate(${r2(q[0])} ${r2(q[1])}) rotate(${r2(deg)})">${b}</g>`; // 물체의 아래는 지구 중심 쪽
      if (it.kind === 'tree') s += g(rect(-2.5 * k, -2 * k, 5 * k, 17 * k, '#b98a55') + circ(0, -7 * k, 10 * k, '#9fd08f'));
      else if (it.kind === 'drop') s += g(`<path d="M0,-11 Q8,1 0,7 Q-8,1 0,-11 Z" fill="#cfe9f9" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
      else if (it.kind === 'apple') s += g(circ(0, 0, 7, '#f1c6a8') + seg(0, -7, 2, -11, INK, 1.6));
      else if (it.kind === 'dot') s += dot(q[0], q[1]);
      else s += circ(q[0], q[1], 7, 'url(#g-ca-ball)');
      if (it.lb) { const t = [Math.cos(it.th), Math.sin(it.th)]; s += put(q[0] + t[0] * 19, q[1] + t[1] * 19, it.lb); }
    });
    ARW.forEach((a, j) => {
      const h = L.SH[j], c = L.out[j];
      s += arrow(cx + h.q[0], cy + h.q[1], cx + h.e[0], cy + h.e[1], cand ? { color: INK, w: 2.4 } : FA()) + dot(cx + h.q[0], cy + h.q[1]);
      if (c) s += put(cx + c[0], cy + c[1], a.lb);
    });
    return svg(W, H, s, '지구와 물체');
  };

  // ═════════ 3. 용수철 ═════════
  FIG.spring = p => {
    p = obj(p);
    const sm = !!p.small, dir = ['h', 'v', 'up'].includes(p.dir) ? p.dir : 'h', hz = dir === 'h';
    const L0 = clamp(num(p.L0, 6), 4, 10), coils = clamp(Math.round(num(p.coils, 8)), 6, 10), cpn = num(p.cmPerN, 0);
    let SP = arr(p.springs).filter(q => q && typeof q === 'object').slice(0, 3); if (!SP.length) SP = [{}];
    const ENDS = ['none', 'hand', 'weight', 'block', 'sensor', 'ball'];
    SP = SP.map(q => {
      let e = num(q.ext, NaN); const n = num(q.n, NaN);
      if (!isFinite(e)) e = isFinite(n) && cpn > 0 ? n * cpn : 0; else if (isFinite(n) && cpn > 0 && Math.abs(n * cpn - e) > 1e-6) warn('spring: ext가 n × cmPerN과 다르다');
      if (e < -L0 * 0.6 || e > 12) { warn('spring: ext가 범위를 넘어 범위 끝으로 그린다'); e = clamp(e, -L0 * 0.6, 12); }
      return { e, end: ENDS.includes(q.end) ? q.end : 'none', elb: esc(q.endLabel), lb: esc(q.label), ar: arr(q.arrows).filter(a => a && typeof a === 'object') };
    });
    const n = SP.length, ruler = !!p.ruler, baseline = p.baseline == null ? n > 1 : !!p.baseline;
    const maxCm = Math.max(L0, ...SP.map(q => L0 + q.e)), anyLb = SP.some(q => q.lb), anyE = SP.some(q => q.elb), es = sm ? 20 : 30;
    const reach = Math.max(...SP.map(q => Math.max(q.end === 'none' ? 4 : es + 6, ...q.ar.map(a => (a.dir === 'toFix' ? 0 : num(a.len, sm ? 22 : 30) + 26)))));
    const W = sm ? 170 : hz ? 360 : Math.max(190, (ruler ? 40 : 12) + n * 104 + 8), amp = sm ? 6 : 9, lead = 6;
    const elw = hz ? Math.max(0, ...SP.map(q => tw(q.elb, 14) + 8)) : anyE ? 20 : 0;
    // 'up'은 판 이름표가 바닥 막대 아래에 들어가게 바닥을 24만큼 올린다('v'는 이름표 자리를 아래쪽 여유에 둔다)
    const f0 = hz ? (anyLb ? 46 : 16) : dir === 'up' && anyLb ? 38 : 14, tail = (dir === 'v' && anyLb ? 24 : 0) + reach + elw + 2 * lead + 6;
    const Hmax = sm ? 150 : 250, availA = (hz ? W : Hmax) - f0 - tail;
    const ppc = Math.min(sm ? 7 : clamp(num(p.pxPerCm, 12), 8, 16), availA / maxCm);
    const pitch = hz ? (sm ? 44 : 58) : (W - (ruler ? 40 : 12) - 8) / n, c0 = (hz ? 8 : ruler ? 40 : 12) + pitch / 2;
    const H = sm ? 150 : hz ? Math.min(250, 16 + n * pitch + (ruler ? 34 : 0)) : Math.min(250, Math.ceil(f0 + maxCm * ppc + tail));
    // (고정된 쪽에서 잰 거리 a, 가로지르는 자리 c) → 화면 좌표
    const M = (a, c) => (hz ? [f0 + a, c] : dir === 'v' ? [c, f0 + a] : [c, H - f0 - a]);
    const u = hz ? [1, 0] : dir === 'v' ? [0, 1] : [0, -1];
    const S2 = (a1, c1, a2, c2, col, w, d) => { const A = M(a1, c1), B = M(a2, c2); return seg(A[0], A[1], B[0], B[1], col, w, d); };
    let s = '';
    const cA = c0 - pitch / 2 + 4, cB = c0 + (n - 1) * pitch + pitch / 2 - 4, a = M(-8, cA), b = M(0, cB);
    s += rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), '#dfe4ea', 2);
    if (baseline) s += S2(lead + L0 * ppc, cA, lead + L0 * ppc, cB, SUB, 1.3, '5 4');
    if (ruler) {
      const rc = hz ? cB + 8 : c0 - pitch / 2 - 6, sg = hz ? 1 : -1, every = ppc >= 9 ? 2 : 4, top = Math.ceil(maxCm);
      s += S2(lead, rc, lead + top * ppc, rc, INK, 1.6);
      for (let i = 0; i <= top; i++) { s += S2(lead + i * ppc, rc, lead + i * ppc, rc + sg * (i % every ? 4 : 7), INK, 1.3); if (i % every === 0) { const q = M(lead + i * ppc, rc + sg * 17); s += T(q[0], q[1], String(i), { size: 14 }); } }
      const q = M(lead + top * ppc + (hz ? 22 : 16), rc + sg * (hz ? 17 : 12)); s += T(q[0], q[1], 'cm', { size: 14 });
    }
    SP.forEach((q, i) => {
      const c = c0 + i * pitch, len = (L0 + q.e) * ppc, N = coils * 12, pts = [M(0, c), M(lead, c)];
      for (let t = 1; t < N; t++) pts.push(M(lead + len * t / N, c + amp * Math.sin(2 * Math.PI * t / 12)));
      const endA = lead + len; pts.push(M(endA, c), M(endA + lead, c));
      s += line2(pts, INK, 2);
      const E = M(endA + lead, c), o = M(endA + lead + es / 2, c), ox = o[0], oy = o[1];
      if (q.end === 'hand') s += rect(ox - es / 2, oy - es * 0.38, es, es * 0.76, '#f6d9c0', 7) + [-0.18, 0, 0.18].map(f => (hz ? seg(ox + es * f, oy - es * 0.2, ox + es * f, oy + es * 0.2, '#c79a78', 1.3) : seg(ox - es * 0.25, oy + es * f, ox + es * 0.25, oy + es * f, '#c79a78', 1.3))).join('');
      if (q.end === 'weight') s += poly([[ox - es * 0.3, oy - es / 2 + 3], [ox + es * 0.3, oy - es / 2 + 3], [ox + es * 0.42, oy + es / 2], [ox - es * 0.42, oy + es / 2]], 'url(#g-metal)');
      if (q.end === 'block') s += rect(ox - es / 2, oy - es / 2, es, es, 'url(#g-ca-wood)', 2) + seg(ox - es / 2 + 4, oy - 3, ox + es / 2 - 4, oy - 5, '#a9824c', 1.2) + seg(ox - es / 2 + 4, oy + 5, ox + es / 2 - 4, oy + 4, '#a9824c', 1.2);
      if (q.end === 'sensor') s += rect(ox - es / 2, oy - es * 0.4, es, es * 0.8, '#e9edf2', 4) + rect(ox - es * 0.3, oy - es * 0.2, es * 0.6, es * 0.4, '#f6fbf4', 2) + circ(E[0], E[1], 3, '#fff', 1.6);
      if (q.end === 'ball') s += circ(ox, oy, es / 2, 'url(#g-ca-ball)');
      if (q.elb) { const d = (q.end === 'none' ? 4 : es) + (hz ? tw(q.elb, 14) / 2 + 6 : 11), t = M(endA + lead + d, c); s += T(t[0], t[1], q.elb, { size: 14 }); }
      if (q.lb) { const t = hz ? [20, c] : [c, H - 12]; s += caption(t[0], t[1], q.lb); }
      const dc = c + amp + 8, dim = (a1, a2, txt) => { let r = S2(a1, dc, a2, dc, SUB, 1.4) + S2(a1, dc - 4, a1, dc + 4, SUB, 1.4) + S2(a2, dc - 4, a2, dc + 4, SUB, 1.4); const t = M((a1 + a2) / 2, dc + (hz ? 12 : 6 + tw(txt, 14) / 2)); return r + T(t[0], t[1], txt, { size: 14 }); };
      if (p.showL0) s += dim(lead, lead + L0 * ppc, fmt(L0) + ' cm');
      if (p.showExt && Math.abs(q.e) > 1e-6) s += dim(lead + L0 * ppc, endA, fmt(Math.abs(q.e)) + ' cm');
      const S = M(endA + lead, c - amp - (sm ? 9 : 13)); // 화살표는 용수철 옆줄에서, 끝점과 같은 자리에서 시작한다
      q.ar.forEach(a => {
        const sg = a.dir === 'toFix' ? -1 : 1, L = clamp(num(a.len, sm ? 22 : 30), 12, 60), x2 = S[0] + u[0] * sg * L, y2 = S[1] + u[1] * sg * L, lb = esc(a.label);
        s += arrow(S[0], S[1], x2, y2, FA());
        if (lb) s += put(x2 + u[0] * sg * 13, y2 + u[1] * sg * 13, lb);
      });
      if (q.ar.length) s += dot(S[0], S[1]);
    });
    return svg(W, H, s, '용수철 그림');
  };

  // ═════════ 4. 늘어난 길이와 힘의 그래프 ═════════
  FIG.fgraph = p => {
    p = obj(p);
    const sm = !!p.small, W = sm ? 170 : 360, H = sm ? 150 : 240;
    const xMax = num(p.xMax, 12) > 0 ? num(p.xMax, 12) : 12, yMax = num(p.yMax, 8) > 0 ? num(p.yMax, 8) : 8;
    let xs = num(p.xStep, 3), ys = num(p.yStep, 2); if (!(xs > 0) || xMax / xs > 24) xs = xMax / 4; if (!(ys > 0) || yMax / ys > 24) ys = yMax / 4;
    const ticks = p.ticks !== false && !sm, x0 = sm ? 14 : 44, x1 = W - (sm ? 16 : 26), yt = sm ? 30 : 36, yb = H - (sm ? 26 : 46);
    const X = v => x0 + v / xMax * (x1 - x0), Y = v => yb - v / yMax * (yb - yt);
    let s = '';
    for (let v = xs; v <= xMax + 1e-9; v += xs) { if (p.gridLines !== false) s += seg(X(v), yb, X(v), yt, '#d9dfe7', 1); else s += seg(X(v), yb, X(v), yb - 4, INK, 1.4); if (ticks) s += T(X(v), yb + 13, fmt(v), { size: 14 }); }
    for (let v = ys; v <= yMax + 1e-9; v += ys) { if (p.gridLines !== false) s += seg(x0, Y(v), x1, Y(v), '#d9dfe7', 1); else s += seg(x0, Y(v), x0 + 4, Y(v), INK, 1.4); if (ticks) s += T(x0 - 7, Y(v), fmt(v), { size: 14, anchor: 'end' }); }
    if (ticks) s += T(x0 - 8, yb + 12, '0', { size: 14, anchor: 'end' });
    s += arrow(x0, yb, x1 + 12, yb, { w: 2, head: 9 }) + arrow(x0, yb, x0, yt - 12, { w: 2, head: 9 });
    s += T(sm ? 4 : 8, 11, sm ? esc(p.yShort == null ? '힘의 크기' : p.yShort) : esc(p.yLabel == null ? '탄성력의 크기(N)' : p.yLabel), { size: 14, anchor: 'start' });
    s += T((x0 + x1) / 2, H - 11, sm ? esc(p.xShort == null ? '늘어난 길이' : p.xShort) : esc(p.xLabel == null ? '용수철이 늘어난 길이(cm)' : p.xLabel), { size: 14 });
    let LN = arr(p.lines).filter(l => l && typeof l === 'object'); if (!p.lines) LN = [{ kind: 'prop' }];
    const PTS = arr(p.points).filter(q => Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1])).map(q => [+q[0], +q[1]]);
    const KN = ['prop', 'offset', 'curveUp', 'curveFlat', 'flat', 'down'], props = LN.filter(l => !KN.includes(l.kind) || l.kind === 'prop');
    LN.forEach(l => {
      const kind = KN.includes(l.kind) ? l.kind : 'prop', m = num(l.slope, 0) > 0 ? num(l.slope, 0) : yMax / xMax, y0 = clamp(num(l.y0, yMax / 4), 0, yMax), xe = clamp(num(l.xEnd, xMax), 0, xMax);
      const f = x => (kind === 'prop' ? m * x : kind === 'offset' ? y0 + m * x : kind === 'flat' ? y0 : kind === 'down' ? y0 - (num(l.slope, 0) > 0 ? m : y0 / xMax) * x : kind === 'curveUp' ? 0.9 * yMax * (x / xMax) * (x / xMax) : 0.9 * yMax * Math.sqrt(x / xMax));
      const pts = []; let last = [0, f(0)];
      for (let i = 0; i <= 60; i++) { const x = xe * i / 60, y = f(x); if (y > yMax + 1e-9 || y < -1e-9) break; pts.push([X(x), Y(y)]); last = [x, y]; }
      if (kind === 'prop' && m * xe > yMax) { last = [yMax / m, yMax]; pts.push([X(last[0]), Y(yMax)]); }
      if (pts.length > 1) s += line2(pts, typeof l.color === 'string' && l.color ? l.color : K.BLUE, 2.6);
      const lb = esc(l.label); if (lb) s += T(clamp(X(last[0]) + 11, 12, W - 10), clamp(Y(last[1]) - 9, 24, yb - 8), lb, { size: 14, weight: 800 });
    });
    if (props.length === 1 && LN.length === 1) {
      const m = num(props[0].slope, 0) > 0 ? num(props[0].slope, 0) : yMax / xMax; let hit = false;
      PTS.forEach(q => { if (Math.abs(q[1] - m * q[0]) > 1e-6) warn('fgraph: 점이 직선 위에 없다'); });
      for (let v = xs; v <= xMax + 1e-9; v += xs) { const r = m * v / ys; if (m * v <= yMax + 1e-9 && Math.abs(r - Math.round(r)) < 1e-6) hit = true; }
      if (!hit) warn('fgraph: 직선이 눈금선의 교차점을 지나지 않는다');
    }
    arr(p.guides).forEach(q => { if (Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1])) s += seg(X(+q[0]), Y(+q[1]), X(+q[0]), yb, SUB, 1.3, '4 3') + seg(X(+q[0]), Y(+q[1]), x0, Y(+q[1]), SUB, 1.3, '4 3'); });
    PTS.forEach(q => { s += `<circle cx="${r2(X(q[0]))}" cy="${r2(Y(q[1]))}" r="4" fill="${INK}" stroke="#fff" stroke-width="1.2"/>`; });
    return svg(W, H, s, '그래프');
  };
})(FIG);

// ===== 묶음 b (figs/common-b.js) =====
// 중1 Ⅴ 힘의 작용 · 공용 그림 묶음 b. FIG.이름 = p => svg문자열. 쓰는 법은 figs/COMMON-b.md, 견본은 tools/common-samples-b.json.
// 모든 인자에 기본값이 있다(FIG.이름({})도 그려진다). 힘 화살표는 모두 K.RED 두께 3, 후보 화살표는 K.INK 두께 2.4와 배지,
// 운동 방향 화살표는 K.SUB 점선이다. 힘의 이름, 값, 판단이 담긴 글자는 인자로 줄 때만 그린다. 난수는 쓰지 않는다.
//   FIG.gauge   list[{kind sensor|scale, value, hide, max, step, numStep, decimals, hang, hangLabel, label, place}], small
//   FIG.surface panels[{tilt, showAngle, angleLabel, floor, floorLabel, blocks, bottom, bottomLabel, motion, motionLabel, arrows, cands, label}], small
//   FIG.tank    panels[{mode hang|float|press, sub, depth, shape, size, pose, load, objLabel, sensor{value, hide}, arrows, cands, label}], small
//   FIG.track   path line|slope|arc|bend, heading, n, gap same|wider|narrower, ratio, turn, obj, showMotion, force{dir, at, label}, marks, ground, note, label, small
//   FIG.balance tilt level|left|right, left{kind, label, count}, right{...}, place, label, pair{...}, small
//   FIG.parts.sensorHead(cx, y, 글) 힘 센서의 머리(표시창과 고리, 고리 끝은 y + 46)
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, RED, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-cb-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d6a8"/><stop offset="1" stop-color="#d9b077"/></linearGradient>');
  K.addDefs('<linearGradient id="g-cb-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9eefb"/><stop offset="1" stop-color="#b9dcf3"/></linearGradient>');
  K.addDefs('<radialGradient id="g-cb-ball" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#fbe9a6"/><stop offset="1" stop-color="#e9b949"/></radialGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const pick = (v, list, d) => (list.includes(v) ? v : d);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const tw = (s, z) => { let w = 0; for (const ch of String(s || '')) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : /[A-Z]/.test(ch) ? 0.7 : 0.58; return w * (z || 14); };
  const warn = m => { if (typeof console !== 'undefined') console.warn('[common-b] ' + m); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const circ = (x, y, r, fill, sw) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${fill || '#fff'}" stroke="${INK}" stroke-width="${sw == null ? 2 : sw}"/>`;
  const rect = (x, y, w, h, fill, rx, sw) => box(x, y, w, h, { fill, r: rx == null ? 3 : rx, sw });
  const FA = { color: RED, w: 3, head: 12 }, CA = { color: INK, w: 2.4, head: 11 }, MA = { color: SUB, w: 2, head: 9, dash: '5 4' };
  const T14 = (x, y, s, a) => T(x, y, s, { size: 14, anchor: a || 'middle' });
  const panelsOf = (p, key) => { let l = arr(p[key]).filter(q => q && typeof q === 'object').slice(0, 3); if (!l.length) l = [p]; return p.small ? l.slice(0, 1) : l; };
  // 바닥선(지구는 빗금, 달은 작은 구덩이 무늬. 글자는 쓰지 않는다)
  function floorLine(x0, x1, y, place) {
    if (place !== 'earth' && place !== 'moon') return '';
    let s = seg(x0, y, x1, y, INK, 2);
    for (let x = x0 + 6; x < x1 - 4; x += 12) s += place === 'earth' ? seg(x, y + 2, x - 5, y + 7, SUB, 1.3) : `<ellipse cx="${r2(x)}" cy="${r2(y + 4.5)}" rx="3.4" ry="1.6" fill="none" stroke="${SUB}" stroke-width="1.2"/>`;
    return s;
  }
  // 물체 하나. (cx, top)에서 폭 w, 높이 h 안에 그린다
  function thing(kind, cx, top, w, h) {
    const x = cx - w / 2;
    if (kind === 'ball') return circ(cx, top + h / 2, Math.min(w, h) / 2, 'url(#g-cb-ball)') + `<path d="M${r2(cx - w * 0.3)},${r2(top + h * 0.3)} Q${r2(cx)},${r2(top + h * 0.5)} ${r2(cx + w * 0.3)},${r2(top + h * 0.3)}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    if (kind === 'box' || kind === 'obj') return rect(x, top, w, h, 'url(#g-cb-wood)', 2) + seg(x + 4, top + h * 0.35, x + w - 4, top + h * 0.3, '#b98d55', 1.2) + seg(x + 4, top + h * 0.68, x + w - 4, top + h * 0.72, '#b98d55', 1.2);
    if (kind === 'bag') return `<path d="M${r2(cx - w * 0.2)},${r2(top + 3)} L${r2(cx + w * 0.2)},${r2(top + 3)} L${r2(x + w)},${r2(top + h)} L${r2(x)},${r2(top + h)} Z" fill="#e8dcc6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + seg(cx - w * 0.24, top + 7, cx + w * 0.24, top + 7, INK, 1.6);
    if (kind === 'duck') return `<ellipse cx="${r2(cx)}" cy="${r2(top + h * 0.66)}" rx="${r2(w / 2)}" ry="${r2(h * 0.34)}" fill="url(#g-cb-ball)" stroke="${INK}" stroke-width="2"/>` + circ(cx + w * 0.26, top + h * 0.26, h * 0.26, 'url(#g-cb-ball)') + poly([[cx + w * 0.44, top + h * 0.22], [cx + w * 0.6, top + h * 0.3], [cx + w * 0.44, top + h * 0.36]], '#e8590c', { sw: 1.4 });
    if (kind === 'boat') return poly([[x, top + h * 0.3], [x + w, top + h * 0.3], [x + w * 0.84, top + h], [x + w * 0.16, top + h]], 'url(#g-cb-wood)') + seg(x + 5, top + h * 0.3, x + w - 5, top + h * 0.3, INK, 2) + rect(x + w * 0.06, top, w * 0.14, h * 0.3, '#f3f6fa', 2, 1.6);
    return rect(x, top + 3, w, h - 3, 'url(#g-metal)', 3) + rect(cx - 3, top, 6, 4, 'url(#g-metal)', 1, 1.4) + seg(x + 3, top + 9, x + w - 3, top + 9, '#8d98a6', 1.2); // 추
  }

  // ═════════ 힘 센서의 머리 ═════════
  function sensorHead(cx, y, txt) {
    cx = num(cx, 40); y = num(y, 4);
    return seg(cx, y + 30, cx, y + 38, INK, 2) + `<circle cx="${r2(cx)}" cy="${r2(y + 42)}" r="4" fill="none" stroke="${INK}" stroke-width="2"/>` +
      rect(cx - 32, y, 64, 30, 'url(#g-metal)', 6) + rect(cx - 26, y + 5, 52, 20, '#eef4ef', 3, 1.4) + (txt ? T(cx, y + 15.5, esc(txt), { size: 14, weight: 700, halo: false }) : '');
  }
  FIG.parts = FIG.parts || {};
  FIG.parts.sensorHead = sensorHead;
  const valText = (v, dec) => { const d = clamp(Math.round(num(dec, Number.isInteger(v) ? 0 : 1)), 0, 2); return v.toFixed(d) + ' N'; };
  const sensorText = q => (q.hide != null && q.hide !== '' ? esc(q.hide) : typeof q.value === 'number' && isFinite(q.value) ? valText(q.value, q.decimals) : '');

  // ═════════ 1. 힘 센서와 용수철저울 ═════════
  FIG.gauge = p => {
    p = obj(p);
    const small = !!p.small, list = panelsOf(p, 'list'), k = small ? 0.5 : 1, cw = 120, f0 = obj(list[0]);
    const max = Math.max(1e-6, num(f0.max, 10)); let step = num(f0.step, 1); if (!(step > 0) || max / step > 40) step = max / 10;
    const anyScale = list.some(q => q.kind === 'scale'), TL = 60 * k, oh = small ? 20 : 30;
    const floorY = anyScale ? 56 + 2 * TL + oh + 10 : 126, H = small ? 150 : floorY + (list.some(q => q.label) ? 30 : 8);
    let s = '';
    list.forEach((q, i) => {
      q = obj(q);
      const cx = i * cw + 44, hang = pick(q.hang, ['none', 'weight', 'box', 'bag', 'ball'], 'weight'), ow = hang === 'ball' ? oh : oh * 0.9;
      const has = typeof q.value === 'number' && isFinite(q.value), hid = q.hide != null && q.hide !== '';
      let top;
      if (q.kind === 'scale') {
        const v = has ? clamp(q.value, 0, max) : 0, f = has && !hid ? v / max : 0.3, y0 = 16, yv = y0 + 12 + TL * f, yr = y0 + TL + 32 + TL * f;
        if (has && Math.abs(v / step - Math.round(v / step)) > 1e-6) warn('gauge: value가 눈금선 위에 없다');
        let ns = Math.max(step, num(q.numStep != null ? q.numStep : f0.numStep, 2)); const ns0 = ns; for (let m = 2; TL * ns / max < 15 && m < 20; m++) ns = ns0 * m;
        s += `<circle cx="${cx}" cy="9" r="5" fill="none" stroke="${INK}" stroke-width="2"/>` + seg(cx, yv, cx, yr, INK, 2) + `<circle cx="${cx}" cy="${r2(yr + 4)}" r="4" fill="none" stroke="${INK}" stroke-width="2"/>`;
        s += rect(cx - 18, y0, 36, TL + 24, 'url(#g-paper)', 5) + seg(cx - 6, y0 + 8, cx - 6, y0 + TL + 16, '#c3cad4', 4);
        for (let j = 0; j * step <= max + 1e-9; j++) {
          const val = j * step, y = y0 + 12 + TL * val / max, mj = Math.abs(val / ns - Math.round(val / ns)) < 1e-6;
          s += seg(cx + 2, y, cx + (mj ? 14 : 9), y, INK, mj ? 1.6 : 1.1);
          if (mj) s += T14(cx + 23, y, String(+val.toFixed(4)), 'start');
        }
        s += T14(cx + 23, 6, 'N', 'start');
        if (hid) s += badge(cx - 4, y0 + 12 + TL / 2, esc(q.hide));
        else if (has) s += seg(cx - 13, yv, cx + 1, yv, RED, 3);
        top = yr + 8;
      } else {
        s += sensorHead(cx, 4, sensorText(q)); top = 66;
      }
      if (hang !== 'none') {
        if (q.kind !== 'scale') s += seg(cx, 54, cx, top, INK, 1.6);
        s += thing(hang === 'weight' ? 'cyl' : hang, cx, top, ow, oh);
        if (q.hangLabel && !small) s += T14(cx + ow / 2 + 6, top + oh / 2, esc(q.hangLabel), 'start');
      }
      s += floorLine(i * cw + 6, i * cw + cw - 6, small ? 143 : floorY, q.place);
      if (q.label && !small) s += caption(cx + 8, H - 13, esc(q.label));
    });
    return svg(small ? 120 : list.length * cw, H, s, '측정 도구에 매단 물체');
  };

  // ═════════ 2. 바닥과 나무 도막 ═════════
  const SDIR = { left: [-1, 0], down: [-1, 0], right: [1, 0], up: [1, 0], intoFloor: [0, 1], offFloor: [0, -1] };
  function surfOne(q, px, pw, H, small) {
    q = obj(q);
    const tilt = clamp(num(q.tilt, 0), 0, 45), th = tilt * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
    const x0 = px + 12, yb = H - (small ? 30 : 52), L = Math.min(pw - 24, (yb - 64) / Math.max(si, 0.2));
    const R = (u, v) => [x0 + u * co + v * si, yb - u * si + v * co];
    const nb = clamp(Math.round(num(q.blocks, 1)), 1, 3), bw = Math.min(46, L * 0.36), bh = small ? 20 : 24, uc = L / 2, sh = nb * bh;
    const floor = pick(q.floor, ['plain', 'smooth', 'rough'], 'plain');
    let s = poly([R(0, 0), R(L, 0), R(L, 9), R(0, 9)], '#e9edf2');
    if (floor === 'rough') for (let u = 5, j = 0; u < L - 3; u += 6, j++) { const c = R(u, j % 2 ? 6 : 3); s += `<circle cx="${r2(c[0])}" cy="${r2(c[1])}" r="1.1" fill="${INK}"/>`; }
    if (floor === 'smooth') for (let u = 12; u < L - 10; u += 22) { const a = R(u, 6.5), b = R(u + 7, 2.5); s += seg(a[0], a[1], b[0], b[1], '#fff', 2) + seg(a[0] + 3, a[1], b[0] + 3, b[1], '#aab4c1', 1); }
    for (let i = 0; i < nb; i++) {
      const v = -i * bh;
      s += poly([R(uc - bw / 2, v), R(uc + bw / 2, v), R(uc + bw / 2, v - bh), R(uc - bw / 2, v - bh)], 'url(#g-cb-wood)');
      [0.35, 0.68].forEach(f => { const a = R(uc - bw / 2 + 4, v - bh * f), b = R(uc + bw / 2 - 4, v - bh * f); s += seg(a[0], a[1], b[0], b[1], '#b98d55', 1.2); });
    }
    if (q.bottom === 'sand') {
      s += poly([R(uc - bw / 2, 0), R(uc + bw / 2, 0), R(uc + bw / 2, -5), R(uc - bw / 2, -5)], '#d8d2c4', { sw: 1.4 });
      for (let u = -bw / 2 + 3; u < bw / 2 - 1; u += 4) { const c = R(uc + u, -2.5); s += `<circle cx="${r2(c[0])}" cy="${r2(c[1])}" r="0.9" fill="${INK}"/>`; }
    }
    if (tilt > 0) {
      s += seg(x0, yb, x0 + L * co, yb, SUB, 1.3, '4 3');
      if (q.showAngle || q.angleLabel) {
        const e = R(30, 0), t = q.angleLabel ? esc(q.angleLabel) : `${+tilt.toFixed(1)}°`, rr = 36 + tw(t) / 2;
        s += `<path d="M${r2(x0 + 30)},${yb} A30,30 0 0 0 ${r2(e[0])},${r2(e[1])}" fill="none" stroke="${INK}" stroke-width="1.5"/>` + T14(x0 + rr * Math.cos(th / 2), yb - rr * Math.sin(th / 2), t);
      }
    }
    const cands = arr(q.cands).filter(c => c && SDIR[c.dir]), cl = small ? 30 : 34, hiC = cands.some(c => c.dir === 'offFloor');
    const low = []; // 바닥 쪽으로 뻗은 화살표 끝과 배지의 자리 [x, y, 반폭]. 바닥 이름표가 이것을 비킨다
    arr(q.arrows).forEach(a => {
      a = obj(a); const d = SDIR[a.dir] || SDIR.right, len = clamp(num(a.len, 36), 8, 120), ct = a.at === 'contact';
      // 맞닿은 면을 따라 뻗는 화살표는 바닥 선과 겹치지 않게 접촉면 바로 위에서 시작한다
      const st = ct ? [uc, d[1] ? 0 : -8] : a.at === 'side' ? [uc - d[0] * bw / 2, -sh / 2] : [uc, -sh / 2];
      const A = R(st[0], st[1]), B = R(st[0] + d[0] * len, st[1] + d[1] * len), C = R(st[0] + d[0] * (len + 6), (ct ? 0 : st[1]) + d[1] * (len + 6) + (ct ? 16 : -13));
      s += arrow(A[0], A[1], B[0], B[1], FA) + `<circle cx="${r2(A[0])}" cy="${r2(A[1])}" r="3" fill="${INK}"/>`;
      if (d[1] > 0) low.push([B[0], B[1], 7]);
      if (a.label) s += T14(C[0], C[1], esc(a.label));
    });
    cands.forEach(c => {
      const d = SDIR[c.dir], A = R(uc, -sh / 2), B = R(uc + d[0] * cl, -sh / 2 + d[1] * cl), C = R(uc + d[0] * (cl + 13), -sh / 2 + d[1] * (cl + 13));
      s += arrow(A[0], A[1], B[0], B[1], CA); if (c.label) s += badge(C[0], C[1], esc(c.label));
      if (d[1] > 0) { low.push([B[0], B[1], 7]); if (c.label) low.push([C[0], C[1], 12]); }
    });
    if (cands.length) { const A = R(uc, -sh / 2); s += `<circle cx="${r2(A[0])}" cy="${r2(A[1])}" r="3" fill="${INK}"/>`; }
    const md = SDIR[q.motion] && q.motion !== 'intoFloor' && q.motion !== 'offFloor' ? SDIR[q.motion][0] : 0;
    if (md) {
      const v = hiC ? -(sh / 2 + cl + 34) : -(sh + 16), A = R(uc - md * 18, v), B = R(uc + md * 18, v), C = R(uc, v - 16), ml = q.motionLabel === undefined ? '운동 방향' : esc(q.motionLabel);
      s += arrow(A[0], A[1], B[0], B[1], MA); if (ml) s += T14(clamp(C[0], px + tw(ml) / 2 + 2, px + pw - tw(ml) / 2 - 2), Math.max(9, C[1]), ml);
    }
    if (q.bottomLabel) { const A = R(uc - bw / 2, -2.5), t = esc(q.bottomLabel); s += leader(px + 8 + tw(t) / 2, 22, A[0], A[1]) + T14(px + 6, 12, t, 'start'); }
    if (q.floorLabel) {
      const t = esc(q.floorLabel), ly = yb + (tilt ? 16 : small ? 20 : 22), hw = tw(t) / 2; let lx = px + pw / 2, an = 'middle';
      const hit = low.filter(c => c[1] + c[2] > ly - 11 && Math.abs(c[0] - lx) < hw + c[2] + 4);
      if (hit.length) { // 아래로 뻗은 화살표와 겹치면 이름표를 화살표 옆으로 비킨다
        const xr = Math.max(...hit.map(c => c[0] + c[2])) + 6, xl = Math.min(...hit.map(c => c[0] - c[2])) - 6;
        if (xr + 2 * hw <= px + pw - 2 || xl - 2 * hw < px + 2) { lx = xr; an = 'start'; } else { lx = xl; an = 'end'; }
      }
      s += T14(lx, ly, t, an);
    }
    if (q.label && !small) s += caption(px + pw / 2, H - 12, esc(q.label));
    return s;
  }
  FIG.surface = p => {
    p = obj(p);
    const small = !!p.small, list = panelsOf(p, 'panels'), n = list.length, pw = small ? 170 : n === 1 ? 300 : n === 2 ? 176 : 120;
    const H = small ? 130 : list.some(q => num(obj(q).tilt, 0) > 0) ? 240 : 184;
    const cl = (q, f) => { const a = arr(obj(q).arrows).find(a => a && a.at === 'contact'); return obj(q).floor === f && a ? num(a.len, 36) : null; };
    list.forEach(a => list.forEach(b => { if (num(obj(a).blocks, 1) === num(obj(b).blocks, 1) && cl(a, 'smooth') != null && cl(b, 'rough') != null && cl(a, 'smooth') > cl(b, 'rough')) warn('surface: 매끄러운 바닥의 맞닿은 면 화살표가 거친 바닥보다 길다'); }));
    return svg(small ? 170 : n * pw + (n - 1) * 8, H, list.map((q, i) => surfOne(q, i * (pw + 8), pw, H, small)).join(''), '바닥 위의 나무 도막');
  };

  // ═════════ 3. 물이 든 그릇과 물체 ═════════
  const TDIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function tankOne(q, px, pw, H, small) {
    q = obj(q);
    const mode = pick(q.mode, ['hang', 'float', 'press'], 'hang'), k = small ? 0.75 : 1, cx = px + pw / 2;
    const shape = pick(q.shape, ['cyl', 'box', 'ball', 'boat', 'duck'], mode === 'float' ? 'boat' : 'cyl');
    const sz = { s: 0.66, m: 1, l: 1.5 }[q.size] || 1, vw = Math.min(pw - 16, small ? 116 : 130), vh = small ? 74 : 112, yb = H - (small ? 8 : 30), iw = vw - 8, h0 = vh * 0.56;
    let [ow, oh] = { cyl: [22, 30], box: [26, 32], ball: [32, 32], boat: [76, 26], duck: [40, 30] }[shape];
    if (shape === 'box' && q.pose === 'lie') [ow, oh] = [oh, ow];
    ow = Math.min(ow * k * (shape === 'boat' ? 1 : sz), iw - 12); oh *= k * (shape === 'boat' ? 1 : sz);
    const load = shape === 'boat' ? clamp(Math.round(num(q.load, 0)), 0, 3) : 0;
    let sub = clamp(num(q.sub, mode === 'press' ? 1 : 0), 0, 1);
    if (mode === 'float') sub = shape === 'boat' ? 0.3 + 0.17 * load : clamp(num(q.sub, { ball: 0.45, duck: 0.35, box: 0.5, cyl: 0.6 }[shape]), 0.15, 0.85);
    const surf = yb - h0 - (ow / iw) * sub * oh;
    let top = sub >= 1 ? surf + 3 + clamp(num(q.depth, 0), 0, 1) * Math.max(0, yb - 8 - oh - surf - 3) : surf - (1 - sub) * oh - (sub === 0 && mode === 'hang' ? 10 : 0);
    top = Math.min(top, yb - 8 - oh);
    const x0 = cx - vw / 2, oy = top + oh / 2;
    let s = rect(x0 + 2, yb - vh, vw - 4, vh, '#f8fbfd', 6, 0);
    const sen = q.sensor === false ? null : obj(q.sensor);
    if (mode === 'hang') { if (sen) s += sensorHead(cx, 4, sensorText(sen)); s += seg(cx, sen ? 54 : 6, cx, top + 1, INK, 1.6); }
    s += thing(shape, cx, top, ow, oh);
    for (let i = 0; i < load; i++) s += rect(cx - 17 + i * 13 - (load - 1) * 2, top + oh * 0.3 - 10, 11, 10, '#cfd6df', 1, 1.5);
    if (mode === 'press') s += rect(cx - 16, top - 13, 32, 13, '#f6d9c4', 6) + [-10, -3.5, 3, 9.5].map(d => rect(cx + d - 2.5, top - 4, 6, 9, '#f6d9c4', 3, 1.5)).join('') + rect(cx - 9, top - 34, 18, 23, '#f6d9c4', 4);
    s += `<rect x="${r2(x0 + 3)}" y="${r2(surf)}" width="${r2(vw - 6)}" height="${r2(yb - surf - 2)}" fill="url(#g-cb-water)" opacity=".6"/>` + seg(x0 + 4, surf, x0 + vw - 4, surf, '#5a9fd0', 1.6);
    s += `<path d="M${r2(x0 - 3)},${r2(yb - vh - 2)} L${r2(x0 + 2)},${r2(yb - vh + 3)} L${r2(x0 + 2)},${r2(yb - 8)} Q${r2(x0 + 2)},${yb} ${r2(x0 + 10)},${yb} L${r2(x0 + vw - 10)},${yb} Q${r2(x0 + vw - 2)},${yb} ${r2(x0 + vw - 2)},${r2(yb - 8)} L${r2(x0 + vw - 2)},${r2(yb - vh)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    const cl = Math.min(30, vw / 2 - 26);
    arr(q.arrows).forEach(a => { a = obj(a); const d = a.dir === 'down' ? 1 : -1, len = clamp(num(a.len, 34), 8, 80); s += arrow(cx, oy, cx, oy + d * len, FA); if (a.label) s += T14(cx + 16, oy + d * (len - 8), esc(a.label)); });
    arr(q.cands).forEach(c => { c = obj(c); const d = TDIR[c.dir]; if (!d) return; s += arrow(cx, oy, cx + d[0] * cl, oy + d[1] * cl, CA); if (c.label) s += badge(cx + d[0] * (cl + 13), oy + d[1] * (cl + 13), esc(c.label)); });
    if (arr(q.arrows).length || arr(q.cands).length) s += `<circle cx="${r2(cx)}" cy="${r2(oy)}" r="3" fill="${INK}"/>`;
    if (q.objLabel) { const lx = cx + ow / 2 + 14 < x0 + vw - 12 ? cx + ow / 2 + 13 : cx - ow / 2 - 13; s += badge(lx, top + oh / 2, esc(q.objLabel)); }
    if (q.label && !small) s += caption(cx, H - 12, esc(q.label));
    return s;
  }
  FIG.tank = p => {
    p = obj(p);
    const small = !!p.small, list = panelsOf(p, 'panels'), n = list.length, pw = small ? 150 : n === 1 ? 220 : n === 2 ? 176 : 120, H = small ? 150 : 236;
    const key = q => [q.shape, q.size, q.pose, q.objLabel].join('|'), sv = q => (q.mode == null || q.mode === 'hang') && q.sensor ? num(q.sensor.value, null) : null;
    list.forEach(a => list.forEach(b => {
      if (a === b || key(a) !== key(b) || sv(a) == null || sv(b) == null) return;
      const sa = num(a.sub, 0), sb = num(b.sub, 0);
      if ((sa > sb && sv(a) > sv(b)) || (sa >= 1 && sb >= 1 && sv(a) !== sv(b))) warn('tank: 잠긴 정도와 센서의 값이 어긋난다');
    }));
    return svg(small ? 150 : n * pw + (n - 1) * 8, H, list.map((q, i) => tankOne(q, i * (pw + 8), pw, H, small)).join(''), '물이 든 그릇과 물체');
  };

  // ═════════ 4. 같은 시간 간격으로 나타낸 물체의 위치 ═════════
  FIG.track = p => {
    p = obj(p);
    const small = !!p.small, W = small ? 170 : 360, H = small ? 120 : 200;
    const kind = pick(p.path, ['line', 'slope', 'arc', 'bend'], 'line'), head = pick(p.heading, ['right', 'left', 'down'], 'right');
    const n = clamp(Math.round(num(p.n, 5)), 4, 7), gap = pick(p.gap, ['same', 'wider', 'narrower'], 'same'), ratio = clamp(num(p.ratio, 1.35), 1.2, 1.6);
    const curved = kind === 'arc' || kind === 'bend', sg = (p.turn === 'up' ? -1 : 1) * (head === 'left' ? -1 : 1);
    let ph0 = head === 'left' ? Math.PI : head === 'down' ? Math.PI / 2 : 0; if (kind === 'slope') ph0 = head === 'left' ? Math.PI - 0.42 : 0.42;
    const phi = t => ph0 + (kind === 'arc' ? sg * 1.75 * t : kind === 'bend' ? sg * 1.25 * Math.max(0, t - 0.3) / 0.7 : 0);
    let g = []; for (let i = 0; i < n - 1; i++) g.push(gap === 'same' ? 1 : Math.pow(ratio, i)); if (gap === 'narrower') g.reverse();
    const tot = g.reduce((a, b) => a + b, 0), ts = [0]; g.forEach(v => ts.push(ts[ts.length - 1] + v / tot));
    const P = []; let x = 0, y = 0, j = 0;
    for (let i = 0; i <= 400; i++) { const t = i / 400; while (j < n && ts[j] <= t + 1e-9) { P.push([x, y, phi(ts[j])]); j++; } const a = phi(t + 0.00125); x += Math.cos(a) / 400; y += Math.sin(a) / 400; }
    const f = obj(p.force), hasF = !!p.force && typeof p.force === 'object', fd = pick(f.dir, ['along', 'against', 'perp', 'oblique'], 'along');
    if (hasF) {
      if ((fd === 'along' || fd === 'against') && curved) warn('track: 운동 방향과 나란한 힘인데 길이 휜다');
      if (fd === 'perp' && gap !== 'same') warn('track: 수직인 힘인데 간격이 변한다');
      if (fd === 'oblique' && (!curved || gap === 'same')) warn('track: 비스듬한 힘인데 길이 곧거나 간격이 같다');
    }
    const marks = arr(p.marks), note = !small && p.note !== false, pad = 30 + (marks.length ? 14 : 0), botm = (note ? 22 : 6) + (p.label && !small ? 20 : 0);
    const xs = P.map(q => q[0]), ys = P.map(q => q[1]), bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const nx = a => -Math.sin(a) * -sg, ny = a => Math.cos(a) * -sg; // 휘는 쪽의 반대(곧은 길은 화면 위쪽)
    const up = (a, d) => (curved ? [nx(a) * d, ny(a) * d] : head === 'down' ? [d, 0] : [0, -d]);
    // 자리 잡기. tX, bX는 운동 방향 화살표가 캔버스 안에 들도록 위아래에 더 비워 두는 높이
    const lay = (tX, bX) => {
      const sc = Math.min((W - 2 * pad) / Math.max(bw, 0.01), (H - botm - tX - bX - 2 * pad + 20) / Math.max(bh, 0.01));
      const ox = (W - bw * sc) / 2 - bx * sc, oy = tX + (H - botm - tX - bX - bh * sc) / 2 - by * sc;
      return { sc, Q: P.map(q => [ox + q[0] * sc, oy + q[1] * sc, q[2]]), r: clamp(sc * Math.min(...g) / tot / 2 - 1.5, 4, small ? 9 : 11) };
    };
    const mo = (Q, r) => { const q = Q[0], u = up(q[2], r + (marks.length ? 28 : 13)), c = Math.cos(q[2]), sn = Math.sin(q[2]); return [q[0] + u[0] - c * 8, q[1] + u[1] - sn * 8, q[0] + u[0] + c * 20, q[1] + u[1] + sn * 20]; };
    let LY = lay(0, 0);
    if (p.showMotion !== false) {
      const m = mo(LY.Q, LY.r), t = Math.max(0, 9 - Math.min(m[1], m[3])), b = Math.max(0, Math.max(m[1], m[3]) - (H - botm - 9));
      if (t || b) LY = lay(t ? t + 2 : 0, b ? b + 2 : 0);
    }
    const { sc, Q, r } = LY, ob = pick(p.obj, ['ball', 'box', 'car'], 'ball');
    let s = '';
    const useG = p.ground == null ? kind === 'slope' : !!p.ground;
    if (useG && !curved && head !== 'down') { const a = Q[0], b = Q[n - 1], c = Math.cos(a[2]), sn = Math.sin(a[2]), dn = kind === 'slope' ? r / Math.abs(Math.cos(0.42)) : r; s += seg(a[0] - c * (r + 14), a[1] - sn * (r + 14) + dn, b[0] + c * (r + 14), b[1] + sn * (r + 14) + dn, INK, 2); }
    const placed = [], hitM = (mx, my, t) => placed.some(m => Math.abs(m[0] - mx) < (m[2] + tw(t)) / 2 + 2 && Math.abs(m[1] - my) < 16);
    Q.forEach((q, i) => {
      const fill = i === 0 ? (ob === 'ball' ? '#6f8098' : '#8b9bb0') : '#e3e8ef', deg = r2(q[2] * 180 / Math.PI);
      const body = ob === 'ball' ? circ(q[0], q[1], r, fill, 1.8) + `<circle cx="${r2(q[0] - r * 0.3)}" cy="${r2(q[1] - r * 0.3)}" r="${r2(r * 0.22)}" fill="#fff" opacity=".7"/>`
        : ob === 'box' ? rect(q[0] - r, q[1] - r, 2 * r, 2 * r, fill, 2, 1.8)
          : rect(q[0] - r, q[1] - r * 0.55, 2 * r, r * 0.85, fill, 3, 1.6) + rect(q[0] - r * 0.5, q[1] - r, r, r * 0.5, fill, 2, 1.6) + circ(q[0] - r * 0.55, q[1] + r * 0.45, r * 0.3, '#fff', 1.5) + circ(q[0] + r * 0.55, q[1] + r * 0.45, r * 0.3, '#fff', 1.5);
      s += ob === 'ball' ? body : `<g transform="rotate(${ob === 'car' && head === 'left' && !curved ? 0 : deg} ${r2(q[0])} ${r2(q[1])})">${body}</g>`;
      if (marks[i] != null && esc(marks[i])) {
        // 앞서 놓은 기호와 겹치면 길의 반대쪽에 놓는다(좁은 곳에서는 위아래로 번갈아 놓인다)
        const t = esc(marks[i]); let u = up(q[2], r + 12);
        if (hitM(q[0] + u[0], q[1] + u[1], t)) { const v = up(q[2], -(r + 12)); if (!hitM(q[0] + v[0], q[1] + v[1], t)) u = v; }
        placed.push([q[0] + u[0], q[1] + u[1], tw(t)]);
        s += T14(q[0] + u[0], q[1] + u[1], t);
      }
    });
    if (p.showMotion !== false) { const m = mo(Q, r); s += arrow(m[0], m[1], m[2], m[3], MA); }
    if (hasF) {
      const q = Q[clamp(Math.round(num(f.at, 2)) - 1, 0, n - 1)], a = q[2] + (fd === 'against' ? Math.PI : fd === 'perp' ? sg * Math.PI / 2 : fd === 'oblique' ? sg * Math.PI / 4 : 0), len = small ? 28 : 34;
      s += arrow(q[0], q[1], q[0] + Math.cos(a) * len, q[1] + Math.sin(a) * len, FA) + `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="3" fill="${INK}"/>`;
      if (f.label) s += T14(q[0] + Math.cos(a) * (len + 12), q[1] + Math.sin(a) * (len + 12), esc(f.label));
    }
    if (note) s += T(W / 2, H - 12, '같은 시간 간격으로 나타낸 위치', { size: 14, weight: 500, fill: SUB });
    if (p.label && !small) s += caption(W / 2, H - (note ? 32 : 12), esc(p.label));
    return svg(W, H, s, '물체의 위치를 이어 나타낸 그림');
  };

  // ═════════ 5. 양팔저울 ═════════
  function balOne(q, px, k, small, dflt) {
    q = obj(q);
    const W = 220 * k, cx = px + W / 2, py = 30, hb = 70 * k, tilt = pick(q.tilt, ['level', 'left', 'right'], 'level'), a = (tilt === 'left' ? -12 : tilt === 'right' ? 12 : 0) * Math.PI / 180;
    const ex = d => cx + d * hb * Math.cos(a), ey = d => py + d * hb * Math.sin(a), sl = 46 * k, pwd = 54 * k, baseY = py + hb * 0.21 + sl + 6 + 30 + (small ? 0 : 8);
    let s = rect(cx - 4, py, 8, baseY - py, 'url(#g-metal)', 2) + rect(cx - 34 * k, baseY, 68 * k, 8, 'url(#g-metal)', 3);
    for (let i = -2; i <= 2; i++) s += seg(cx + i * 5, py + 30 * k, cx + i * 5, py + 30 * k + (i ? 4 : 7), INK, 1.2);
    s += seg(ex(-1), ey(-1), ex(1), ey(1), INK, 4) + seg(cx, py, cx - Math.sin(a) * 27 * k, py + Math.cos(a) * 27 * k, RED, 2) + circ(cx, py, 4, '#fff', 1.8);
    const L = Object.assign({}, dflt ? { kind: 'obj' } : {}, obj(q.left)), Rr = Object.assign({}, dflt ? { kind: 'weights', count: 2 } : {}, obj(q.right)), labs = [];
    [[-1, L], [1, Rr]].forEach(([d, it]) => {
      const x = ex(d), y0 = ey(d), y = y0 + sl, kind = pick(it.kind, ['empty', 'obj', 'ball', 'weights'], 'empty');
      s += seg(x, y0, x - pwd / 2 + 3, y, INK, 1.3) + seg(x, y0, x + pwd / 2 - 3, y, INK, 1.3);
      if (kind === 'obj') s += thing('box', x, y - 20 * k - 2, 24 * k, 20 * k + 2);
      if (kind === 'ball') s += thing('ball', x, y - 24 * k, 24 * k, 24 * k);
      if (kind === 'weights') { const c = clamp(Math.round(num(it.count, 2)), 1, 4), w = 10 * k; for (let i = 0; i < c; i++) s += thing('cyl', x + (i - (c - 1) / 2) * (w + 2), y - 17 * k, w, 17 * k); }
      s += `<path d="M${r2(x - pwd / 2)},${r2(y)} L${r2(x + pwd / 2)},${r2(y)} Q${r2(x)},${r2(y + 12 * k)} ${r2(x - pwd / 2)},${r2(y)} Z" fill="url(#g-metal)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      labs.push(esc(it.label));
    });
    const ly = py + hb * 0.21 + sl + 6 * k + 16, stag = tw(labs[0]) + tw(labs[1]) > W - 22;
    if (labs[0]) s += T14(px + 2, ly, labs[0], 'start');
    if (labs[1]) s += T14(px + W - 2, ly + (stag && labs[0] ? 17 : 0), labs[1], 'end');
    s += floorLine(px + 8, px + W - 8, baseY + 9, q.place);
    if (q.label && !small) s += caption(cx, baseY + 30, esc(q.label));
    return { s, H: baseY + (small ? 18 : q.label ? 44 : 20) };
  }
  FIG.balance = p => {
    p = obj(p);
    const small = !!p.small, two = !small && p.pair && typeof p.pair === 'object', k = small ? 0.72 : two ? 0.8 : 1.2;
    if (two && (p.tilt || 'level') !== (p.pair.tilt || 'level') && [p.tilt || 'level', p.pair.tilt || 'level'].includes('level')) warn('balance: 한쪽 저울만 기울었다');
    const a = balOne(p, small ? 6 : 0, k, small, true);
    if (!two) return svg(small ? 170 : 264, small ? 130 : Math.min(250, Math.ceil(a.H)), a.s, '양팔저울');
    const b = balOne(p.pair, 184, k, false, true);
    return svg(360, Math.min(250, Math.ceil(Math.max(a.H, b.H))), a.s + b.s, '양팔저울 두 개');
  };
})(FIG);

/* ====================== 레슨 1 힘의 표현 ====================== */
// figs/l1.js · 중1 Ⅴ 힘의 작용 · 레슨 1 힘의 표현 전용 그림
//   FIG.l1_pull  at('left' | 'right' | 'center'), dir('left' | 'right'), n(힘의 크기, N), unitN(한 칸의 N)
//     모눈 위의 상자(2칸 × 2칸)와 화살표 하나. 04의 그림 보기 다섯 장에 쓴다(캔버스 170 × 104 고정, 한 칸 16px).
//     공용 그림 forces의 작은 판은 이 범위(가로 10칸)에서 한 칸이 15.8px까지만 커지고, 시작점의 점이 상자의 테두리에 묻혀서 따로 그렸다.
//     화살표의 길이는 n ÷ unitN(칸)으로 계산한다. 힘의 이름과 값은 그리지 않는다. 다섯 장은 화살표와 시작점의 점만 다르다.
//   FIG.l1_lift  at('top' | 'center' | 'bottom'), dir('up' | 'down'), n(힘의 크기, N), unitN(한 칸의 N)
//     바닥에 놓인 상자(2칸 × 2칸)와 세로 화살표 하나. 12의 그림 보기 다섯 장에 쓴다(캔버스 170 × 172 고정, 한 칸 16px로 l1_pull과 같다).
//     시작점은 윗면의 가운데, 상자의 가운데, 아랫면의 가운데 가운데 하나이고 모두 교차점이다. 길이는 n ÷ unitN(칸). 이름과 값은 그리지 않는다.
//   FIG.l1_grids  panels[{label, unitN, n, dir('right' | 'left')}], cols(가로 칸 수, 기본 13)
//     한 칸의 크기가 다른 모눈을 위아래로 놓고 화살표를 하나씩 그린다. 18에 쓴다(캔버스 300 × 계산, 두 판의 한 칸은 똑같이 20px).
//     판마다 이름과 한 칸의 크기 범례를 위에 적는다. 길이는 n ÷ unitN(칸). 힘의 값은 그리지 않는다.
//   FIG.l1_ab  a{dir('right' | 'left'), n(칸 수)}, b{dir, n}
//     범례 없는 모눈(가로 10칸, 세로 4칸, 한 칸 16px)에 화살표 A(윗줄)와 B(아랫줄)를 그린다. 13의 그림 보기 다섯 장에 쓴다(캔버스 170 × 84 고정).
//     공용 그림 forces의 작은 판은 이 범위에서 한 칸이 13.6px(폰에서 약 12px)로 줄어 칸을 세기 어려워 따로 그렸다.
//     오른쪽을 가리키는 화살표는 왼쪽에서 둘째 줄(A는 넷째 줄)에서, 왼쪽을 가리키는 화살표는 오른쪽에서 둘째 줄(A는 넷째 줄)에서 시작한다. 이름은 시작점 뒤에 적는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l1-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e8cd"/><stop offset="1" stop-color="#e4c99c"/></linearGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  FIG.l1_pull = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 170, H = 104, c = 16;                      // 한 칸 16px
    const KX0 = -4, KX1 = 6, KY0 = -1, KY1 = 3;          // 모눈의 범위(칸). 상자의 왼쪽 위 모서리가 (0, 0)
    const BW = 2, BH = 2;                                // 상자의 크기(칸)
    const ox = 5 - KX0 * c, oy = 32 - KY0 * c;           // 모눈은 가로 5~165, 세로 32~96
    const X = k => ox + k * c, Y = k => oy + k * c;
    const unit = num(p.unitN, 2) > 0 ? num(p.unitN, 2) : 2;
    const n = num(p.n, 4) > 0 ? num(p.n, 4) : 4;
    const d = p.dir === 'left' ? -1 : 1;
    const k0 = p.at === 'left' ? 0 : p.at === 'center' ? BW / 2 : BW; // 시작점(칸): 옆면의 가운데나 상자의 가운데, 모두 교차점이다
    let cells = n / unit;
    const room = d > 0 ? KX1 - k0 : k0 - KX0;            // 모눈 밖으로 나가지 않게
    if (cells > room) { cells = room; if (typeof console !== 'undefined') console.warn('[l1_pull] 화살표가 모눈을 넘어 끝에서 자른다'); }
    if (cells < 1) cells = 1;

    let s = '';
    // 범례: 한 칸의 길이와 크기
    s += seg(8, 14, 8 + c, 14, INK, 2) + seg(8, 10, 8, 18, INK, 2) + seg(8 + c, 10, 8 + c, 18, INK, 2);
    s += T(14 + c, 14, `한 칸: ${String(+(+unit).toFixed(2))} N`, { size: 14, anchor: 'start' });
    // 모눈
    for (let k = KX0; k <= KX1; k++) s += seg(X(k), Y(KY0), X(k), Y(KY1), '#c3ccd8', 1);
    for (let k = KY0; k <= KY1; k++) s += seg(X(KX0), Y(k), X(KX1), Y(k), '#c3ccd8', 1);
    // 상자: 무늬 없이 밝게 칠하고, 상자 위에도 모눈 선을 옅게 이어 그려 칸을 셀 수 있게 한다
    const bx = X(0), by = Y(0), bw = BW * c, bh = BH * c;
    s += box(bx, by, bw, bh, { fill: 'url(#g-l1-card)', r: 2 });
    for (let k = 1; k < BW; k++) s += seg(X(k), by + 2, X(k), by + bh - 2, '#c2a673', 1);
    for (let k = 1; k < BH; k++) s += seg(bx + 2, Y(k), bx + bw - 2, Y(k), '#c2a673', 1);
    s += box(bx + bw / 2 - 5, by, 10, 6, { fill: '#d2b07a', sw: 1.2, r: 1 }); // 상자 위쪽의 테이프(화살표가 지나는 줄과 겹치지 않는다)
    // 화살표: 흰 테두리를 먼저 깔아 상자 위에 겹쳐도 또렷하게 보이게 한다. 색, 굵기, 촉은 다섯 장이 같다
    const y = Y(BH / 2), x1 = X(k0), x2 = X(k0 + d * cells), hd = 11, hw = hd * 0.52;
    s += `<line x1="${r2(x1)}" y1="${r2(y)}" x2="${r2(x2 - d * hd)}" y2="${r2(y)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
    s += `<polygon points="${r2(x2)},${r2(y)} ${r2(x2 - d * hd)},${r2(y - hw)} ${r2(x2 - d * hd)},${r2(y + hw)}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
    s += arrow(x1, y, x2, y, { color: K.RED, w: 3, head: hd });
    // 시작점의 점: 흰 고리를 둘러 상자의 테두리나 화살표에 묻히지 않게 한다
    s += `<circle cx="${r2(x1)}" cy="${r2(y)}" r="4" fill="${INK}" stroke="#fff" stroke-width="1.6"/>`;
    return svg(W, H, s, '모눈 위의 상자와 화살표');
  };

  // 흰 테두리를 깐 힘 화살표(상자 위에 겹쳐도 또렷하다). 색, 굵기, 촉은 l1_pull과 같다
  const haloArrow = (x1, y1, x2, y2) => {
    const hd = 11, hw = hd * 0.52, L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const bx = x2 - ux * hd, by = y2 - uy * hd;
    return `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(bx)}" y2="${r2(by)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
      `<polygon points="${r2(x2)},${r2(y2)} ${r2(bx - uy * hw)},${r2(by + ux * hw)} ${r2(bx + uy * hw)},${r2(by - ux * hw)}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` +
      arrow(x1, y1, x2, y2, { color: K.RED, w: 3, head: hd }) +
      `<circle cx="${r2(x1)}" cy="${r2(y1)}" r="4" fill="${INK}" stroke="#fff" stroke-width="1.6"/>`;
  };
  const legendBar = (x, y, c, unit) => seg(x, y, x + c, y, INK, 2) + seg(x, y - 4, x, y + 4, INK, 2) + seg(x + c, y - 4, x + c, y + 4, INK, 2) +
    T(x + c + 6, y, `한 칸: ${String(+(+unit).toFixed(2))} N`, { size: 14, anchor: 'start' });

  FIG.l1_lift = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 170, H = 172, c = 16;
    const COLS = 10, UP = 6, BW = 2, BH = 2;             // 모눈: 가로 10칸, 상자 위로 6칸, 상자 2칸 × 2칸
    const gx = 5, gy = 32, ROWS = UP + BH;               // 모눈은 가로 5~165, 세로 32~160. 맨 아랫줄이 바닥이다
    const X = k => gx + k * c, Y = k => gy + k * c;
    const bx0 = (COLS - BW) / 2;                         // 상자의 왼쪽 칸(4)
    const unit = num(p.unitN, 3) > 0 ? num(p.unitN, 3) : 3;
    const n = num(p.n, 6) > 0 ? num(p.n, 6) : 6;
    const d = p.dir === 'down' ? 1 : -1;
    const k0 = p.at === 'bottom' ? ROWS : p.at === 'center' ? UP + BH / 2 : UP; // 시작점의 줄(위에서부터 칸)
    let cells = n / unit;
    const room = d < 0 ? k0 : ROWS - k0;
    if (cells > room) { cells = room; if (typeof console !== 'undefined') console.warn('[l1_lift] 화살표가 모눈을 넘어 끝에서 자른다'); }
    if (cells < 1) cells = 1;
    let s = legendBar(8, 14, c, unit);
    for (let k = 0; k <= COLS; k++) s += seg(X(k), Y(0), X(k), Y(ROWS), '#c3ccd8', 1);
    for (let k = 0; k <= ROWS; k++) s += seg(X(0), Y(k), X(COLS), Y(k), '#c3ccd8', 1);
    // 바닥
    s += seg(X(0), Y(ROWS), X(COLS), Y(ROWS), INK, 2);
    for (let x = X(0) + 4; x < X(COLS) - 4; x += 10) s += seg(x, Y(ROWS) + 8, x + 5, Y(ROWS) + 2, SUB, 1.2);
    // 상자
    const bx = X(bx0), by = Y(UP), bw = BW * c, bh = BH * c;
    s += box(bx, by, bw, bh, { fill: 'url(#g-l1-card)', r: 2 });
    for (let k = 1; k < BW; k++) s += seg(X(bx0 + k), by + 2, X(bx0 + k), by + bh - 2, '#c2a673', 1);
    for (let k = 1; k < BH; k++) s += seg(bx + 2, Y(UP + k), bx + bw - 2, Y(UP + k), '#c2a673', 1);
    const x = X(bx0 + BW / 2);
    s += haloArrow(x, Y(k0), x, Y(k0 + d * cells));
    return svg(W, H, s, '바닥에 놓인 상자와 화살표');
  };

  FIG.l1_grids = p => {
    p = p && typeof p === 'object' ? p : {};
    const panels = (Array.isArray(p.panels) ? p.panels : []).filter(a => a && typeof a === 'object').slice(0, 3);
    if (!panels.length) panels.push({ label: '(가)', unitN: 1, n: 3 });
    const c = 20, cols = Math.max(6, Math.min(14, Math.round(num(p.cols, 13)))), gx = 20, W = gx * 2 + cols * c;
    const PH = 68, GAP = 18, H = panels.length * PH + (panels.length - 1) * GAP + 8;
    let s = '';
    panels.forEach((a, i) => {
      const y0 = i * (PH + GAP), gy = y0 + 28, unit = num(a.unitN, 1) > 0 ? num(a.unitN, 1) : 1, d = a.dir === 'left' ? -1 : 1;
      let cells = (num(a.n, 1) > 0 ? num(a.n, 1) : 1) / unit;
      if (cells > cols - 2) { cells = cols - 2; if (typeof console !== 'undefined') console.warn('[l1_grids] 화살표가 모눈을 넘어 끝에서 자른다'); }
      const lb = typeof a.label === 'string' ? a.label.replace(/</g, '&lt;') : '';
      if (lb) s += T(gx, y0 + 14, lb, { size: 15, weight: 700, anchor: 'start' });
      s += legendBar(gx + (lb ? 46 : 0), y0 + 14, c, unit);
      for (let k = 0; k <= cols; k++) s += seg(gx + k * c, gy, gx + k * c, gy + 2 * c, '#c3ccd8', 1);
      for (let k = 0; k <= 2; k++) s += seg(gx, gy + k * c, gx + cols * c, gy + k * c, '#c3ccd8', 1);
      const k0 = d > 0 ? 1 : cols - 1, y = gy + c;
      s += haloArrow(gx + k0 * c, y, gx + (k0 + d * cells) * c, y);
    });
    return svg(W, H, s, '모눈 위의 화살표');
  };

  FIG.l1_ab = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 170, H = 84, c = 16, COLS = 10, ROWS = 4, gx = 5, gy = 10;
    const X = k => gx + k * c, Y = k => gy + k * c;
    let s = '';
    for (let k = 0; k <= COLS; k++) s += seg(X(k), Y(0), X(k), Y(ROWS), '#c3ccd8', 1);
    for (let k = 0; k <= ROWS; k++) s += seg(X(0), Y(k), X(COLS), Y(k), '#c3ccd8', 1);
    const one = (a, name, row, inset) => {
      a = a && typeof a === 'object' ? a : {};
      const d = a.dir === 'left' ? -1 : 1, k0 = d > 0 ? inset : COLS - inset;
      let n = num(a.n, 2) > 0 ? num(a.n, 2) : 2;
      const room = d > 0 ? COLS - k0 : k0;
      if (n > room) { n = room; if (typeof console !== 'undefined') console.warn('[l1_ab] 화살표가 모눈을 넘어 끝에서 자른다'); }
      return haloArrow(X(k0), Y(row), X(k0 + d * n), Y(row)) + T(X(k0) - d * 13, Y(row), name, { size: 14, weight: 800 });
    };
    s += one(p.a, 'A', 1, 4) + one(p.b, 'B', 3, 2);
    return svg(W, H, s, '모눈 위의 두 화살표');
  };
})(FIG);

/* ====================== 레슨 2 힘의 평형 ====================== */
// 중1 Ⅴ 힘의 작용 · 레슨 2 힘의 평형 · 레슨 전용 그림
//   FIG.l2_pairs  unitN(한 칸의 N, 범례에만 쓴다), panels[{label, arrows[{side 'left'|'right', dir 'left'|'right', row -1|0|1, n(칸 수 1~4)}]}]
//   FIG.l2_net    wide, unitN, arrows[{from 'left'|'right'|'center', dir, row -1|0|1, n(칸 수)}]  (설명은 아래 l2_net 앞 주석)
// l2_pairs: 판을 주지 않으면 다섯 판(03), panels로 판을 주면 그 수만큼(23은 세 판) 그린다.
// 다섯 판을 한 줄에 둘씩 세 줄로 놓고((가)(나) / (다)(라) / (마)), 남는 여섯째 자리에 범례(한 칸의 크기)를 한 번만 둔다.
// 판마다 모눈(10 × 4칸, 한 칸 17px)과 같은 크기의 상자(2 × 4칸), 화살표 둘. 캔버스 362 × 279.
// 폰(폭 318px, 높이 220px 칸)에서 한 칸이 약 13.9px로 보인다(폭만 줄면 약 14.9px). 글자는 15(폰에서 약 12px).
// 화살표는 모두 같은 색, 같은 두께, 같은 촉이다. 값과 힘의 이름은 그리지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l2-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfc0"/><stop offset="1" stop-color="#d9bb8c"/></linearGradient>');

  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tw = (s, size) => { let w = 0; for (const ch of String(s || '')) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : 0.62; return w * (size || 15); };

  // row는 상자 옆면 가운데에서 위(-1), 가운데(0), 아래(1)로 한 칸씩. n은 칸 수.
  const DEF = [
    { label: '(가)', arrows: [{ side: 'left', dir: 'left', row: 0, n: 2 }, { side: 'right', dir: 'right', row: 0, n: 4 }] },
    { label: '(나)', arrows: [{ side: 'left', dir: 'left', row: 0, n: 4 }, { side: 'right', dir: 'right', row: 0, n: 4 }] },
    { label: '(다)', arrows: [{ side: 'right', dir: 'right', row: -1, n: 3 }, { side: 'right', dir: 'right', row: 1, n: 3 }] },
    { label: '(라)', arrows: [{ side: 'left', dir: 'left', row: 0, n: 2 }, { side: 'right', dir: 'right', row: 0, n: 2 }] },
    { label: '(마)', arrows: [{ side: 'left', dir: 'left', row: 1, n: 3 }, { side: 'right', dir: 'right', row: -1, n: 3 }] },
  ];

  FIG.l2_pairs = p => {
    p = p && typeof p === 'object' ? p : {};
    // 한 칸 17px, 판은 10 × 4칸(170 × 68). 상자는 가운데 두 칸(4~6번째 세로선 사이), 높이는 모눈 전체(4칸).
    const C = 17, COLS = 10, ROWS = 4, PW = COLS * C, PH = ROWS * C;
    const PADX = 5, PADT = 4, GAPX = 12, RH = PH + 23; // 판 아래 23px은 판 이름 자리
    const BX = 4, BY = 0, BW = 2, BH = 4; // 상자의 자리(칸)
    const unit = typeof p.unitN === 'number' && p.unitN > 0 ? p.unitN : 10;
    const list = (Array.isArray(p.panels) && p.panels.length ? p.panels : DEF).filter(q => q && typeof q === 'object').slice(0, 5);
    const n = list.length, rows = Math.ceil((n + 1) / 2); // 마지막 판 다음 자리에 범례를 둔다
    const W = 2 * PADX + 2 * PW + GAPX, H = PADT + rows * RH + 2;
    const slot = i => [PADX + (i % 2) * (PW + GAPX), PADT + Math.floor(i / 2) * RH];

    const panel = (q, x0, y0) => {
      let s = '';
      for (let i = 0; i <= COLS; i++) s += seg(x0 + i * C, y0, x0 + i * C, y0 + PH, '#cfd6df', 1);
      for (let j = 0; j <= ROWS; j++) s += seg(x0, y0 + j * C, x0 + PW, y0 + j * C, '#cfd6df', 1);
      const bx = x0 + BX * C, by = y0 + BY * C;
      s += box(bx, by, BW * C, BH * C, { fill: 'url(#g-l2-card)', r: 2 });
      s += seg(bx + BW * C / 2, by + 3, bx + BW * C / 2, by + 14, '#b89a68', 3); // 상자의 테이프
      let dots = '';
      (Array.isArray(q.arrows) ? q.arrows : []).filter(a => a && typeof a === 'object').forEach(a => {
        const right = a.side === 'right';
        const d = a.dir === 'left' ? -1 : a.dir === 'right' ? 1 : right ? 1 : -1;
        const row = clamp(Math.round(+a.row || 0), -1, 1), len = clamp(Math.round(+a.n || 1), 1, 4);
        const sx = x0 + (right ? BX + BW : BX) * C, sy = y0 + (BY + BH / 2 + row) * C; // 시작점은 모눈의 교차점(상자의 옆면)
        s += arrow(sx, sy, sx + d * len * C, sy, { color: K.RED, w: 3, head: 11 });
        dots += `<circle cx="${r2(sx)}" cy="${r2(sy)}" r="3" fill="${INK}"/>`;
      });
      s += dots;
      if (q.label) s += caption(x0 + PW / 2, y0 + PH + 11, esc(q.label));
      return s;
    };

    let s = '';
    list.forEach((q, i) => { const o = slot(i); s += panel(q, o[0], o[1]); });
    // 범례(한 번만): 마지막 판 다음 자리의 가운데에 한 칸의 길이와 크기를 적는다
    const lp = slot(n), txt = `한 칸: ${+(+unit).toFixed(2)} N`, lw = C + 8 + tw(txt, 15);
    const lx = lp[0] + (PW - lw) / 2, ly = lp[1] + PH / 2;
    s += seg(lx, ly, lx + C, ly, INK, 2) + seg(lx, ly - 5, lx, ly + 5, INK, 2) + seg(lx + C, ly - 5, lx + C, ly + 5, INK, 2);
    s += T(lx + C + 8, ly, txt, { size: 15, anchor: 'start' });
    return svg(W, H, s, '모눈 위의 상자와 화살표 다섯 가지');
  };

  // ═════════ l2_net: 모눈 위의 상자 하나와 화살표 1~2개 ═════════
  //   wide(참이면 발문 그림 348 × 131, 거짓이면 그림 보기 170 × 106), unitN(한 칸의 N. wide일 때만 범례로 적는다),
  //   arrows[{from 'left'|'right'|'center', dir 'left'|'right', row -1|0|1, n(칸 수)}]
  // 09, 11, 14의 그림 보기와 11, 14의 발문 그림에 쓴다. 한 칸은 어느 판이나 16px이고 상자는 2 × 4칸이다.
  // 폰에서 발문 그림(폭 348 → 약 316px)과 그림 보기(폭 170 → 약 154px)가 거의 같은 비율(0.91)로 줄어 한 칸이 약 14.5px로 같게 보인다.
  // 모눈은 상자의 위아래로 한 칸씩, 옆으로는 그림 보기에서 상자 가운데 기준 좌우 5칸, 발문 그림에서 좌우 10칸이다.
  // from은 화살표가 시작하는 곳(상자의 옆면이나 상자의 가운데), row는 가운데 줄에서 위(-1)나 아래(1)로 한 칸. 시작점은 모두 모눈의 교차점이다.
  // 화살표는 모두 같은 색, 같은 두께, 같은 촉이다. 값과 힘의 이름은 그리지 않는다.
  FIG.l2_net = p => {
    p = p && typeof p === 'object' ? p : {};
    const wide = !!p.wide, c = 16, BW = 2, BH = 4;
    const KX0 = wide ? -9 : -4, KX1 = wide ? 11 : 6, KY0 = -1, KY1 = 5; // 모눈의 범위(칸). 상자의 왼쪽 위 모서리가 (0, 0)
    const unit = typeof p.unitN === 'number' && p.unitN > 0 ? p.unitN : 0;
    const legend = wide && unit > 0;
    const W = wide ? 348 : 170, top = legend ? 30 : 5, H = top + (KY1 - KY0) * c + 5;
    const ox = (W - (KX1 - KX0) * c) / 2 - KX0 * c, oy = top - KY0 * c;
    const X = k => ox + k * c, Y = k => oy + k * c;
    let s = '';
    if (legend) {
      const lx = X(KX0);
      s += seg(lx, 14, lx + c, 14, INK, 2) + seg(lx, 9, lx, 19, INK, 2) + seg(lx + c, 9, lx + c, 19, INK, 2);
      s += T(lx + c + 7, 14, `한 칸: ${+(+unit).toFixed(2)} N`, { size: 15, anchor: 'start' });
    }
    for (let k = KX0; k <= KX1; k++) s += seg(X(k), Y(KY0), X(k), Y(KY1), '#c9d1dc', 1);
    for (let k = KY0; k <= KY1; k++) s += seg(X(KX0), Y(k), X(KX1), Y(k), '#c9d1dc', 1);
    // 상자: 상자 위에도 모눈 선을 옅게 이어 그려, 상자 가운데에서 시작하는 화살표의 칸을 셀 수 있게 한다
    const bx = X(0), by = Y(0), bw = BW * c, bh = BH * c;
    s += box(bx, by, bw, bh, { fill: 'url(#g-l2-card)', r: 2 });
    for (let k = 1; k < BW; k++) s += seg(X(k), by + 2, X(k), by + bh - 2, '#c2a673', 1);
    for (let k = 1; k < BH; k++) s += seg(bx + 2, Y(k), bx + bw - 2, Y(k), '#c2a673', 1);
    s += box(bx + bw / 2 - 5, by, 10, 6, { fill: '#b89a68', sw: 1.2, r: 1 }); // 상자 위쪽의 테이프(화살표가 지나는 줄과 겹치지 않는다)
    let dots = '';
    (Array.isArray(p.arrows) ? p.arrows : []).filter(a => a && typeof a === 'object').slice(0, 2).forEach(a => {
      const k0 = a.from === 'left' ? 0 : a.from === 'center' ? BW / 2 : BW;
      const d = a.dir === 'left' ? -1 : 1;
      const row = clamp(Math.round(+a.row || 0), -1, 1);
      let len = Math.max(1, Math.round(+a.n || 1));
      const room = d > 0 ? KX1 - k0 : k0 - KX0;
      if (len > room) { len = room; if (typeof console !== 'undefined') console.warn('[l2_net] 화살표가 모눈을 넘어 끝에서 자른다'); }
      const y = Y(BH / 2 + row), x1 = X(k0), x2 = X(k0 + d * len), hd = 10, hw = hd * 0.52;
      // 흰 테두리를 먼저 깔아 상자나 모눈 위에 겹쳐도 또렷하게 보이게 한다
      s += `<line x1="${r2(x1)}" y1="${r2(y)}" x2="${r2(x2 - d * hd)}" y2="${r2(y)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      s += `<polygon points="${r2(x2)},${r2(y)} ${r2(x2 - d * hd)},${r2(y - hw)} ${r2(x2 - d * hd)},${r2(y + hw)}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
      s += arrow(x1, y, x2, y, { color: K.RED, w: 3, head: hd });
      dots += `<circle cx="${r2(x1)}" cy="${r2(y)}" r="3.5" fill="${INK}" stroke="#fff" stroke-width="1.6"/>`;
    });
    s += dots;
    return svg(W, H, s, '모눈 위의 상자와 화살표');
  };
})(FIG);

/* ====================== 레슨 3 중력 ====================== */
// figs/l3.js · 레슨 3 중력의 레슨 전용 그림.
//   FIG.l3_scales  {max, step, numStep, earth, moon}  지구와 달에서 같은 물체를 매단 용수철저울 둘(324 × 244).
//     지구 저울의 눈금 부분은 가운데에 크게 그린다(눈금 한 칸 18px, 숫자는 numStep마다). 달 저울의 눈금 부분은 ?로 가린다.
//     공용 gauge는 눈금 길이가 60px로 고정이라 눈금 한 칸이 7.5px밖에 되지 않아 따로 그렸다.
//     바늘의 자리, 저울 아래로 나온 막대의 길이는 값에서 계산한다(값이 클수록 길다). 값을 글자로 쓰지 않는다.
//     single: true이면 달 저울을 그리지 않고 지구 저울과 크게 나타낸 눈금만 그린다(236 × 244, 문항 16). single을 주지 않으면 그림은 전과 같다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l3-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d6a8"/><stop offset="1" stop-color="#d9b077"/></linearGradient>');
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const L = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const ring = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2"/>`;

  FIG.l3_scales = p => {
    p = p && typeof p === 'object' ? p : {};
    const max = num(p.max, 48) > 0 ? num(p.max, 48) : 48;
    let step = num(p.step, 6); if (!(step > 0) || max / step > 12) step = max / 8;
    let major = num(p.numStep, 12); if (!(major >= step)) major = step * 2;
    const vE = clamp(num(p.earth, 42), 0, max), vM = clamp(num(p.moon, vE / 6), 0, max);
    const isMajor = v => Math.abs(v / major - Math.round(v / major)) < 1e-6;
    const single = p.single === true, W = single ? 236 : 324, H = 244, y0 = 16, TLs = 60, floorY = 206, cxE = 40, cxM = 272;
    // 작은 저울 하나: 몸통은 y0에서 y0 + TLs + 24까지, 바늘과 아래 고리는 값만큼 함께 내려간다
    const small = (cx, v, cover) => {
      const f = v / max, yv = y0 + 12 + TLs * f, yr = y0 + TLs + 32 + TLs * f, top = yr + 8;
      let s = ring(cx, 9, 5) + L(cx, y0 + TLs + 24, cx, yr, INK, 2) + ring(cx, yr + 4, 4);
      s += box(cx - 18, y0, 36, TLs + 24, { fill: 'url(#g-paper)', r: 5 });
      if (cover) {
        s += box(cx - 13, y0 + 7, 26, TLs + 10, { fill: '#e3e8ef', r: 3, sw: 1.4 }) + T(cx, y0 + 12 + TLs / 2, '?', { size: 18, weight: 800, halo: false });
      } else {
        s += L(cx - 6, y0 + 8, cx - 6, y0 + TLs + 16, '#c3cad4', 4);
        for (let j = 0; j * step <= max + 1e-9; j++) { const val = j * step, y = y0 + 12 + TLs * val / max, mj = isMajor(val); s += L(cx + 2, y, cx + (mj ? 14 : 9), y, INK, mj ? 1.6 : 1.1); }
        s += L(cx - 13, yv, cx + 1, yv, K.RED, 3);
      }
      // 매단 물체(두 저울에서 크기가 같다)
      s += box(cx - 14, top, 28, 30, { fill: 'url(#g-l3-wood)', r: 2 }) + L(cx - 10, top + 10.5, cx + 10, top + 9, '#b98d55', 1.2) + L(cx - 10, top + 20.5, cx + 10, top + 21.5, '#b98d55', 1.2);
      return s;
    };
    // 바닥선: 지구는 빗금, 달은 작은 구덩이 무늬(글자는 아래 이름으로만)
    const floor = (x0, x1, moon) => {
      let s = L(x0, floorY, x1, floorY, INK, 2);
      for (let x = x0 + 6; x < x1 - 4; x += 12) s += moon ? `<ellipse cx="${r2(x)}" cy="${r2(floorY + 4.5)}" rx="3.4" ry="1.6" fill="none" stroke="${SUB}" stroke-width="1.2"/>` : L(x, floorY + 2, x - 5, floorY + 7, SUB, 1.3);
      return s;
    };
    let s = '';
    // 크게 그린 눈금(지구 저울의 눈금 부분): 테두리 104~204, 눈금판 116~160, 0은 y 44, max는 y 188
    const bx0 = 104, bx1 = 204, by0 = 10, by1 = 208, px = 138, yz = 44, TLb = 144;
    s += L(cxE + 18, y0 + 2, bx0, by0 + 8, SUB, 1.3, '4 3') + L(cxE + 18, y0 + TLs + 22, bx0, by1 - 8, SUB, 1.3, '4 3');
    s += small(cxE, vE, false) + floor(6, 86, false) + caption(cxE, 230, '지구');
    s += box(bx0, by0, bx1 - bx0, by1 - by0, { fill: '#fff', stroke: SUB, sw: 1.4, r: 8 });
    s += box(px - 22, yz - 14, 44, TLb + 28, { fill: 'url(#g-paper)', r: 5 });
    s += L(px - 10, yz - 6, px - 10, yz + TLb + 6, '#c3cad4', 5);
    for (let j = 0; j * step <= max + 1e-9; j++) {
      const val = j * step, y = yz + TLb * val / max, mj = isMajor(val);
      s += L(px + 2, y, px + (mj ? 18 : 11), y, INK, mj ? 1.8 : 1.3);
      if (mj) s += T(px + 28, y, String(+val.toFixed(4)), { size: 14, anchor: 'start' });
    }
    s += T(px + 28, 21, 'N', { size: 14, anchor: 'start' });
    s += L(px - 18, yz + TLb * vE / max, px, yz + TLb * vE / max, K.RED, 3.4);
    s += T((bx0 + bx1) / 2, 224, '눈금을 크게 나타낸 것', { size: 14, weight: 500, fill: SUB });
    if (single) return svg(W, H, s, '용수철저울에 매단 물체');
    s += small(cxM, vM, true) + floor(228, 316, true) + caption(cxM, 230, '달');
    return svg(W, H, s, '두 곳에서 용수철저울에 매단 물체');
  };
})(FIG);

/* ====================== 레슨 4 탄성력 ====================== */
// 중1 Ⅴ 힘의 작용 · 레슨 4 탄성력 · 레슨 전용 그림
//   FIG.l4_hang  L0, pxPerCm, coils, springs[{ext, end none|weight|block, endLabel, label}]
// 천장에 매단 같은 용수철 1~3개를 세로 자와 함께 그린다(04번 문항).
// 공용 spring과 다른 점: 용수철의 길이를 천장에 건 곳부터 "고리의 끝(물체를 거는 곳)"까지로 잡아 자의 눈금과 맞추고,
// 고리의 끝마다 자까지 닿는 가는 점선을 긋는다. 값(숫자)은 적지 않는다. 자의 눈금에서 읽는다.
// 감긴 수는 모든 용수철이 같고 간격만 달라진다. 화살표와 힘의 이름은 그리지 않는다.
// 160문항 확장에서 보탠 그림(l4_hang은 그대로 두었다. 설명은 그림마다 아래에 있다)
//   FIG.l4_hang1  12번 그림 보기: 자 옆에 매단 용수철 하나와 추(작은 판 170 폭). l4_hang과 눈금 규칙이 같다.
//   FIG.l4_pull   07번 그림 보기: 왼쪽 벽에 고정한 가로 용수철을 손으로 당긴 모습과 화살표 하나(작은 판 170 × 104).
//   FIG.l4_hold   23번: 천장에 매단 같은 용수철 둘과 같은 추, 한쪽은 추를 손으로 쥐고 있다. 처음 길이의 점선만 있고 자와 화살표는 없다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l4-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cfa3"/><stop offset="1" stop-color="#c9a36b"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l4-ruler" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#f6e9b8"/></linearGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const tw = (s, size) => { let w = 0; for (const ch of String(s || '')) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : 0.62; return w * (size || 14); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}"${dash ? ` stroke-dasharray="${dash}"` : ' stroke-linecap="round"'}/>`;

  FIG.l4_hang = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const W = 360, yTop = 22, RX = 46, amp = 9; // yTop: 천장의 아랫면(자의 눈금 0), RX: 자의 오른쪽 모서리
    const L0 = clamp(num(p.L0, 6), 4, 8), coils = clamp(Math.round(num(p.coils, 8)), 6, 10);
    let SP = (Array.isArray(p.springs) ? p.springs : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!SP.length) SP = [{}];
    SP = SP.map(q => ({ e: clamp(num(q.ext, 0), 0, 8), end: ['none', 'weight', 'block'].includes(q.end) ? q.end : 'none', elb: esc(q.endLabel), lb: esc(q.label) }));
    const n = SP.length, maxCm = Math.max(...SP.map(q => L0 + q.e)), top = Math.ceil(maxCm) + 2; // 자는 가장 긴 용수철보다 2 cm 더 길게
    const capH = SP.some(q => q.lb) ? 24 : 6;
    // 1 cm의 px. 물체(36)와 판 이름, 자의 아래 여백이 높이 250 안에 들게 줄인다
    const ppc = Math.min(clamp(num(p.pxPerCm, 12), 8, 14), (250 - yTop - 46 - capH) / maxCm, (250 - yTop - 36) / top);
    const H = Math.ceil(Math.max(yTop + maxCm * ppc + 46 + capH, yTop + top * ppc + 36));
    const cx = i => (n === 1 ? 170 : 84 + i * (W - 168) / (n - 1));
    const Y = cm => yTop + cm * ppc;
    let s = '';

    // 천장(아랫면이 자의 눈금 0과 같은 높이)
    s += box(54, yTop - 8, W - 62, 8, { fill: '#dfe4ea', r: 2 });

    // 자: 몸통, 눈금(1 cm마다), 숫자(2 cm마다, 좁으면 4 cm마다)
    const every = ppc >= 9 ? 2 : 4;
    s += box(6, yTop - 12, RX - 6, top * ppc + 24, { fill: 'url(#g-l4-ruler)', r: 3, sw: 1.6 });
    for (let i = 0; i <= top; i++) {
      const y = Y(i), major = i % every === 0;
      s += seg(RX, y, RX - (major ? 10 : 5), y, INK, major ? 1.6 : 1.2);
      if (major) s += T(22, y, String(i), { size: 14, halo: false });
    }
    s += T(26, Y(top) + 23, 'cm', { size: 14 });

    // 점선: 눈금 0(천장의 아랫면)과, 용수철마다 고리의 끝에서 자까지
    s += seg(RX, yTop, 54, yTop, SUB, 1.3, '4 3');
    SP.forEach((q, i) => { const yE = Y(L0 + q.e); s += seg(RX, yE, cx(i) + 10, yE, SUB, 1.3, '4 3'); });

    SP.forEach((q, i) => {
      const c = cx(i), yE = Y(L0 + q.e); // yE: 고리의 끝(용수철의 아래쪽 끝)
      // 용수철: 위의 곧은 부분 5, 감긴 부분, 아래의 곧은 부분 4, 고리 8(바깥지름). 늘어나도 감긴 수는 같고 간격만 넓어진다
      const ya = yTop + 5, yb = yE - 12, N = coils * 12, pts = [[c, yTop], [c, ya]];
      for (let t = 1; t < N; t++) pts.push([c + amp * Math.sin(2 * Math.PI * t / 12), ya + (yb - ya) * t / N]);
      pts.push([c, yb], [c, yE - 8]);
      s += line2(pts, INK, 2);
      s += `<circle cx="${r2(c)}" cy="${r2(yE - 4)}" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      // 매단 물체: 고리에 건 짧은 줄(6) 아래에 몸통(높이 30)
      const t0 = yE + 6; let hw = 0;
      if (q.end !== 'none') s += seg(c, yE - 3, c, t0, INK, 1.8);
      if (q.end === 'weight') {
        hw = 12.5;
        s += poly([[c - 9, t0 + 4], [c + 9, t0 + 4], [c + 12.5, t0 + 30], [c - 12.5, t0 + 30]], 'url(#g-metal)');
        s += box(c - 3.5, t0, 7, 5, { fill: 'url(#g-metal)', r: 1, sw: 1.6 });
        s += seg(c - 9.5, t0 + 10, c + 9.5, t0 + 10, '#8d98a6', 1.2);
      }
      if (q.end === 'block') {
        hw = 15;
        s += box(c - 15, t0, 30, 30, { fill: 'url(#g-l4-wood)', r: 2 });
        s += seg(c - 11, t0 + 10, c + 11, t0 + 8, '#a9824c', 1.2) + seg(c - 11, t0 + 20, c + 11, t0 + 19, '#a9824c', 1.2);
      }
      // 물체 이름표는 물체의 오른쪽(점선이 지나지 않는 쪽). 캔버스를 넘으면 왼쪽
      if (q.elb) {
        const ly = q.end === 'none' ? yE + 14 : t0 + 15, lx = c + hw + 7;
        if (lx + tw(q.elb, 14) <= W - 2) s += T(lx, ly, q.elb, { size: 14, anchor: 'start' });
        else s += T(c - hw - 7, ly, q.elb, { size: 14, anchor: 'end' });
      }
      if (q.lb) s += caption(c, H - 12, q.lb);
    });
    return svg(W, H, s, '자 옆에 매단 용수철 그림');
  };

  // ───────── 160문항 확장에서 보탠 그림(아래 셋은 l4_hang을 고치지 않고 따로 그린다) ─────────
  // 세로로 매단 용수철 하나. 천장의 아랫면 yTop에서 고리의 끝 yE까지(모양은 l4_hang과 같다)
  const hangSpring = (c, yTop, yE, coils, amp) => {
    const ya = yTop + 5, yb = yE - 12, N = coils * 12, pts = [[c, yTop], [c, ya]];
    for (let t = 1; t < N; t++) pts.push([c + amp * Math.sin(2 * Math.PI * t / 12), ya + (yb - ya) * t / N]);
    pts.push([c, yb], [c, yE - 8]);
    return line2(pts, INK, 2) + `<circle cx="${r2(c)}" cy="${r2(yE - 4)}" r="3" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  };
  // 고리에 건 추(짧은 줄 6 아래에 높이 30인 몸통). 몸통의 아랫면은 yE + 36
  const hangWeight = (c, yE) => {
    const t0 = yE + 6;
    return seg(c, yE - 3, c, t0, INK, 1.8) + poly([[c - 9, t0 + 4], [c + 9, t0 + 4], [c + 12.5, t0 + 30], [c - 12.5, t0 + 30]], 'url(#g-metal)') +
      box(c - 3.5, t0, 7, 5, { fill: 'url(#g-metal)', r: 1, sw: 1.6 }) + seg(c - 9.5, t0 + 10, c + 9.5, t0 + 10, '#8d98a6', 1.2);
  };
  // 손(주먹 쥔 모양, 얼굴 없음). 가운데 (x, y), 폭 w, 높이 h. 손가락 금은 fingers 방향('h' 가로 금, 'v' 세로 금)
  const fist = (x, y, w, h, fingers) => {
    let s = box(x - w / 2, y - h / 2, w, h, { fill: '#f6d9c0', r: 7 });
    [-0.2, 0, 0.2].forEach(f => { s += fingers === 'v' ? seg(x + w * f, y - h * 0.22, x + w * f, y + h * 0.22, '#c79a78', 1.3) : seg(x - w * 0.24, y + h * f, x + w * 0.24, y + h * f, '#c79a78', 1.3); });
    return s;
  };

  //   FIG.l4_hang1  L0, ext, pxPerCm, coils, top(자의 끝 눈금 cm), endLabel
  // 그림 보기용 작은 판(폭 170). 자 옆에 매단 용수철 하나와 추. l4_hang과 같은 규칙(자의 눈금 0은 천장의 아랫면, 고리의 끝에서 자까지 점선).
  // 다섯 장의 top과 pxPerCm을 같게 주면 캔버스 크기와 배율이 같다. 값(숫자)은 적지 않는다.
  FIG.l4_hang1 = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const W = 170, yTop = 22, RX = 46, amp = 9, c = 104;
    const L0 = clamp(num(p.L0, 4), 3, 8), e = clamp(num(p.ext, 0), 0, 12), ppc = clamp(num(p.pxPerCm, 10), 9, 12);
    const top = Math.max(Math.ceil(L0 + e) + 1, Math.round(num(p.top, 0))), elb = esc(p.endLabel), coils = clamp(Math.round(num(p.coils, 8)), 6, 10);
    const H = Math.ceil(yTop + top * ppc + 36), Y = cm => yTop + cm * ppc, yE = Y(L0 + e);
    // numSize: 자의 숫자와 이름표의 글자 크기(14~17). 캔버스가 길어 보기 칸에서 많이 줄어드는 문항은 키운다.
    const fz = clamp(num(p.numSize, 14), 14, 17);
    let s = box(54, yTop - 8, W - 62, 8, { fill: '#dfe4ea', r: 2 });
    s += box(6, yTop - 12, RX - 6, top * ppc + 24, { fill: 'url(#g-l4-ruler)', r: 3, sw: 1.6 });
    for (let i = 0; i <= top; i++) {
      const y = Y(i), major = i % 2 === 0;
      s += seg(RX, y, RX - (major ? 10 : 5), y, INK, major ? 1.6 : 1.2);
      if (major) s += T(22, y, String(i), { size: fz, halo: false });
    }
    s += T(26, Y(top) + 23, 'cm', { size: fz });
    s += seg(RX, yTop, 54, yTop, SUB, 1.3, '4 3') + seg(RX, yE, c + 10, yE, SUB, 1.3, '4 3');
    s += hangSpring(c, yTop, yE, coils, amp) + hangWeight(c, yE);
    if (elb) s += T(c + 12.5 + 7, yE + 21, elb, { size: fz, anchor: 'start' });
    return svg(W, H, s, '자 옆에 매단 용수철 그림');
  };

  //   FIG.l4_pull  from 'hand'|'wall', dir 'left'|'right'|'up'|'down'|'none', L0, ext, pxPerCm
  // 그림 보기용 작은 판(170 × 104). 왼쪽 벽에 고정한 가로 용수철을 손으로 당겨 늘인 모습에 화살표 하나(빨강, 길이 30, 촉 고정).
  // 화살표는 손 위(또는 벽 위)에 찍은 점에서 시작한다. 점선은 처음 길이일 때 오른쪽 끝의 위치. 힘의 이름은 적지 않는다.
  FIG.l4_pull = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const W = 170, H = 104, yc = 58, amp = 6, wx = 34, ww = 12, lead = 5;
    const L0 = clamp(num(p.L0, 5), 4, 6), e = clamp(num(p.ext, 2), 0, 2.5), ppc = clamp(num(p.pxPerCm, 9), 8, 9);
    const x0 = wx + ww, len = (L0 + e) * ppc, xE = x0 + lead + len + lead, xB = x0 + lead + L0 * ppc + lead;
    let s = '';
    // 벽(빗금)
    s += box(wx, yc - 32, ww, 64, { fill: '#dfe4ea', r: 2 });
    for (let y = yc - 26; y <= yc + 26; y += 9) s += seg(wx - 7, y + 5, wx, y, SUB, 1.2);
    // 처음 길이일 때 끝의 위치(화살표가 지나는 높이는 비워 둔다)
    s += seg(xB, yc - 9, xB, yc + 30, SUB, 1.3, '4 3');
    // 용수철
    const N = 8 * 12, pts = [[x0, yc], [x0 + lead, yc]];
    for (let t = 1; t < N; t++) pts.push([x0 + lead + len * t / N, yc + amp * Math.sin(2 * Math.PI * t / 12)]);
    pts.push([x0 + lead + len, yc], [xE + 4, yc]);
    s += line2(pts, INK, 2);
    // 손(용수철의 끝을 쥐고 있다)
    const hw = 28, hx = xE + hw / 2;
    s += fist(hx, yc, hw, 44, 'h');
    // 화살표
    const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[p.dir];
    if (D) {
      const S = p.from === 'wall' ? [wx + ww / 2, yc - 16] : [xE + 10, yc - 16];
      s += arrow(S[0], S[1], S[0] + D[0] * 30, S[1] + D[1] * 30, { color: K.RED, w: 3, head: 11 }) + `<circle cx="${r2(S[0])}" cy="${r2(S[1])}" r="3" fill="${INK}"/>`;
    }
    return svg(W, H, s, '벽에 고정한 용수철을 손으로 당긴 그림');
  };

  //   FIG.l4_hold  L0, pxPerCm, springs[{ext, hand(참이면 추를 아래에서 손으로 쥐고 있다), label}]
  // 천장에 매단 같은 용수철 1~2개에 같은 추를 매단 모습. 점선은 아무것도 매달지 않았을 때 용수철의 아래쪽 끝의 위치.
  // 자, 값, 화살표, 힘의 이름은 그리지 않는다. 늘어난 정도는 점선과 비교해 읽는다.
  FIG.l4_hold = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const W = 300, yTop = 20, amp = 9;
    const L0 = clamp(num(p.L0, 5), 4, 7);
    let SP = (Array.isArray(p.springs) ? p.springs : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!SP.length) SP = [{}];
    SP = SP.map(q => ({ e: clamp(num(q.ext, 2), 0, 7), hand: !!q.hand, lb: esc(q.label) }));
    const n = SP.length, maxCm = Math.max(...SP.map(q => L0 + q.e)), anyHand = SP.some(q => q.hand);
    const tail = 36 + (anyHand ? 22 : 0) + 30; // 추, 손, 판 이름
    const ppc = Math.min(clamp(num(p.pxPerCm, 12), 9, 13), (250 - yTop - tail) / maxCm);
    const H = Math.ceil(yTop + maxCm * ppc + tail);
    const cx = i => (n === 1 ? W / 2 : 88 + i * 124), Y = cm => yTop + cm * ppc;
    let s = box(24, yTop - 8, W - 48, 8, { fill: '#dfe4ea', r: 2 });
    s += seg(30, Y(L0), W - 30, Y(L0), SUB, 1.3, '5 4');
    SP.forEach((q, i) => {
      const c = cx(i), yE = Y(L0 + q.e);
      s += hangSpring(c, yTop, yE, 8, amp) + hangWeight(c, yE);
      if (q.hand) { s += fist(c, yE + 36 + 8, 38, 24, 'v'); s += T(c + 19 + 8, yE + 45, '손', { size: 14, anchor: 'start' }); }
      s += T(c + 12.5 + 7, yE + 17, '추', { size: 14, anchor: 'start' });
      if (q.lb) s += caption(c, H - 12, q.lb);
    });
    return svg(W, H, s, '천장에 매단 용수철과 추 그림');
  };
})(FIG);

/* ====================== 레슨 5 마찰력 ====================== */
// 중1 Ⅴ 힘의 작용 · 레슨 5 마찰력 · 레슨 전용 그림. FIG.l5_이름 = p => svg문자열.
//   FIG.l5_slide  수평인 바닥 위에서 미끄러지는 나무 도막 하나와 힘 화살표 하나(그림 보기용 작은 판, 170 × 138 고정)
//     at     'contact'(도막이 바닥과 맞닿은 면의 가운데) | 'center'(도막의 가운데)   기본 'contact'
//     dir    'left' | 'right' | 'down'                                            기본 'left'
//     motion 'right' | 'left' 운동 방향 점선 화살표                                  기본 'right'
//     floorLabel 바닥 이름표                                                        기본 '나무 바닥'
//   공용 surface의 작은 판은 도막의 높이가 20이라 맞닿은 면 화살표(바닥에서 8 위)와 가운데 화살표(10 위)가 2밖에 떨어지지 않는다.
//   시작점만 다른 두 보기가 눈으로 구별되지 않아, 도막을 높이 44로 키운 판을 따로 그린다(두 시작점이 22 떨어진다).
//   힘 화살표는 다섯 장 모두 길이 36, 빨강, 두께 3, 촉 11로 같다. 힘의 이름은 어디에도 쓰지 않는다.
//   FIG.l5_stack  수평인 바닥 위에서 미끄러지는 나무 도막 1~2개와 힘 화살표 하나(18번의 그림, 21번의 발문 그림과 그림 보기. 폭 170~300, 높이 134/152/156)
//     W      캔버스 폭(170~300)                                                     기본 170
//     blocks 1 | 2(위로 쌓는다. 도막 하나는 60 × 26)                                 기본 1
//     floor  'smooth' | 'rough' | 'plain'(무늬만 다르고 색은 같다), floorLabel 바닥 이름표  기본 'smooth', 이름표 없음
//     motion 'right' | 'left'                                                      기본 'right'
//     at     'contact'(바닥과 맞닿은 면의 가운데) | 'top'(맨 위 도막의 가운데)        기본 'contact'
//     dir    'left' | 'right' | 'down', len 화살표 길이(12~70)                       기본 'left', 30
//     arrowLabel 화살표의 기호(배지. 촉 끝의 위쪽 바깥에 놓는다)                      기본 없음
//     ref    길이를 비교할 점선의 길이(주면 바닥 이름표 아래에 그린다. 높이 152)       기본 없음
//     label  판 이름((가) 등. ref가 없을 때만 그린다. 높이 156)                       기본 없음
//   공용 surface는 큰 판과 작은 판의 도막 높이가 다르고(24, 20) 길이를 비교할 점선을 그릴 수 없어 따로 만들었다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l5-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d9ad"/><stop offset="1" stop-color="#d8ae74"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l5-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece3d3"/><stop offset="1" stop-color="#d6c8b0"/></linearGradient>');
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const DIR = { left: [-1, 0], right: [1, 0], down: [0, 1] };

  FIG.l5_slide = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 170, H = 138, cx = 85;
    const bw = 60, bh = 44, by = 46, fy = by + bh, cy = by + bh / 2; // 도막: x 55~115, y 46~90. 바닥 윗면 y 90
    const LEN = 36, d = DIR[p.dir] || DIR.left, md = p.motion === 'left' ? -1 : 1;
    const label = p.floorLabel == null ? '나무 바닥' : esc(p.floorLabel);
    let s = '';
    // 운동 방향(도막 위쪽 여백, 글자 y 6~20, 화살표 y 30)
    s += T(cx, 13, '운동 방향', { size: 14, fill: SUB });
    s += arrow(cx - md * 18, 30, cx + md * 18, 30, { color: SUB, w: 2, head: 9, dash: '5 4' });
    // 바닥(y 90~108). 널빤지의 이음매와 결은 가운데 세로줄(x 85)을 비워 둔다
    s += box(8, fy, 154, 18, { fill: 'url(#g-l5-floor)', r: 2 });
    [36, 134].forEach(x => { s += `<line x1="${x}" y1="${fy + 1.5}" x2="${x}" y2="${fy + 16.5}" stroke="#b3a48a" stroke-width="1.2"/>`; });
    [[14, 7, 28, 6], [46, 11, 70, 12], [100, 6, 124, 7], [142, 11, 156, 10]].forEach(g => { s += line2([[g[0], fy + g[1]], [g[2], fy + g[3]]], '#c2b499', 1); });
    // 나무 도막(결 두 줄은 가운데 높이 y 68을 비켜 놓는다)
    s += box(cx - bw / 2, by, bw, bh, { fill: 'url(#g-l5-wood)', r: 3 });
    s += line2([[cx - bw / 2 + 6, by + 12], [cx + bw / 2 - 6, by + 10]], '#b98d55', 1.2);
    s += line2([[cx - bw / 2 + 6, by + 33], [cx + bw / 2 - 6, by + 35]], '#b98d55', 1.2);
    // 힘 화살표 하나와 시작점
    const S = p.at === 'center' ? [cx, cy] : [cx, fy], E = [S[0] + d[0] * LEN, S[1] + d[1] * LEN];
    s += arrow(S[0], S[1], E[0], E[1], { color: K.RED, w: 3, head: 11 });
    s += `<circle cx="${r2(S[0])}" cy="${r2(S[1])}" r="3" fill="${INK}"/>`;
    // 바닥 이름표(바닥 아래 여백, 글자 y 116~130)
    if (label) s += T(cx, 123, label, { size: 14 });
    return svg(W, H, s, '바닥 위에서 미끄러지는 나무 도막과 화살표');
  };

  // ───────── l5_stack(18번의 그림, 21번의 발문 그림과 그림 보기) ─────────
  // 발문 그림(도막 1개)과 그림 보기(도막 2개)를 같은 배율로 그린다: 도막 60 × 26, 바닥 윗면 y 96, 화살표 빨강 두께 3 촉 11.
  // 화살표의 시작점은 맞닿은 면의 가운데(cx, 96)나 맨 위 도막의 가운데다. 바닥의 종류는 무늬와 이름표로만 보이고 색은 같다.
  // ref를 주면 바닥 이름표 아래에 그 길이의 점선(양 끝에 짧은 세로줄)을 가운데에 맞춰 그린다. 길이를 비교할 잣대이고 방향을 알려 주지 않는다.
  FIG.l5_stack = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = Math.max(170, Math.min(300, Math.round(+p.W || 170))), cx = W / 2;
    const nb = p.blocks === 2 ? 2 : 1, bw = 60, bh = 26, fy = 96, top = fy - nb * bh;
    const ref = +p.ref > 0 ? Math.min(+p.ref, 120) : 0, cap = typeof p.label === 'string' ? esc(p.label) : '';
    const H = ref ? 152 : cap ? 156 : 134;
    const d = DIR[p.dir] || DIR.left, md = p.motion === 'left' ? -1 : 1, len = Math.max(12, Math.min(70, +p.len || 30));
    const rough = p.floor === 'rough', plain = p.floor === 'plain', label = p.floorLabel == null ? '' : esc(p.floorLabel);
    let s = '';
    // 운동 방향(글자 y 6~20, 화살표 y 30)
    s += T(cx, 13, '운동 방향', { size: 14, fill: SUB });
    s += arrow(cx - md * 18, 30, cx + md * 18, 30, { color: SUB, w: 2, head: 9, dash: '5 4' });
    // 바닥(y 96~112). 거친 바닥은 두 줄로 엇갈린 점, 매끄러운 바닥은 비스듬한 빛줄. 가운데 세로줄(cx)은 비워 둔다
    s += box(8, fy, W - 16, 16, { fill: '#e9edf2', r: 2 });
    if (rough) { for (let x = 14, j = 0; x < W - 12; x += 6, j++) if (Math.abs(x - cx) > 3) s += `<circle cx="${r2(x)}" cy="${fy + (j % 2 ? 11 : 5.5)}" r="1.1" fill="${INK}"/>`; }
    else if (!plain) for (let x = 20; x < W - 24; x += 22) if (Math.abs(x + 5 - cx) > 9) s += line2([[x, fy + 12], [x + 7, fy + 4]], '#fff', 2) + line2([[x + 3, fy + 12], [x + 10, fy + 4]], '#aab4c1', 1);
    // 나무 도막(아래에서 위로 쌓는다. 결 두 줄은 도막의 가운데 높이를 비켜 놓는다)
    for (let i = 0; i < nb; i++) {
      const y = fy - (i + 1) * bh;
      s += box(cx - bw / 2, y, bw, bh, { fill: 'url(#g-l5-wood)', r: 3 });
      s += line2([[cx - bw / 2 + 6, y + 7], [cx + bw / 2 - 6, y + 6]], '#b98d55', 1.2);
      s += line2([[cx - bw / 2 + 6, y + 19.5], [cx + bw / 2 - 6, y + 20.5]], '#b98d55', 1.2);
    }
    // 힘 화살표 하나와 시작점
    const S = p.at === 'top' ? [cx, top + bh / 2] : [cx, fy], E = [S[0] + d[0] * len, S[1] + d[1] * len];
    s += arrow(S[0], S[1], E[0], E[1], { color: K.RED, w: 3, head: 11 });
    s += `<circle cx="${r2(S[0])}" cy="${r2(S[1])}" r="3" fill="${INK}"/>`;
    // 화살표의 기호(촉 끝의 위쪽 바깥. 도막과 바닥에 닿지 않는다)
    if (typeof p.arrowLabel === 'string' && p.arrowLabel) s += badge(E[0] + d[0] * 6, E[1] - 17, esc(p.arrowLabel));
    // 바닥 이름표(글자 y 117~131)
    if (label) s += T(cx, 124, label, { size: 14 });
    // 길이를 비교할 점선(y 143, 양 끝 세로줄 y 138~148)
    if (ref) {
      const x0 = cx - ref / 2, x1 = cx + ref / 2;
      s += line2([[x0, 143], [x1, 143]], SUB, 2, { dash: '4 3', cap: 'butt' });
      s += line2([[x0, 138], [x0, 148]], SUB, 2) + line2([[x1, 138], [x1, 148]], SUB, 2);
    } else if (cap) s += caption(cx, 144, cap);
    return svg(W, H, s, '바닥 위에서 미끄러지는 나무 도막과 화살표');
  };
})(FIG);

/* ====================== 레슨 6 부력 ====================== */
// 중1 Ⅴ 힘의 작용 · 레슨 6 부력 · 레슨 전용 그림
//   FIG.l6_boats  panels[{load 0~3, label, loadLabel}] (1~2판). 같은 그릇, 같은 배. 짐의 수에 따라 배가 잠긴 깊이와 수면의 높이를 계산해 그린다.
//   FIG.l6_sub    {ang} 물속에 완전히 잠긴 공과 화살표 하나(160 × 150, 6-08의 그림 보기).
//   FIG.l6_load   {load, d, sunk, mark, markLabel} 배 한 척과 옆면의 표시선(166 × 150, 6-17의 발문 그림과 그림 보기).
//   FIG.l6_bars   panels[{pose, sub, label, sensor}] 힘 센서에 매단 긴 추를 세우거나 눕혀 물에 넣은 모습(6-24).
//   (l6_sub, l6_load, l6_bars는 160문항 확장 때 보탰다. 인자의 뜻은 그림마다 바로 위 주석에 있다. l6_boats는 레슨 7의 7-21도 쓰므로 고치지 않는다.)
//   공용 tank의 배는 load 3에서 수면이 배의 윗면보다 높게 그려져(잠긴 정도를 선실까지 넣은 높이로 계산한다) 이 그림을 따로 만들었다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l6-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d6a8"/><stop offset="1" stop-color="#d9b077"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l6-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9eefb"/><stop offset="1" stop-color="#b9dcf3"/></linearGradient>');
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');

  FIG.l6_boats = p => {
    p = p && typeof p === 'object' ? p : {};
    let list = Array.isArray(p.panels) ? p.panels.filter(q => q && typeof q === 'object').slice(0, 2) : [];
    if (!list.length) list = [{ load: 0, label: '(가)' }, { load: 3, label: '(나)' }];
    const PW = 176, GAP = 8, n = list.length, W = n * PW + (n - 1) * GAP, H = 188;
    // 그릇: 폭 150, 높이 130, 바닥 y 150. 배가 없을 때의 물 높이 66.
    const vw = 150, vh = 130, yb = 150, yt = yb - vh, iw = vw - 8, h0 = 66;
    // 배의 몸통: 윗면 반폭 42, 밑면 반폭 28, 높이 34인 사다리꼴
    const HT = 42, HB = 28, HH = 34;
    let s = '';
    list.forEach((q, i) => {
      const cx = i * (PW + GAP) + PW / 2, x0 = cx - vw / 2, x1 = cx + vw / 2;
      const load = Math.max(0, Math.min(3, Math.round(typeof q.load === 'number' && isFinite(q.load) ? q.load : 0)));
      const d = 10 + load * 14 / 3;                 // 잠긴 깊이(px): 짐 0개 10, 3개 24
      const half = HB + (HT - HB) * d / HH;         // 수면에서 배의 반폭
      const area = d * (HB + half);                 // 잠긴 부분의 넓이(사다리꼴)
      const surf = yb - h0 - area / iw;             // 잠긴 부분이 클수록 수면이 높다
      const bot = surf + d, deck = bot - HH;
      // 그릇 안쪽 바탕
      s += `<rect x="${r2(x0 + 2)}" y="${r2(yt)}" width="${r2(vw - 4)}" height="${r2(vh)}" rx="6" fill="#f8fbfd"/>`;
      // 배: 몸통, 나뭇결, 선실
      s += poly([[cx - HT, deck], [cx + HT, deck], [cx + HB, bot], [cx - HB, bot]], 'url(#g-l6-hull)');
      s += seg(cx - 33, deck + 12, cx + 33, deck + 12, '#b98d55', 1.2);
      s += box(cx - 36, deck - 14, 14, 14, { fill: '#f3f6fa', r: 2, sw: 1.6 }) + seg(cx - 32, deck - 8, cx - 26, deck - 8, '#8d98a6', 1.2);
      // 짐
      for (let j = 0; j < load; j++) {
        const bx = cx - 14 + j * 17;
        s += box(bx, deck - 12, 14, 12, { fill: '#cfd6df', r: 1, sw: 1.6 }) + seg(bx + 2, deck - 6, bx + 12, deck - 6, '#8d98a6', 1.2);
      }
      // 물(반투명)과 수면선(배의 몸통은 비켜 긋는다)
      s += `<rect x="${r2(x0 + 3)}" y="${r2(surf)}" width="${r2(vw - 6)}" height="${r2(yb - surf - 2)}" fill="url(#g-l6-water)" opacity=".6"/>`;
      s += seg(x0 + 4, surf, cx - half - 1, surf, '#5a9fd0', 1.6) + seg(cx + half + 1, surf, x1 - 4, surf, '#5a9fd0', 1.6);
      // 그릇 테두리
      s += `<path d="M${r2(x0 - 3)},${r2(yt - 2)} L${r2(x0 + 2)},${r2(yt + 3)} L${r2(x0 + 2)},${r2(yb - 8)} Q${r2(x0 + 2)},${yb} ${r2(x0 + 10)},${yb} L${r2(x1 - 10)},${yb} Q${r2(x1 - 2)},${yb} ${r2(x1 - 2)},${r2(yb - 8)} L${r2(x1 - 2)},${r2(yt)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      // 짐 이름표(짐 묶음의 가운데 위)
      const ll = q.loadLabel === false ? '' : esc(q.loadLabel == null ? '짐' : q.loadLabel);
      if (load > 0 && ll) {
        const lx = cx - 14 + (17 * load - 3) / 2;
        s += leader(lx, deck - 19, lx, deck - 13) + T(lx, deck - 27, ll, { size: 14 });
      }
      if (q.label) s += caption(cx, H - 14, esc(q.label));
    });
    return svg(W, H, s, '물이 든 그릇과 배');
  };

  // ───────── 160문항에서 보탠 그림(l6_boats는 그대로 두었다) ─────────
  const RED = K.RED;
  K.addDefs('<radialGradient id="g-l6-ball" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#fbe9a6"/><stop offset="1" stop-color="#e9b949"/></radialGradient>');
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  // 그릇의 테두리(왼쪽 위에 따르는 입이 있다)와 안쪽 바탕
  const cupBack = (x0, x1, yt, yb) => `<rect x="${r2(x0 + 2)}" y="${r2(yt)}" width="${r2(x1 - x0 - 4)}" height="${r2(yb - yt)}" rx="6" fill="#f8fbfd"/>`;
  const cupEdge = (x0, x1, yt, yb) => `<path d="M${r2(x0 - 3)},${r2(yt - 2)} L${r2(x0 + 2)},${r2(yt + 3)} L${r2(x0 + 2)},${r2(yb - 8)} Q${r2(x0 + 2)},${yb} ${r2(x0 + 10)},${yb} L${r2(x1 - 10)},${yb} Q${r2(x1 - 2)},${yb} ${r2(x1 - 2)},${r2(yb - 8)} L${r2(x1 - 2)},${r2(yt)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  const water = (x0, x1, surf, yb) => `<rect x="${r2(x0 + 3)}" y="${r2(surf)}" width="${r2(x1 - x0 - 6)}" height="${r2(yb - surf - 2)}" fill="url(#g-l6-water)" opacity=".6"/>`;

  //   FIG.l6_sub  {ang} 물속에 완전히 잠긴 공 하나와 공의 가운데에서 시작하는 화살표 하나(160 × 150, 그림 보기용).
  //   ang은 화살표의 방향(도). 0 위쪽, 90 오른쪽, 180 아래쪽, 270 왼쪽. 주지 않으면 화살표를 그리지 않는다. 손과 줄은 그리지 않는다.
  FIG.l6_sub = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 160, H = 150, x0 = 12, x1 = 148, yt = 20, yb = 142, surf = 46, cx = 80, cy = 96, R = 17, L = 40;
    let s = cupBack(x0, x1, yt, yb);
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g-l6-ball)" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${cx - 11},${cy - 6} Q${cx},${cy + 2} ${cx + 11},${cy - 6}" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    s += water(x0, x1, surf, yb) + seg(x0 + 4, surf, x1 - 4, surf, '#5a9fd0', 1.6) + cupEdge(x0, x1, yt, yb);
    if (typeof p.ang === 'number' && isFinite(p.ang)) {
      const a = p.ang * Math.PI / 180;
      s += arrow(cx, cy, cx + L * Math.sin(a), cy - L * Math.cos(a), { color: RED, w: 3, head: 12 }) + `<circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>`;
    }
    return svg(W, H, s, '물이 든 그릇과 물속의 공');
  };

  //   FIG.l6_load  {load 0~3, d, sunk, mark, markLabel} 물이 든 그릇과 배 한 척(166 × 150, 발문 그림과 그림 보기에 같은 크기로 쓴다).
  //   d는 배가 물에 잠긴 깊이(px, 0~36. 배 몸통의 높이는 40). sunk가 참이면 배가 그릇 바닥에 놓인다.
  //   mark가 참이면 배의 옆면에 표시선을 긋는다(밑바닥에서 16 위. d가 16일 때 수면과 같은 높이다). markLabel은 표시선의 이름표.
  //   짐과 헷갈리지 않게 선실은 그리지 않고 깃대만 세운다. 짐은 회색 상자다.
  FIG.l6_load = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 166, H = 150, vw = 150, yb = 142, yt = 20, cx = W / 2, x0 = cx - vw / 2, x1 = cx + vw / 2, iw = vw - 8, h0 = 58;
    const HT = 42, HB = 28, HH = 40, MK = 16;
    const load = Math.max(0, Math.min(3, Math.round(num(p.load, 0))));
    const sunk = !!p.sunk, d = sunk ? HH : Math.max(0, Math.min(36, num(p.d, MK)));
    const half = HB + (HT - HB) * d / HH, area = d * (HB + half) + (sunk ? load * 14 * 12 : 0);
    const surf = yb - h0 - area / iw, bot = sunk ? yb - 3 : surf + d, deck = bot - HH;
    let s = cupBack(x0, x1, yt, yb);
    s += seg(cx - 32, deck, cx - 32, deck - 20, INK, 2) + poly([[cx - 32, deck - 20], [cx - 20, deck - 15], [cx - 32, deck - 10]], '#aeb7c2', { sw: 1.6 });
    s += poly([[cx - HT, deck], [cx + HT, deck], [cx + HB, bot], [cx - HB, bot]], 'url(#g-l6-hull)');
    for (let j = 0; j < load; j++) { const bx = cx - 12 + j * 17; s += box(bx, deck - 12, 14, 12, { fill: '#cfd6df', r: 1, sw: 1.6 }) + seg(bx + 2, deck - 6, bx + 12, deck - 6, '#8d98a6', 1.2); }
    const my = bot - MK, mh = HB + (HT - HB) * MK / HH;
    s += water(x0, x1, surf, yb);
    if (p.mark) s += seg(cx - mh + 2, my, cx + mh - 2, my, '#7a3e12', 2.6); // 물 위에 덧그려 수면 아래에서도 또렷하게 보이게 한다
    if (sunk || d <= 0) s += seg(x0 + 4, surf, x1 - 4, surf, '#5a9fd0', 1.6);
    else s += seg(x0 + 4, surf, cx - half - 1, surf, '#5a9fd0', 1.6) + seg(cx + half + 1, surf, x1 - 4, surf, '#5a9fd0', 1.6);
    s += cupEdge(x0, x1, yt, yb);
    if (p.mark && p.markLabel) { const t = esc(p.markLabel); s += leader(cx + mh + 1, my, cx + mh + 14, my - 30) + T(cx + mh + 6, my - 38, t, { size: 14 }); }
    return svg(W, H, s, '물이 든 그릇과 배');
  };

  //   FIG.l6_bars  panels[{pose 'stand'|'lie', sub 0~1, label, sensor {value, hide} | false}] (1~3판, 판 하나의 폭 120, 높이 236).
  //   같은 긴 추(16 × 52)를 힘 센서에 매달아 세우거나 눕혀 물에 넣은 모습. sub는 잠긴 정도(1이면 완전히 잠김). 공용 tank와 그릇의 크기가 같다.
  FIG.l6_bars = p => {
    p = p && typeof p === 'object' ? p : {};
    let list = Array.isArray(p.panels) ? p.panels.filter(q => q && typeof q === 'object').slice(0, 3) : [];
    if (!list.length) list = [{ pose: 'stand', sub: 1 }];
    const PW = 120, GAP = 8, n = list.length, W = n * PW + (n - 1) * GAP, H = 236;
    const vw = 104, vh = 112, yb = H - 30, yt = yb - vh, iw = vw - 8, h0 = vh * 0.56, BL = 52, BT = 16;
    const head = FIG.parts && FIG.parts.sensorHead;
    let s = '';
    list.forEach((q, i) => {
      const cx = i * (PW + GAP) + PW / 2, x0 = cx - vw / 2, x1 = cx + vw / 2;
      const lie = q.pose === 'lie', bw = lie ? BL : BT, bh = lie ? BT : BL, sub = Math.max(0, Math.min(1, num(q.sub, 1)));
      const surf = yb - h0 - (BL * BT / iw) * sub;
      const top = sub >= 1 ? surf + 34 - bh / 2 : surf - (1 - sub) * bh - (sub === 0 ? 10 : 0); // 완전히 잠긴 추는 가운데가 수면에서 34 아래
      s += cupBack(x0, x1, yt, yb);
      const sen = q.sensor === false ? null : (q.sensor && typeof q.sensor === 'object' ? q.sensor : {});
      if (sen && head) s += head(cx, 4, sen.hide != null && sen.hide !== '' ? esc(String(sen.hide)) : typeof sen.value === 'number' && isFinite(sen.value) ? sen.value + ' N' : '');
      s += seg(cx, sen && head ? 54 : 6, cx, top - 3, INK, 1.6);
      s += box(cx - 3, top - 4, 6, 5, { fill: 'url(#g-metal)', r: 1, sw: 1.4 }) + box(cx - bw / 2, top, bw, bh, { fill: 'url(#g-metal)', r: 3 });
      s += lie ? seg(cx - bw / 2 + 8, top + 3, cx - bw / 2 + 8, top + bh - 3, '#8d98a6', 1.2) : seg(cx - bw / 2 + 3, top + 8, cx + bw / 2 - 3, top + 8, '#8d98a6', 1.2);
      s += water(x0, x1, surf, yb) + seg(x0 + 4, surf, x1 - 4, surf, '#5a9fd0', 1.6) + cupEdge(x0, x1, yt, yb);
      if (q.label) s += caption(cx, H - 12, esc(q.label));
    });
    return svg(W, H, s, '물이 든 그릇과 힘 센서에 매단 긴 추');
  };
})(FIG);

/* ====================== 레슨 7 힘과 운동 ====================== */
// 중1 Ⅴ 힘의 작용 · 레슨 7 힘과 운동 · 레슨 전용 그림
// FIG.l7_dots: 같은 시간 간격으로 나타낸 공의 위치 다섯(03, 13의 그림 보기 한 장, 170 × 120). 글자는 없다.
//   p.path 'line'(곧은 길) | 'curve'(처음부터 끝까지 고르게 휘는 길, 원의 일부)
//   p.gap  'same'(32.5씩) | 'wider'(16, 26, 38, 50) | 'narrower'(50, 38, 26, 16)
// 공용 track은 공의 반지름이 간격에 따라 달라지고, 'bend'의 앞쪽 30%가 곧아 작은 판에서 간격 차이가 잘 보이지 않는다. 그래서 따로 그렸다.
// 다섯 장 모두 공의 반지름(6), 공의 수(5), 길의 전체 길이(130), 처음 운동 방향(오른쪽), 선의 두께와 색이 같다. 간격은 길을 따라 잰 길이다(휜 길에서는 호의 길이).
// FIG.l7_duo: l7_dots 두 판을 나란히 놓고 판 이름을 단 것(20, 348 × 146).
//   p.panels [{path, gap, label}] 2개. 판 하나의 그림은 l7_dots와 똑같다.
// FIG.l7_push: 위에서 내려다본 공 하나와 공의 운동 방향(점선 화살표), 미는 방향 후보 화살표(17, 300 × 210).
//   p.cands [{deg, label}] 운동 방향(오른쪽)을 0도로 하여 시계 반대 방향으로 잰 각도. 후보 화살표는 모두 먹색, 같은 길이, 같은 굵기다.
// FIG.l7_route: 한 물체가 지나간 길을 세 구간으로 나누어 같은 시간 간격의 위치를 나타낸 것(23, 300 × 계산한 높이).
//   p.sections [{gaps: [간격…], turn: 도는 각도(0이면 곧은 길), label}] 구간의 경계는 공의 자리이고, 길을 가로지르는 짧은 선으로 나타낸다.
//   간격은 길을 따라 잰 길이(px)다. 구간의 이름은 길의 바깥쪽(휘는 쪽의 반대쪽)에 배지로 놓는다. 간격이나 길의 모양을 풀이하는 글자는 넣지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // l7_push의 공은 공용 그림(figs/common.js)의 그라데이션 g-ca-ball을 쓴다. 이 파일에서 새 그라데이션을 보태지 않는 까닭은 시범 문항 그림의 출력이 한 글자도 달라지지 않게 하려는 것이다.
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const ball = (x, y, R, dark) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${R}" fill="${dark ? '#6f8098' : '#e3e8ef'}" stroke="${INK}" stroke-width="1.8"/>` +
    `<circle cx="${r2(x - R * 0.3)}" cy="${r2(y - R * 0.3)}" r="${r2(R * 0.22)}" fill="#fff" opacity=".7"/>`;

  // l7_dots 한 판의 그림(170 × 120 안)
  const dotsBody = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 170, H = 120, R = 6, LEN = 130;
    const curve = p.path === 'curve';
    const GAPS = { same: [32.5, 32.5, 32.5, 32.5], wider: [16, 26, 38, 50], narrower: [50, 38, 26, 16] };
    const gaps = GAPS[p.gap] || GAPS.same;
    // 휜 길: 80도만큼 도는 원의 일부. 반지름은 전체 길이 130에서 계산한다(약 93).
    const TURN = 80 * Math.PI / 180, RAD = LEN / TURN;
    // 처음 위치. 곧은 길은 가로로 가운데, 휜 길은 그림 전체(점선 화살표 포함)가 캔버스 가운데에 오게 놓는다.
    const x0 = curve ? (W - RAD * Math.sin(TURN)) / 2 : (W - LEN) / 2;
    const y0 = curve ? 29 : 66;
    // 길을 따라 s만큼 간 자리
    const at = s => (curve ? [x0 + RAD * Math.sin(s / RAD), y0 + RAD * (1 - Math.cos(s / RAD))] : [x0 + s, y0]);
    let s = '';
    // 공이 지나간 길(옅은 가는 선, 다섯 장 모두 같은 모양으로 넣는다)
    const road = [];
    for (let i = 0; i <= 40; i++) road.push(at(LEN * i / 40));
    s += line2(road, '#c3cad4', 1.4);
    // 공 다섯 개. 처음 위치만 진하게 칠한다.
    let d = 0;
    const pos = [at(0)];
    gaps.forEach(g => { d += g; pos.push(at(d)); });
    pos.forEach((q, i) => {
      s += `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${R}" fill="${i === 0 ? '#6f8098' : '#e3e8ef'}" stroke="${INK}" stroke-width="1.8"/>`;
      s += `<circle cx="${r2(q[0] - R * 0.3)}" cy="${r2(q[1] - R * 0.3)}" r="${r2(R * 0.22)}" fill="#fff" opacity=".7"/>`;
    });
    // 처음에 움직이던 방향(점선 화살표, 처음 위치의 위쪽)
    s += arrow(x0 - 6, y0 - 17, x0 + 24, y0 - 17, { color: SUB, w: 2, head: 9, dash: '5 4' });
    return s;
  };

  FIG.l7_dots = p => svg(170, 120, dotsBody(p), '물체의 위치를 이어 나타낸 그림');

  FIG.l7_duo = p => {
    p = p && typeof p === 'object' ? p : {};
    let list = Array.isArray(p.panels) ? p.panels.filter(q => q && typeof q === 'object').slice(0, 2) : [];
    if (list.length < 2) list = [{ path: 'line', gap: 'narrower', label: '(가)' }, { path: 'curve', gap: 'same', label: '(나)' }];
    const PW = 170, GAP = 8, PH = 120, W = 2 * PW + GAP, H = PH + 26;
    let s = '';
    list.forEach((q, i) => {
      const x = i * (PW + GAP);
      s += box(x + 1, 1, PW - 2, PH - 2, { fill: '#fbfcfd', stroke: '#d5dbe3', sw: 1.2, r: 8 });
      s += K.move(x, 0, dotsBody(q));
      if (q.label) s += caption(x + PW / 2, H - 12, esc(q.label));
    });
    return svg(W, H, s, '물체의 위치를 이어 나타낸 그림 두 개');
  };

  FIG.l7_push = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 300, H = 210, cx = 150, cy = 108, R = 17, LEN = 60;
    let cands = Array.isArray(p.cands) ? p.cands.filter(c => c && typeof c === 'object' && isFinite(+c.deg)) : [];
    if (!cands.length) cands = [{ deg: 0, label: 'A' }, { deg: 45, label: 'B' }, { deg: 180, label: 'C' }, { deg: 270, label: 'D' }];
    let s = '';
    // 공의 운동 방향(왼쪽 위, 점선 화살표와 글자)
    s += T(78, 30, '공의 운동 방향', { size: 14, fill: SUB });
    s += arrow(42, 52, 114, 52, { color: SUB, w: 2, head: 9, dash: '5 4' });
    // 공
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g-ca-ball)" stroke="${INK}" stroke-width="2"/>`;
    // 후보 화살표(공의 가운데 점에서 시작)
    cands.forEach(c => {
      const a = (+c.deg) * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a);
      s += arrow(cx, cy, cx + ux * LEN, cy + uy * LEN, { color: INK, w: 2.4, head: 11 });
      if (c.label) s += badge(cx + ux * (LEN + 15), cy + uy * (LEN + 15), esc(c.label));
    });
    s += `<circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>`;
    return svg(W, H, s, '위에서 내려다본 공과 방향 후보 화살표');
  };

  FIG.l7_route = p => {
    p = p && typeof p === 'object' ? p : {};
    let secs = Array.isArray(p.sections) ? p.sections.filter(q => q && Array.isArray(q.gaps) && q.gaps.length) : [];
    if (!secs.length) secs = [{ gaps: [18, 26, 36, 46], turn: 0, label: 'A' }, { gaps: [46, 46, 46], turn: 90, label: 'B' }, { gaps: [42, 32, 24, 17], turn: 80, label: 'C' }];
    const R = 6, W = 300;
    // 길을 처음 위치 (0, 0), 처음 방향 오른쪽으로 두고 따라간다. 휘는 쪽은 화면 아래쪽(시계 방향)이다.
    let x = 0, y = 0, ang = 0;
    const road = [[0, 0]], balls = [[0, 0]], ticks = [], labs = [];
    const step = (len, rad) => { // 길이 len만큼 나아간다. rad는 원의 반지름(0이면 곧은 길)
      if (!rad) { x += Math.cos(ang) * len; y += Math.sin(ang) * len; return; }
      const cxx = x - Math.sin(ang) * rad, cyy = y + Math.cos(ang) * rad, da = len / rad;
      ang += da; x = cxx + Math.sin(ang) * rad; y = cyy - Math.cos(ang) * rad;
    };
    secs.forEach((q, k) => {
      const len = q.gaps.reduce((a, b) => a + b, 0), turn = (+q.turn || 0) * Math.PI / 180, rad = turn ? len / turn : 0;
      if (k > 0) ticks.push([x, y, ang]);
      // 구간 가운데의 바깥쪽에 이름 배지를 놓을 자리
      const sx = x, sy = y, sa = ang;
      step(len / 2, rad); labs.push([x + Math.sin(ang) * 23, y - Math.cos(ang) * 23, q.label]);
      x = sx; y = sy; ang = sa;
      // 길(옅은 선)
      for (let i = 1; i <= 24; i++) { step(len / 24, rad); road.push([x, y]); }
      x = sx; y = sy; ang = sa;
      q.gaps.forEach(g => { step(g, rad); balls.push([x, y]); });
    });
    // 캔버스 가운데에 놓는다
    const xs = road.map(q => q[0]), ys = road.map(q => q[1]);
    const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
    const mT = 40, mB = 18, H = Math.ceil(by1 - by0 + mT + mB);
    const ox = (W - (bx1 - bx0)) / 2 - bx0, oy = mT - by0;
    let s = '';
    s += line2(road.map(q => [q[0] + ox, q[1] + oy]), '#c3cad4', 1.4);
    ticks.forEach(t => { const nx = -Math.sin(t[2]) * 15, ny = Math.cos(t[2]) * 15; s += `<line x1="${r2(t[0] + ox - nx)}" y1="${r2(t[1] + oy - ny)}" x2="${r2(t[0] + ox + nx)}" y2="${r2(t[1] + oy + ny)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`; });
    balls.forEach((q, i) => { s += ball(q[0] + ox, q[1] + oy, R, i === 0); });
    labs.forEach(l => { if (l[2]) s += badge(l[0] + ox, l[1] + oy, esc(l[2])); });
    // 처음에 움직이던 방향(점선 화살표, 처음 위치의 위쪽)
    s += arrow(ox - 6, oy - 17, ox + 24, oy - 17, { color: SUB, w: 2, head: 9, dash: '5 4' });
    return svg(W, H, s, '한 물체의 위치를 이어 나타낸 그림');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u5Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u5OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u5Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
