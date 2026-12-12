// @ts-nocheck
// 중2 Ⅰ 물질의 특성 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고, 눈금과 값, 곡선의 점, 층의 차례, 이름표는 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(묶음 a와 b: 눈금실린더, 저울, 층을 이룬 액체, 용해도 곡선, 가열 곡선, 분별 깔때기, 증류 장치 등),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l9_…)이다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g2u1(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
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

/* ====================== 여러 레슨이 함께 쓰는 그림(묶음 a와 b) ====================== */
// 공용 그림. 두 묶음(common-a.js, common-b.js)을 이어 붙인 파일이다. 쓰는 법은 figs/COMMON.md.
// ===== 묶음 a (figs/common-a.js) =====
// 중2 Ⅰ 물질의 특성 · 공용 그림 묶음 a. FIG.이름 = p => svg문자열 꼴이다. 쓰는 법은 figs/COMMON-a.md, 견본은 tools/common-samples-a.json.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 난수는 쓰지 않는다.
//   FIG.mvgraph  xmax, xstep, ymax, ystep, xlabel, ylabel, swap, pts[{v, m, name}], lines[{d, name, dash}], guides, nums, small
//   FIG.mcyl     max, major, minor, panels[{level, solid, cap}], string, link, eye, showValue, small
//   FIG.layers   vessel, layers[{name, tint, h}](아래층부터, 받은 차례대로 그린다), objs[{name, at, shape}], names, side, cap, small
//   FIG.solcurve tmax, tstep, smax, sstep, curves[{name, pts, preset}], marks[{t, s, name}], guides[{t, s}], yextra, names, ylabel, small
//   FIG.beaker   panels[{tint, solid, crystal, temp, bath, bathName, heat, rod, dots, cap}], links, small
// 색의 약속: 액체의 채움 색 번호 0~4는 층을 가르는 데만 쓴다(밀도, 온도와 관계없다). 그래프의 점은 모두 먹색이다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, leader, caption, badge, move } = K;
  const TINT = ['#d6e9fa', '#fbf0c4', '#d9f0dc', '#fbdde6', '#e6e9ee'];
  const COL = [K.BLUE, K.RED, K.GREEN, K.ORANGE, K.PURPLE];
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => String(+(+v).toFixed(4));
  const tint = i => TINT[clamp(Math.round(num(i, 0)), 0, 4)];
  const tw = (s, size) => { let w = 0; for (const ch of String(s == null ? '' : s)) w += ch.codePointAt(0) > 0x2E7F || ch === '℃' ? 1 : ch === ' ' ? 0.3 : /[().,]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.7 : 0.58; return w * (size || 14); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}" rx="${o.r || 0}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  const circ = (x, y, r, o = {}) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  const pl = (pts, c, w, dash) => `<polyline points="${pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const ticks = (max, st) => { const o = []; for (let i = 0; i * st <= max + 1e-9 && i < 60; i++) o.push(+(i * st).toFixed(6)); return o; };
  const every = (px, need) => { for (const k of [1, 2, 4, 5, 10]) if (k * px >= need) return k; return 20; };
  const SOLID = '#b9c2cf';
  const name1 = (x, y, t) => ([...t].length === 1 && !/[㉠-㉻]/.test(t) ? badge(x, y, t, { r: 10 }) : T(x, y, t, { size: 14, weight: 700 }));

  // 축과 눈금선. 눈금선은 모든 눈금 값에 긋고, 숫자는 겹치면 건너뛴다. 0은 원점에 한 번만 쓴다.
  function axes(o) {
    const W = o.W, H = o.H, F = 14, xt = ticks(o.xmax, o.xstep), yt = ticks(o.ymax, o.ystep), ex = arr(o.yextra).filter(v => v > 0 && v <= o.ymax);
    const ml = o.nums ? Math.max(...yt.concat(ex).map(v => tw(fmt(v), F))) + 11 : 12, mr = Math.max(14, o.mr || 0), mt = 30, mb = (o.nums ? 19 : 4) + 21;
    const x0 = ml, xR = W - mr, y0 = H - mb, yT = mt, sx = v => x0 + v / o.xmax * (xR - x0), sy = v => y0 - v / o.ymax * (y0 - yT);
    let s = rect(x0, yT, xR - x0, y0 - yT, { fill: '#fff', stroke: SUB, sw: 1 });
    xt.forEach(v => { if (v > 0) s += seg(sx(v), y0, sx(v), yT, '#d5dce5', 1); });
    yt.forEach(v => { if (v > 0) s += seg(x0, sy(v), xR, sy(v), '#d5dce5', 1); });
    s += seg(x0, yT, x0, y0, INK, 2) + seg(x0, y0, xR, y0, INK, 2);
    if (o.nums) {
      const kx = every((xR - x0) / Math.max(1, xt.length - 1), Math.max(...xt.map(v => tw(fmt(v), F))) + 6), ky = every((y0 - yT) / Math.max(1, yt.length - 1), 16);
      xt.forEach((v, i) => { if (i && i % kx === 0) s += T(sx(v), y0 + 12, fmt(v), { size: F }); });
      yt.forEach((v, i) => { if (i && i % ky === 0 && !ex.some(e => Math.abs(sy(e) - sy(v)) < 14 && e !== v)) s += T(x0 - 6, sy(v), fmt(v), { size: F, anchor: 'end' }); });
      ex.forEach(v => { s += seg(x0 - 4, sy(v), x0, sy(v), INK, 1.5) + T(x0 - 6, sy(v), fmt(v), { size: F, anchor: 'end' }); });
      s += T(x0 - 6, y0 + 11, '0', { size: F, anchor: 'end' });
    }
    s += T(3, 12, o.yl, { size: F, anchor: 'start' }) + T(W - 3, H - 11, o.xl, { size: F, anchor: 'end' });
    return { s, sx, sy, x0, xR, y0, yT };
  }
  const step = (v, max, d) => { const s = num(v, d); return s > 0 && max / s <= 16 ? s : max / 5; };

  // ■ 1. 질량과 부피 그래프
  FIG.mvgraph = p => {
    p = obj(p);
    const small = !!p.small, sw = !!p.swap, W = small ? 168 : 340, H = small ? 160 : 240;
    const xmax = Math.max(1e-6, num(p.xmax, 50)), ymax = Math.max(1e-6, num(p.ymax, 60));
    const pts = (Array.isArray(p.pts) ? p.pts : [{ v: 10, m: 30, name: 'A' }, { v: 20, m: 20, name: 'B' }, { v: 30, m: 30, name: 'C' }]).filter(q => q && isFinite(num(q.v, NaN)) && isFinite(num(q.m, NaN))).slice(0, 6);
    const lines = arr(p.lines).filter(q => q && num(q.d, 0) > 0).slice(0, 3);
    const dx = sw ? '질량(g)' : '부피(cm³)', dy = sw ? '부피(cm³)' : '질량(g)';
    const A = axes({ W, H, xmax, ymax, xstep: step(p.xstep, xmax, 10), ystep: step(p.ystep, ymax, 10), nums: p.nums !== false, xl: p.xlabel == null ? dx : esc(p.xlabel), yl: p.ylabel == null ? dy : esc(p.ylabel) });
    let s = A.s;
    // 직선: 화면의 기울기 k(세로 값 = k × 가로 값). swap이면 부피 = 질량 ÷ d
    const ks = lines.map(q => (sw ? 1 / q.d : q.d));
    lines.forEach((q, i) => {
      const k = ks[i], xe = Math.min(xmax, ymax / k), ye = k * xe;
      s += pl([[A.sx(0), A.sy(0)], [A.sx(xe), A.sy(ye)]], INK, 2.6, q.dash ? '6 4' : '');
      const nm = esc(q.name); if (nm) { const top = ye >= ymax - 1e-9; s += T(top ? A.sx(xe) + 6 : A.sx(xe) - 6, top ? A.sy(ye) + 11 : A.sy(ye) - 11, nm, { size: 14, weight: 700, anchor: top ? 'start' : 'end' }); }
    });
    const P = pts.map(q => ({ x: A.sx(sw ? +q.m : +q.v), y: A.sy(sw ? +q.v : +q.m), name: esc(q.name), raw: q }));
    const g = p.guides;
    P.forEach(c => { if (g === true || (Array.isArray(g) && g.includes(c.raw.name))) s += seg(c.x, c.y, c.x, A.y0, SUB, 1.3, '4 3') + seg(c.x, c.y, A.x0, c.y, SUB, 1.3, '4 3'); });
    P.forEach((c, i) => {
      s += circ(c.x, c.y, 4.5, { fill: INK, sw: 1 });
      if (!c.name) return;
      const hit = (x, y) => P.some((d, j) => j !== i && Math.hypot(d.x - x, d.y - y) < 15) || ks.some(k => { const ly = A.sy(k * (x - A.x0) / (A.xR - A.x0) * xmax); return Math.abs(ly - y) < 10; }) || x > A.xR + 4;
      const rx = c.x + 11, ry = c.y - 12, left = hit(rx, ry) && c.x - 11 > A.x0 + 6;
      s += T(left ? c.x - 11 : rx, ry, c.name, { size: 15, weight: 700 });
    });
    return svg(W, H, s, esc(p.label) || '질량과 부피 그래프');
  };

  // ■ 2. 눈금실린더. 0 눈금은 바닥 안쪽 면, 오목한 수면의 가장 낮은 곳이 level 눈금선에 온다.
  FIG.mcyl = p => {
    p = obj(p);
    const small = !!p.small, max = num(p.max, 50) > 0 ? num(p.max, 50) : 50, SH = 200, yZ = 222, cw = 46;
    let minor = num(p.minor, 2); if (!(minor > 0) || minor * SH / max < 3.9) minor = max / 50;
    let major = num(p.major, 10); if (!(major >= minor)) major = minor * 5;
    let list = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, small ? 1 : 2);
    if (!list.length) list = small ? [{ level: 20 }] : [{ level: 20, cap: '(가)' }, { level: 30, solid: 'block', cap: '(나)' }];
    const sy = v => yZ - v / max * SH, eye = ['level', 'above', 'below'].includes(p.eye) ? p.eye : '';
    const lv = list.map(q => clamp(num(q.level, 20), minor, max)), base = Math.min(...lv);
    const numW = tw(fmt(max), 14) + 8, PW = numW + cw + (eye ? 66 : p.showValue ? tw(fmt(max) + ' mL', 14) + 10 : 14), gap = list.length > 1 ? 34 : 0;
    const anyCap = list.some(q => esc(q.cap));
    let s = '';
    list.forEach((q, i) => {
      const ox = 4 + i * (PW + gap), xl = ox + numW, xr = xl + cw, yL = sy(lv[i]), cx = (xl + xr) / 2;
      // 물
      s += path(`M${r2(xl)},${r2(yL - 2)} Q${r2(cx)},${r2(yL + 2)} ${r2(xr)},${r2(yL - 2)} L${r2(xr)},${yZ} L${r2(xl)},${yZ} Z`, { fill: TINT[0], stroke: 'none', sw: 0 });
      // 고체: 부피 차가 클수록 크게, 수면 아래에 잠기고 바닥에 닿는다
      const sh = ['block', 'ball', 'lump', 'half'].includes(q.solid) ? q.solid : '';
      if (sh) {
        const dv = lv[i] > base ? lv[i] - base : max / 5, hgt = yZ - yL - 6;
        const a = clamp(Math.sqrt(dv / max) * 62, 12, Math.max(12, Math.min(36, sh === 'half' ? 36 : hgt))), ah = sh === 'lump' ? Math.max(a, Math.min(a * 1.6, hgt)) : a, yb = sh === 'half' ? yL + a / 2 : yZ - 1.5, yt = yb - ah;
        if (p.string || sh === 'half') s += seg(cx, yt, cx, 6, '#7a8494', 1.3);
        s += sh === 'ball' ? circ(cx, yb - a / 2, a / 2, { fill: SOLID }) : sh === 'block' ? rect(cx - a / 2, yt, a, a, { fill: SOLID, r: 2 })
          : path(`M${r2(cx - a * 0.5)},${r2(yb)} L${r2(cx - a * 0.55)},${r2(yb - ah * 0.55)} L${r2(cx - a * 0.15)},${r2(yt)} L${r2(cx + a * 0.4)},${r2(yt + ah * 0.2)} L${r2(cx + a * 0.55)},${r2(yb - ah * 0.3)} L${r2(cx + a * 0.35)},${r2(yb)} Z`, { fill: SOLID });
      }
      // 수면, 눈금, 몸통
      s += path(`M${r2(xl)},${r2(yL - 2)} Q${r2(cx)},${r2(yL + 2)} ${r2(xr)},${r2(yL - 2)}`, { stroke: '#3d6fa8', sw: 1.8 });
      for (let k = 1; k * minor <= max + 1e-9; k++) { const v = k * minor, M = Math.abs(v / major - Math.round(v / major)) < 1e-6; s += seg(xl + 1, sy(v), xl + (M ? 17 : 9), sy(v), INK, M ? 1.5 : 1); if (M) s += T(xl - 5, sy(v), fmt(v), { size: 14, anchor: 'end' }); }
      s += path(`M${r2(xl - 3)},10 L${r2(xl)},13 L${r2(xl)},${yZ} L${r2(xr)},${yZ} L${r2(xr)},13 L${r2(xr + 5)},8`) + rect(xl - 9, yZ + 1, cw + 18, 7, { fill: '#e9eef4', r: 3 });
      if (p.showValue) s += T(xr + 6, yL, fmt(lv[i]) + ' mL', { size: 14, anchor: 'start' });
      if (eye) { // 눈높이 선과 눈 기호
        const ex = xr + 46, ey = eye === 'level' ? yL : eye === 'above' ? Math.max(20, yL - 34) : Math.min(yZ - 4, yL + 34);
        s += seg(cx, yL, ex - 13, ey, K.RED, 1.5, '5 3') + `<ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="11" ry="6.5" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + circ(ex - 3, ey, 3.2, { fill: INK, sw: 0 });
      }
      if (esc(q.cap)) s += caption(cx, yZ + 21, esc(q.cap));
      if (i === 0 && list.length > 1 && p.link !== false) s += arrow(ox + PW + 4, 120, ox + PW + gap - 6, 120, { w: 2.4 });
    });
    return svg(Math.ceil(8 + list.length * PW + gap), yZ + (anyCap ? 32 : 12), s, esc(p.label) || '눈금실린더');
  };

  // ■ 3. 그릇 속 액체의 층과 고체. 층은 받은 차례대로(첫 번째가 맨 아래) 그린다. 밀도로 줄 세우지 않는다.
  FIG.layers = p => {
    p = obj(p);
    const small = !!p.small, ves = ['cup', 'beaker', 'tube'].includes(p.vessel) ? p.vessel : 'cup';
    const vw = ves === 'tube' ? (small ? 44 : 60) : small ? 84 : 128, yR = 10, yB = small ? 128 : 200, hw = vw / 2, hb = ves === 'cup' ? hw * 0.8 : hw, ry = ves === 'tube' ? 14 : 0;
    let L = arr(p.layers).filter(q => q && typeof q === 'object').slice(0, 4);
    if (!L.length) L = [{ name: 'B', tint: 0, h: 1 }, { name: 'A', tint: 1, h: 1 }];
    const hs = L.map(q => Math.max(0.1, num(q.h, 1))), tot = hs.reduce((a, b) => a + b, 0), yS = yR + (yB - yR) * 0.22;
    const ys = [yB]; hs.forEach(h => ys.push(ys[ys.length - 1] - h / tot * (yB - yS))); // ys[k]: 아래에서 k번째 경계(ys[0] 바닥, 마지막이 수면)
    const half = y => hw - (hw - hb) * (y - yR) / (yB - yR);
    const shape = ves === 'tube' ? `M${-hw},${yR} L${-hw},${yB - ry} A${hw},${ry} 0 0 0 ${hw},${yB - ry} L${hw},${yR}` : `M${-hw},${yR} L${-hb},${yB} L${hb},${yB} L${hw},${yR}`;
    const id = `g-layers-${ves}${small ? 's' : ''}`;
    let v = `<clipPath id="${id}"><path d="${shape} Z"/></clipPath><g clip-path="url(#${id})">`;
    L.forEach((q, i) => { v += `<rect x="${-hw}" y="${r2(ys[i + 1])}" width="${vw}" height="${r2(ys[i] - ys[i + 1] + 0.5)}" fill="${tint(q.tint == null ? i : q.tint)}"/>`; });
    v += '</g>';
    for (let i = 1; i < ys.length; i++) v += seg(-half(ys[i]) + 1, ys[i], half(ys[i]) - 1, ys[i], i === ys.length - 1 ? '#3d6fa8' : '#6b7a90', 1.5);
    // 고체: 옆으로 나란히 놓는다
    const O = arr(p.objs).filter(q => q && typeof q === 'object').slice(0, 4), n = O.length, span = hb - 3, r = clamp(span * 0.8 / Math.max(1, n), 6, small ? 9 : 12);
    O.forEach((q, i) => {
      const x = -span + (2 * i + 1) * span / n, at = String(q.at || 'bottom'), m = /^(b|in)(\d)$/.exec(at), k = m ? clamp(+m[2], 0, L.length - 1) : 0;
      const drop = ry ? ry * (1 - Math.sqrt(Math.max(0, 1 - (Math.abs(x) + r * 0.6) ** 2 / (hw * hw)))) : 0;
      const y = at === 'top' ? yS + r * 0.3 : m && m[1] === 'b' ? ys[Math.min(k + 1, L.length)] + (k + 1 >= L.length ? r * 0.3 : 0) : m ? (ys[k] + ys[k + 1]) / 2 : yB - r - 1.5 - drop;
      v += q.shape === 'cube' ? rect(x - r, y - r, 2 * r, 2 * r, { fill: SOLID, r: 2 }) : q.shape === 'chip' ? rect(x - r, y - r * 0.55, 2 * r, r * 1.1, { fill: SOLID, r: 2 }) : circ(x, y, r, { fill: SOLID });
      const nm = esc(q.name); if (nm) v += name1(x, y - (q.shape === 'chip' ? r * 0.55 : r) - 12, nm);
    });
    v += path(shape, { sw: 2.2 }) + (ves === 'tube' ? '' : seg(-hw - 4, yR, -hw, yR, INK, 2.2) + seg(hw, yR, hw + 4, yR, INK, 2.2));
    // 층 이름표: 그릇 바깥, 지시선으로 층의 가운데를 가리킨다
    const show = p.names !== false && L.some(q => esc(q.name)), left = p.side === 'left', LW = show ? Math.max(...L.map(q => tw(esc(q.name), 14))) + 16 : 0;
    const W = Math.min(small ? 170 : 380, Math.ceil(vw + LW + 16)), cx = left ? W - 8 - hw : 8 + hw;
    let s = move(cx, 0, v), prev = 1e9;
    if (show) L.forEach((q, i) => {
      const nm = esc(q.name); if (!nm) return;
      const yc = (ys[i] + ys[i + 1]) / 2, yl = Math.min(yc, prev - 17), ex = half(yc) - 5; prev = yl;
      s += left ? leader(cx - hw - 6, yl, cx - ex, yc) + T(cx - hw - 9, yl, nm, { size: 14, anchor: 'end' }) : leader(cx + hw + 6, yl, cx + ex, yc) + T(cx + hw + 9, yl, nm, { size: 14, anchor: 'start' });
    });
    const cap = esc(p.cap); if (cap) s += caption(cx, yB + 19, cap);
    return svg(W, yB + (cap ? 32 : 10), s, esc(p.label) || '그릇 속 액체의 층');
  };

  // ■ 4. 용해도 곡선. 곡선은 준 점을 정확히 지나고 점 사이에서 오르내림이 뒤집히지 않는다(단조 보간).
  const PRE = {
    KNO3: ['질산 칼륨', [[0, 13], [20, 32], [40, 63], [60, 110], [80, 169]]], NaNO3: ['질산 나트륨', [[0, 73], [20, 88], [40, 104], [60, 124], [80, 148]]],
    NaCl: ['염화 나트륨', [[0, 36], [20, 36], [40, 36.5], [60, 37], [80, 38], [100, 39]]], CuSO4: ['황산 구리(Ⅱ)', [[0, 14], [20, 20], [40, 29], [60, 40], [80, 55], [100, 75]]],
    H3BO3: ['붕산', [[0, 3], [20, 5], [40, 9], [60, 15], [80, 24], [100, 38]]],
  };
  function mono(P) { // Fritsch-Carlson 기울기
    const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], t = a * a + b * b; if (t > 9) { const k = 3 / Math.sqrt(t); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
    const out = [];
    for (let i = 0; i < n - 1; i++) for (let j = i ? 1 : 0; j <= 12; j++) { const h = P[i + 1][0] - P[i][0], u = j / 12, u2 = u * u, u3 = u2 * u; out.push([P[i][0] + h * u, (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * P[i + 1][1] + (u3 - u2) * h * m[i + 1]]); }
    return out;
  }
  FIG.solcurve = p => {
    p = obj(p);
    const small = !!p.small, tmax = Math.max(1, num(p.tmax, 80)), smax = Math.max(1, num(p.smax, 120));
    let C = arr(p.curves).filter(q => q && typeof q === 'object').slice(0, 5);
    if (!C.length) C = [{ name: '고체 A', pts: [[0, 20], [20, 40], [40, 70], [60, 110], [64, 120]] }, { name: '고체 B', pts: [[0, 30], [20, 34], [40, 38], [60, 42], [80, 46]] }];
    C = C.map(q => { const pre = PRE[q.preset]; const pts = (Array.isArray(q.pts) ? q.pts : pre ? pre[1] : []).filter(a => Array.isArray(a) && isFinite(num(a[0], NaN)) && isFinite(num(a[1], NaN))).map(a => [+a[0], +a[1]]).sort((a, b) => a[0] - b[0]).filter((a, i, A) => !i || a[0] > A[i - 1][0]); return { name: esc(q.name == null && pre ? pre[0] : q.name), pts }; }).filter(c => c.pts.length >= 2);
    const show = p.names !== false && C.some(c => c.name), LW = show ? Math.max(...C.map(c => tw(c.name, 14))) + 12 : 0;
    const W = small ? 170 : 360, H = small ? 170 : 250;
    const A = axes({ W, H, xmax: tmax, ymax: smax, xstep: step(p.tstep, tmax, 20), ystep: step(p.sstep, smax, 20), nums: true, yextra: p.yextra, mr: Math.min(LW, small ? 52 : 110), xl: '온도(℃)', yl: p.ylabel == null ? '용해도(g/물 100 g)' : esc(p.ylabel) });
    let s = A.s; const labs = [];
    arr(p.guides).slice(0, 4).forEach(g => { const t = num(obj(g).t, NaN), v = num(obj(g).s, NaN); if (!isFinite(t)) return; s += isFinite(v) ? seg(A.sx(t), A.sy(v), A.sx(t), A.y0, SUB, 1.3, '4 3') + seg(A.sx(t), A.sy(v), A.x0, A.sy(v), SUB, 1.3, '4 3') : seg(A.sx(t), A.y0, A.sx(t), A.yT, SUB, 1.3, '4 3'); });
    C.forEach((c, i) => { // 틀을 넘는 부분은 틀에서 자른다
      const raw = mono(c.pts), out = [];
      for (let j = 0; j < raw.length; j++) {
        const [t, v] = raw[j]; if (t > tmax + 1e-9) { if (j) { const a = raw[j - 1], u = (tmax - a[0]) / (t - a[0]); out.push([tmax, a[1] + (v - a[1]) * u]); } break; }
        if (v > smax) { if (j && raw[j - 1][1] <= smax) { const a = raw[j - 1], u = (smax - a[1]) / (v - a[1]); out.push([a[0] + (t - a[0]) * u, smax]); } break; }
        out.push([t, v]);
      }
      if (out.length < 2) return;
      s += pl(out.map(q => [A.sx(q[0]), A.sy(Math.max(0, q[1]))]), COL[i], 2.6);
      const e = out[out.length - 1]; labs.push({ name: c.name, x: A.sx(e[0]), y: A.sy(e[1]) });
    });
    if (show) { // 이름표: 곡선의 끝 오른쪽, 겹치면 위아래로 벌리고 지시선을 단다
      labs.sort((a, b) => a.y - b.y); let prev = -1e9;
      labs.forEach(l => { const y = Math.max(l.y, prev + 17, A.yT + 2); prev = y; if (!l.name) return; const tx = Math.min(l.x + 9, W - 3 - tw(l.name, 14)); if (Math.abs(y - l.y) > 6 || tx > l.x + 9.5) s += leader(l.x + 2, l.y, tx - 2, y); s += T(tx, y, l.name, { size: 14, anchor: 'start' }); });
    }
    arr(p.marks).slice(0, 4).forEach(m => { const t = num(obj(m).t, NaN), v = num(obj(m).s, NaN); if (!isFinite(t) || !isFinite(v)) return; const x = A.sx(t), y = A.sy(v); s += circ(x, y, 4.5, { fill: INK, sw: 1 }); if (esc(m.name)) s += T(x + 11, y + 13, esc(m.name), { size: 15, weight: 700 }); });
    return svg(W, H, s, esc(p.label) || '용해도 곡선');
  };

  // ■ 5. 용질을 녹인 비커. 남은 용질은 가루 더미, 식혀서 생긴 결정은 모난 알갱이다.
  const DOTS = [[-22, 30], [14, 22], [-6, 52], [26, 46], [-28, 62], [8, 70], [-14, 14], [28, 16], [20, 64], [-2, 34], [-30, 44], [0, 12]];
  const CRY = [[-24, 0], [-8, 1], [10, 0], [25, 1], [-16, -9], [2, -8], [18, -9], [-6, -17], [9, -17]];
  FIG.beaker = p => {
    p = obj(p);
    const small = !!p.small;
    let list = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, small ? 1 : 3);
    if (!list.length) list = [{ solid: 1 }];
    const n = list.length, bw = 84, bh = 92, PW = 116, gap = n === 3 ? 12 : n === 2 ? 44 : 0;
    const anyT = list.some(q => esc(q.temp)), anyLow = list.some(q => q.bath === 'ice' || q.bath === 'warm' || q.heat), anyCap = list.some(q => esc(q.cap));
    const yT = anyT ? 28 : 12, yB = yT + bh, yW = yT + 22, lowH = anyLow ? 34 : 6;
    let s = '';
    list.forEach((q, i) => {
      const cx = 4 + i * (PW + gap) + PW / 2, xl = cx - bw / 2, bath = q.bath === 'ice' || q.bath === 'warm' ? q.bath : '';
      if (bath) { // 담근 그릇: 물빛은 온도와 관계없이 같다
        const tx = cx - PW / 2 + 3, ty = yB - 44, tw2 = PW - 6;
        s += rect(tx, ty + 8, tw2, 44, { fill: '#e4f1fb', stroke: 'none', sw: 0 }) + path(`M${r2(tx)},${ty} L${r2(tx)},${yB + 8} L${r2(tx + tw2)},${yB + 8} L${r2(tx + tw2)},${ty}`) + seg(tx + 1, ty + 8, tx + tw2 - 1, ty + 8, '#3d6fa8', 1.4);
        if (bath === 'ice') [[tx + 4, ty + 4], [tx + tw2 - 13, ty + 5], [tx + 3, ty + 24], [tx + tw2 - 12, ty + 27]].forEach(c => { s += rect(c[0], c[1], 9, 9, { fill: '#fff', sw: 1.4, r: 2 }); });
        const bn = q.bathName == null ? (bath === 'ice' ? '얼음' : '') : esc(q.bathName); if (bn) s += T(cx, yB + 21, bn, { size: 14 });
      } else if (q.heat) s += rect(cx - 50, yB + 4, 100, 14, { fill: '#d5dbe3', r: 4 }) + rect(cx - 42, yB + 18, 84, 9, { fill: '#9aa6b6', r: 2 }) + circ(cx + 30, yB + 22.5, 2.5, { fill: '#fff', sw: 1.2 });
      s += rect(xl + 1, yW, bw - 2, yB - yW - 1, { fill: tint(q.tint), stroke: 'none', sw: 0 });
      const sol = clamp(Math.round(num(q.solid, 0)), 0, 3), cr = sol ? 0 : clamp(Math.round(num(q.crystal, 0)), 0, 3);
      if (sol) { const h = 4 + sol * 5, w = 20 + sol * 6; s += path(`M${r2(cx - w)},${yB - 2} Q${r2(cx - w * 0.4)},${r2(yB - 2 - h * 1.6)} ${r2(cx + w * 0.2)},${r2(yB - 2 - h * 0.8)} Q${r2(cx + w * 0.7)},${r2(yB - 2 - h * 0.9)} ${r2(cx + w)},${yB - 2} Z`, { fill: '#eceef2', sw: 1.6 }); for (let k = 0; k < 3 + sol * 2; k++) { const fx = (k + 0.5) / (3 + sol * 2), gx = cx - w * 0.5 + fx * w * 0.9, gy = yB - 4 - ((k % 2) + 0.6) * h * 0.28; s += `<circle cx="${r2(gx)}" cy="${r2(gy)}" r="1.3" fill="${SUB}"/>`; } }
      CRY.slice(0, cr * 3).forEach(c => { const x = cx + c[0], y = yB - 8 + c[1]; s += path(`M${r2(x)},${r2(y - 6)} L${r2(x + 6)},${r2(y)} L${r2(x)},${r2(y + 6)} L${r2(x - 6)},${r2(y)} Z`, { fill: '#fff', sw: 1.4 }); });
      DOTS.slice(0, clamp(Math.round(num(q.dots, 0)), 0, 12)).forEach(c => { s += circ(cx + c[0], yW + 2 + c[1] * 0.78, 4, { fill: '#8494a9', stroke: '#526177', sw: 1.2 }); });
      if (q.rod) s += `<line x1="${r2(cx + 34)}" y1="${yT - 10}" x2="${r2(cx + 8)}" y2="${yB - 26}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><line x1="${r2(cx + 34)}" y1="${yT - 10}" x2="${r2(cx + 8)}" y2="${yB - 26}" stroke="#eef6fc" stroke-width="2.2" stroke-linecap="round"/>`;
      s += seg(xl + 1, yW, xl + bw - 1, yW, '#3d6fa8', 1.5) + path(`M${r2(xl - 5)},${yT - 2} L${r2(xl)},${yT + 2} L${r2(xl)},${yB - 5} Q${r2(xl)},${yB} ${r2(xl + 5)},${yB} L${r2(xl + bw - 5)},${yB} Q${r2(xl + bw)},${yB} ${r2(xl + bw)},${yB - 5} L${r2(xl + bw)},${yT}`, { sw: 2.2 });
      if (esc(q.temp)) s += T(cx - (q.rod ? 8 : 0), 11, esc(q.temp), { size: 14 });
      if (esc(q.cap)) s += caption(cx, yB + lowH + 13, esc(q.cap));
      if (i < n - 1) { const ax = cx + PW / 2 + 2, lk = esc(arr(p.links)[i]); s += arrow(ax, yT + 44, ax + gap - 4, yT + 44, { w: 2.4, head: n === 3 ? 8 : 11 }); if (lk) s += T(ax + gap / 2 - 2, yT + 28, lk, { size: 14 }); }
    });
    return svg(8 + n * PW + (n - 1) * gap, yB + lowH + (anyCap ? 26 : 2), s, esc(p.label) || '비커');
  };
})(FIG);

// ===== 묶음 b (figs/common-b.js) =====
// 중2 Ⅰ 물질의 특성 · 여러 레슨이 함께 쓰는 그림, 묶음 b. FIG.이름 = p => svg문자열 꼴이다.
// 쓰는 법과 조심할 것은 figs/COMMON-b.md, 견본 인자는 tools/common-samples-b.json.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 모르는 값은 기본값으로 그린다. 난수는 쓰지 않는다.
//
//   FIG.heatcurve  가열 곡선: xmax, xstep, xnums, ymin, ymax, ystep, yticks, grid, curves[{name, start, flats[{temp, from, to, rise}], end, dash}], zones[{from, to, name}], names, xlabel, ylabel, small
//   FIG.sepfunnel  분별 깔때기: upper{name, tint}, lower{name, tint}, ratio, stopper, cock, stream, beaker{tint, name}, pour, parts, names, stand, cap, small
//   FIG.distill    증류 장치: liquid{name, tint}, sensor, chips, tubeEnd, ice, collected, spares, heat, parts, marks, small
//   FIG.fizz       기체의 용해도 실험: mode, baths[{name, temp, ice, tubes[{name, cap, bubbles}]}], syringes[{name, pull, bubbles, arrow}], liquidName, small
//
// 색의 약속: 액체의 채움은 옅은 색 다섯(0 파랑, 1 노랑, 2 초록, 3 분홍, 4 회색)이고 밀도, 온도와 관계가 없다.
// 곡선의 색은 받은 차례대로 다르게 칠한다. 물은 온도와 상관없이 같은 물빛이다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  const COL = [K.BLUE, K.RED, K.GREEN, K.ORANGE, K.PURPLE];
  const TF = ['#d6eaf8', '#fbf0c4', '#d8efd9', '#f9dbe3', '#e6e9ee'], TS = ['#7fb9e6', '#dcc35a', '#86c78e', '#e79ab0', '#aab3c0'];
  const WATER = '#dcedf9', GLASS = '#f8fbfe';
  K.addDefs('<linearGradient id="g-distill-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#b9c2ce"/></linearGradient>');

  // ───────── 작은 도구 ─────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const lab = v => String(+(+v).toFixed(4)).replace('-', '−');
  const tint = (o, d) => clamp(Math.round(num(obj(o).tint, d)), 0, 4);
  const tw = (s, size) => { let w = 0; for (const ch of String(s == null ? '' : s)) w += ch.codePointAt(0) > 0x2E7F || ch === '℃' ? 1 : ch === ' ' ? 0.3 : /[()\[\].,:;'|il1]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.7 : 0.58; return w * (size || 14); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}" rx="${o.r || 0}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="${o.cap || 'round'}"/>`;
  const circ = (x, y, r, fill, st, sw) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${fill || 'none'}" stroke="${st || INK}" stroke-width="${sw || 1.4}"/>`;
  const ticks = (a, b, s) => { const out = []; for (let i = 0; a + i * s <= b + 1e-9 && i < 60; i++) out.push(+(a + i * s).toFixed(6)); return out; };
  const mark = (x, y, t) => ([...t].length === 1 && !/[㉠-㉻①-⑳]/.test(t) ? badge(x, y, t, { r: 10 }) : T(x, y, t, { size: [...t].length === 1 ? 17 : 14, weight: 700 }));
  const wrap2 = (t, maxW) => { if (tw(t, 14) <= maxW) return [t]; let b = -1; for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (b < 0 || Math.abs(i - t.length / 2) < Math.abs(b - t.length / 2))) b = i; return b < 0 ? [t] : [t.slice(0, b), t.slice(b + 1)]; };
  // 얼음 조각(비스듬한 네모)
  const iceCube = (x, y, a) => `<rect x="${r2(x - 5)}" y="${r2(y - 5)}" width="10" height="10" rx="2" fill="#ffffff" stroke="${SUB}" stroke-width="1.3" transform="rotate(${a} ${r2(x)} ${r2(y)})"/>`;
  // 비커(위가 열린 그릇). 수면 wl을 주면 물을 채운다.
  const beakerU = (x, y, w, h, wl, fill) => (wl != null ? `<rect x="${r2(x + 1)}" y="${r2(wl)}" width="${r2(w - 2)}" height="${r2(y + h - wl - 1)}" fill="${fill || WATER}"/>` + seg(x + 1, wl, x + w - 1, wl, SUB, 1.3) : '') +
    path(`M${r2(x - 3)},${r2(y)} L${r2(x)},${r2(y + 3)} L${r2(x)},${r2(y + h - 5)} Q${r2(x)},${r2(y + h)} ${r2(x + 5)},${r2(y + h)} L${r2(x + w - 5)},${r2(y + h)} Q${r2(x + w)},${r2(y + h)} ${r2(x + w)},${r2(y + h - 5)} L${r2(x + w)},${r2(y + 3)} L${r2(x + w + 3)},${r2(y)}`);
  // 시험관(바닥이 둥글다). 액체 수면 ly를 주면 채운다.
  const testTube = (cx, top, bot, hw, ly, fill) => {
    const body = (y0) => `M${r2(cx - hw)},${r2(y0)} L${r2(cx - hw)},${r2(bot - hw)} A${hw},${hw} 0 0 0 ${r2(cx + hw)},${r2(bot - hw)} L${r2(cx + hw)},${r2(y0)}`;
    return path(body(top) + 'Z', { fill: GLASS, stroke: 'none', sw: 0 }) + (ly != null ? path(body(Math.min(ly, bot - hw)) + 'Z', { fill: fill, stroke: SUB, sw: 1.2 }) : '') + path(body(top)) + seg(cx - hw - 2, top, cx + hw + 2, top, INK, 2);
  };

  // ═════════ 6. 가열 곡선 ═════════
  FIG.heatcurve = p => {
    p = obj(p);
    const sm = !!p.small, W = sm ? 168 : 340, H = sm ? 150 : 236;
    let xmax = num(p.xmax, 20); if (!(xmax > 0)) xmax = 20;
    let xstep = num(p.xstep, 5); if (!(xstep > 0) || xmax / xstep > 12) xstep = xmax / 4;
    const ymin = num(p.ymin, 0); let ymax = num(p.ymax, 100); if (!(ymax > ymin)) ymax = ymin + 100;
    let ystep = num(p.ystep, 20); if (!(ystep > 0) || (ymax - ymin) / ystep > 14) ystep = (ymax - ymin) / 5;
    const yt = arr(p.yticks).map(v => num(v, NaN)).filter(v => v >= ymin && v <= ymax), hasYt = yt.length > 0;
    const yv = hasYt ? yt : ticks(ymin, ymax, ystep), xv = ticks(0, xmax, xstep);
    const xnums = p.xnums !== false, grid = p.grid !== false, showNames = p.names !== false;
    let list = arr(p.curves).map(obj).slice(0, 4);
    if (!list.length) list = [{ name: 'A', start: 20, flats: [{ temp: 60, from: 5, to: 10 }], end: [15, 90] }];
    const names = list.map(c => (showNames ? esc(c.name) : ''));
    const nameW = Math.max(0, ...names.map(t => tw(t, 14)));
    const ml = Math.max(...yv.map(v => tw(lab(v), 14)), 8) + 12, mr = 16 + (nameW ? nameW + 6 : 0), mt = 30, mb = (xnums ? 18 : 0) + 24;
    const x0 = ml, xR = W - mr, y0 = H - mb, yT = mt;
    const sx = t => x0 + clamp(t, 0, xmax) / xmax * (xR - x0), sy = v => y0 - (clamp(v, ymin, ymax) - ymin) / (ymax - ymin) * (y0 - yT);
    let s = '';
    if (grid) { xv.forEach(v => { if (v > 0) s += seg(sx(v), y0, sx(v), yT, '#dde3ea', 1); }); yv.forEach(v => { if (v > ymin) s += seg(x0, sy(v), xR, sy(v), '#dde3ea', 1); }); }
    else if (hasYt) yv.forEach(v => { s += seg(x0, sy(v), xR, sy(v), SUB, 1, '4 3'); });
    // 구간 표시(세로 점선과 틀 안쪽 아래의 이름)
    arr(p.zones).map(obj).slice(0, 5).forEach(z => {
      const a = num(z.from, NaN), b = num(z.to, NaN); if (!(a >= 0 && b > a)) return;
      [a, b].forEach(v => { if (v > 0 && v < xmax) s += seg(sx(v), y0, sx(v), yT, SUB, 1.3, '4 3'); });
      const zn = esc(z.name); if (zn) s += mark((sx(a) + sx(b)) / 2, y0 - 13, zn);
    });
    s += arrow(x0, y0, xR + 11, y0, { w: 2, head: 8 }) + arrow(x0, y0 + 1, x0, yT - 11, { w: 2, head: 8 });
    s += T(2, 10, esc(p.ylabel == null ? '온도(℃)' : p.ylabel), { size: 14, anchor: 'start' }) + T(W - 2, H - 10, esc(p.xlabel == null ? '가열 시간(분)' : p.xlabel), { size: 14, anchor: 'end' });
    const ey = !hasYt && (y0 - yT) / Math.max(1, yv.length - 1) < 15 ? 2 : 1;
    yv.forEach((v, i) => { if (i % ey === 0) s += T(x0 - 6, sy(v), lab(v), { size: 14, anchor: 'end' }); });
    if (xnums) { const ex = (xR - x0) / Math.max(1, xv.length - 1) < 22 ? 2 : 1; xv.forEach((v, i) => { if (i % ex === 0 && (i > 0 || hasYt || ymin !== 0)) s += T(sx(v), y0 + 11, lab(v), { size: 14 }); }); }
    // 곡선: (0, start), 구간마다 (from, temp)와 (to, temp + rise), 끝점
    const ends = [];
    list.forEach((c, i) => {
      const pts = [[0, num(c.start, 20)]]; let last = 0;
      arr(c.flats).map(obj).slice(0, 2).forEach(f => {
        const te = num(f.temp, NaN), a = Math.max(last, num(f.from, NaN)), b = num(f.to, NaN); if (!isFinite(te) || !(b > a)) return;
        pts.push([a, te], [Math.min(b, xmax), te + num(f.rise, 0) * (Math.min(b, xmax) - a) / (b - a)]); last = b;
      });
      const e = arr(c.end); if (num(e[0], -1) > last && isFinite(num(e[1], NaN))) pts.push([num(e[0], 0), num(e[1], 0)]);
      const q = pts.map(a => [sx(a[0]), sy(a[1])]);
      s += line2(q, COL[i % 5], 2.6, c.dash ? { dash: '6 4' } : {});
      ends.push({ x: q[q.length - 1][0], y: q[q.length - 1][1], t: names[i], c: COL[i % 5] });
    });
    const L = ends.filter(e => e.t).sort((a, b) => a.y - b.y);
    L.forEach((e, i) => { if (i && e.y - L[i - 1].y < 16) e.y = L[i - 1].y + 16; });
    const over = L.length ? L[L.length - 1].y - (y0 - 8) : 0;
    L.forEach(e => { s += T(Math.min(e.x + 7, W - 2 - tw(e.t, 14)), e.y - Math.max(0, over), e.t, { size: 14, weight: 700, anchor: 'start', fill: e.c }); });
    return svg(W, H, s, esc(p.label) || '가열 곡선');
  };

  // ═════════ 7. 분별 깔때기 ═════════
  // 몸통의 반폭: 목(yN)에서 가장 넓은 곳(yM)까지 부풀고 관(yS)까지 좁아진다. 원점은 입구 가운데.
  const FN = { yN: 12, yM: 46, yS: 112, yC: 124, yE: 140, R: 34, n: 8, st: 4 };
  const fhw = y => (y <= FN.yN ? FN.n : y <= FN.yM ? FN.n + (FN.R - FN.n) * Math.sin((y - FN.yN) / (FN.yM - FN.yN) * Math.PI / 2) : y <= FN.yS ? FN.st + (FN.R - FN.st) * Math.pow(Math.cos((y - FN.yM) / (FN.yS - FN.yM) * Math.PI / 2), 0.8) : FN.st);
  const fpoly = (ya, yb, xl) => { const L = [], Rr = []; for (let i = 0; i <= 24; i++) { const y = ya + (yb - ya) * i / 24, h = fhw(y); Rr.push([h, y]); L.unshift([xl ? Math.min(h, Math.max(-h, xl(y))) : -h, y]); } return Rr.concat(L); };
  const pstr = pts => pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ');
  FIG.sepfunnel = p => {
    p = obj(p);
    const sm = !!p.small, pour = !!p.pour, up = obj(p.upper), lo = obj(p.lower);
    const ut = tint(up, 1), lt = tint(lo, 0), ratio = clamp(num(p.ratio, 0.5), 0, 1);
    const un = esc(up.name == null ? 'A' : up.name), ln = esc(lo.name == null ? 'B' : lo.name);
    const open = p.cock === 'open', stopOn = p.stopper !== 'off', names = p.names !== false, stand = !pour && (p.stand == null ? !sm : !!p.stand);
    const cap = esc(p.cap), bk = p.beaker ? obj(p.beaker) : null;
    const W = sm ? 166 : 300, H = (sm ? 214 : 226) + (cap ? 22 : 0), cx = sm ? 62 : 120, top = 16, yL = 30, yB = FN.yS - ratio * (FN.yS - yL);
    const bx = cx - 26, by = top + 152, bw = 52, bh = 42;
    let s = '', g = '';
    // 깔때기(원점 기준)
    g += `<polygon points="${pstr(fpoly(0, FN.yE))}" fill="${GLASS}" stroke="none"/>`;
    if (pour) {
      const pt = ratio >= 1 ? lt : ut, xl = y => -4 + 0.36 * y;
      g += `<polygon points="${pstr(fpoly(0, 88, xl))}" fill="${TF[pt]}" stroke="${SUB}" stroke-width="1.2"/>`;
    } else {
      if (ratio < 1) g += `<polygon points="${pstr(fpoly(yL, yB))}" fill="${TF[ut]}" stroke="none"/>`;
      g += `<polygon points="${pstr(fpoly(yB, FN.yC))}" fill="${TF[ratio > 0 ? lt : ut]}" stroke="none"/>`;
      g += seg(-fhw(yL), yL, fhw(yL), yL, SUB, 1.3) + (ratio > 0 && ratio < 1 ? seg(-fhw(yB), yB, fhw(yB), yB, INK, 1.6) : '');
    }
    g += `<polygon points="${pstr(fpoly(0, FN.yE))}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    // 꼭지: 닫히면 손잡이가 관과 직각, 열리면 관과 나란하다
    g += circ(0, FN.yC, 6, '#e9eef4', INK, 1.8) + (open && !pour ? rect(-3.2, FN.yC - 14, 6.4, 28, { fill: '#5b6675', sw: 1.6, r: 2 }) : rect(-15, FN.yC - 3.2, 30, 6.4, { fill: '#5b6675', sw: 1.6, r: 2 }));
    const stopper = (x, y) => poly([[x - 10, y - 9], [x + 10, y - 9], [x + 7, y + 7], [x - 7, y + 7]], '#8b96a5', { sw: 1.8 }) + rect(x - 12, y - 13, 24, 5, { fill: '#8b96a5', sw: 1.8, r: 2 });
    if (stopOn && !pour) g += stopper(0, 2);
    if (pour) {
      // 기울여 입구로 따른다: 입구가 오른쪽 아래를 향한다
      const px = sm ? 50 : 96, py = 96, a = 110, ra = a * Math.PI / 180, mx = px + 6 * Math.cos(ra) - (-70) * Math.sin(ra), my = py + 6 * Math.sin(ra) + (-70) * Math.cos(ra);
      const bX = mx - 14, pt = ratio >= 1 ? lt : ut;
      s += beakerU(bX, by, bw, bh, by + 22, TF[tint(bk, pt)]);
      s += path(`M${r2(mx)},${r2(my)} Q${r2(mx + 8)},${r2(my + 20)} ${r2(mx + 8)},${r2(by + 22)}`, { stroke: TS[pt], sw: 4 });
      s += `<g transform="translate(${px} ${py}) rotate(${a}) translate(0 -70)">${g}</g>`;
      if (names) { const nm = ratio >= 1 ? ln : un; if (nm) s += T(px, py - 44, nm, { size: 14, weight: 700 }) + leader(px, py - 35, px + 4, py - 8); }
      if (bk && esc(bk.name)) s += T(bX + bw / 2, by + bh + 12, esc(bk.name), { size: 14 });
    } else {
      if (stand) {
        const rx = cx - 62;
        s += rect(rx - 14, H - (cap ? 32 : 10), 128, 7, { fill: 'url(#g-metal)', sw: 1.8, r: 2 }) + rect(rx - 2.5, 8, 5, H - (cap ? 40 : 18), { fill: 'url(#g-metal)', sw: 1.6 });
        s += seg(rx, top + 70, cx + fhw(70) + 3, top + 70, INK, 4) + rect(rx - 6, top + 65, 12, 10, { fill: '#5b6675', sw: 1.6, r: 2 });
      }
      s += beakerU(bx, by, bw, bh, bk ? by + 24 : null, TF[tint(bk, lt)]);
      if (open && p.stream) s += seg(cx, top + FN.yE + 1, cx, by + (bk ? 24 : bh - 3), TS[ratio > 0 ? lt : ut], 3.4);
      s += `<g transform="translate(${cx} ${top})">${g}</g>`;
      if (!stopOn) s += stopper(cx + 48, by + bh - 7);
      const lx = cx + FN.R + (sm ? 12 : 26);
      if (names) {
        const yu = top + (yL + yB) / 2, yl = top + (yB + FN.yS) / 2 - (ratio > 0.35 ? 8 : 0), put = (y, t, yy) => { s += leader(cx + fhw(y - top) - 5, y, lx - 3, yy) + T(lx, yy, t, { size: 14, weight: 700, anchor: 'start' }); };
        if (ratio < 1 && un) put(yu, un, ratio > 0 && yl - yu < 18 ? yl - 18 : yu);
        if (ratio > 0 && ln) put(yl, ln, yl);
      }
      if (p.parts && !sm) {
        s += T(lx + 6, top + 2, '마개', { size: 14, anchor: 'start' }) + leader(lx + 3, top + 2, cx + 13, top + 2);
        s += T(lx + 6, top + FN.yC, '꼭지', { size: 14, anchor: 'start' }) + leader(lx + 3, top + FN.yC, cx + 17, top + FN.yC);
      }
      if (bk && esc(bk.name)) s += T(bx + bw + 8, by + 30, esc(bk.name), { size: 14, anchor: 'start' });
    }
    if (cap) s += caption(sm ? W / 2 : cx, H - 11, cap);
    return svg(W, H, s, esc(p.label) || '분별 깔때기');
  };

  // ═════════ 8. 증류 장치 ═════════
  // 바탕 좌표(폭 250, 높이 190)로 그리고, 큰 판은 그대로, 작은 판은 0.67배로 놓는다.
  FIG.distill = p => {
    p = obj(p);
    const sm = !!p.small, k = sm ? 0.79 : 1, ox = sm ? -2.5 : 84, oy = sm ? -3.5 : 44, W = sm ? 170 : 372, H = sm ? 146 : 250;
    const liq = obj(p.liquid), lt = tint(liq, 0), lname = esc(liq.name == null ? '액체 혼합물' : liq.name);
    const sensor = ['arm', 'liquid', 'top', 'none'].includes(p.sensor) ? p.sensor : 'arm';
    const chips = p.chips !== false, ice = p.ice !== false, heat = p.heat !== false, bottom = p.tubeEnd === 'bottom';
    const col = clamp(Math.round(num(p.collected, 1)), 0, 2), cx = 50, yArm = 76, ySurf = 140;
    let g = '';
    if (heat) g += rect(8, 168, 84, 16, { fill: 'url(#g-distill-plate)', r: 3 }) + circ(78, 176, 3.2, '#5b6675', INK, 1.2) + seg(18, 176, 60, 176, SUB, 1.3);
    // 가지(목에서 갈라져 옆으로 조금 내려간다)
    g += seg(57, yArm, 100, 86, INK, 8) + seg(58, yArm, 100.5, 86, GLASS, 4);
    // 플라스크 몸통과 액체
    const fl = `M${cx - 9},56 L${cx - 9},92 L${cx - 38},158 Q${cx - 40},166 ${cx - 32},166 L${cx + 32},166 Q${cx + 40},166 ${cx + 38},158 L${cx + 9},92 L${cx + 9},56`;
    const hwS = 9 + (ySurf - 92) / 66 * 29;
    g += path(fl + 'Z', { fill: GLASS, stroke: 'none', sw: 0 });
    g += path(`M${r2(cx - hwS)},${ySurf} L${cx - 38},158 Q${cx - 40},166 ${cx - 32},166 L${cx + 32},166 Q${cx + 40},166 ${cx + 38},158 L${r2(cx + hwS)},${ySurf} Z`, { fill: TF[lt], stroke: SUB, sw: 1.2 });
    if (chips) [[-14, 161, 20], [1, 162, -15], [15, 161, 40]].forEach(c => { const cw2 = sm ? 8 : 6, ch2 = sm ? 7 : 5; g += `<rect x="${cx + c[0] - cw2 / 2}" y="${c[1] - ch2 + 2}" width="${cw2}" height="${ch2}" rx="1" fill="#f4f1ea" stroke="${INK}" stroke-width="1.3" transform="rotate(${c[2]} ${cx + c[0]} ${c[1]})"/>`; });
    g += path(fl) + seg(60, yArm - 2.2, 60, yArm + 2.6, GLASS, 3);
    // 마개와 온도 센서(끝의 자리: 가지 높이, 액체 속, 마개 바로 아래)
    if (sensor !== 'none') { const tip = sensor === 'liquid' ? 152 : sensor === 'top' ? 66 : yArm; const rw = sm ? 2.2 : 1.6; g += rect(cx - rw, 30, rw * 2, tip - 30, { fill: '#cfd6df', sw: 1.3 }) + circ(cx, tip, sm ? 3.8 : 2.8, '#5b6675', INK, 1.2) + rect(cx - 5, 20, 10, 12, { fill: '#5b6675', sw: 1.5, r: 2 }) + path(`M${cx},20 Q${cx},8 ${cx - 16},8 L${cx - 34},8`, { sw: 1.8 }); }
    g += poly([[cx - 11, 50], [cx + 11, 50], [cx + 8.5, 64], [cx - 8.5, 64]], '#8b96a5', { sw: 1.8 });
    // 얼음물 비커, 시험관, 고무관, 유리관
    const tx = 172, tT = 96, tB = 170;
    g += beakerU(140, 112, 72, 72, ice ? 120 : null, WATER);
    g += testTube(tx, tT, tB, 12, col ? (col === 1 ? 156 : 146) : null, '#f4f6f8');
    if (ice) [[150, 124, 12], [196, 125, -20], [152, 150, 30], [199, 152, 8], [190, 172, -12], [154, 174, 18]].forEach(c => { g += iceCube(c[0], c[1], c[2]); });
    const gy = bottom ? 169 : 126, gt = `M124,91.5 L158,99 Q${tx},102 ${tx},114 L${tx},${gy}`;
    g += path(gt, { sw: sm ? 7 : 6, cap: 'butt' }) + path(gt, { stroke: GLASS, sw: sm ? 3.2 : 2.6, cap: 'butt' });
    g += seg(99, 85.8, 127, 92.2, INK, 10) + seg(99.5, 85.9, 126.5, 92.1, '#c9a182', 6.4);
    const sp = sm ? [] : arr(p.spares).map(esc).slice(0, 3);
    sp.forEach((t, i) => { g += testTube(226 + i * 20, 132, 184, 6, null); });
    let s = `<g transform="translate(${ox} ${oy}) scale(${k})">${g}</g>`;
    const P = (x, y) => [ox + x * k, oy + y * k];
    sp.forEach((t, i) => { if (t) s += T(ox + 226 + i * 20, oy + 120, t, { size: 14, weight: 700 }); });
    // 부분의 닻 자리(가리키는 곳)와 기호 자리
    const AN = { flask: [[22, 128], [6, 108]], sensor: [[cx + 2, 40], [74, 30]], chips: [[cx - 15, 161], [5, 150]], hose: [[113, 85], [113, 64]], glass: [[168, 100], [196, 82]], ice: [[208, 150], [225, 150]] };
    const mk = obj(p.marks);
    Object.keys(AN).forEach(key => {
      const t = esc(mk[key]); if (!t || (key === 'sensor' && sensor === 'none') || (key === 'chips' && !chips)) return;
      const a = P(...AN[key][0]), b = P(...AN[key][1]), d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      s += leader(a[0], a[1], b[0] + (a[0] - b[0]) / d * 10, b[1] + (a[1] - b[1]) / d * 10) + badge(b[0], b[1], t.slice(0, 2), { r: 10 });
    });
    if (!sm) {
      const want = p.parts === true ? Object.keys(AN) : arr(p.parts), has = key => want.includes(key) && !mk[key];
      const lines = wrap2(lname, 76), ly = oy + 118;
      lines.forEach((t, i) => { s += T(78, ly + i * 18, t, { size: 14, anchor: 'end' }); });
      if (lname) s += leader(80, ly + (lines.length - 1) * 9, ox + 26, oy + 152);
      if (has('flask')) s += T(4, 240, '가지 달린 삼각 플라스크', { size: 14, anchor: 'start' }) + leader(70, 231, ox + 16, oy + 150);
      if (has('sensor') && sensor !== 'none') s += T(ox + 84, 16, '온도 센서', { size: 14, anchor: 'start' }) + leader(ox + 81, 18, ox + cx + 3, oy + 40);
      if (has('chips') && chips) s += T(78, oy + 172, '끓임쪽', { size: 14, anchor: 'end' }) + leader(80, oy + 172, ox + cx - 16, oy + 162);
      if (has('hose')) s += T(ox + 113, oy + 60, '고무관', { size: 14 }) + leader(ox + 113, oy + 69, ox + 113, oy + 83);
      if (has('glass')) s += T(ox + 192, oy + 80, '유리관', { size: 14, anchor: 'start' }) + leader(ox + 189, oy + 82, ox + 166, oy + 99);
      if (has('ice')) s += T(ox + 176, 240, ice ? '얼음물' : '빈 비커', { size: 14 }) + leader(ox + 176, 231, ox + 176, oy + 180);
    }
    return svg(W, H, s, esc(p.label) || '가열해서 나온 기체를 냉각하여 액체로 모으는 장치');
  };

  // ═════════ 9. 기체의 용해도 실험 ═════════
  const BUB = [[0.3, 0.8], [0.7, 0.55], [0.45, 0.3], [0.72, 0.85], [0.25, 0.5], [0.6, 0.15], [0.35, 0.1], [0.5, 0.68], [0.78, 0.32], [0.2, 0.28], [0.55, 0.45], [0.4, 0.92]];
  const BN = [0, 3, 7, 12];
  const bubbles = (x, y, w, h, n) => BUB.slice(0, BN[clamp(Math.round(num(n, 0)), 0, 3)]).map((b, i) => circ(x + b[0] * w, y + b[1] * h, 2 + (i % 3) * 0.5, '#ffffff', '#5b6675', 1.2)).join('');
  const DRINK = '#fbf0c4';
  FIG.fizz = p => {
    p = obj(p);
    const sm = !!p.small, ln = sm ? '' : esc(p.liquidName == null ? '탄산음료' : p.liquidName);
    let s = '';
    if (p.mode === 'syringe') {
      let list = arr(p.syringes).map(obj).slice(0, sm ? 1 : 2); if (!list.length) list = [{}];
      const f = sm ? 0.45 : 1, BH = sm ? 36 : 46, BL = 190 * f, Lq = 80 * f, g0 = 14 * f, tr = 80 * f, rod = 66 * f;
      const nw = sm ? 0 : Math.max(0, ...list.map(q => tw(esc(q.name), 15))), x0 = (nw ? nw + 10 : 4) + 18, W = sm ? 168 : Math.min(380, Math.ceil(x0 + BL + rod + 60)), top = ln ? 30 : 8, pitch = BH + 34;
      list.forEach((q, i) => {
        const y = top + i * pitch, cy = y + BH / 2, pull = clamp(num(q.pull, 0), 0, 1), xp = x0 + Lq + g0 + pull * tr, xh = xp + 8 + rod;
        s += rect(x0, y, BL, BH, { fill: GLASS, r: 3 }) + rect(x0 + 1, y + 1, Lq, BH - 2, { fill: DRINK, stroke: 'none', sw: 0 }) + seg(x0 + Lq + 1, y + 2, x0 + Lq + 1, y + BH - 2, SUB, 1.3);
        s += bubbles(x0 + 3, y + 4, Lq - 6, BH - 8, q.bubbles);
        s += rect(x0 - 9, cy - 4, 9, 8, { fill: GLASS, sw: 1.8 }) + rect(x0 - 17, cy - 8, 9, 16, { fill: '#5b6675', sw: 1.8, r: 2.5 });
        s += rect(x0 + BL - 1, y - 5, 5, BH + 10, { fill: '#e9eef4', sw: 1.8, r: 2 });
        s += rect(xp + 7, cy - 4, rod + 2, 8, { fill: '#eef2f6', sw: 1.6 }) + rect(xp, y + 2.5, 8, BH - 5, { fill: '#4b5563', sw: 1.6, r: 1.5 }) + rect(xh, y + 5, 5, BH - 10, { fill: '#e9eef4', sw: 1.8, r: 2 });
        if (!sm && (q.arrow === 'pull' || q.arrow === 'push')) s += q.arrow === 'pull' ? arrow(xh + 10, cy, xh + 34, cy, { w: 3, head: 10 }) : arrow(xh + 34, cy, xh + 10, cy, { w: 3, head: 10 });
        if (!sm && esc(q.name)) s += T(3, cy, esc(q.name), { size: 15, weight: 700, anchor: 'start' });
        if (i === 0 && ln) s += T(x0 + Lq / 2, 12, ln, { size: 14 }) + leader(x0 + Lq / 2, 21, x0 + Lq / 2, y + 9);
      });
      return svg(W, top + list.length * pitch - 20, s, esc(p.label) || '주사기 실험');
    }
    let baths = arr(p.baths).map(obj).slice(0, sm ? 1 : 3); if (!baths.length) baths = sm ? [{}] : [{}, {}];
    const n = baths.length, bw = sm ? 130 : n === 3 ? 94 : n === 2 ? 124 : 150, gap = n === 3 ? 12 : 22;
    const lm = ln ? tw(ln, 14) + 12 : 10, bT = 50, bH = 112, wl = bT + 14, anyName = baths.some(b => esc(b.name)), anyTemp = baths.some(b => esc(b.temp));
    const W = Math.min(380, Math.ceil(lm + n * bw + (n - 1) * gap + 10)), H = bT + bH + 6 + (anyName ? 20 : 0) + (anyTemp ? 20 : 0);
    baths.forEach((b, i) => {
      const x = lm + i * (bw + gap), tubes = (arr(b.tubes).length ? arr(b.tubes) : [{}]).map(obj).slice(0, 2), m = tubes.length;
      s += beakerU(x, bT, bw, bH, wl, WATER);
      const txs = tubes.map((t, j) => x + bw * (j + 1) / (m + 1));
      if (b.ice) [[0.12, 4, 15], [0.5, 6, -18], [0.9, 5, 25], [0.1, 40, -10], [0.92, 44, 12]].forEach(c => { const ix = x + c[0] * bw; if (txs.every(v => Math.abs(v - ix) > 19)) s += iceCube(ix, wl + c[1] + 3, c[2]); });
      tubes.forEach((t, j) => {
        const tx = txs[j], tT = bT - 18, tB = bT + bH - 6, dS = wl + 12;
        s += testTube(tx, tT, tB, 10, dS, DRINK) + bubbles(tx - 8, dS + 4, 16, tB - dS - 14, t.bubbles);
        if (t.cap) s += poly([[tx - 11, tT - 7], [tx + 11, tT - 7], [tx + 9, tT + 6], [tx - 9, tT + 6]], '#8b96a5', { sw: 1.8 });
        if (esc(t.name)) s += mark(tx, tT - 20, esc(t.name));
        if (i === 0 && j === 0 && ln) s += T(lm - 8, dS + 40, ln, { size: 14, anchor: 'end' }) + leader(lm - 6, dS + 40, tx - 5, dS + 40);
      });
      let y = bT + bH + 15;
      if (esc(b.name)) { s += caption(x + bw / 2, y, esc(b.name)); y += 20; }
      if (esc(b.temp)) s += T(x + bw / 2, y, esc(b.temp), { size: 14 });
    });
    return svg(W, H, s, esc(p.label) || '시험관을 담근 비커');
  };
})(FIG);

/* ====================== 레슨 1 물질의 특성과 밀도 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 1 물질의 특성과 밀도 · 레슨 전용 그림
// 이 레슨의 시범 4문항은 공용 그림(mvgraph, mcyl)만 쓴다. 레슨 전용 그림은 없다(틀만 둔다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림을 보탤 때는 FIG.l1_이름 = p => { let s = ''; /* ... */ return svg(360, 240, s, '그림 설명'); }; 꼴로 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 1(번호 5~10)에는 레슨 전용 새 그림이 없다. 7번은 공용 그림 mcyl만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 11~16)에는 레슨 전용 새 그림이 없다. 11번은 공용 그림 mcyl(small), 12번과 13번은 공용 그림 mvgraph만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l1_cyl3: 액체가 든 눈금실린더를 셋까지 나란히 그린다(공용 mcyl은 판이 둘까지라서 따로 만들었다). 고체, 화살표, 부피 값 표시는 없다.
  // 인자
  //   max    눈금의 끝 값(기본 50)
  //   major  숫자를 적는 눈금 간격(기본 10)
  //   minor  작은 눈금 간격(기본 2). 화면에서 4px보다 촘촘해지면 max ÷ 50으로 바꿔 그린다
  //   panels [{ level, cap, tint }] 셋까지. level은 수면의 눈금 값(minor의 배수로 준다. 오목한 수면의 가장 낮은 곳이 그 눈금선에 온다),
  //          cap은 실린더 아래의 이름, tint는 액체의 채움 색 번호 0~4(색에는 뜻이 없다. 밀도 차례와 나란하지 않게 고른다)
  //   label  그림 설명글(답이 되는 말을 넣지 않는다)
  // 캔버스: 판 셋, max 50일 때 282 × 230. 숫자 눈금 0은 바닥 안쪽 면이고 적지 않는다.
  FIG.l1_cyl3 = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const TINT = ['#d6e9fa', '#fbf0c4', '#d9f0dc', '#fbdde6', '#e6e9ee'];
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    const fmt = v => String(+(+v).toFixed(4));
    const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const SH = 176, yZ = 196, cw = 44, yTop = 11;
    const max = num(p.max, 50) > 0 ? num(p.max, 50) : 50;
    let minor = num(p.minor, 2); if (!(minor > 0) || minor * SH / max < 3.9) minor = max / 50;
    let major = num(p.major, 10); if (!(major >= minor)) major = minor * 5;
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ level: 20, cap: '(가)' }, { level: 30, cap: '(나)' }, { level: 40, cap: '(다)' }];
    const n = list.length, sy = v => yZ - v / max * SH;
    const numW = fmt(max).length * 8.2 + 8, PW = numW + cw + 12, gap = 16;
    const anyCap = list.some(q => esc(q.cap));
    let s = '';
    list.forEach((q, i) => {
      const xl = 4 + i * (PW + gap) + numW, xr = xl + cw, cx = (xl + xr) / 2;
      const lv = Math.max(minor, Math.min(max, num(q.level, 20))), yL = sy(lv);
      const ti = Math.max(0, Math.min(4, Math.round(num(q.tint, 0))));
      const men = `M${r2(xl)},${r2(yL - 2)} Q${r2(cx)},${r2(yL + 2)} ${r2(xr)},${r2(yL - 2)}`;
      // 유리 바탕과 액체(오목한 수면의 가장 낮은 곳이 yL)
      s += `<rect x="${r2(xl)}" y="${yTop}" width="${cw}" height="${yZ - yTop}" fill="#f8fbfe"/>`;
      s += `<path d="${men} L${r2(xr)},${yZ} L${r2(xl)},${yZ} Z" fill="${TINT[ti]}"/>`;
      // 유리의 밝은 띠(눈금이 없는 오른쪽)
      s += `<rect x="${r2(xr - 11)}" y="${yTop + 5}" width="5" height="${yZ - yTop - 10}" rx="2.5" fill="#ffffff" opacity="0.55"/>`;
      s += `<path d="${men}" fill="none" stroke="#3d6fa8" stroke-width="1.8" stroke-linecap="round"/>`;
      // 눈금: 숫자 눈금은 길게, 작은 눈금은 짧게
      for (let k = 1; k * minor <= max + 1e-9; k++) {
        const v = k * minor, M = Math.abs(v / major - Math.round(v / major)) < 1e-6;
        s += seg(xl + 1, sy(v), xl + (M ? 17 : 9), sy(v), INK, M ? 1.5 : 1);
        if (M) s += T(xl - 5, sy(v), fmt(v), { size: 14, anchor: 'end' });
      }
      // 몸통(위가 열려 있고 오른쪽에 따르는 입이 있다)과 받침
      s += `<path d="M${r2(xl - 3)},${yTop - 3} L${r2(xl)},${yTop} L${r2(xl)},${yZ} L${r2(xr)},${yZ} L${r2(xr)},${yTop} L${r2(xr + 5)},${yTop - 5}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      s += `<rect x="${r2(xl - 9)}" y="${yZ + 1}" width="${cw + 18}" height="7" rx="3" fill="#e9eef4" stroke="${INK}" stroke-width="2"/>`;
      if (esc(q.cap)) s += caption(cx, yZ + 22, esc(q.cap));
    });
    return svg(Math.ceil(8 + n * PW + (n - 1) * gap), yZ + (anyCap ? 34 : 12), s, esc(p.label) || '액체가 든 눈금실린더');
  };
})(FIG);

/* ====================== 레슨 2 뜨고 가라앉기 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 2 뜨고 가라앉기 · 레슨 전용 그림
// 시범 3문항은 공용 그림(figs/common.js의 layers)만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 FIG.l2_이름 = p => svg(...) 꼴로 여기에 보탠다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/11-write.js ═════
// 중2 Ⅰ 물질의 특성 · 레슨 2 뜨고 가라앉기 · 묶음 1(번호 4~10)의 레슨 전용 그림
// 이 묶음은 공용 그림(figs/common.js의 layers)과 표만 쓴다. 새 그림이 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l2_cups: 액체 한 가지씩 든 컵을 나란히 놓고(2개까지) 그 속의 고체를 그린다. 판 하나의 폭은 176, 높이는 204이다.
  // 인자
  //   cups: [{ liquid: { name, tint }, objs: [{ name, at, shape }], cap }]
  //     liquid.name  컵 오른쪽 바깥에 적는 액체 이름(지시선으로 액체 가운데를 가리킨다). 여섯 글자 안으로 쓴다.
  //     liquid.tint  액체의 색 번호 0~4(0 파랑, 1 노랑, 2 초록, 3 분홍, 4 회색). 층을 가르는 데만 쓰고 밀도와 관계없다.
  //     objs         고체 3개까지. at은 'top'(수면에 걸쳐 뜬다) 또는 'bottom'(바닥에 닿는다), shape은 'ball' 또는 'cube'.
  //                  받은 대로 그린다. 밀도와 자리를 맞추는 것은 작성자의 몫이다. name은 고체 위의 배지에 적는다(두 글자까지).
  //     cap          컵 아래의 이름((가), (나))
  //   label: 그림 설명글(답이 되는 말을 넣지 않는다)
  const L2_TINT = ['#d6e9fa', '#fbf0c4', '#d9f0dc', '#fbdde6', '#e6e9ee'];
  const l2txt = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  FIG.l2_cups = p => {
    p = p && typeof p === 'object' ? p : {};
    let cups = (Array.isArray(p.cups) ? p.cups : []).filter(c => c && typeof c === 'object').slice(0, 2);
    if (!cups.length) cups = [{ liquid: { name: '액체', tint: 0 }, objs: [{ name: 'P', at: 'top' }, { name: 'Q', at: 'bottom', shape: 'cube' }], cap: '(가)' }];
    const PW = 176, GAP = 8, hw = 56, hb = 45, yR = 14, yB = 170, yS = 52, r = 12;
    const half = y => hw - (hw - hb) * (y - yR) / (yB - yR); // 높이 y에서 컵 안쪽의 반폭
    const anyCap = cups.some(c => l2txt(c.cap));
    let s = '';
    cups.forEach((c, i) => {
      const cx = i * (PW + GAP) + 66;
      const liq = c.liquid && typeof c.liquid === 'object' ? c.liquid : {};
      const ti = Math.max(0, Math.min(4, Math.round(+liq.tint || 0)));
      // 유리 바탕과 액체
      s += poly([[cx - hw, yR], [cx + hw, yR], [cx + hb, yB], [cx - hb, yB]], '#f8fbfe', { sw: 0 });
      s += poly([[cx - half(yS), yS], [cx + half(yS), yS], [cx + hb, yB], [cx - hb, yB]], L2_TINT[ti], { sw: 0 });
      s += line2([[cx - half(yS) + 1, yS], [cx + half(yS) - 1, yS]], '#3d6fa8', 1.5);
      // 고체: 옆으로 나란히, 뜬 것은 수면에 걸치고 가라앉은 것은 바닥에 닿는다
      const objs = (Array.isArray(c.objs) ? c.objs : []).filter(o => o && typeof o === 'object').slice(0, 3);
      const m = objs.length, span = hb - 8;
      objs.forEach((o, j) => {
        const x = cx - span + (2 * j + 1) * span / m;
        const y = o.at === 'top' ? yS + r * 0.3 : yB - r - 2;
        s += o.shape === 'cube'
          ? box(x - r, y - r, 2 * r, 2 * r, { fill: 'url(#g-metal)', r: 2 })
          : `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="url(#g-metal)" stroke="${INK}" stroke-width="2"/>`;
        const nm = l2txt(o.name);
        if (nm) s += badge(x, y - r - 13, nm.slice(0, 2), { r: 10 });
      });
      // 컵의 테두리
      s += line2([[cx - hw, yR], [cx - hb, yB], [cx + hb, yB], [cx + hw, yR]], INK, 2.2);
      s += line2([[cx - hw - 4, yR], [cx - hw, yR]], INK, 2.2) + line2([[cx + hw, yR], [cx + hw + 4, yR]], INK, 2.2);
      // 액체 이름표: 컵 오른쪽 바깥, 지시선으로 액체의 가운데를 가리킨다
      const ln = l2txt(liq.name);
      if (ln) {
        const yc = (yS + yB) / 2;
        s += leader(cx + hw + 6, yc, cx + half(yc) - 6, yc) + T(cx + hw + 9, yc, ln, { size: 14, anchor: 'start' });
      }
      const cp = l2txt(c.cap);
      if (cp) s += caption(cx, yB + 20, cp);
    });
    const n = cups.length;
    return svg(n * PW + (n - 1) * GAP, yB + (anyCap ? 34 : 12), s, l2txt(p.label) || '액체가 든 컵과 그 속의 고체');
  };
})(FIG);

/* ====================== 레슨 3 고체의 용해도 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 3 고체의 용해도 · 레슨 전용 그림
// 시범 4문항은 공용 그림(beaker, solcurve)만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // (레슨 전용 그림 없음)
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l3_dissolve: 비커에 든 용액과 용질 입자 12개의 배치(그림 보기용, 150 × 150, 글자 없음)
  //   layout: 'even'(낱개 입자가 용액 전체에), 'low'(낱개 입자가 아래쪽 절반에만), 'high'(낱개 입자가 수면 가까이에만),
  //           'clump'(세 개씩 붙은 덩어리 넷이 전체에), 'lump'(바닥에 여덟 개가 뭉친 덩어리 하나와 낱개 넷). 기본값 'even'
  //   label: 그림 설명글(답이 되는 말을 넣지 않는다)
  // 다섯 배치 모두 비커, 수면, 입자의 크기와 색, 입자의 수(12개)가 같다. 물 입자는 그리지 않는다.
  const L3_DOTS = {
    even: [[44, 55], [78, 51], [106, 58], [52, 77], [88, 74], [112, 80], [40, 99], [70, 96], [100, 101], [50, 121], [82, 118], [110, 123]],
    low: [[40, 96], [62, 92], [84, 97], [106, 93], [48, 110], [72, 108], [96, 111], [114, 107], [40, 124], [62, 123], [86, 125], [108, 124]],
    high: [[40, 50], [62, 48], [84, 51], [106, 49], [48, 64], [72, 62], [96, 65], [114, 61], [40, 78], [62, 77], [86, 79], [108, 78]],
    clump: [[45.5, 62.6], [54.5, 62.6], [50, 54.8], [95.5, 69.4], [104.5, 69.4], [100, 77.2], [51.5, 105.4], [60.5, 105.4], [56, 113.2], [97.5, 118.6], [106.5, 118.6], [102, 110.8]],
    lump: [[61.5, 131.5], [70.5, 131.5], [79.5, 131.5], [88.5, 131.5], [66, 123.7], [75, 123.7], [84, 123.7], [75, 115.9], [46, 62], [100, 56], [108, 92], [42, 98]],
  };
  FIG.l3_dissolve = p => {
    p = p && typeof p === 'object' ? p : {};
    const pts = L3_DOTS[p.layout] || L3_DOTS.even;
    const W = 150, H = 150, yW = 40;
    // 용액(비커 안쪽을 채운다)
    let s = `<path d="M28,${yW} L28,133 Q28,137 32,137 L118,137 Q122,137 122,133 L122,${yW} Z" fill="#d6e9fa" stroke="none"/>`;
    // 용질 입자
    pts.forEach(c => { s += `<circle cx="${r2(c[0])}" cy="${r2(c[1])}" r="4.5" fill="#8494a9" stroke="#526177" stroke-width="1.2"/>`; });
    // 수면과 비커
    s += `<line x1="28" y1="${yW}" x2="122" y2="${yW}" stroke="#3d6fa8" stroke-width="1.5" stroke-linecap="round"/>`;
    s += `<path d="M22,14 L27,18 L27,133 Q27,138 32,138 L118,138 Q123,138 123,133 L123,16" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const label = typeof p.label === 'string' && p.label ? p.label.replace(/</g, '&lt;') : '비커에 든 용액과 용질 입자를 나타낸 모형';
    return svg(W, H, s, label);
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // (묶음 2의 문항 11~16은 공용 그림 solcurve와 표만 쓴다. 새 레슨 전용 그림 없음)
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l3_addwater: 물의 양이 다른 비커 둘(물을 더 넣기 전과 후). 공용 beaker는 수면의 높이를 바꿀 수 없어 따로 그렸다. 304 × 182(판이 하나면 136 × 182)
  //   panels: [{ level, solid, temp, cap }] 둘까지
  //     level: 수면의 높이(비커 높이에 대한 비율, 0.15~0.9). 물의 양이 2배이면 2배로 준다. 기본값 0.4
  //     solid: 바닥에 남은 용질의 양 0~3(가루 더미). 기본값 0
  //     temp: 비커 위에 적는 온도 글자(예: '15 ℃'). cap: 비커 아래 이름(예: '(가)')
  //   link: false면 두 비커 사이의 화살표를 그리지 않는다. 기본값 참
  //   label: 그림 설명글(답이 되는 말을 넣지 않는다)
  // 물빛은 두 비커가 같다. 남은 용질은 공용 beaker와 같은 모양의 가루 더미다.
  FIG.l3_addwater = p => {
    p = p && typeof p === 'object' ? p : {};
    const txt = v => (typeof v === 'string' ? v.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;') : '');
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ level: 0.4, solid: 2, cap: '(가)' }, { level: 0.8, solid: 0, cap: '(나)' }];
    const n = list.length, bw = 96, yT = 34, yB = 150, pitch = 168, W = n === 2 ? 304 : 136, H = 182;
    let s = '';
    list.forEach((q, i) => {
      const xl = 20 + i * pitch, xr = xl + bw, cx = xl + bw / 2;
      const f = Math.max(0.15, Math.min(0.9, typeof q.level === 'number' && isFinite(q.level) ? q.level : 0.4));
      const yW = yB - f * (yB - yT);
      // 물(비커 바닥의 둥근 모서리에 맞춘다)
      s += `<path d="M${xl + 1},${r2(yW)} L${xl + 1},${yB - 5} Q${xl + 1},${yB - 1} ${xl + 5},${yB - 1} L${xr - 5},${yB - 1} Q${xr - 1},${yB - 1} ${xr - 1},${yB - 5} L${xr - 1},${r2(yW)} Z" fill="#d6e9fa" stroke="none"/>`;
      // 바닥에 남은 용질(가루 더미)
      const sol = Math.max(0, Math.min(3, Math.round(+q.solid || 0)));
      if (sol) {
        const h = 4 + sol * 5, w = 20 + sol * 6, y0 = yB - 2;
        s += `<path d="M${r2(cx - w)},${y0} Q${r2(cx - w * 0.4)},${r2(y0 - h * 1.6)} ${r2(cx + w * 0.2)},${r2(y0 - h * 0.8)} Q${r2(cx + w * 0.7)},${r2(y0 - h * 0.9)} ${r2(cx + w)},${y0} Z" fill="#eceef2" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
        const m = 3 + sol * 2;
        for (let k = 0; k < m; k++) { const gx = cx - w * 0.5 + (k + 0.5) / m * w * 0.9, gy = y0 - 2 - ((k % 2) + 0.6) * h * 0.28; s += `<circle cx="${r2(gx)}" cy="${r2(gy)}" r="1.3" fill="${SUB}"/>`; }
      }
      // 수면과 비커
      s += `<line x1="${xl + 1}" y1="${r2(yW)}" x2="${xr - 1}" y2="${r2(yW)}" stroke="#3d6fa8" stroke-width="1.5" stroke-linecap="round"/>`;
      s += `<path d="M${xl - 5},${yT - 2} L${xl},${yT + 2} L${xl},${yB - 5} Q${xl},${yB} ${xl + 5},${yB} L${xr - 5},${yB} Q${xr},${yB} ${xr},${yB - 5} L${xr},${yT}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (txt(q.temp)) s += T(cx, 14, txt(q.temp), { size: 14 });
      if (txt(q.cap)) s += caption(cx, yB + 18, txt(q.cap));
    });
    if (n === 2 && p.link !== false) s += arrow(20 + bw + 14, 96, 20 + pitch - 14, 96, { w: 2.4, head: 11 });
    return svg(W, H, s, txt(p.label) || '물이 든 비커 두 개');
  };
})(FIG);

/* ====================== 레슨 4 기체의 용해도 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 4 기체의 용해도 · 레슨 전용 그림
// 이 레슨의 시범 3문항은 공용 그림 fizz(figs/common.js)만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림 없음. 160문항으로 넓힐 때 필요하면 FIG.l4_이름 = p => svg(...) 꼴로 여기에 보탠다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l4_jar: 탄산음료 컵을 넣고 뚜껑을 닫은 용기(판 하나 또는 둘). 캔버스는 판 둘일 때 340 × 230.
  //   panels[{cap, bubbles, air}]  cap: 판 아래 이름((가), (나)). bubbles: 컵 속 기포의 양 0~3(0개, 3개, 7개, 12개. 2 이상이면 수면에도 그린다).
  //                               air: 'out'이면 뚜껑의 구멍에서 위로 나가는 화살표, 'in'이면 들어가는 화살표, 없으면 화살표 없음.
  //   liquidName  컵 속 액체의 이름표(기본 '탄산음료', ''면 없음). 첫 판 왼쪽에 쓰고 지시선으로 잇는다.
  //   airName     화살표 옆의 글(기본 '공기', ''면 없음).
  //   label       그림 설명글.
  // 두 판의 용기, 컵, 액체의 색과 양은 같다. 손, 펌프, 압력이라는 글자는 그리지 않는다. 난수는 쓰지 않는다.
  const JB = [[0.3, 0.78], [0.68, 0.5], [0.45, 0.22], [0.75, 0.84], [0.2, 0.46], [0.58, 0.1], [0.3, 0.08], [0.5, 0.66], [0.8, 0.28], [0.16, 0.24], [0.56, 0.4], [0.4, 0.93]];
  const JN = [0, 3, 7, 12];
  FIG.l4_jar = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const txt = v => (typeof v === 'string' ? v : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ cap: '(가)', bubbles: 1 }, { cap: '(나)', bubbles: 3, air: 'out' }];
    const name = p.liquidName == null ? '탄산음료' : txt(p.liquidName);
    const airName = p.airName == null ? '공기' : txt(p.airName);
    const n = list.length, jw = 110, gap = 40, lm = name ? [...name].length * 14 + 12 : 10;
    const yL = 50, yJ = 62, yB = 196, cT = 112, cB = 192, yS = 126;
    const anyCap = list.some(q => txt(q.cap));
    const W = lm + n * jw + (n - 1) * gap + 12, H = yB + (anyCap ? 34 : 10);
    const hw = y => 29 - 6 * (y - cT) / (cB - cT);
    const dot = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="#ffffff" stroke="#5b6675" stroke-width="1.2"/>`;
    let s = '';
    list.forEach((q, i) => {
      const x = lm + i * (jw + gap), cx = x + jw / 2;
      const lv = Math.max(0, Math.min(3, Math.round(typeof q.bubbles === 'number' && isFinite(q.bubbles) ? q.bubbles : 0)));
      // 용기 몸통
      s += `<path d="M${x},${yJ} L${x},${yB - 10} Q${x},${yB} ${x + 10},${yB} L${x + jw - 10},${yB} Q${x + jw},${yB} ${x + jw},${yB - 10} L${x + jw},${yJ} Z" fill="#f8fbfe" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      // 컵과 탄산음료
      s += poly([[cx - hw(cT), cT], [cx - hw(cB), cB], [cx + hw(cB), cB], [cx + hw(cT), cT]], '#ffffff', { stroke: 'none', sw: 0 });
      s += poly([[cx - hw(yS), yS], [cx - hw(cB), cB], [cx + hw(cB), cB], [cx + hw(yS), yS]], '#fbf0c4', { stroke: 'none', sw: 0 });
      s += line2([[cx - hw(yS) + 1, yS], [cx + hw(yS) - 1, yS]], SUB, 1.3);
      // 이름표(첫 판만)
      if (i === 0 && name) s += leader(lm - 6, 158, cx - 21, 158) + T(lm - 9, 158, name, { size: 14, anchor: 'end' });
      // 기포
      JB.slice(0, JN[lv]).forEach((b, k) => { s += dot(cx - 18 + b[0] * 36, yS + 7 + b[1] * 51, 2.4 + (k % 3) * 0.4); });
      if (lv >= 2) (lv === 3 ? [-15, -5, 6, 16] : [-8, 9]).forEach(dx => { s += dot(cx + dx, yS - 1.5, 2.6); });
      s += line2([[cx - hw(cT), cT], [cx - hw(cB), cB], [cx + hw(cB), cB], [cx + hw(cT), cT]], INK, 2);
      // 뚜껑과 구멍
      s += box(x - 5, yL, jw + 10, 12, { fill: '#cfd6df', r: 4 });
      s += box(cx - 8, yL - 9, 16, 9, { fill: '#5b6675', r: 2, sw: 1.6 });
      s += `<circle cx="${r2(cx)}" cy="${yL - 4.5}" r="2.2" fill="#ffffff" stroke="none"/>`;
      // 공기의 화살표
      if (q.air === 'out' || q.air === 'in') {
        s += q.air === 'out' ? arrow(cx, yL - 13, cx, 9, { w: 3, head: 10 }) : arrow(cx, 9, cx, yL - 13, { w: 3, head: 10 });
        if (airName) s += T(cx + 13, 22, airName, { size: 14, anchor: 'start' });
      }
      const cap = txt(q.cap); if (cap) s += caption(cx, yB + 20, cap);
    });
    return svg(W, H, s, txt(p.label) || '컵을 넣고 뚜껑을 닫은 용기');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l4_bottles: 뚜껑이 닫힌 같은 모양의 병(둘 또는 셋). 캔버스는 병 둘이고 이름표가 '탄산수'일 때 256 × 234.
  //   bottles[{cap, temp}]  cap: 병 아래의 굵은 이름((가), (나)). temp: 그 아래에 적는 온도 값('6 ℃').
  //   liquidName            병 속 액체의 이름표(기본 '탄산수', ''면 없음). 첫 병 왼쪽에 쓰고 지시선으로 잇는다.
  //   label                 그림 설명글.
  // 모든 병의 모양, 액체의 양, 물빛은 같다(온도는 값으로만 알린다). 기포는 그리지 않는다. 난수는 쓰지 않는다.
  FIG.l4_bottles = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const txt = v => (typeof v === 'string' ? v : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    let list = (Array.isArray(p.bottles) ? p.bottles : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ cap: '(가)', temp: '10 ℃' }, { cap: '(나)', temp: '30 ℃' }];
    const name = p.liquidName == null ? '탄산수' : txt(p.liquidName);
    const n = list.length, bw = 64, hw = bw / 2, gap = n === 3 ? 40 : 56, lm = name ? [...name].length * 14 + 16 : 12;
    const yC = 14, yN = 26, yH = 52, yD = 88, yB = 180, yS = 72;
    const anyCap = list.some(q => txt(q.cap)), anyTemp = list.some(q => txt(q.temp));
    const W = lm + n * bw + (n - 1) * gap + 14, H = yB + (anyCap ? 22 : 0) + (anyTemp ? 22 : 0) + 10;
    // 병의 테두리(원점은 병의 가운데 축): 목, 어깨 곡선, 몸통, 둥근 바닥
    const shape = `M-9,${yN} L-9,${yH} C-9,68 ${-hw},66 ${-hw},${yD} L${-hw},${yB - 10} Q${-hw},${yB} ${-hw + 10},${yB} L${hw - 10},${yB} Q${hw},${yB} ${hw},${yB - 10} L${hw},${yD} C${hw},66 9,68 9,${yH} L9,${yN} Z`;
    let g = `<clipPath id="g-l4-bottle"><path d="${shape}"/></clipPath>`;
    g += `<path d="${shape}" fill="#f8fbfe" stroke="none"/>`;
    g += `<g clip-path="url(#g-l4-bottle)"><rect x="${-hw}" y="${yS}" width="${bw}" height="${yB - yS}" fill="#d6eaf8"/><line x1="${-hw}" y1="${yS}" x2="${hw}" y2="${yS}" stroke="#3d6fa8" stroke-width="1.5"/></g>`;
    g += `<path d="${shape}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    g += box(-10.5, 31, 21, 4, { fill: '#e9eef4', r: 2, sw: 1.4 });
    g += box(-12, yC, 24, 14, { fill: '#5b6675', r: 3 });
    g += line2([[-6, yC + 4], [-6, yC + 10]], '#cfd6df', 1.3) + line2([[0, yC + 4], [0, yC + 10]], '#cfd6df', 1.3) + line2([[6, yC + 4], [6, yC + 10]], '#cfd6df', 1.3);
    let s = '';
    list.forEach((q, i) => {
      const cx = lm + i * (bw + gap) + hw;
      s += `<g transform="translate(${r2(cx)} 0)">${g}</g>`;
      if (i === 0 && name) s += leader(lm - 6, 132, cx - 20, 132) + T(lm - 9, 132, name, { size: 14, anchor: 'end' });
      const cap = txt(q.cap), temp = txt(q.temp);
      if (cap) s += caption(cx, yB + 18, cap);
      if (temp) s += T(cx, yB + (anyCap ? 40 : 18), temp, { size: 14 });
    });
    return svg(W, H, s, txt(p.label) || '뚜껑이 닫힌 병');
  };
})(FIG);

/* ====================== 레슨 5 녹는점과 끓는점 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 5 녹는점과 끓는점 · 레슨 전용 그림
// 이 레슨의 시범 4문항은 공용 그림(heatcurve)과 표(table)만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림을 보탤 때는 FIG.l5_이름 = p => { let s = ''; return svg(360, 240, s, '그림 설명'); }; 꼴로 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/11-write.js ═════
// 중2 Ⅰ 물질의 특성 · 레슨 5 녹는점과 끓는점 · 묶음 1(번호 5~10)
// 이 묶음은 공용 그림(heatcurve)과 표(table)만 쓴다. 새 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/12-write.js ═════
// 중2 Ⅰ 물질의 특성 · 레슨 5 녹는점과 끓는점 · 묶음 2(번호 11~16)
// 이 묶음은 공용 그림(heatcurve)과 표(table)만 쓴다. 새 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/13-write.js ═════
// 중2 Ⅰ 물질의 특성 · 레슨 5 녹는점과 끓는점 · 묶음 3(번호 17~22)
// 이 묶음은 공용 그림(heatcurve)과 표(table)만 쓴다. 새 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

/* ====================== 레슨 6 순물질과 혼합물 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 6 순물질과 혼합물 · 레슨 전용 그림
// 이 레슨의 시범 3문항은 공용 그림(heatcurve)과 표만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림 없음
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l6_groups: 물질 이름 카드를 두 상자에 나누어 놓은 분류 그림(폭 336, 높이는 카드 수에 따라 194~238쯤).
  //   groups: [{ title: 상자 제목, items: [카드에 적을 이름, 4개까지] }] 정확히 둘. 받은 차례대로 왼쪽, 오른쪽 상자에 그린다.
  //   band:   상자 위 가운데에 놓는 띠의 글(예: '분류 기준 ㉠'). 주면 띠에서 두 상자로 가지선을 긋는다. 없으면 띠를 그리지 않는다.
  //   label:  그림 설명글. 답이 되는 말을 넣지 않는다.
  // 두 상자의 색과 크기는 똑같다(색에 뜻이 없다). 카드는 받은 차례대로 위에서 아래로 놓는다. 이름은 여섯 글자 안으로 쓴다.
  FIG.l6_groups = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const esc = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    const tw = (t, size) => { let w = 0; for (const ch of String(t)) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : 0.6; return w * size; };
    let G = (Array.isArray(p.groups) ? p.groups : []).filter(g => g && typeof g === 'object').slice(0, 2);
    if (G.length < 2) G = [{ title: '(가)', items: ['A', 'B', 'C'] }, { title: '(나)', items: ['D', 'E', 'F'] }];
    const items = G.map(g => (Array.isArray(g.items) ? g.items : []).map(esc).filter(t => t).slice(0, 4));
    const n = Math.max(1, items[0].length, items[1].length);
    const band = esc(p.band);
    const W = 336, M = 8, GAP = 16, bw = (W - 2 * M - GAP) / 2, HH = 32, CH = 34, CG = 10, PAD = 12;
    const y0 = band ? 54 : 8, bh = HH + PAD + n * CH + (n - 1) * CG + PAD, H = y0 + bh + 8;
    let s = '';
    if (band) {
      const w = Math.max(96, tw(band, 15) + 32), bx = (W - w) / 2, c1 = M + bw / 2, c2 = M + bw + GAP + bw / 2;
      s += line2([[W / 2, 34], [W / 2, 44]], SUB, 1.6) + line2([[c1, y0], [c1, 44], [c2, 44], [c2, y0]], SUB, 1.6);
      s += box(bx, 6, w, 28, { fill: '#fff', sw: 2, r: 14 }) + T(W / 2, 20.5, band, { size: 15, weight: 700, halo: false });
    }
    G.forEach((g, i) => {
      const x = M + i * (bw + GAP), cx = x + bw / 2, xr = x + bw, yh = y0 + HH;
      s += box(x, y0, bw, bh, { fill: 'url(#g-paper)', sw: 2, r: 10 });
      s += `<path d="M${r2(x + 1)},${r2(yh)} L${r2(x + 1)},${r2(y0 + 11)} Q${r2(x + 1)},${r2(y0 + 1)} ${r2(x + 11)},${r2(y0 + 1)} L${r2(xr - 11)},${r2(y0 + 1)} Q${r2(xr - 1)},${r2(y0 + 1)} ${r2(xr - 1)},${r2(y0 + 11)} L${r2(xr - 1)},${r2(yh)} Z" fill="#e4ebf3" stroke="none"/>`;
      s += line2([[x, yh], [xr, yh]], INK, 1.6, { cap: 'butt' });
      s += box(x, y0, bw, bh, { fill: 'none', sw: 2, r: 10 });
      const title = esc(g.title);
      if (title) s += T(cx, y0 + HH / 2 + 1, title, { size: 15, weight: 700, halo: false });
      items[i].forEach((t, j) => {
        const cy = yh + PAD + j * (CH + CG);
        s += box(x + 14, cy, bw - 28, CH, { fill: '#fff', sw: 1.6, r: 8 }) + T(cx, cy + CH / 2 + 0.5, t, { size: 15, halo: false });
      });
    });
    return svg(W, H, s, esc(p.label) || '이름 카드를 두 상자에 나누어 놓은 그림');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/12-write.js ═════
// 묶음 2(번호 11~16)는 새 그림이 없다. 15번은 앞 묶음의 FIG.l6_groups를 band 인자와 함께 그대로 부르고, 14번과 16번은 공용 그림 heatcurve만 쓴다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 새 레슨 전용 그림 없음
})(FIG);

/* ====================== 레슨 7 밀도 차로 분리하기 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 7 밀도 차로 분리하기 · 레슨 전용 그림
// 시범 3문항은 공용 그림(figs/common.js의 sepfunnel)과 표만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
// 160문항으로 넓힐 때 공용 그림으로 그릴 수 없는 것(볍씨를 넣은 소금물 등)을 FIG.l7_이름으로 여기에 보탠다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // (레슨 전용 그림 없음)
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l7/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l7-grain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#a9b2bf"/></linearGradient>');

  // FIG.l7_float: 액체에 넣은 고체 알갱이가 뜨고 가라앉은 모습(비커 한 개 또는 두 개).
  //   p.panels: [{ liquid, tint, groups, cap }] 2개까지. 판 하나의 폭은 액체 이름의 길이에 따라 정해진다(판 둘일 때 액체 이름은 네 글자 안으로).
  //     liquid: 액체 이름표(비커 왼쪽 바깥에 쓰고 지시선으로 잇는다. ''이면 없음)
  //     tint: 액체의 색 번호 0~4(층을 가르는 데만 쓰고 밀도와 관계없다)
  //     groups: [{ name, at, n, shape }] 알갱이 무리. at은 'top'(수면에 걸친다) 또는 'bottom'(바닥에 닿는다), n은 알갱이 수 1~8(기본 5),
  //             shape는 'grain'(기본, 길쭉한 알갱이), 'bead'(둥근 알갱이), 'chip'(네모 조각). 색은 모두 같다. 이름은 무리 바로 위에 적는다.
  //             같은 자리에 무리가 둘이면 왼쪽과 오른쪽으로 나누어 놓는다. 함수는 받은 자리대로 그리고 밀도로 다시 줄 세우지 않는다.
  //     cap: 판 아래 이름((가), (나))
  //   p.label: 그림 설명글(답이 되는 말을 넣지 않는다)
  FIG.l7_float = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const TINT = ['#d6e9fa', '#fbf0c4', '#d9f0dc', '#fbdde6', '#e6e9ee'];
    const ANG = [-10, 7, -4, 12, -8, 5, -13, 9];
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    const tw = (t, size) => { let w = 0; for (const ch of String(t)) w += ch.codePointAt(0) > 0x2E7F ? 1 : ch === ' ' ? 0.3 : /[().,]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.7 : 0.58; return w * size; };
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ liquid: '액체', groups: [{ name: 'X', at: 'top' }, { name: 'Y', at: 'bottom' }] }];
    const two = list.length === 2, bw = two ? 112 : 140, sp = two ? 17 : 19, rx = two ? 7 : 8, rs = 9.5;
    const yT = 14, yW = 54, yB = 188, ym = 118, gap = 8;
    const anyCap = list.some(q => txt(q.cap));
    const fillG = `fill="url(#g-l7-grain)" stroke="${INK}" stroke-width="1.5"`;
    const grain = (gx, gy, shape, a) => shape === 'bead' ? `<circle cx="${r2(gx)}" cy="${r2(gy)}" r="5.5" ${fillG}/>`
      : shape === 'chip' ? `<rect x="${r2(gx - 6)}" y="${r2(gy - 4.5)}" width="12" height="9" rx="1.5" ${fillG}/>`
        : `<ellipse cx="${r2(gx)}" cy="${r2(gy)}" rx="${rx}" ry="4.5" ${fillG} transform="rotate(${a} ${r2(gx)} ${r2(gy)})"/>`;
    let s = '', x = 4;
    list.forEach(q => {
      const liq = txt(q.liquid), lm = liq ? tw(liq, 14) + 16 : 8, xl = x + lm, xr = xl + bw, cx = (xl + xr) / 2;
      const ti = Math.max(0, Math.min(4, Math.round(+q.tint) || 0));
      // 액체와 수면
      s += `<path d="M${r2(xl + 1)},${yW} L${r2(xl + 1)},${yB - 5} Q${r2(xl + 1)},${yB - 1} ${r2(xl + 5)},${yB - 1} L${r2(xr - 5)},${yB - 1} Q${r2(xr - 1)},${yB - 1} ${r2(xr - 1)},${yB - 5} L${r2(xr - 1)},${yW} Z" fill="${TINT[ti]}"/>`;
      s += `<line x1="${r2(xl + 1)}" y1="${yW}" x2="${r2(xr - 1)}" y2="${yW}" stroke="#3d6fa8" stroke-width="1.5"/>`;
      // 알갱이 무리: 수면의 무리는 한 줄로 수면에 걸치고, 바닥의 무리는 바닥에서부터 쌓는다
      const groups = (Array.isArray(q.groups) ? q.groups : []).filter(g => g && typeof g === 'object').slice(0, 4);
      let k = 0;
      ['top', 'bottom'].forEach(at => {
        const G = groups.filter(g => (g.at === 'top' ? 'top' : 'bottom') === at), pw = (bw - 20) / Math.max(1, G.length);
        G.forEach((g, j) => {
          const ra = xl + 10 + j * pw + 3, rb = xl + 10 + (j + 1) * pw - 3, gx = (ra + rb) / 2, c = Math.max(1, Math.floor((rb - ra) / sp));
          let n = Math.max(1, Math.min(8, Math.round(+g.n) || 5));
          const rows = [];
          if (at === 'top') rows.push(Math.min(n, c));
          else { let cap = c; while (n > 0 && rows.length < 3) { const m = Math.min(n, cap); rows.push(m); n -= m; cap = Math.max(1, cap - 1); } }
          rows.forEach((m, r) => {
            for (let i = 0; i < m; i++) {
              const px = gx + (i - (m - 1) / 2) * sp, py = at === 'top' ? yW + (k % 2 ? 1.5 : -0.5) : yB - 7 - r * rs;
              s += grain(px, py, g.shape, ANG[k % 8]); k++;
            }
          });
          const nm = txt(g.name), ly = at === 'top' ? yW - 21 : yB - 3 - rows.length * rs - 15;
          if (nm) s += [...nm].length === 1 && !/[㉠-㉻]/.test(nm) ? badge(gx, ly, nm, { r: 10 }) : T(gx, ly, nm, { size: 16, weight: 700 });
        });
      });
      // 비커의 테두리
      s += `<path d="M${r2(xl - 5)},${yT - 2} L${r2(xl)},${yT + 2} L${r2(xl)},${yB - 5} Q${r2(xl)},${yB} ${r2(xl + 5)},${yB} L${r2(xr - 5)},${yB} Q${r2(xr)},${yB} ${r2(xr)},${yB - 5} L${r2(xr)},${yT}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      // 액체 이름표: 비커 왼쪽 바깥, 지시선은 알갱이가 없는 가운데 높이를 가리킨다
      if (liq) s += leader(xl - 6, ym, xl + 9, ym) + T(xl - 8, ym, liq, { size: 14, anchor: 'end' });
      if (txt(q.cap)) s += caption(cx, yB + 20, txt(q.cap));
      x = xr + 12 + gap;
    });
    return svg(Math.ceil(x - gap), yB + (anyCap ? 32 : 10), s, txt(p.label) || '액체에 넣은 고체 알갱이');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l7/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 10~15)에는 새 그림이 없다.
  // 11과 12는 공용 그림 layers, 13은 공용 그림 sepfunnel, 15는 앞 묶음에서 만든 FIG.l7_float(판 둘)을 그대로 부른다.
})(FIG);

/* ====================== 레슨 8 재결정 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 8 재결정 · 레슨 전용 그림
// 이 레슨의 시범 3문항은 공용 그림(figs/common.js의 solcurve)만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 여기에 FIG.l8_이름 = p => svg(...) 꼴로 보탠다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l8/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l8_filter: 거름 장치로 용액을 거르는 모습(272 × 236).
  //   작은 비커를 기울여 유리 막대를 따라 용액을 붓고, 거름종이를 끼운 깔때기 아래에 받는 비커가 있다. 스탠드는 그리지 않는다.
  //   인자: a(거름종이 위 고체를 가리키는 기호, 기본 'A', ''이면 없음), b(받는 비커 속 액체를 가리키는 기호, 기본 'B', ''이면 없음),
  //         paperName(거름종이 이름표, 기본 '거름종이', ''이면 없음), crystal(거름종이 위의 결정을 그릴지, 기본 참), label(그림 설명글)
  //   물질 이름은 그리지 않는다. 용액의 색은 세 곳 모두 같다(뜻이 없다).
  FIG.l8_filter = p => {
    p = p && typeof p === 'object' ? p : {};
    const txt = (v, d) => (typeof v === 'string' ? v.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;') : d);
    const a = txt(p.a, 'A'), b = txt(p.b, 'B'), paper = txt(p.paperName, '거름종이');
    const LIQ = '#d6e9fa', GLASS = '#f8fbfe', EDGE = '#3d6fa8', FLOW = '#7fb9e6';
    const W = 272, H = 236, cx = 150;
    const pth = (d, fill, st, sw) => `<path d="${d}" fill="${fill || 'none'}" stroke="${st || INK}" stroke-width="${sw == null ? 2 : sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    let s = '';

    // 받는 비커와 모인 액체(수면 198)
    const bx = 110, by = 150, bw = 80, bB = 228, wl = 198;
    s += `<rect x="${bx + 1}" y="${wl}" width="${bw - 2}" height="${bB - wl - 1}" fill="${LIQ}"/>`;
    s += line2([[bx + 1, wl], [bx + bw - 1, wl]], EDGE, 1.5);

    // 깔때기(유리): 위 폭 92, 관은 받는 비커 속 수면 위에서 끝난다
    s += poly([[cx - 46, 70], [cx + 46, 70], [cx + 5, 128], [cx + 5, 170], [cx - 5, 178], [cx - 5, 128]], GLASS, { sw: 2 });
    // 떨어지는 방울
    s += `<circle cx="${cx}" cy="187" r="2.6" fill="${FLOW}" stroke="none"/>`;
    // 거름종이와 그 속의 용액(수면 84)
    const paperPts = [[cx - 40, 64], [cx + 40, 64], [cx, 122]];
    const hw = y => 40 * (122 - y) / 58;
    s += poly(paperPts, '#ffffff', { stroke: SUB, sw: 1.6 });
    s += poly([[cx - hw(84), 84], [cx + hw(84), 84], [cx, 122]], LIQ, { stroke: 'none', sw: 0 });
    s += line2([[cx - hw(84) + 1, 84], [cx + hw(84) - 1, 84]], EDGE, 1.4);
    s += poly(paperPts, 'none', { stroke: SUB, sw: 1.6 });
    // 거름종이 위에 걸러진 결정(모난 알갱이)
    if (p.crystal !== false) [[cx, 113], [cx - 5, 105], [cx + 5, 105], [cx - 10, 97], [cx, 97], [cx + 10, 97]].forEach(c => {
      s += poly([[c[0], c[1] - 4.5], [c[0] + 4.5, c[1]], [c[0], c[1] + 4.5], [c[0] - 4.5, c[1]]], '#ffffff', { sw: 1.4 });
    });
    // 받는 비커의 테두리
    s += pth(`M${bx - 3},${by} L${bx},${by + 3} L${bx},${bB - 5} Q${bx},${bB} ${bx + 5},${bB} L${bx + bw - 5},${bB} Q${bx + bw},${bB} ${bx + bw},${bB - 5} L${bx + bw},${by + 3} L${bx + bw + 3},${by}`, 'none', INK, 2.2);

    // 기울인 작은 비커: 따르는 쪽 입구 끝이 (120, 44), 시계 방향으로 62도 기울였다
    const lx = 120, ly = 44, co = Math.cos(62 * Math.PI / 180), si = Math.sin(62 * Math.PI / 180);
    const g = (x, y) => [lx + x * co - y * si, ly + x * si + y * co];
    const c1 = g(-40, 0), c2 = g(-40, 48), c3 = g(0, 48), c4 = g(0, 0);
    s += poly([c1, c2, c3, c4], GLASS, { stroke: 'none', sw: 0 });
    // 비커 속 용액: 수면은 수평(y = 46)
    const ys = 46, tB = (c3[1] - ys) / (c3[1] - c2[1]), tR = (ys - c4[1]) / (c3[1] - c4[1]);
    const pL = [c3[0] + (c2[0] - c3[0]) * tB, ys], pR = [c4[0] + (c3[0] - c4[0]) * tR, ys];
    s += poly([pR, c3, pL], LIQ, { stroke: 'none', sw: 0 });
    s += line2([pL, pR], EDGE, 1.4);
    s += line2([c1, c2, c3, c4], INK, 2.2);

    // 유리 막대와 막대를 타고 흐르는 용액
    const rx = y => 111.3 + 27 * (y - 10) / 82;
    s += line2([[rx(47) - 3.3, 48], [rx(84) - 3.3, 85]], FLOW, 3);
    s += `<line x1="${r2(rx(10))}" y1="10" x2="${r2(rx(92))}" y2="92" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<line x1="${r2(rx(10))}" y1="10" x2="${r2(rx(92))}" y2="92" stroke="#eef6fc" stroke-width="2.2" stroke-linecap="round"/>`;

    // 이름표와 기호(오른쪽 여백)
    if (paper) s += leader(204, 54, cx + 35, 66) + T(207, 52, paper, { size: 14, anchor: 'start' });
    if (a) s += leader(221, 104, cx + 10, 100) + badge(232, 104, a.slice(0, 2));
    if (b) s += leader(221, 212, 178, 212) + badge(232, 212, b.slice(0, 2));
    return svg(W, H, s, txt(p.label, '') || '거름 장치로 용액을 거르는 모습');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l8/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 11~16)는 공용 그림 solcurve와 표만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

/* ====================== 레슨 9 증류 ====================== */
// 중2 Ⅰ 물질의 특성 · 레슨 9 증류 · 레슨 전용 그림
// 시범 3문항은 공용 그림(heatcurve, distill, sepfunnel)만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 여기에 FIG.l9_이름 = p => svg(...) 꼴로 보탠다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l9/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-l9-tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9d2dd"/><stop offset=".45" stop-color="#f4f7fa"/><stop offset="1" stop-color="#b4bfcc"/></linearGradient>');

  // FIG.l9_tower: 증류탑. 세로로 긴 탑의 왼쪽 아래로 원유가 들어가고, 오른쪽으로 분리된 물질이 나오는 출구가 위아래로 놓인다.
  //   outs   출구의 이름 배열. 위에서 아래 차례이고 받은 대로 그린다(끓는점으로 다시 줄 세우지 않는다). 5개까지. 기본 ['A', 'B', 'C']
  //          한 글자 기호는 배지로, ㉠ 같은 원문자는 굵은 글자로, 그 밖의 이름은 화살표 오른쪽에 글자로 적는다.
  //   feed   들어가는 물질의 이름. 기본 '원유'. ''이면 적지 않는다.
  //   small  그림 보기용 작은 판(164 × 172). 이름은 세 글자까지. 큰 판은 300 × 244이고 이름은 여섯 글자까지.
  //   label  그림 설명글. 답이 되는 말을 넣지 않는다.
  // 출구의 모양과 색은 모두 같다(자리만 다르다). 탑 안의 온도나 기체의 움직임은 그리지 않는다.
  FIG.l9_tower = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const sm = !!p.small;
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    let outs = (Array.isArray(p.outs) ? p.outs : []).map(txt).slice(0, 5);
    if (!outs.length) outs = ['A', 'B', 'C'];
    const feed = p.feed == null ? '원유' : txt(p.feed);
    const W = sm ? 164 : 300, H = sm ? 172 : 244;
    const x0 = sm ? 40 : 92, tw = sm ? 46 : 64, x1 = x0 + tw, top = sm ? 12 : 14, bot = sm ? 158 : 222, r = tw / 2;
    const n = outs.length, yA = top + r + 4, yB = bot - 44, yIn = bot - 15;
    const ys = outs.map((t, i) => (n === 1 ? (yA + yB) / 2 : yA + (yB - yA) * i / (n - 1)));
    const aL = sm ? 5 : 22, aLen = sm ? 27 : 36, nx = x1 + (sm ? 31 : 40);
    let s = '';
    // 받침과 탑의 몸통(위는 둥글다)
    s += box(x0 - 8, bot, tw + 16, 8, { fill: '#dfe5ec', r: 3 });
    s += `<path d="M${r2(x0)},${r2(bot)} L${r2(x0)},${r2(top + r)} A${r2(r)},${r2(r)} 0 0 1 ${r2(x1)},${r2(top + r)} L${r2(x1)},${r2(bot)} Z" fill="url(#g-l9-tower)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    // 출구마다 탑 안의 단, 짧은 관, 나가는 화살표, 이름
    ys.forEach((y, i) => {
      s += line2([[x0 + 9, y + 6], [x1 - 1, y + 6]], SUB, 1.4);
      s += box(x1 - 1, y - 4, 11, 8, { fill: '#eef2f6', sw: 1.8, r: 1 });
      s += arrow(x1 + 12, y, x1 + aLen, y, { w: 2.2, head: 8 });
      const t = outs[i]; if (!t) return;
      const one = [...t].length === 1;
      if (one && !/[㉠-㉻]/.test(t)) s += badge(nx + 12, y, t, { r: 10 });
      else if (one) s += T(nx + 10, y, t, { size: 17, weight: 700 });
      else s += T(nx, y, t, { size: sm ? 14 : 15, anchor: 'start' });
    });
    // 들어가는 관과 화살표, 이름
    s += box(x0 - 10, yIn - 4, 11, 8, { fill: '#eef2f6', sw: 1.8, r: 1 });
    s += arrow(aL, yIn, x0 - 11, yIn, { w: 2.2, head: 8 });
    if (feed) s += T((aL + x0 - 11) / 2, yIn - 15, feed, { size: sm ? 14 : 15 });
    return svg(W, H, s, txt(p.label) || '증류탑과 물질이 나오는 곳');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l9/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l9_pot: 바닷물에서 마실 물을 얻는 간이 장치의 단면(가열하기 전). 캔버스 300 × 234.
  //   가열 장치 위의 냄비, 냄비 속 액체, 냄비 한가운데에 세운 빈 컵, 손잡이가 아래로 가게 뒤집어 덮은 뚜껑, 뚜껑 위의 얼음을 그린다.
  //   marks       기호 배지 {ice: 'A', cup: 'B'}. 기본은 ice 'A', cup 'B'. ''이면 그 기호를 붙이지 않는다. 두 글자까지.
  //   liquidName  냄비 속 액체의 이름표(왼쪽 바깥). 기본 '바닷물'. ''이면 적지 않는다. 세 글자까지.
  //   lidName     뚜껑의 이름표(왼쪽 위 바깥). 기본 '뚜껑'. ''이면 적지 않는다. 세 글자까지.
  //   label       그림 설명글. 답이 되는 말을 넣지 않는다.
  // 컵의 위쪽 끝은 액체의 수면보다 높다. 물방울, 김, 컵에 모인 액체는 그리지 않는다(결과를 묻는 문항에 쓴다).
  FIG.l9_pot = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    const mk = p.marks && typeof p.marks === 'object' && !Array.isArray(p.marks) ? p.marks : {};
    const a = mk.ice == null ? 'A' : txt(mk.ice), b = mk.cup == null ? 'B' : txt(mk.cup);
    const ln = p.liquidName == null ? '바닷물' : txt(p.liquidName), lidN = p.lidName == null ? '뚜껑' : txt(p.lidName);
    const W = 300, H = 234, cx = 150, xl = 70, xr = 230, yTop = 101, yBot = 200, yW = 160, cupT = 136, cupB = 197;
    const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2" fill="${SUB}"/>`;
    let s = '';
    // 가열 장치
    s += box(66, 204, 168, 14, { fill: 'url(#g-metal)', r: 3 }) + box(82, 218, 136, 9, { fill: '#9aa6b6', r: 2 });
    s += line2([[80, 211], [200, 211]], SUB, 1.3) + `<circle cx="218" cy="211" r="3" fill="#5b6675" stroke="${INK}" stroke-width="1.2"/>`;
    // 냄비 안쪽과 액체
    s += `<rect x="${xl + 1}" y="${yTop}" width="${xr - xl - 2}" height="${yBot - yTop - 1}" fill="#f8fbfe"/>`;
    s += `<rect x="${xl + 1}" y="${yW}" width="${xr - xl - 2}" height="${yBot - yW - 1}" fill="#d6eaf8"/>` + line2([[xl + 1, yW], [xr - 1, yW]], '#3d6fa8', 1.5);
    // 빈 컵(위가 열려 있고 수면보다 높다)
    const cup = [[cx - 22, cupT], [cx - 19, cupB], [cx + 19, cupB], [cx + 22, cupT]];
    s += poly(cup, '#ffffff', { stroke: '#ffffff', sw: 0 }) + line2(cup, INK, 2);
    // 냄비의 손잡이와 몸통
    s += box(xl - 15, 112, 15, 8, { fill: '#5b6675', sw: 1.6, r: 2 }) + box(xr, 112, 15, 8, { fill: '#5b6675', sw: 1.6, r: 2 });
    s += `<path d="M${xl},${yTop} L${xl},${yBot - 6} Q${xl},${yBot} ${xl + 6},${yBot} L${xr - 6},${yBot} Q${xr},${yBot} ${xr},${yBot - 6} L${xr},${yTop}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    // 뒤집어 덮은 뚜껑(가운데가 가장 낮다)과 아래로 향한 손잡이
    s += `<path d="M58,92 Q${cx},128 242,92 L242,97 Q${cx},135 58,97 Z" fill="url(#g-metal)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    s += poly([[cx - 6, 116], [cx + 6, 116], [cx + 8, 126], [cx - 8, 126]], '#5b6675', { sw: 1.8 });
    // 뚜껑 위의 얼음
    [[130, 101.5, -8], [150, 102.5, 5], [170, 101.5, 10], [140, 89, 6], [160, 89.5, -6]].forEach(c => {
      s += `<rect x="${r2(c[0] - 6.5)}" y="${r2(c[1] - 6.5)}" width="13" height="13" rx="2" fill="#ffffff" stroke="${SUB}" stroke-width="1.4" transform="rotate(${c[2]} ${r2(c[0])} ${r2(c[1])})"/>`;
    });
    // 기호와 이름표(그림 바깥 여백, 지시선)
    if (a) {
      const bx = 258, by = 62, ax = 171, ay = 100, d = Math.hypot(ax - bx, ay - by);
      s += leader(bx + (ax - bx) / d * 11, by + (ay - by) / d * 11, ax, ay) + dot(ax, ay) + badge(bx, by, [...a].slice(0, 2).join(''));
    }
    if (b) s += leader(251, 152, 160, 152) + dot(160, 152) + badge(262, 152, [...b].slice(0, 2).join(''));
    if (ln) s += T(50, 182, ln, { size: 14, anchor: 'end' }) + leader(53, 182, 96, 182) + dot(96, 182);
    if (lidN) s += T(46, 70, lidN, { size: 14, anchor: 'end' }) + leader(49, 75, 86, 104) + dot(86, 104);
    return svg(W, H, s, txt(p.label) || '냄비와 컵, 뒤집은 뚜껑으로 꾸민 장치');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function g2u1Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function g2u1OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function g2u1Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
