// @ts-nocheck
// 중1 Ⅵ 기체의 성질 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고 기호, 눈금, 입자의 수, 온도와 부피의 값은 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.press, sphere, syringe, gasgraph, cylinder, depth, sizes, bath),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l5_…)이다. 주사기의 눈금, 피스톤의 위치, 그래프의 점, 눌린 깊이는 인자에서 계산해 그린다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u6(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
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
// 중1 Ⅵ 기체의 성질 · 여러 레슨이 함께 쓰는 그림. FIG.이름 = p => svg문자열 꼴이다(이름에 lN_를 붙이지 않는다).
// 쓰는 법과 조심할 것은 figs/COMMON.md, 견본 인자는 tools/common-samples.json, 모음판은 node tools/commonsheet.cjs.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 인자가 이상하면 기본값이나 가장 가까운 값으로 그린다.
//
//   FIG.syringe   끝을 막은 주사기(가로)      FIG.cylinder  실린더와 피스톤(입자 모형)   FIG.gasgraph  그래프
//   FIG.bath      물에 담근 주사기            FIG.sizes     크기가 달라지는 물체 줄      FIG.depth     물속의 공기 방울
//   FIG.press     받침 위의 벽돌              FIG.sphere    둥근 용기 속 입자            FIG.parts     조립용 부품
//
// 색의 약속: 기체 입자는 온도, 압력과 상관없이 회청색 한 가지, 물은 옅은 하늘색 한 가지, 그래프의 선과 화살표는 모두 먹색이다.
// 온도, 압력, 부피의 크기를 색으로 알려 주지 않는다. 색을 바꾸는 인자는 없다.
// 화풍의 약속: 기구는 앞에서 본 납작한 단면 꼴로 그린다(입체 원통, 금색 추를 쓰지 않는다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, badge, move } = K;

  K.addDefs('<radialGradient id="g-c6-ball" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#d6dee8"/><stop offset="1" stop-color="#8494a9"/></radialGradient>');
  K.addDefs('<linearGradient id="g-c6-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e1f1fb"/><stop offset="1" stop-color="#bcdff4"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c6-weight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cbd5"/><stop offset="1" stop-color="#7b8795"/></linearGradient>');
  K.addDefs('<radialGradient id="g-c6-balloon" cx=".36" cy=".32" r=".9"><stop offset="0" stop-color="#fde3dc"/><stop offset="1" stop-color="#ee9f8f"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c6-pball" cx=".36" cy=".32" r=".9"><stop offset="0" stop-color="#fff3dc"/><stop offset="1" stop-color="#f2b566"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c6-bubble" cx=".36" cy=".32" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d3e9f7"/></radialGradient>');
  K.addDefs('<linearGradient id="g-c6-bag" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3c65f"/><stop offset=".45" stop-color="#fbe19a"/><stop offset="1" stop-color="#f0be52"/></linearGradient>');

  // ───────────────────────── 작은 도구 ─────────────────────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const obj = v => (isObj(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  // 그림에 쓸 글자: 글자열과 유한한 수만 받는다(그 밖의 값은 빈 글자)
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => String(+(+v).toFixed(4));
  const lab = v => fmt(v).replace('-', '−'); // 눈금 숫자(음수는 수학 빼기 부호로)
  // 글자 폭 어림(한글과 전각 1, 영문 대문자 0.7, 숫자와 소문자 0.58, 빈칸 0.3)
  const tw = (s, size) => {
    let w = 0;
    for (const ch of (s == null ? '' : String(s))) {
      const c = ch.codePointAt(0);
      w += c > 0x2E7F || ch === '℃' ? 1 : ch === ' ' ? 0.3 : /[()\[\].,:;'|il1]/.test(ch) ? 0.36 : /[A-Z=+<>]/.test(ch) ? 0.7 : 0.58;
    }
    return w * (size || 15);
  };
  // 씨앗 있는 난수(같은 씨앗이면 늘 같은 수열)
  const rng = seed => {
    let a = (Math.round(num(seed, 7)) >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const niceStep = (range, target) => { const raw = range / (target || 8), pw = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pw; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * pw; };
  const ticksOf = (a, b, s) => { const out = []; for (let i = 0; a + i * s <= b + 1e-9 && i < 200; i++) out.push(+(a + i * s).toFixed(6)); return out; };
  const pickEvery = (want, px, need, n) => { for (const c of [want, 2, 4, 5, 10, 20, 50]) if (c >= want && c * px >= need) return c; return Math.max(want, n); };
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="${o.cap || 'round'}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}"${o.r ? ` rx="${r2(o.r)}"` : ''} fill="${o.fill || 'none'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"`}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  const circ = (x, y, r, o = {}) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(Math.max(0, r))}" fill="${o.fill || 'none'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"`}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const pp = pts => pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ');
  // 내용물을 캔버스 가운데에 놓는다. 캔버스가 내용물보다 작으면 내용물을 줄인다.
  const fit = (W, H, lay, label) => {
    const k = Math.min(1, W / lay.W, H / lay.H);
    return svg(W, H, `<g transform="translate(${r2((W - lay.W * k) / 2)} ${r2((H - lay.H * k) / 2)})${k < 1 ? ` scale(${r2(k)})` : ''}">${lay.body}</g>`, label);
  };
  // 한 줄에 다 들어가지 않는 글은 가운데에 가장 가까운 빈칸에서 두 줄로 나눈다
  const wrap2 = (t, size, maxW) => {
    if (tw(t, size) <= maxW) return [t];
    let best = -1;
    for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i;
    return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)];
  };
  // 기호 하나면 배지, 둘 이상이면 굵은 글자
  // 한 글자 이름표는 동그란 딱지로, 이미 동그라미 안에 든 글자(㉠, ①)와 긴 글은 글자 그대로 쓴다.
  const ringed = t => /^[①-⑳㉠-㉻]$/.test(t);
  const mark = (x, y, t, o = {}) => (ringed(t) ? T(x, y, t, Object.assign({ size: 18, weight: 700 }, o)) : [...t].length === 1 ? badge(x, y, t, { r: 10 }) : T(x, y, t, Object.assign({ size: 14, weight: 700 }, o)));
  const markHalf = t => ([...t].length === 1 ? 10 : tw(t, 14) / 2);

  // ═════════════════════════ 기체 입자 ═════════════════════════
  // 입자의 화살표 길이(단계 0~3). 한 판 안에서는 모두 같은 길이다.
  const ALEN = [0, 8, 14, 22], ACOL = '#3f4d61';
  const ball = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="url(#g-c6-ball)" stroke="#526177" stroke-width="${r2(clamp(0.28 * r, 1, 1.4))}"/>`;
  // 한 번의 시도: 벽에서 떨어진 거리의 두 배와 다른 입자까지의 거리 가운데 작은 쪽이 가장 큰 자리에 하나씩 놓는다(고르게 퍼진다).
  // 그다음 입자마다 화살표 방향을 고른다. 방향은 한 바퀴를 입자 수로 고르게 나눈 각도를 하나씩 나눠 주고, 벽이나 다른 입자에 닿으면 빈 쪽으로 돌린다.
  function tryFill(o, n, r, L, seed, latticeOnly) {
    const rnd = rng(seed), [x0, y0, x1, y1] = o.bbox;
    const P = arr(o.pre).map(q => ({ x: q.x, y: q.y, ang: q.ang, pre: true }));
    const dmin = 2 * r + 1.6, wmin = r + 1.2;
    const score = (x, y) => {
      const dw = o.wall(x, y); if (dw < wmin) return -1;
      let d = 1e9; for (const q of P) d = Math.min(d, Math.hypot(q.x - x, q.y - y));
      return d < dmin ? -1 : Math.min(d, 2 * dw);
    };
    let lat = null;
    const lattice = () => {
      if (lat) return lat; lat = [];
      const dy = dmin * 0.867; let row = 0;
      for (let y = y0 + wmin; y <= y1 - wmin + 1e-6; y += dy, row++) for (let x = x0 + wmin + (row % 2 ? dmin / 2 : 0); x <= x1 - wmin + 1e-6; x += dmin) lat.push([x, y]);
      return lat;
    };
    for (let i = P.length; i < n; i++) {
      let best = null;
      if (!latticeOnly) for (let t = 0; t < 140; t++) { const x = x0 + (x1 - x0) * rnd(), y = y0 + (y1 - y0) * rnd(), sc = score(x, y); if (sc > 0 && (!best || sc > best.sc)) best = { sc, x, y }; }
      if (!best) for (const q of lattice()) { const sc = score(q[0], q[1]); if (sc > 0) { const s2 = sc + rnd() * 0.01; if (!best || s2 > best.sc) best = { sc: s2, x: q[0], y: q[1] }; } }
      if (!best) return null;
      P.push({ x: best.x, y: best.y });
    }
    // 놓은 자리를 조금씩 흔들어 더 고르게 편다(벽과 이웃에서 더 멀어지는 쪽으로만 옮긴다)
    const spread = (i, x, y) => {
      const dw = o.wall(x, y); if (dw < wmin) return -1;
      let d = 1e9; for (let j = 0; j < P.length; j++) if (j !== i) d = Math.min(d, Math.hypot(P[j].x - x, P[j].y - y));
      return d < dmin ? -1 : Math.min(d, 2 * dw);
    };
    const pitch = Math.sqrt((x1 - x0) * (y1 - y0) / Math.max(1, n));
    for (let sweep = 0, len = pitch * 0.3; sweep < 12; sweep++, len *= 0.9) for (let i = 0; i < P.length; i++) {
      if (P[i].pre) continue;
      let cur = spread(i, P[i].x, P[i].y);
      for (let t = 0; t < 5; t++) { const a = rnd() * 6.2832, m = len * (0.3 + 0.7 * rnd()), x = P[i].x + m * Math.cos(a), y = P[i].y + m * Math.sin(a), v = spread(i, x, y); if (v > cur) { P[i].x = x; P[i].y = y; cur = v; } }
    }
    let clear = 9, s = '';
    if (L > 0 && P.length) {
      const N = P.length, st = r + 1.5, ph = rnd() * 6.2832, free = P.map((_, i) => ph + i * 6.2832 / N), A = P.map(() => null), near = 2 * (st + L) + 4;
      for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = free[i]; free[i] = free[j]; free[j] = t; }
      const sample = (c, th) => {
        const ux = Math.cos(th), uy = Math.sin(th), out = [], m = Math.max(2, Math.ceil(L / 2));
        for (let e = 0; e <= m; e++) out.push([c.x + ux * (st + L * e / m), c.y + uy * (st + L * e / m)]);
        const hx = c.x + ux * (st + L - 3), hy = c.y + uy * (st + L - 3);
        out.push([hx - uy * 2.6, hy + ux * 2.6], [hx + uy * 2.6, hy - ux * 2.6]);
        return out;
      };
      // 화살표 하나가 벽, 다른 입자, 다른 화살표에서 떨어진 거리(음수면 닿는다)
      const clr = (i, sam) => {
        const c = P[i]; let cl = 99;
        for (const [x, y] of sam) {
          cl = Math.min(cl, o.wall(x, y) - 1.6);
          for (const q of P) if (q !== c) cl = Math.min(cl, Math.hypot(q.x - x, q.y - y) - r - 1.6);
        }
        for (let j = 0; j < N; j++) {
          if (j === i || !A[j] || Math.hypot(P[j].x - c.x, P[j].y - c.y) > near) continue;
          const a = A[j].sam[0], b = A[j].sam[A[j].sam.length - 3], dx = b[0] - a[0], dy = b[1] - a[1], dd = dx * dx + dy * dy || 1;
          for (const [x, y] of sam) { const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / dd, 0, 1); cl = Math.min(cl, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - 3.6); }
        }
        return cl;
      };
      // 입자 i를 지금 자리에 두어도 되는지(벽, 다른 입자, 다른 화살표)
      const posOK = i => {
        const c = P[i]; if (o.wall(c.x, c.y) < wmin) return false;
        for (let j = 0; j < N; j++) {
          if (j === i) continue;
          if (Math.hypot(P[j].x - c.x, P[j].y - c.y) < dmin) return false;
          if (A[j]) for (const u of A[j].sam) if (Math.hypot(u[0] - c.x, u[1] - c.y) < r + 1.6) return false;
        }
        return true;
      };
      const adist = (a, b) => Math.abs((((a - b) % 6.2832) + 9.4248) % 6.2832 - 3.1416);
      const order = P.map((c, i) => i).sort((a, b) => (P[b].pre ? 1 : 0) - (P[a].pre ? 1 : 0) || o.wall(P[a].x, P[a].y) - o.wall(P[b].x, P[b].y));
      // 1) 한 바퀴를 고르게 나눈 각도를 하나씩 나눠 준다
      for (const i of order) {
        const c = P[i]; let pick = null;
        if (c.ang != null) { const sam = sample(c, c.ang); pick = { cl: clr(i, sam), th: c.ang, sam, j: -1 }; }
        else {
          for (let j = 0; j < free.length; j++) { const sam = sample(c, free[j]), cl = clr(i, sam); if (!pick || cl > pick.cl) pick = { cl, th: free[j], sam, j }; if (cl >= 2) break; }
          free.splice(pick.j, 1);
        }
        pick.th0 = pick.th; A[i] = pick;
      }
      // 2) 어딘가에 닿는 화살표는 받은 각도에서 가장 가까운 빈 쪽으로 돌린다(벽에 붙은 입자는 벽 반대쪽 안에서만). 빈 쪽이 없으면 입자를 조금 옮긴다.
      for (let pass = 0; pass < 4; pass++) {
        let changed = false;
        for (const i of order) {
          const c = P[i], cur = clr(i, A[i].sam); A[i].cl = cur;
          if (cur >= 1.5) continue;
          let best = A[i], good = null;
          const cands = c.pre ? [-0.75, -0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6, 0.75].map(d => c.ang + d) : Array.from({ length: 36 }, (_, t) => ph + t * 0.17453);
          for (const th of cands) {
            const sam = sample(c, th), cl = clr(i, sam);
            if (cl >= 1.5) { const da = adist(th, A[i].th0); if (!good || da < good.da) good = { cl, th, sam, da }; }
            else if (cl > best.cl + 0.2) best = { cl, th, sam };
          }
          if (good) best = good;
          else if (!c.pre && best.cl < 1) {
            const ox = c.x, oy = c.y; let mv = null;
            for (let t = 0; t < (N > 14 ? 6 : 12); t++) {
              const a = rnd() * 6.2832, m = Math.max(3, pitch * 0.45) * (0.25 + 0.75 * rnd());
              c.x = ox + m * Math.cos(a); c.y = oy + m * Math.sin(a);
              if (!posOK(i)) continue;
              for (let u = 0; u < 12; u++) { const th = ph + (u + t / 12) * 0.5236, sam = sample(c, th), cl = clr(i, sam); if (cl > (mv ? mv.cl : best.cl) + 0.3) mv = { cl, th, sam, x: c.x, y: c.y }; }
            }
            c.x = ox; c.y = oy;
            if (mv) { c.x = mv.x; c.y = mv.y; best = mv; }
          }
          if (best !== A[i]) { best.th0 = A[i].th0; A[i] = best; changed = true; }
        }
        if (!changed) break;
      }
      for (let i = 0; i < N; i++) {
        clear = Math.min(clear, clr(i, A[i].sam));
        const c = P[i], ux = Math.cos(A[i].th), uy = Math.sin(A[i].th);
        s += arrow(c.x + ux * st, c.y + uy * st, c.x + ux * (st + L), c.y + uy * (st + L), { color: ACOL, w: 1.7, head: Math.min(6, L * 0.7) });
      }
    }
    return { P, s, clear };
  }
  // ■ 칸 안에 입자 n개를 겹치지 않게, 고르게 놓는다. o: {bbox: [x0, y0, x1, y1], wall: (x, y) => 벽까지의 거리(칸 안이면 양수), n, r, L(화살표 길이), seed, pre}
  //   {body, pts, r}를 돌려준다. 칸이 좁아 다 들어가지 않으면 반지름을 조금씩 줄인다(r이 인자보다 작아진다).
  function gasFill(o) {
    const n = clamp(Math.round(num(o.n, 0)), 0, 60), L = Math.max(0, num(o.L, 0));
    let r = clamp(num(o.r, 5), 1.5, 12), res = null;
    if (n <= 0) return { body: '', pts: [], r };
    const seed = Math.round(num(o.seed, 7));
    for (let it = 0; it < 40 && !res && r >= 1; it++) {
      let best = null;
      for (let tr = 0, nt = n > 14 ? 3 : 8; tr < nt; tr++) { // 시도마다 씨앗이 다르다. 화살표가 어디에도 닿지 않는 첫 시도를 쓰고, 없으면 가장 덜 닿는 시도를 쓴다
        const g = tryFill(o, n, r, L, (seed * 7919 + tr * 104729 + it * 31 + 5) >>> 0, tr >= nt - 2);
        if (g && (!best || g.clear > best.clear)) best = g;
        if (best && best.clear >= 1) break;
      }
      if (best) res = best; else r *= 0.92;
    }
    if (!res) return { body: '', pts: [], r };
    return { body: res.s + res.P.map(c => ball(c.x, c.y, r)).join(''), pts: res.P.map(c => [c.x, c.y]), r };
  }
  const rectWall = (x0, y0, x1, y1, holes) => (x, y) => {
    let d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    for (const h of arr(holes)) d = Math.min(d, Math.hypot(x - h.x, y - h.y) - h.r);
    return d;
  };

  // ═════════════════════════ 1. 끝을 막은 주사기(가로) ═════════════════════════
  // 고무풍선(매듭은 dir 쪽: 'right' | 'down')
  const balloonShape = (cx, cy, rx, ry, dir, knot) => {
    let s = '';
    if (knot !== false) s += dir === 'right'
      ? `<polygon points="${pp([[cx + rx - 0.5, cy], [cx + rx + 4.5, cy - 3.2], [cx + rx + 4.5, cy + 3.2]])}" fill="#ee9f8f" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`
      : `<polygon points="${pp([[cx, cy + ry - 0.5], [cx - 3.6, cy + ry + 5.5], [cx + 3.6, cy + ry + 5.5]])}" fill="#ee9f8f" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    s += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="url(#g-c6-balloon)" stroke="${INK}" stroke-width="${rx < 9 ? 1.6 : 2}"/>`;
    if (rx >= 9) s += `<ellipse cx="${r2(cx - rx * 0.4)}" cy="${r2(cy - ry * 0.42)}" rx="${r2(rx * 0.13)}" ry="${r2(ry * 0.22)}" fill="#fff" opacity=".75" transform="rotate(32 ${r2(cx - rx * 0.4)} ${r2(cy - ry * 0.42)})"/>`;
    return s;
  };
  // 가로 주사기 하나. 원점은 0 눈금(몸통 안쪽 왼쪽 벽)의 x, 몸통 바깥 윗면의 y. 기체 칸의 길이는 vol × (BL / max)다.
  function syringeH(o) {
    const sm = !!o.small, BL = o.BL, max = o.max, s = BL / max;
    const BH = sm ? 36 : 50, PW = sm ? 6 : 8, FL = sm ? 4 : 5, HW = sm ? 4 : 5, noz = sm ? 6 : 8, capW = sm ? 7 : 9;
    const cy = BH / 2, it = 2, ib = BH - 2, xe = BL + PW + 4; // xe: 몸통의 오른쪽 끝
    const vol = clamp(num(o.vol, 40), 0, max), xp = vol * s, rodLen = BL + 14, xh = xp + PW + rodLen;
    let b = '', left, right = xh + HW + 1, bottom = BH + FL + 1;
    b += rect(0, it - 1, xe, BH - 2, { fill: '#f8fbfe', stroke: 'none' });
    b += rect(-1 - noz, cy - 3.5, noz + 1, 7, { fill: '#f8fbfe', sw: 1.8, r: 1 });
    // 눈금(몸통 아래쪽 안벽에서 위로)
    const tk = new Map();
    if (o.minor > 0) for (const v of ticksOf(0, max, o.minor)) tk.set(v, false);
    for (const v of ticksOf(0, max, o.step)) tk.set(v, true);
    tk.forEach((major, v) => { const x = v * s; b += seg(x, ib - 0.5, x, ib - (major ? (sm ? 7 : 9) : (sm ? 4 : 5)), major ? INK : '#56637a', major ? 1.5 : 1.1); });
    // 고무풍선(끝 쪽)
    const holes = [];
    if (num(o.balloon, 0) > 0) {
      let rb = clamp(num(o.balloon, 0), 0.1, 1) * (ib - it) / 2 - 1;
      if (2 * rb + 4 > xp) rb = (xp - 4) / 2;
      if (rb >= 2) {
        const knot = 2 + 2 * rb + 6 <= xp;
        b += balloonShape(2 + rb, cy, rb, rb, 'right', knot);
        holes.push({ x: 2 + rb, y: cy, r: rb + 1.5 });
        if (knot) holes.push({ x: 2 + 2 * rb + 2.5, y: cy, r: 4 });
      }
    }
    // 몸통, 손잡이 쪽 턱, 막대, 피스톤
    b += rect(-1, 1, xe + 1, BH - 2, { r: 3 });
    b += rect(xe - 0.5, -FL, 4.5, BH + 2 * FL, { fill: '#e9eef4', sw: 1.8, r: 2 });
    b += rect(xp + PW - 1, cy - (sm ? 3 : 4), rodLen + 2, sm ? 6 : 8, { fill: '#eef2f6', sw: 1.6 });
    b += rect(xp + 0.8, it + 0.8, PW - 0.8, ib - it - 1.6, { fill: '#4b5563', sw: 1.6, r: 1.5 }) + seg(xp + PW * 0.58, it + 5, xp + PW * 0.58, ib - 5, '#8792a1', 1.2);
    b += rect(xh, sm ? 5 : 6, HW, BH - (sm ? 10 : 12), { fill: '#e9eef4', sw: 1.8, r: 2 });
    // 처음 피스톤 자리(점선)
    if (o.ghost != null && o.ghost !== '' && isFinite(num(o.ghost, NaN))) {
      const xg = clamp(num(o.ghost, 0), 0, max) * s;
      if (Math.abs(xg - xp) >= 2) b += rect(xg, it + 1.5, PW, ib - it - 3, { stroke: SUB, sw: 1.5, dash: '3 2.5', r: 1.5 });
    }
    // 입자
    let gas = { body: '', pts: [], r: o.r };
    if (o.n > 0 && xp >= 8) { gas = gasFill({ bbox: [0, it, xp, ib], wall: rectWall(0, it, xp, ib, holes), n: o.n, r: o.r, L: o.L, seed: o.seed }); b += gas.body; }
    // 끝: 마개나 압력 센서
    if (o.sensor) {
      const sw = o.sw, bx = -(1 + noz + 10 + sw);
      b += seg(-1 - noz, cy, bx + sw, cy, INK, 4.4) + seg(-1 - noz, cy, bx + sw, cy, '#cfd6df', 1.8);
      b += rect(bx, cy - 13, sw, 26, { fill: '#e9eef4', r: 5 }) + rect(bx + 3.5, cy - 9.5, sw - 7, 19, { fill: '#edf3ea', stroke: SUB, sw: 1.1, r: 3 });
      b += T(bx + sw / 2, cy + 0.5, o.sensor, { size: 14, weight: 700, halo: false });
      left = 1 + noz + 10 + sw + 2;
    } else if (o.cap) {
      b += rect(-(noz + capW - 1), cy - 7, capW, 14, { fill: '#5b6675', sw: 1.8, r: 2.5 });
      left = noz + capW + 1;
    } else left = noz + 3;
    // 힘 화살표(손잡이 오른쪽)
    if (o.push) {
      const a = xh + HW + 5, c = a + 22;
      b += o.push === 'in' ? arrow(c, cy, a, cy, { w: 3, head: 10 }) : arrow(a, cy, c, cy, { w: 3, head: 10 });
      right = c + 2;
    }
    // 눈금 숫자(몸통 아래)
    if (o.nums) {
      const majors = ticksOf(0, max, o.step).filter(v => v > 1e-9);
      if (majors.length) {
        const lw = Math.max(...majors.map(v => tw(lab(v), 14))), ev = pickEvery(1, o.step * s, lw + 3.5, majors.length);
        let lx = 0, lw2 = 0;
        majors.forEach((v, i) => { if ((i + 1) % ev === 0) { b += T(v * s, BH + FL + 9, lab(v), { size: 14 }); lx = v * s; lw2 = tw(lab(v), 14); } });
        b += T(lx + lw2 / 2 + 4, BH + FL + 9, 'mL', { size: 14, anchor: 'start', weight: 500, fill: '#475467' });
        right = Math.max(right, lx + lw2 / 2 + 4 + tw('mL', 14) + 2);
      }
      bottom = BH + FL + 17;
    }
    return { body: b, left, right, top: FL + 1, bottom, BH, s, xp, cell: [0, it, xp, ib], pts: gas.pts, r: gas.r };
  }
  // ■ FIG.syringe(p) : 가로로 놓인 주사기(왼쪽이 끝, 오른쪽이 손잡이)를 위아래로 3개까지 그린다.
  //   panels : [{vol(40), cap(true), sensor, n(0), r(4), speed(0), push, balloon, ghost, tag, note, seed}]
  //   max(60), step(10), minor(5), nums(true), small, seed(7), w, len
  //   예) FIG.syringe({panels: [{tag: '(가)', vol: 60, n: 8, speed: 2}, {tag: '(나)', vol: 30, n: 8, speed: 2, push: 'in'}]})
  FIG.syringe = p => {
    p = obj(p);
    const small = !!p.small;
    let list = arr(p.panels).filter(isObj).slice(0, small ? 1 : 3);
    if (!list.length) list = [{}];
    let max = num(p.max, 60); if (!(max > 0)) max = 60;
    let step = num(p.step, 10); if (!(step > 0) || max / step > 40) step = niceStep(max, 6);
    let minor = num(p.minor, 5); if (!(minor > 0) || max / minor > 150) minor = 0;
    const nums = !small && p.nums !== false, seed = Math.round(num(p.seed, 7));
    const fixed = small || num(p.w, 0) > 0, Wmax = fixed ? clamp(num(p.w, 170), small ? 120 : 160, 380) : 380;
    const PW = small ? 6 : 8, HW = small ? 4 : 5, noz = small ? 6 : 8, capW = small ? 7 : 9;
    const Q = list.map(q => {
      const sensor = small ? '' : esc(q.sensor), tag = small ? '' : esc(q.tag), note = small ? '' : esc(q.note);
      const sw = sensor ? Math.max(46, tw(sensor, 14) + 16) : 0;
      const capL = sensor ? noz + 13 + sw : q.cap === false ? noz + 3 : noz + capW + 1, tagW = Math.max(tw(tag, 15), tw(note, 14));
      return { q, sensor, tag, note, sw, Lw: sensor ? Math.max(capL, tagW + 2) : capL + (tagW ? tagW + 8 : 0), vol: clamp(num(q.vol, 40), 0, max), push: !small && (q.push === 'in' || q.push === 'out') ? q.push : '' };
    });
    const x0 = 3 + Math.max(...Q.map(c => c.Lw));
    // 눈금 간격(px/mL): 폭이 넘치면 줄인다. 폭을 고정했으면 피스톤이 끝까지 나온 것으로 보고 정한다(그림 보기 다섯 장의 배율이 같아진다).
    const fmax = fixed ? 1 : Math.max(...Q.map(c => c.vol)) / max, pushW = Q.some(c => c.push) ? 28 : 0;
    const room = f => (Wmax - x0 - 3 - (PW + 14 + HW + 1 + pushW)) / (1 + f);
    // len을 주면 max 눈금까지의 길이를 그 값으로 둔다(폭에 들어가는 만큼만). 발문 그림과 그림 보기의 배율을 맞출 때 쓴다.
    const BL = num(p.len, 0) > 0 ? clamp(Math.min(+p.len, room(Math.max(...Q.map(c => c.vol)) / max)), 30, 150) : clamp(room(fmax), 30, small ? 80 : 150);
    if (minor * BL / max < 2.5) minor = 0;
    let y, body, maxR, k = 1;
    // 좁은 칸에서 입자의 반지름이 줄었으면 모든 판을 그 비율로 다시 그린다(판끼리 입자 크기가 같아야 한다)
    for (let t = 0; t < 4; t++) { const ratio = drawAll(k); if (ratio >= 0.999) break; k *= ratio; }
    function drawAll(k) { y = 3; body = ''; maxR = 0; let ratio = 1;
    Q.forEach((c, i) => {
      const q = c.q, sp = clamp(Math.round(num(q.speed, 0)), 0, 3), rq = clamp(num(q.r, small ? 3.2 : 4), 2, 8) * k;
      const part = syringeH({ small, BL, max, step, minor, nums, vol: c.vol, cap: q.cap !== false, sensor: c.sensor, sw: c.sw, push: c.push, ghost: q.ghost, balloon: q.balloon,
        n: clamp(Math.round(num(q.n, 0)), 0, 40), r: rq, L: ALEN[sp] * (small ? 0.72 : 1), seed: Math.round(num(q.seed, seed)) * 131 + i * 977 + 1 });
      if (part.pts.length) ratio = Math.min(ratio, part.r / rq);
      const yb = y + part.top, cy = part.BH / 2;
      body += move(x0, yb, part.body);
      if (c.sensor) {
        if (c.tag) body += T(3, yb + 2, c.tag, { size: 15, weight: 700, anchor: 'start' });
        if (c.note) body += T(3, yb + part.BH - 2, c.note, { size: 14, anchor: 'start' });
      } else {
        if (c.tag) body += T(3, yb + cy - (c.note ? 10 : 0), c.tag, { size: 15, weight: 700, anchor: 'start' });
        if (c.note) body += T(3, yb + cy + (c.tag ? 10 : 0), c.note, { size: 14, anchor: 'start' });
      }
      maxR = Math.max(maxR, part.right);
      y = yb + part.bottom + (i < Q.length - 1 ? (nums ? 4 : 8) : 0);
    });
    return ratio; }
    const W = fixed ? Wmax : Math.min(380, Math.ceil(x0 + maxR + 3)), H = Math.ceil(y + 3);
    return svg(W, H, body, '주사기');
  };

  // ═════════════════════════ 2. 실린더와 피스톤(입자 모형) ═════════════════════════
  // 실린더 하나(앞에서 본 단면). 왼쪽 위가 원점. 기체 칸의 높이는 vol × hMax, 피스톤(납작한 판)의 아랫면이 기체 쪽 면이다.
  // 추는 가운데 막대에 끼우는 납작한 원판 꼴이고 모두 같은 크기다.
  function cylinderPart(o) {
    o = obj(o);
    const sm = !!o.small, w = clamp(num(o.w, 100), 60, 220), hMax = clamp(num(o.hMax, sm ? 96 : 110), 30, 190);
    const PT = sm ? 6 : 8, WH = sm ? 6 : 8, rodH = 4 * (WH + 0.6) + (sm ? 6 : 7), WW = Math.min(w - 34, sm ? 42 : 46);
    const vol = clamp(num(o.vol, 0.8), 0.2, 1), nW = clamp(Math.round(num(o.weights, 1)), 0, 4);
    const yTop1 = 3 + rodH, yF = yTop1 + PT + hMax, yG = yF - vol * hMax, yW = yTop1 - 4, xi0 = 5, xi1 = w - 5, cx = w / 2;
    const d = `M2.5,${r2(yW)} L2.5,${r2(yF + 2.5)} L${r2(w - 2.5)},${r2(yF + 2.5)} L${r2(w - 2.5)},${r2(yW)}`;
    let s = rect(xi0 - 1, yW, xi1 - xi0 + 2, yF - yW + 1, { fill: '#f8fbfe', stroke: 'none' });
    s += path(d, { sw: 5, cap: 'butt' }) + path(d, { stroke: '#eef6fc', sw: 1.8, cap: 'butt' });
    const yP = yG - PT; // 판의 윗면
    s += rect(cx - 3, yP - rodH, 6, rodH + 1, { fill: '#d5dbe3', sw: 1.6 }) + rect(cx - 7, yP - rodH, 14, 4, { fill: '#9aa6b6', sw: 1.6, r: 2 });
    for (let i = 0; i < nW; i++) s += rect(cx - WW / 2, yP - (i + 1) * (WH + 0.6), WW, WH, { fill: 'url(#g-c6-weight)', sw: 1.6, r: 2 });
    s += rect(xi0 + 0.9, yP, xi1 - xi0 - 1.8, PT - 0.9, { fill: 'url(#g-metal)', sw: 1.8, r: 1.5 });
    return { body: s, w, h: yF + 6, cell: [xi0, yG, xi1, yF], yG, yF, vol, weights: nW, yP, PT, WH, WW, cx, xi0 };
  }
  const CLEGEND = '화살표가 길수록 입자의 운동이 빠르다.';
  // ■ FIG.cylinder(p) : 실린더와 피스톤 속 입자 모형을 옆으로 3개까지 그린다.
  //   panels : [{vol(0.8), weights(1), n(8), r(5), speed(2), tag, note, seed}]   seed(7), small, w, h, hMax, legend
  //   예) FIG.cylinder({panels: [{tag: '(가)', vol: 0.8, weights: 1}, {tag: '(나)', vol: 0.4, weights: 2}]})
  FIG.cylinder = p => {
    p = obj(p);
    const small = !!p.small, seed = Math.round(num(p.seed, 7));
    let list = arr(p.panels).filter(isObj).slice(0, small ? 1 : 3);
    if (!list.length) list = small ? [{}] : [{ tag: '(가)', vol: 0.8, weights: 1 }, { tag: '(나)', vol: 0.4, weights: 2 }];
    // 좁은 칸에서 입자의 반지름이 줄었으면 모든 판을 그 비율로 다시 그린다(판끼리 입자 크기가 같아야 한다)
    let cs, kr = 1;
    for (let t = 0; t < 4; t++) {
      let ratio = 1;
      cs = list.map((q, i) => {
        const c = cylinderPart({ small, vol: q.vol, weights: q.weights, hMax: p.hMax }), sp = clamp(Math.round(num(q.speed, 2)), 0, 3), rq = clamp(num(q.r, 5), 2, 9) * kr;
        const g = gasFill({ bbox: c.cell, wall: rectWall(c.cell[0], c.cell[1], c.cell[2], c.cell[3]), n: clamp(Math.round(num(q.n, 8)), 0, 30), r: rq, L: ALEN[sp], seed: Math.round(num(q.seed, seed)) * 131 + i * 977 + 1 });
        if (g.pts.length) ratio = Math.min(ratio, g.r / rq);
        return { w: c.w, h: c.h, body: c.body + g.body, tag: esc(q.tag), note: esc(q.note), part: c };
      });
      if (ratio >= 0.999) break;
      kr *= ratio;
    }
    const n = cs.length, anyTag = cs.some(c => c.tag), anyNote = cs.some(c => c.note);
    const sws = cs.map(c => Math.max(c.w, tw(c.tag, 15) + 2, tw(c.note, 14) + 2));
    let gap = n === 3 ? 26 : 34;
    const total = () => sws.reduce((a, v) => a + v, 0) + gap * (n - 1) + 8;
    if (total() > 380) gap = Math.max(6, gap - (total() - 380) / Math.max(1, n - 1));
    const ph = Math.max(...cs.map(c => c.h));
    let x = 4, body = '';
    cs.forEach((c, i) => {
      const mx = x + sws[i] / 2;
      body += move(mx - c.w / 2, 0, c.body);
      if (c.tag) body += caption(mx, ph + 12, c.tag);
      if (c.note) body += T(mx, ph + (anyTag ? 31 : 11), c.note, { size: 14 });
      x += sws[i] + gap;
    });
    let W = x - gap + 4, H = ph + (anyTag ? 22 : 0) + (anyNote ? 19 : 0) + 3;
    // labels: true면 첫 판의 왼쪽에 '추'와 '피스톤' 이름표를 단다(작은 판에는 달지 않는다)
    if (p.labels && !small) {
      const c0 = cs[0].part, LM = tw('피스톤', 14) + 14, px0 = LM + 4 + sws[0] / 2 - c0.w / 2;
      body = move(LM, 0, body); W += LM;
      const yPi = c0.yP + c0.PT / 2, yWt = c0.yP - c0.WH / 2 - 0.6;
      if (c0.weights > 0) body += T(LM - 6, yWt - 11, '추', { size: 14, anchor: 'end' }) + leader(LM - 3, yWt - 11, px0 + c0.cx - c0.WW / 2 + 3, yWt);
      body += T(LM - 6, yPi + 11, '피스톤', { size: 14, anchor: 'end' }) + leader(LM - 3, yPi + 11, px0 + c0.xi0 + 6, yPi);
    }
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0;
    const CW = fw ? clamp(+p.w, 110, 380) : small ? 130 : 0;
    const leg = small || !p.legend ? '' : typeof p.legend === 'string' ? esc(p.legend) : CLEGEND;
    if (leg) {
      const lines = wrap2(leg, 14, (CW || 380) - 8), lw = Math.max(...lines.map(t => tw(t, 14))) + 8;
      if (lw > W) { body = move((lw - W) / 2, 0, body); W = lw; }
      lines.forEach((t, i) => { body += T(W / 2, H + 9 + i * 19, t, { size: 14, weight: 500, fill: '#475467' }); });
      H += 4 + lines.length * 19;
    }
    const cw = CW || Math.min(380, Math.ceil(W)), ch = fh ? clamp(+p.h, 100, 280) : Math.min(280, Math.ceil(H));
    return fit(cw, ch, { W, H, body }, '입자 모형');
  };

  // ═════════════════════════ 3. 그래프 ═════════════════════════
  // ■ FIG.parts.axes(o) : 축, 눈금선, 눈금 숫자, 축 이름. {body, w, h, sx, sy, x0, y0, xR, yT, …}를 돌려준다(sx, sy는 값을 화면 좌표로 바꾸는 함수).
  //   w(320), h(232), small, grid, nums, origin, x: {min(0), max(4), step, label('압력(기압)'), hide, every}, y: {min(0), max(60), step, label('부피(mL)'), hide, every}
  function axes(o) {
    o = obj(o);
    const small = !!o.small, X = obj(o.x), Y = obj(o.y);
    const W = clamp(num(o.w, small ? 168 : 320), 110, 380), H = clamp(num(o.h, small ? 132 : 232), 90, 280);
    const xmin = num(X.min, 0); let xmax = num(X.max, 4); if (!(xmax > xmin)) xmax = xmin + 4;
    const ymin = num(Y.min, 0); let ymax = num(Y.max, 60); if (!(ymax > ymin)) ymax = ymin + 60;
    const stepOf = (v, a, b) => { const s = num(v, 0); return s > 0 && (b - a) / s <= 60 ? s : b - a >= 2 && b - a <= 12 ? 1 : niceStep(b - a, 6); };
    const xstep = stepOf(X.step, xmin, xmax), ystep = stepOf(Y.step, ymin, ymax);
    const short = t => (small ? t.replace(/\s*[(（].*$/, '') : t);
    const xl = short(X.label == null ? '압력(기압)' : esc(X.label)), yl = short(Y.label == null ? '부피(mL)' : esc(Y.label));
    const noNum = small || o.nums === false, hideX = noNum || !!X.hide, hideY = noNum || !!Y.hide, grid = o.grid == null ? !small : !!o.grid;
    const xt = ticksOf(xmin, xmax, xstep), yt = ticksOf(ymin, ymax, ystep), F = 14, ov = 11;
    const yLabW = hideY ? 0 : Math.max(...yt.map(v => tw(lab(v), F)));
    const ml = Math.max(hideY ? 10 : yLabW + 12, num(o.padLeft, 0)), mr = Math.max(ov + 5, num(o.padRight, 0)), mt = (yl ? 20 : 4) + ov;
    const numRow = !hideX || !!o.tagRow, mb = (numRow ? 19 : 0) + (xl ? 20 : 5) + 2;
    const x0 = ml, xR = W - mr, y0 = H - mb, yT = mt;
    const sx = t => x0 + (t - xmin) / (xmax - xmin) * (xR - x0), sy = v => y0 - (v - ymin) / (ymax - ymin) * (y0 - yT);
    let s = '';
    if (grid) {
      xt.forEach(v => { if (v > xmin + 1e-9) s += seg(sx(v), y0, sx(v), yT, '#dde3ea', 1); });
      yt.forEach(v => { if (v > ymin + 1e-9) s += seg(x0, sy(v), xR, sy(v), '#dde3ea', 1); });
    }
    s += arrow(x0, y0, xR + ov, y0, { w: 2, head: 8 }) + arrow(x0, y0 + 1, x0, yT - ov, { w: 2, head: 8 });
    const skip = (list, v) => arr(list).some(q => Math.abs(q - v) < 1e-6);
    const corner = !hideX && !hideY && Math.abs(xmin) < 1e-9 && Math.abs(ymin) < 1e-9;
    if (!hideX) {
      const ex = pickEvery(Math.max(1, Math.round(num(X.every, 1))), (xR - x0) / Math.max(1, xt.length - 1), Math.max(...xt.map(v => tw(lab(v), F))) + 7, xt.length);
      xt.forEach((v, i) => { if (i % ex === 0 && !(corner && i === 0) && !skip(o.xSkip, v)) s += T(sx(v), y0 + 12, lab(v), { size: F }); });
    }
    if (!hideY) {
      const ey = pickEvery(Math.max(1, Math.round(num(Y.every, 1))), (y0 - yT) / Math.max(1, yt.length - 1), 16, yt.length);
      yt.forEach((v, i) => { if (i % ey === 0 && !(corner && i === 0) && !skip(o.ySkip, v)) s += T(x0 - 6, sy(v), lab(v), { size: F, anchor: 'end' }); });
    }
    if (corner && o.origin !== false) s += T(x0 - 7, y0 + 10, '0', { size: F });
    if (yl) s += T(2, 9, yl, { size: F, anchor: 'start' });
    if (xl) s += T(xR + ov, y0 + (numRow ? 32 : 13), xl, { size: F, anchor: 'end' });
    return { body: s, w: W, h: H, sx, sy, x0, y0, xR, yT, xmin, xmax, ymin, ymax, xstep, ystep, numRow, yLabel: yl, xLabel: xl };
  }
  // 점들을 부드럽게 잇는 곡선의 표본(x가 늘어나기만 하면 출렁이지 않는 곡선, 아니면 점을 차례로 지나는 곡선)
  function smoothPts(P) {
    const n = P.length; if (n < 3) return P.slice();
    const out = [], inc = P.every((q, i) => i === 0 || q[0] > P[i - 1][0]);
    if (inc) {
      const d = [], m = [];
      for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
      m.push(0); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(0);
      m[0] = (3 * d[0] - m[1]) / 2; if (m[0] * d[0] <= 0) m[0] = 0;
      m[n - 1] = (3 * d[n - 2] - m[n - 2]) / 2; if (m[n - 1] * d[n - 2] <= 0) m[n - 1] = 0;
      for (let i = 0; i < n - 1; i++) {
        if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
        const a = m[i] / d[i], b = m[i + 1] / d[i], h = Math.hypot(a, b);
        if (h > 3) { m[i] = 3 * a / h * d[i]; m[i + 1] = 3 * b / h * d[i]; }
      }
      for (let i = 0; i < n - 1; i++) {
        const h = P[i + 1][0] - P[i][0];
        for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t; out.push([P[i][0] + h * t, (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]]); }
      }
    } else {
      for (let i = 0; i < n - 1; i++) {
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(n - 1, i + 2)];
        for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3))); }
      }
    }
    out.push(P[n - 1]);
    return out;
  }
  // ■ FIG.gasgraph(p) : 압력과 부피, 온도와 부피의 그래프. 선은 모두 먹색이다.
  //   x: {label('압력(기압)'), max(4), step(1), min(0)}   y: {label('부피(mL)'), max(60), step(10), min(0)}
  //   curves : [{kind: 'inverse', k} | {kind: 'line', x1, y1, x2, y2, from, to} | {kind: 'flat', y} | {kind: 'bend', pts} | {kind: 'smooth', pts} | {kind: 'dots', pts}] (모두 tag)
  //   pts : [{x, y, label, guide, xtag, ytag}]   nums(true), grid(true), origin(true), small, w(320), h(232)
  //   예) FIG.gasgraph({curves: [{kind: 'inverse', k: 60}], pts: [{x: 1, y: 60, label: 'A', guide: true}, {x: 3, y: 20, label: 'B', guide: true}]})
  FIG.gasgraph = p => {
    p = obj(p);
    const small = !!p.small;
    const fin = v => v !== null && v !== '' && isFinite(num(v, NaN));
    const pts = arr(p.pts).filter(q => isObj(q) && fin(q.x) && fin(q.y)).map(q => ({ x: +q.x, y: +q.y, label: esc(q.label), guide: !!q.guide, xtag: esc(q.xtag), ytag: esc(q.ytag) }));
    const A = axes({
      w: p.w, h: p.h, small, grid: small ? false : p.grid !== false, nums: p.nums, origin: p.origin, x: p.x, y: p.y,
      padLeft: Math.max(0, ...pts.filter(q => q.ytag).map(q => tw(q.ytag, ringed(q.ytag) ? 17 : 14) + 12)),
      tagRow: pts.some(q => q.xtag), xSkip: pts.filter(q => q.xtag).map(q => q.x), ySkip: pts.filter(q => q.ytag).map(q => q.y),
    });
    const { sx, sy, xmin, xmax, ymin, ymax } = A;
    const pairs = v => arr(v).filter(q => Array.isArray(q) && fin(q[0]) && fin(q[1])).map(q => [+q[0], +q[1]]);
    // 선분을 그래프 칸으로 자른다
    const clipSeg = (a, b) => {
      let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
      for (const [pp0, qq] of [[-dx, a[0] - xmin], [dx, xmax - a[0]], [-dy, a[1] - ymin], [dy, ymax - a[1]]]) {
        if (Math.abs(pp0) < 1e-12) { if (qq < -1e-9) return null; continue; }
        const t = qq / pp0;
        if (pp0 < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
      }
      return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
    };
    const toScreen = D => {
      const out = []; let cur = null;
      for (let i = 0; i < D.length - 1; i++) {
        const c = clipSeg(D[i], D[i + 1]); if (!c) { cur = null; continue; }
        const a = [sx(c[0][0]), sy(c[0][1])], b = [sx(c[1][0]), sy(c[1][1])];
        if (cur && Math.hypot(cur[cur.length - 1][0] - a[0], cur[cur.length - 1][1] - a[1]) < 0.01) cur.push(b); else { cur = [a, b]; out.push(cur); }
      }
      return out;
    };
    let curves = Array.isArray(p.curves) ? p.curves.filter(isObj) : [{ kind: 'inverse' }];
    curves = curves.slice(0, 6);
    let s = A.body, top = '';
    const obst = [], lines = [];
    // 점에서 두 축으로 내리는 점선
    const hz = new Map(), vt = new Map();
    pts.forEach(q => {
      if (!q.guide && !q.xtag && !q.ytag) return;
      const X = sx(q.x), Y = sy(q.y);
      if ((q.guide || q.ytag) && X > A.x0 + 1) { const key = r2(Y); if (!hz.has(key) || hz.get(key) < X) hz.set(key, X); }
      if ((q.guide || q.xtag) && Y < A.y0 - 1) { const key = r2(X); if (!vt.has(key) || vt.get(key) > Y) vt.set(key, Y); }
    });
    hz.forEach((X, Y) => { s += seg(A.x0, Y, X, Y, SUB, 1.5, '4 3'); for (let x = A.x0; x <= X; x += 3) obst.push([x, Y]); });
    vt.forEach((Y, X) => { s += seg(X, A.y0, X, Y, SUB, 1.5, '4 3'); for (let y = Y; y <= A.y0; y += 3) obst.push([X, y]); });
    const xt = new Set(), yt = new Set();
    pts.forEach(q => {
      if (q.xtag && !xt.has(q.x)) { xt.add(q.x); s += T(sx(q.x), A.y0 + 12, q.xtag, { size: ringed(q.xtag) ? 17 : 14, weight: 700 }); }
      if (q.ytag && !yt.has(q.y)) { yt.add(q.y); s += T(A.x0 - 6, sy(q.y), q.ytag, { size: ringed(q.ytag) ? 17 : 14, weight: 700, anchor: 'end' }); }
    });
    // 선
    curves.forEach(c => {
      const from = fin(c.from) ? Math.max(+c.from, xmin) : xmin, to = fin(c.to) ? Math.min(+c.to, xmax) : xmax;
      let D = [], dots = null;
      if (c.kind === 'line') {
        const x1 = num(c.x1, xmin), y1 = num(c.y1, ymin), x2 = num(c.x2, xmax), y2 = num(c.y2, ymax);
        if (Math.abs(x2 - x1) < 1e-12) D = [[x1, ymin], [x1, ymax]];
        else { const f = x => y1 + (y2 - y1) * (x - x1) / (x2 - x1); D = [[from, f(from)], [to, f(to)]]; }
      } else if (c.kind === 'flat') { const y = num(c.y, (ymin + ymax) / 2); D = [[from, y], [to, y]]; }
      else if (c.kind === 'bend') D = pairs(c.pts);
      else if (c.kind === 'smooth') D = smoothPts(pairs(c.pts));
      else if (c.kind === 'dots') dots = pairs(c.pts).filter(q => q[0] >= xmin - 1e-9 && q[0] <= xmax + 1e-9 && q[1] >= ymin - 1e-9 && q[1] <= ymax + 1e-9);
      else { // 반비례 곡선 x × y = k
        const k = num(c.k, 0) > 0 ? +c.k : xmax * ymax / 4;
        const xa = Math.max(from, k / ymax, 1e-9), xb = Math.min(to, ymin > 0 ? k / ymin : to);
        if (xb > xa) for (let i = 0; i <= 160; i++) { const x = xa * Math.pow(xb / xa, i / 160); D.push([x, k / x]); }
      }
      const tag = esc(c.tag);
      if (dots) {
        dots.forEach(q => { top += circ(sx(q[0]), sy(q[1]), 3.6, { fill: INK, stroke: '#fff', sw: 1 }); for (let a = 0; a < 6.28; a += 0.8) obst.push([sx(q[0]) + 3.6 * Math.cos(a), sy(q[1]) + 3.6 * Math.sin(a)]); });
        if (tag && dots.length) lines.push({ tag, S: [[sx(dots[dots.length - 1][0]) - 1, sy(dots[dots.length - 1][1])], [sx(dots[dots.length - 1][0]) + 1, sy(dots[dots.length - 1][1])]] });
        return;
      }
      const SS = toScreen(D);
      SS.forEach(S => {
        s += line2(S, INK, 2.4);
        for (let i = 0; i < S.length - 1; i++) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]), m = Math.max(1, Math.ceil(d / 2)); for (let j = 0; j <= m; j++) obst.push([S[i][0] + (S[i + 1][0] - S[i][0]) * j / m, S[i][1] + (S[i + 1][1] - S[i][1]) * j / m]); }
      });
      if (tag && SS.length) lines.push({ tag, S: SS.reduce((a, b) => (b.length > a.length ? b : a)) });
    });
    // 표시한 점
    pts.forEach(q => { const X = sx(q.x), Y = sy(q.y); top += circ(X, Y, 3.8, { fill: INK, stroke: '#fff', sw: 1 }); for (let a = 0; a < 6.28; a += 0.8) obst.push([X + 3.8 * Math.cos(a), Y + 3.8 * Math.sin(a)]); });
    // 글자 자리 찾기: 후보 가운데 선, 점선, 먼저 놓은 글자와 겹치지 않는 첫 자리(없으면 가장 덜 겹치는 자리)
    const boxes = [];
    if (A.yLabel) boxes.push([2 + tw(A.yLabel, 14) / 2, 9, tw(A.yLabel, 14), 16]);
    const clear = (cx, cy, w, h) => {
      let d = 1e9;
      if (cx - w / 2 < A.x0 + 3 || cx + w / 2 > A.w - 2 || cy + h / 2 > A.y0 - 2 || cy - h / 2 < 1) d = -5;
      for (const o of obst) d = Math.min(d, Math.hypot(Math.max(Math.abs(o[0] - cx) - w / 2, 0), Math.max(Math.abs(o[1] - cy) - h / 2, 0)));
      for (const b of boxes) d = Math.min(d, Math.max(Math.abs(b[0] - cx) - (w + b[2]) / 2, Math.abs(b[1] - cy) - (h + b[3]) / 2));
      return d;
    };
    const settle = (cands, t, need) => {
      const w = tw(t, 15) + 2, h = 16; let best = null;
      for (const c0 of cands) { const c = [clamp(c0[0], A.x0 + 4 + w / 2, Math.max(A.x0 + 4 + w / 2, A.w - 3 - w / 2)), clamp(c0[1], 2 + h / 2, Math.max(2 + h / 2, A.y0 - 3 - h / 2))], d = clear(c[0], c[1], w, h); if (!best || d > best.d) best = { d, c }; if (d >= need) break; }
      boxes.push([best.c[0], best.c[1], w, h]);
      return T(best.c[0], best.c[1], t, { size: 15, weight: 700 });
    };
    pts.forEach(q => {
      if (!q.label) return;
      const X = sx(q.x), Y = sy(q.y), hw = tw(q.label, 15) / 2 + 9;
      top += settle([[X + hw, Y - 13], [X, Y - 16], [X + hw + 2, Y], [X - hw, Y - 13], [X + hw, Y + 13], [X, Y + 17], [X - hw, Y + 13], [X - hw - 2, Y]], q.label, 3.5);
    });
    lines.forEach(({ tag, S }) => {
      const ls = []; let tot = 0;
      for (let i = 0; i < S.length - 1; i++) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]); ls.push(d); tot += d; }
      const at = f => { let g = tot * f, i = 0; while (i < ls.length - 1 && g > ls[i]) { g -= ls[i]; i++; } const u = ls[i] > 0 ? g / ls[i] : 0, P0 = S[i], P1 = S[i + 1]; return [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u, (P1[0] - P0[0]) / (ls[i] || 1), (P1[1] - P0[1]) / (ls[i] || 1)]; };
      const cands = [], hw = tw(tag, 15) / 2;
      for (const dist of [13, 17, 22, 28]) for (const f of [0.8, 0.65, 0.5, 0.9, 0.35, 0.2]) for (const side of [1, -1]) {
        const m = at(f); let nx = m[3], ny = -m[2]; if (ny > 0 || (Math.abs(ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; } // 위쪽(또는 오른쪽)을 먼저
        const ex = Math.abs(nx) * hw * 0.8;
        cands.push([m[0] + side * nx * (dist + ex), m[1] + side * ny * (dist + ex)]);
      }
      top += settle(cands, tag, 4);
    });
    return svg(A.w, A.h, s + top, '그래프');
  };

  // ═════════════════════════ 4. 물에 담근 주사기 ═════════════════════════
  // ■ FIG.parts.beaker(o) : 비커. o: {w(100), h(120), level(수면의 y, 위에서부터), fill(0~1, level이 없을 때), marks(false면 옆 눈금 없음)}
  //   {body, liquid, glass, w, h, yL(수면), yB(안쪽 바닥), xL, xR(안쪽 벽), cx}를 돌려준다. 물속에 무엇을 넣으려면 liquid + 넣을 것 + glass 차례로 겹친다.
  function beaker(o) {
    o = obj(o);
    const w = clamp(num(o.w, 100), 36, 220), h = clamp(num(o.h, 120), 36, 240), bot = h - 4;
    const yL = isFinite(num(o.level, NaN)) ? clamp(num(o.level, 14), 10, bot) : bot - clamp(num(o.fill, 0.6), 0, 1) * (bot - 14);
    const xl = 7, xr = w - 7;
    let liquid = '';
    if (bot - yL > 0.5) liquid = `<path d="M${xl},${r2(yL)} L${xl},${r2(bot - 6)} Q${xl},${r2(bot)} ${xl + 6},${r2(bot)} L${r2(xr - 6)},${r2(bot)} Q${r2(xr)},${r2(bot)} ${r2(xr)},${r2(bot - 6)} L${r2(xr)},${r2(yL)} Z" fill="url(#g-c6-water)"/>` + seg(xl, yL, xr, yL, '#6fa8cf', 1.6);
    const d = `M1.5,2.5 Q4.5,3 4.5,8 L4.5,${r2(h - 10)} Q4.5,${r2(h - 2.5)} 12,${r2(h - 2.5)} L${r2(w - 12)},${r2(h - 2.5)} Q${r2(w - 4.5)},${r2(h - 2.5)} ${r2(w - 4.5)},${r2(h - 10)} L${r2(w - 4.5)},8 Q${r2(w - 4.5)},3 ${r2(w - 1.5)},2.5`;
    let glass = path(d, { sw: 5 }) + path(d, { stroke: '#eef6fc', sw: 1.8 });
    if (o.marks !== false && w >= 50) for (let i = 1; i <= 4; i++) { const y = bot - i * (bot - 16) / 5; glass += seg(xl + 1.5, y, xl + 1.5 + (i % 2 ? 6 : 10), y, SUB, 1.2); }
    return { body: liquid + glass, liquid, glass, w, h, yL, yB: bot, xL: xl, xR: xr, cx: w / 2 };
  }
  // 세로 주사기 하나(끝이 아래, 피스톤이 위). 원점은 몸통 가운데의 x, 0 눈금(몸통 안쪽 바닥)의 y. 기체 칸의 높이는 vol × (BL / max)다.
  function syringeV(o) {
    const NS = o.numSize > 0 ? o.numSize : 14; // 눈금 숫자 크기(작게 줄어드는 그림 보기에서 키운다)
    const BL = o.BL, max = o.max, s = BL / max, hw = 13, PW = 8, ih = hw - 2;
    const vol = clamp(num(o.vol, max / 2), 0, max), yp = -vol * s, yT = -(BL + 20), rodLen = BL + 22, yh = yp - PW - rodLen - 5;
    let b = rect(-ih, yT, 2 * ih, BL + 20, { fill: '#f8fbfe', stroke: 'none' });
    b += rect(-3.5, 0, 7, 7, { fill: '#f8fbfe', sw: 1.8, r: 1 });
    const tk = new Map();
    if (o.minor > 0) for (const v of ticksOf(0, max, o.minor)) tk.set(v, false);
    for (const v of ticksOf(0, max, o.step)) tk.set(v, true);
    tk.forEach((major, v) => { const y = -v * s; b += seg(ih - 0.5, y, ih - (major ? 9 : 5), y, major ? INK : '#56637a', major ? 1.5 : 1.1); });
    b += rect(-(hw - 1), yT, 2 * (hw - 1), BL + 21, { r: 3 });
    b += rect(-19, yT - 4.5, 38, 4.5, { fill: '#e9eef4', sw: 1.8, r: 2 });
    b += rect(-3.5, yp - PW - rodLen - 1, 7, rodLen + 2, { fill: '#eef2f6', sw: 1.6 });
    b += rect(-ih + 0.8, yp - PW + 0.8, 2 * ih - 1.6, PW - 1.6, { fill: '#4b5563', sw: 1.6, r: 1.5 }) + seg(-ih + 5, yp - PW * 0.55, ih - 5, yp - PW * 0.55, '#8792a1', 1.2);
    b += rect(-15, yh, 30, 5, { fill: '#e9eef4', sw: 1.8, r: 2 });
    if (o.ghost != null && o.ghost !== '' && isFinite(num(o.ghost, NaN))) {
      const yg = -clamp(num(o.ghost, 0), 0, max) * s;
      if (Math.abs(yg - yp) >= 2) b += rect(-ih + 1.5, yg - PW, 2 * ih - 3, PW, { stroke: SUB, sw: 1.5, dash: '3 2.5', r: 1.5 });
    }
    b += rect(-6, 5.5, 12, 8.5, { fill: '#5b6675', sw: 1.8, r: 2.5 });
    let right = 20;
    if (o.nums) {
      const majors = ticksOf(0, max, o.step).filter(v => v > 1e-9);
      if (majors.length) {
        const ev = pickEvery(1, o.step * s, 16, majors.length);
        majors.forEach((v, i) => { if ((i + 1) % ev === 0) { b += T(hw + 4, -v * s, lab(v), { size: NS, anchor: 'start', halo: false }); right = Math.max(right, hw + 4 + tw(lab(v), NS)); } });
      }
    }
    if (o.move === 'up' || o.move === 'down') {
      const x = 27, ya = yh + 20, yb2 = yh + 1;
      b += o.move === 'up' ? arrow(x, ya, x, yb2, { w: 2.6, head: 9 }) : arrow(x, yb2, x, ya, { w: 2.6, head: 9 });
      right = Math.max(right, 33);
    }
    return { body: b, top: -yh + 1, bottom: 14, left: 20, right, s, yp, yT, yh };
  }
  const iceCube = (x, y, sz, rot) => `<g transform="rotate(${rot} ${r2(x)} ${r2(y)})">` + rect(x - sz / 2, y - sz / 2, sz, sz, { fill: '#f6fbff', stroke: '#6f9cc0', sw: 1.5, r: 2.5 }) + seg(x - sz / 2 + 3, y - sz / 2 + 3.2, x + sz / 2 - 5, y - sz / 2 + 3.2, '#c5dcee', 1.4) + '</g>';
  // ■ FIG.bath(p) : 비커의 물에 끝을 막은 주사기를 세워 담근 모습(끝이 아래). 옆으로 3개까지.
  //   panels : [{vol, label, ice, ghost, tag, move}]   max(50), step(10), minor(5), nums(true), small, w, h, len
  //   예) FIG.bath({panels: [{tag: '(가)', vol: 22, label: '얼음물', ice: true}, {tag: '(나)', vol: 28, label: '뜨거운 물'}]})
  FIG.bath = p => {
    p = obj(p);
    const small = !!p.small;
    let list = arr(p.panels).filter(isObj).slice(0, small ? 1 : 3);
    if (!list.length) list = small ? [{ vol: 25 }] : [{ tag: '(가)', vol: 22, label: '얼음물', ice: true }, { tag: '(나)', vol: 28, label: '뜨거운 물' }];
    let max = num(p.max, 50); if (!(max > 0)) max = 50;
    let step = num(p.step, 10); if (!(step > 0) || max / step > 40) step = niceStep(max, 5);
    let minor = num(p.minor, 5); if (!(minor > 0) || max / minor > 150) minor = 0;
    const nums = p.nums !== false;
    const Q = list.map(q => ({ q, vol: clamp(num(q.vol, max / 2), 0, max), tag: esc(q.tag), label: esc(q.label) }));
    const anyTag = Q.some(c => c.tag), anyLabel = Q.some(c => c.label), rows = (anyTag ? 22 : 0) + (anyLabel ? 19 : 0);
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0, fixed = small || fh;
    const Hmax = fh ? clamp(+p.h, 150, 280) : small ? 200 : 250;
    // 눈금 간격(px/mL): 높이가 넘치면 줄인다. 작은 판이나 높이를 고정한 판은 피스톤이 끝까지 올라온 것으로 보고 정한다.
    const fmax = fixed ? 1 : Math.max(...Q.map(c => c.vol)) / max;
    const roomV = f => (Hmax - 64.5 - rows) / (1 + f);
    const BL = num(p.len, 0) > 0 ? clamp(Math.min(+p.len, roomV(Math.max(...Q.map(c => c.vol)) / max)), 30, 88) : clamp(roomV(fmax), 30, small ? 70 : 88);
    if (minor * BL / max < 2.5) minor = 0;
    const BW = small ? 96 : 100, off = 4;
    const parts = Q.map(c => syringeV({ BL, max, step, minor, nums, vol: c.vol, ghost: c.q.ghost, move: c.q.move }));
    const yZ = 3 + Math.max(...parts.map(t => t.top)), yW = yZ - (BL + 10), yBk = yW - 18, hB = BL + 46.5;
    const sws = Q.map(c => Math.max(BW, tw(c.tag, 15) + 4, tw(c.label, 14) + 4));
    let gap = 20; const n = Q.length, total = () => sws.reduce((a, v) => a + v, 0) + gap * (n - 1) + 8;
    if (total() > 380) gap = Math.max(4, gap - (total() - 380) / Math.max(1, n - 1));
    let x = 4, body = '';
    Q.forEach((c, i) => {
      const mx = x + sws[i] / 2, bx = mx - BW / 2, bk = beaker({ w: BW, h: hB, level: 18, marks: false });
      let inner = '';
      if (c.q.ice) inner += iceCube(bx + 17, yW + 1.5, 12, -14) + iceCube(bx + 32, yW + 2.5, 10.5, 10);
      body += move(bx, yBk, bk.liquid) + move(mx + off, yZ, parts[i].body) + inner + move(bx, yBk, bk.glass);
      let y = yBk + hB + 14;
      if (c.tag) { body += caption(mx, y, c.tag); y += 20; }
      if (c.label) body += T(mx, y, c.label, { size: 14 });
      x += sws[i] + gap;
    });
    const W = x - gap + 4, H = yBk + hB + rows + 6;
    const cw = fw ? clamp(+p.w, 110, 380) : small ? 150 : Math.min(380, Math.ceil(W)), ch = fixed ? Hmax : Math.min(280, Math.ceil(H));
    return fit(cw, ch, { W, H, body }, '물에 담근 주사기');
  };

  // ═════════════════════════ 5. 크기가 달라지는 물체 줄 ═════════════════════════
  // 과자 봉지: 크기는 같고 s(0~1)가 클수록 옆이 볼록하다(작으면 홀쭉하고 주름이 진다)
  function bagShape(cx, cy, w, h, s) {
    const x0 = cx - w / 2, x1 = cx + w / 2, yT = cy - h / 2, yB = cy + h / 2, sl = 9, b = -4 + 14 * s;
    const d = `M${r2(x0)},${r2(yT + sl)} Q${r2(x0 - 2 * b)},${r2(cy)} ${r2(x0)},${r2(yB - sl)} L${r2(x1)},${r2(yB - sl)} Q${r2(x1 + 2 * b)},${r2(cy)} ${r2(x1)},${r2(yT + sl)} Z`;
    let g = path(d, { fill: 'url(#g-c6-bag)' });
    g += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(w * 0.27)}" ry="${r2(h * 0.14)}" fill="#fff8e6" stroke="#b98a2f" stroke-width="1.4"/>`;
    if (s >= 0.6) g += path(`M${r2(x0 + 7 - b * 0.5)},${r2(yT + sl + 9)} Q${r2(x0 + 3 - b)},${r2(cy)} ${r2(x0 + 7 - b * 0.5)},${r2(yB - sl - 9)}`, { stroke: '#fff', sw: 2.2, op: 0.8 });
    const nw = clamp(Math.round((0.55 - s) * 8), 0, 4), wr = [[-0.3, -0.3, -0.12, -0.22], [0.14, 0.27, 0.33, 0.2], [-0.33, 0.24, -0.16, 0.3], [0.12, -0.3, 0.3, -0.24]];
    for (let i = 0; i < nw; i++) g += seg(cx + wr[i][0] * w, cy + wr[i][1] * h, cx + wr[i][2] * w, cy + wr[i][3] * h, '#b98a2f', 1.5);
    for (const y of [yT, yB - sl]) {
      g += rect(x0, y, w, sl, { fill: '#f7d98a', sw: 2, r: 1.5 });
      for (let x = x0 + 5; x < x1 - 2; x += 5) g += seg(x, y + 2.2, x, y + sl - 2.2, '#c99a3a', 1.1);
    }
    return g;
  }
  // 공: s가 1이면 둥글고 작을수록 오른쪽 위가 깊이 움푹 들어간다
  function dentBall(cx, cy, R, s) {
    const phi = clamp((1 - s) * 0.95, 0, 0.85), th = -Math.PI / 4, hi = `<ellipse cx="${r2(cx - R * 0.42)}" cy="${r2(cy - R * 0.4)}" rx="${r2(R * 0.12)}" ry="${r2(R * 0.2)}" fill="#fff" opacity=".8" transform="rotate(38 ${r2(cx - R * 0.42)} ${r2(cy - R * 0.4)})"/>`;
    if (phi < 0.04) return circ(cx, cy, R, { fill: 'url(#g-c6-pball)' }) + hi;
    // 눌린 쪽은 둘레가 거의 곧게 꺼지고(모서리는 둥글게), 그 안쪽에 옅은 그늘과 접힌 금을 넣어 움푹 들어간 자리로 보이게 한다.
    const P = (ang, rr) => [cx + rr * Math.cos(ang), cy + rr * Math.sin(ang)], q = v => r2(v[0]) + ',' + r2(v[1]);
    const a = P(th - phi, R), c = P(th + phi, R), half = R * Math.sin(phi), dl = Math.min(0.2, phi * 0.4), e = Math.min(half * 0.4, R * 0.2);
    const ux = (c[0] - a[0]) / (2 * half), uy = (c[1] - a[1]) / (2 * half), ao = P(th - phi - dl, R), co = P(th + phi + dl, R);
    const ai = [a[0] + ux * e, a[1] + uy * e], ci = [c[0] - ux * e, c[1] - uy * e], mid = dd => P(th, R * Math.cos(phi) - 2 * dd);
    const m1 = mid(half * 0.15), m2 = mid(half * 0.15 + half * 0.34);
    return path(`M${q(ao)} A${r2(R)},${r2(R)} 0 1 0 ${q(co)} Q${q(c)} ${q(ci)} Q${q(m1)} ${q(ai)} Q${q(a)} ${q(ao)} Z`, { fill: 'url(#g-c6-pball)' }) +
      `<path d="M${q(ci)} Q${q(m1)} ${q(ai)} Q${q(m2)} ${q(ci)} Z" fill="#b8742a" opacity=".26"/>` +
      path(`M${q(ai)} Q${q(m2)} ${q(ci)}`, { stroke: '#b07a3c', sw: 1.3 }) + hi;
  }
  const bubbleShape = (cx, cy, R) => circ(cx, cy, R, { fill: 'url(#g-c6-bubble)', stroke: '#3d6f99', sw: R < 7 ? 1.5 : 1.9 }) + (R >= 6 ? path(`M${r2(cx - R * 0.62)},${r2(cy - R * 0.1)} A${r2(R * 0.64)},${r2(R * 0.64)} 0 0 1 ${r2(cx - R * 0.1)},${r2(cy - R * 0.62)}`, { stroke: '#fff', sw: clamp(R * 0.14, 1.4, 2.6) }) : '');
  // ■ FIG.sizes(p) : 같은 물체를 여러 상태로 나란히 놓는다.
  //   kind : 'balloon' | 'bag' | 'ball' | 'bubble'   items : [{s(0~1), tag, note}] 5개까지   arrows, small, w, h
  //   예) FIG.sizes({kind: 'balloon', items: [{s: 0.6, tag: '(가)'}, {s: 1, tag: '(나)'}], arrows: true})
  FIG.sizes = p => {
    p = obj(p);
    const small = !!p.small, kind = ['balloon', 'bag', 'ball', 'bubble'].includes(p.kind) ? p.kind : 'balloon';
    let items = arr(p.items).filter(isObj).slice(0, 5);
    if (!items.length) items = small ? [{ s: 0.7 }] : [{ s: 0.5, tag: '(가)' }, { s: 0.75, tag: '(나)' }, { s: 1, tag: '(다)' }];
    const n = items.length, arrows = !!p.arrows && n > 1, ag = arrows ? 26 : 0;
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0, CW = fw ? clamp(+p.w, 100, 380) : small ? 170 : 380;
    const tags = items.map(q => esc(q.tag)), notes = items.map(q => esc(q.note)), anyTag = tags.some(Boolean), anyNote = notes.some(Boolean);
    const Dcap = small ? 74 : 92, slot = Math.min(Dcap + 18, (CW - 8 - ag * (n - 1)) / n), D = clamp(slot - 12, 24, Dcap);
    // 물체가 차지하는 높이(가운데 줄에서 위, 아래)
    const up = kind === 'balloon' ? 0.56 * D : kind === 'bag' ? 0.62 * D : D / 2, dn = kind === 'balloon' ? 0.56 * D + 26 : up;
    const cyc = 4 + up, bottom = cyc + dn;
    let body = '';
    items.forEach((q, i) => {
      const cx = 4 + slot / 2 + i * (slot + ag), s = clamp(num(q.s, 1), 0, 1);
      if (kind === 'balloon') {
        const d = Math.max(0.12, s) * D, rx = d / 2, ry = 0.56 * d, yk = cyc + ry + 5.5;
        body += path(`M${r2(cx)},${r2(yk)} q4,5 0,10 q-4,5 0,10`, { stroke: SUB, sw: 1.5 }) + balloonShape(cx, cyc, rx, ry, 'down');
      } else if (kind === 'bag') body += bagShape(cx, cyc, D * 0.86, D * 1.24, s);
      else if (kind === 'ball') body += dentBall(cx, cyc, D * 0.44, s);
      else body += bubbleShape(cx, cyc, Math.max(0.12, s) * D / 2);
      if (tags[i]) body += caption(cx, bottom + 13, tags[i]);
      if (notes[i]) body += T(cx, bottom + (anyTag ? 32 : 12), notes[i], { size: 14 });
      if (arrows && i < n - 1) body += arrow(cx + slot / 2 + 3, cyc, cx + slot / 2 + ag - 3, cyc, { w: 2.4, head: 9 });
    });
    const W = 8 + n * slot + ag * (n - 1), H = bottom + (anyTag ? 23 : 0) + (anyNote ? 19 : 0) + 4;
    const cw = fw || small ? CW : Math.min(380, Math.ceil(W)), ch = fh ? clamp(+p.h, 60, 280) : Math.min(280, Math.ceil(H));
    return fit(cw, ch, { W, H, body }, '물체의 모습');
  };

  // ═════════════════════════ 6. 물속의 공기 방울 ═════════════════════════
  // ■ FIG.depth(p) : 물이 든 수조나 바다의 단면과 깊이가 다른 자리의 공기 방울.
  //   bubbles : [{d(0 수면~1 바닥), r(px), tag, x(0~1)}] 6개까지   scene : 'tank' | 'sea'   labels(true 또는 [위 글, 아래 글])   small, w, h
  //   예) FIG.depth({bubbles: [{d: 0.85, r: 7, tag: 'A'}, {d: 0.5, r: 10, tag: 'B'}, {d: 0.12, r: 14, tag: 'C'}]})
  FIG.depth = p => {
    p = obj(p);
    const small = !!p.small, sea = p.scene === 'sea';
    let list = arr(p.bubbles).filter(isObj).slice(0, 6);
    if (!Array.isArray(p.bubbles)) list = [{ d: 0.85, r: small ? 5 : 7, tag: 'A' }, { d: 0.5, r: small ? 8 : 10, tag: 'B' }, { d: 0.12, r: small ? 11 : 14, tag: 'C' }];
    const names = small || p.labels === false ? null : Array.isArray(p.labels) ? [esc(p.labels[0]), esc(p.labels[1])] : ['수면', '깊은 곳'];
    const LC = names && (names[0] || names[1]) ? Math.max(tw(names[0], 14), tw(names[1], 14)) + 14 : 4;
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0;
    const W = fw ? clamp(+p.w, 104, 380) : small ? 120 : Math.ceil(LC + 200 + 4), H = fh ? clamp(+p.h, 110, 280) : small ? 170 : 204;
    const X0 = LC, X1 = W - 4, yTop = 4, yEnd = H - 4;
    let s = '', xi0, xi1, ySurf, yBot, weeds = [];
    if (sea) {
      xi0 = X0 + 1; xi1 = X1 - 1; ySurf = yTop + 14; yBot = yEnd - 17;
      let wv = `M${r2(xi0)},${r2(ySurf)}`; const nwv = Math.max(3, Math.round((xi1 - xi0) / 26)), ww = (xi1 - xi0) / nwv;
      for (let i = 0; i < nwv; i++) wv += ` q${r2(ww / 4)},${-3.4} ${r2(ww / 2)},0 q${r2(ww / 4)},3.4 ${r2(ww / 2)},0`;
      s += `<path d="${wv} L${r2(xi1)},${r2(yEnd - 6)} Q${r2(xi1)},${r2(yEnd)} ${r2(xi1 - 6)},${r2(yEnd)} L${r2(xi0 + 6)},${r2(yEnd)} Q${r2(xi0)},${r2(yEnd)} ${r2(xi0)},${r2(yEnd - 6)} Z" fill="url(#g-c6-water)"/>`;
      // 바닥의 모래와 물풀
      const m = (xi0 + xi1) / 2;
      s += `<path d="M${r2(xi0)},${r2(yBot + 3)} Q${r2((xi0 + m) / 2)},${r2(yBot - 4)} ${r2(m)},${r2(yBot + 2)} Q${r2((m + xi1) / 2)},${r2(yBot + 7)} ${r2(xi1)},${r2(yBot)} L${r2(xi1)},${r2(yEnd - 6)} Q${r2(xi1)},${r2(yEnd)} ${r2(xi1 - 6)},${r2(yEnd)} L${r2(xi0 + 6)},${r2(yEnd)} Q${r2(xi0)},${r2(yEnd)} ${r2(xi0)},${r2(yEnd - 6)} Z" fill="#eadbb4" stroke="#b39c66" stroke-width="1.4" stroke-linejoin="round"/>`;
      const yW0 = yBot + 3;
      weeds = [[xi0 + 11, 22], [xi0 + 19, 15], [xi1 - 12, 19]].map(([x, hgt]) => ({ x, top: yW0 - hgt, body: path(`M${r2(x)},${r2(yW0)} q-5,${r2(-hgt / 4)} 0,${r2(-hgt / 2)} q5,${r2(-hgt / 4)} 0,${r2(-hgt / 2)}`, { stroke: '#6f9d86', sw: 2.6 }) }));
      s += path(wv, { stroke: '#5f9ccb', sw: 2 });
      s += seg(xi0, ySurf, xi0, yEnd - 6, '#9dbfd8', 1.4) + seg(xi1, ySurf, xi1, yEnd - 6, '#9dbfd8', 1.4);
      yBot -= 5;
    } else {
      xi0 = X0 + 5; xi1 = X1 - 5; ySurf = yTop + 15; yBot = yEnd - 5;
      s += rect(xi0 - 1, ySurf, xi1 - xi0 + 2, yBot - ySurf + 1, { fill: 'url(#g-c6-water)', stroke: 'none' }) + seg(xi0, ySurf, xi1, ySurf, '#6fa8cf', 1.8);
      const d = `M${r2(X0 + 2.5)},${r2(yTop)} L${r2(X0 + 2.5)},${r2(yEnd - 2.5)} L${r2(X1 - 2.5)},${r2(yEnd - 2.5)} L${r2(X1 - 2.5)},${r2(yTop)}`;
      s += path(d, { sw: 5, cap: 'butt' }) + path(d, { stroke: '#eef6fc', sw: 1.8, cap: 'butt' });
    }
    // 공기 방울
    const n = list.length, slot = (xi1 - xi0) / Math.max(1, n), rMax = small ? 22 : 30;
    const placed = [];
    let bub = '';
    list.forEach((q, i) => {
      const r = clamp(num(q.r, 8), 3, rMax), tag = esc(q.tag), hw = tag ? markHalf(tag) : 0;
      const d = clamp(num(q.d, 0.5), 0, 1), y = clamp(ySurf + d * (yBot - ySurf), ySurf + r + 4, Math.max(ySurf + r + 4, yBot - r - 4));
      const need = r + (tag ? 5 + 2 * hw : 0);
      let x = isFinite(num(q.x, NaN)) ? xi0 + clamp(+q.x, 0, 1) * (xi1 - xi0) : xi0 + (i + 0.5) * slot - (tag ? (5 + 2 * hw) / 2 : 0);
      x = clamp(x, xi0 + r + 3, Math.max(xi0 + r + 3, xi1 - 3 - need));
      placed.push({ x0: x - r - 4, x1: x + r + (tag ? 5 + 2 * hw : 0) + 4, y1: y + Math.max(r, tag ? 11 : 0) + 3 });
      bub += bubbleShape(x, y, r);
      if (tag) bub += mark(x + r + 5 + hw, clamp(y, ySurf + 12, Math.max(ySurf + 12, yBot - (sea ? 8 : 11))), tag, { halo: false });
    });
    // 물풀은 방울이나 이름표와 겹치지 않는 것만 그린다
    weeds.forEach(wd => { if (!placed.some(b => wd.x + 6 > b.x0 && wd.x - 6 < b.x1 && b.y1 > wd.top)) s += wd.body; });
    s += bub;
    if (names) {
      if (names[0]) s += T(X0 - 8, ySurf, names[0], { size: 14, anchor: 'end' }) + leader(X0 - 5, ySurf, X0 + (sea ? 1 : 0), ySurf);
      if (names[1]) s += T(X0 - 8, yBot - 12, names[1], { size: 14, anchor: 'end' }) + leader(X0 - 5, yBot - 12, X0 + (sea ? 1 : 0), yBot - 12);
    }
    return svg(W, H, s, '물속의 공기 방울');
  };

  // ═════════════════════════ 7. 받침 위의 벽돌 ═════════════════════════
  // 벽돌의 세 모서리 길이 비는 4 : 2 : 1이다. face에 따라 [앞에서 보이는 폭, 높이, 안쪽으로 들어간 길이]
  const BRICK = { wide: [4, 1, 2], mid: [4, 2, 1], narrow: [2, 4, 1] }, OBX = 0.42, OBY = 0.24;
  // block: 'wood'이면 나무 도막 색과 결, 아니면 벽돌 색
  const BLOCKCOL = { brick: ['#c58a66', '#efcbb0', '#dca688', ''], wood: ['#a97843', '#e0b983', '#c9965c', '#a97843'] };
  let blockCol = BLOCKCOL.brick;
  function brickBox(x, yb, w, h, dp) {
    const ox = OBX * dp, oy = OBY * dp, C = blockCol;
    let g = '';
    if (C[3]) [0.36, 0.68].forEach(t => { g += w >= h ? `<line x1="${r2(x + 3)}" y1="${r2(yb - h * t)}" x2="${r2(x + w - 3)}" y2="${r2(yb - h * t)}" stroke="${C[3]}" stroke-width="1"/>` : `<line x1="${r2(x + w * t)}" y1="${r2(yb - 3)}" x2="${r2(x + w * t)}" y2="${r2(yb - h + 3)}" stroke="${C[3]}" stroke-width="1"/>`; });
    return poly([[x + w, yb], [x + w + ox, yb - oy], [x + w + ox, yb - h - oy], [x + w, yb - h]], C[0], { sw: 1.8 }) +
      poly([[x, yb - h], [x + ox, yb - h - oy], [x + w + ox, yb - h - oy], [x + w, yb - h]], C[1], { sw: 1.8 }) +
      rect(x, yb - h, w, h, { fill: C[2], sw: 1.8 }) + g;
  }
  // ■ FIG.press(p) : 폭신한 받침 위에 같은 벽돌을 올린 모습. 옆으로 4개까지.
  //   panels : [{face: 'wide' | 'mid' | 'narrow', count(1~3), dent(0~4), tag, note}]   base('스펀지'), small, w, h
  //   예) FIG.press({panels: [{tag: '(가)', face: 'wide', dent: 0}, {tag: '(나)', face: 'mid', dent: 0}, {tag: '(다)', face: 'narrow', dent: 0}]})
  FIG.press = p => {
    p = obj(p);
    const small = !!p.small;
    blockCol = p.block === 'wood' ? BLOCKCOL.wood : BLOCKCOL.brick;
    let list = arr(p.panels).filter(isObj).slice(0, small ? 1 : 4);
    if (!list.length) list = small ? [{}] : [{ tag: '(가)', face: 'wide', dent: 1 }, { tag: '(나)', face: 'narrow', dent: 4 }];
    const Q = list.map(q => { const face = BRICK[q.face] ? q.face : 'wide'; return { face, dim: BRICK[face], count: clamp(Math.round(num(q.count, 1)), 1, 3), dent: clamp(Math.round(num(q.dent, 0)), 0, 4), tag: esc(q.tag), note: esc(q.note) }; });
    const n = Q.length, anyTag = Q.some(c => c.tag), anyNote = Q.some(c => c.note), rows = (anyTag ? 22 : 0) + (anyNote ? 19 : 0);
    const base = small ? '' : p.base == null ? '스펀지' : esc(p.base), LC = base ? tw(base, 14) + 10 : 4;
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0;
    const CW = fw ? clamp(+p.w, 100, 380) : small ? 130 : 380, SH = small ? 26 : 32, DS = small ? 2.6 : 3.2;
    const slot = Math.min(small ? 200 : 124, (CW - LC - 4) / n), maxHu = Math.max(...Q.map(c => c.count * c.dim[1]));
    const CH = fh ? clamp(+p.h, 90, 280) : 0, Hcap = CH || (small ? 134 + rows : 250);
    const u = Math.max(4, Math.min(small ? 11 : 15, (slot - 8) / 6.9, (Hcap - 4 - SH - rows - 6) / (maxHu + 0.5)));
    // 받침의 윗면 높이: 높이를 고정했거나 작은 판이면 바닥에 맞추고(다섯 장의 받침이 같은 높이에 놓인다), 아니면 가장 높은 쌓기에 맞춘다
    const yS = CH || small ? Hcap - 6 - rows - SH : 4 + (maxHu + 0.5) * u, H = yS + SH + rows + 6;
    const oxS = OBX * 2.6 * u, oyS = OBY * 2.6 * u, SW = slot - 8 - oxS;
    let s = '';
    Q.forEach((c, i) => {
      const sx0 = LC + i * slot + 4, sx1 = sx0 + SW, bw = c.dim[0] * u, bh = c.dim[1] * u, bd = c.dim[2] * u, dd = c.dent * DS;
      const bx0 = sx0 + (SW - bw) / 2, bx1 = bx0 + bw, sh = dd > 0 ? Math.min(4 + dd * 0.7, bx0 - sx0 - 2) : 0;
      s += poly([[sx1, yS], [sx1 + oxS, yS - oyS], [sx1 + oxS, yS + SH - oyS], [sx1, yS + SH]], '#dfca7d', { sw: 1.8 });
      s += poly([[sx0, yS], [sx0 + oxS, yS - oyS], [sx1 + oxS, yS - oyS], [sx1, yS]], '#fbf3cf', { sw: 1.8 });
      if (dd > 0) { const z = bd + sh * 0.8; s += `<polygon points="${pp([[bx0 - sh, yS], [bx0 - sh + OBX * z, yS - OBY * z], [bx1 + sh + OBX * z, yS - OBY * z], [bx1 + sh, yS]])}" fill="#e6d48f"/>`; }
      for (let k = 0; k < c.count; k++) s += brickBox(bx0, yS + dd - k * bh, bw, bh, bd);
      const top = dd > 0 ? `L${r2(bx0 - sh)},${r2(yS)} Q${r2(bx0 - sh * 0.15)},${r2(yS)} ${r2(bx0)},${r2(yS + dd)} L${r2(bx1)},${r2(yS + dd)} Q${r2(bx1 + sh * 0.15)},${r2(yS)} ${r2(bx1 + sh)},${r2(yS)} ` : '';
      s += path(`M${r2(sx0)},${r2(yS)} ${top}L${r2(sx1)},${r2(yS)} L${r2(sx1)},${r2(yS + SH)} L${r2(sx0)},${r2(yS + SH)} Z`, { fill: '#f5e7aa', sw: 1.8 });
      const rnd = rng(31 + i * 7);
      for (let k = 0; k < Math.round(SW * 0.3); k++) {
        const x = sx0 + 4 + rnd() * (SW - 8), y = yS + 4 + rnd() * (SH - 8), rr = 0.9 + rnd() * 0.9;
        if (x > bx0 - sh - 2 && x < bx1 + sh + 2 && y < yS + dd + 4) continue;
        s += circ(x, y, rr, { fill: '#d6bf6c', stroke: 'none' });
      }
      const mx = sx0 + (SW + oxS) / 2;
      if (c.tag) s += caption(mx, yS + SH + 15, c.tag);
      if (c.note) s += T(mx, yS + SH + (anyTag ? 34 : 14), c.note, { size: 14 });
    });
    if (base) s += T(LC - 4, yS + SH / 2, base, { size: 14, anchor: 'end' });
    const W = fw || small ? CW : Math.ceil(LC + n * slot + 4);
    return svg(W, Math.ceil(CH || H), s, '받침 위의 물체');
  };

  // ═════════════════════════ 8. 둥근 용기 속 입자 ═════════════════════════
  // 둥근 칸에 입자를 놓는다. hits개의 입자는 벽에 닿아 있고, 그 자리의 벽 바깥에 짧은 선 셋(충돌 표시)을 그린다.
  function gasRound(o) {
    o = obj(o);
    const cx = num(o.cx, 0), cy = num(o.cy, 0), R = Math.max(10, num(o.R, 54)), n = clamp(Math.round(num(o.n, 8)), 0, 40);
    const r = clamp(num(o.r, 5), num(o.rMin, 2), 9), sp = clamp(Math.round(num(o.speed, 2)), 0, 3), seed = Math.round(num(o.seed, 7)) * 131 + 1;
    const Ri = R - 1.2, capN = Math.max(0, Math.floor(6.2832 * (Ri - r) / (2 * r + 5)));
    const k = Math.min(n, capN, o.hits === true ? clamp(Math.round(n / 3), 1, 6) : clamp(Math.round(num(o.hits, 0)), 0, 12));
    const rnd = rng(seed + 17), pre = [], marks = [];
    let ph = rnd() * 6.2832;
    // 아래쪽 한가운데(풍선의 매듭 자리)는 피한다
    if (k > 0) for (let t = 0; t < 12; t++) { let ok = true; for (let j = 0; j < k; j++) { const a = ph + j * 6.2832 / k, d = Math.abs(((a - 1.5708) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (d < Math.min(0.5, 2.4 / k)) ok = false; } if (ok) break; ph += 0.37; }
    for (let j = 0; j < k; j++) {
      const a = ph + (j + (rnd() - 0.5) * 0.3) * 6.2832 / k;
      pre.push({ x: cx + (Ri - r - 0.4) * Math.cos(a), y: cy + (Ri - r - 0.4) * Math.sin(a), ang: a + Math.PI + (rnd() - 0.5) * 1.3 });
      marks.push(a);
    }
    const g = gasFill({ bbox: [cx - R, cy - R, cx + R, cy + R], wall: (x, y) => Ri - Math.hypot(x - cx, y - cy), n, r, L: ALEN[sp], seed, pre });
    let m = '';
    marks.forEach(a => { [-0.24, 0, 0.24].forEach((da, i) => { const t = a + da * 54 / R, e = i === 1 ? 9.5 : 8; m += seg(cx + (R + 3.5) * Math.cos(t), cy + (R + 3.5) * Math.sin(t), cx + (R + e) * Math.cos(t), cy + (R + e) * Math.sin(t), INK, 1.6); }); });
    return { body: g.body + m, pts: g.pts, r: g.r, hits: k };
  }
  // ■ FIG.sphere(p) : 둥근 용기(풍선이나 공) 속 입자와 벽에 부딪치는 모습.
  //   n(8), speed(2), r(5), tag, note, hits, size(1), seed  또는 panels : [{…}] 3개까지   shape : 'balloon' | 'ball'   small, w, h
  //   예) FIG.sphere({n: 10, speed: 2, hits: true})
  FIG.sphere = p => {
    p = obj(p);
    const small = !!p.small, balloon = p.shape !== 'ball', seed = Math.round(num(p.seed, 7));
    let list = arr(p.panels).filter(isObj).slice(0, small ? 1 : 3);
    if (!list.length) list = [p];
    const R0 = small ? 46 : 54, slot = 2 * R0 + 24, n = list.length, cyc = 13 + R0;
    const tags = list.map(q => esc(q.tag)), notes = list.map(q => esc(q.note)), anyTag = tags.some(Boolean), anyNote = notes.some(Boolean);
    let s = '', kr = 1;
    // 좁은 칸에서 입자의 반지름이 줄었으면 모든 판을 그 비율로 다시 그린다(판끼리 입자 크기가 같아야 한다)
    for (let t = 0; t < 4; t++) {
      let ratio = 1; s = '';
      list.forEach((q, i) => {
        const cx = 4 + slot / 2 + i * (slot + 8), R = R0 * clamp(num(q.size, 1), 0.4, 1), rq = clamp(num(q.r, 5), 2, 9) * kr;
        if (balloon) s += `<polygon points="${pp([[cx, cyc + R - 0.5], [cx - 4.2, cyc + R + 6.5], [cx + 4.2, cyc + R + 6.5]])}" fill="#e9eef4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
        s += circ(cx, cyc, R, { fill: '#f8fbfe', sw: 2.4 });
        const g = gasRound({ cx, cy: cyc, R, n: q.n, r: rq, rMin: 1.5, speed: q.speed, hits: q.hits, seed: Math.round(num(q.seed, seed)) + i * 53 });
        s += g.body;
        if (g.pts.length) ratio = Math.min(ratio, g.r / rq);
        const yb = cyc + R0 + 13;
        if (tags[i]) s += caption(cx, yb + 12, tags[i]);
        if (notes[i]) s += T(cx, yb + (anyTag ? 31 : 11), notes[i], { size: 14 });
      });
      if (ratio >= 0.999) break;
      kr *= ratio;
    }
    const W = 8 + n * slot + 8 * (n - 1), H = cyc + R0 + 13 + (anyTag ? 22 : 0) + (anyNote ? 19 : 0) + 3;
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0;
    return fit(fw ? clamp(+p.w, 100, 380) : Math.ceil(W), fh ? clamp(+p.h, 100, 280) : Math.ceil(H), { W, H, body: s }, '입자 모형');
  };

  // ═════════════════════════ 조립용 부품 ═════════════════════════
  // 레슨 전용 그림(figs/lN.js)에서 다시 쓰는 속 부품. 모두 왼쪽 위가 원점인 {body, w, h, …}를 돌려준다(gas, gasRound, balloon은 준 좌표에 그린다).
  // 쓰는 법은 figs/COMMON.md의 끝 절.
  FIG.parts = {
    rng, textWidth: tw, arrowLen: ALEN.slice(), axes, beaker,
    // 네모 칸의 입자. o: {x, y, w, h, n, r(5), speed(0~3), seed, avoid: [{x, y, r}]}
    gas: o => {
      o = obj(o);
      const x0 = num(o.x, 0), y0 = num(o.y, 0), x1 = x0 + Math.max(4, num(o.w, 100)), y1 = y0 + Math.max(4, num(o.h, 80));
      const holes = arr(o.avoid).filter(isObj).map(h => ({ x: num(h.x, 0), y: num(h.y, 0), r: Math.max(0, num(h.r, 0)) }));
      return gasFill({ bbox: [x0, y0, x1, y1], wall: rectWall(x0, y0, x1, y1, holes), n: o.n, r: clamp(num(o.r, 5), 2, 9), L: ALEN[clamp(Math.round(num(o.speed, 0)), 0, 3)], seed: Math.round(num(o.seed, 7)) * 131 + 1 });
    },
    gasRound,
    // 가로 주사기. o: {vol, max(60), step(10), minor(5), nums(true), len(150, max 눈금까지의 길이 px), cap, sensor, push, ghost, balloon, n, r, speed, seed, small}
    syringe: o => {
      o = obj(o);
      const small = !!o.small; let max = num(o.max, 60); if (!(max > 0)) max = 60;
      let step = num(o.step, 10); if (!(step > 0) || max / step > 40) step = niceStep(max, 6);
      let minor = num(o.minor, 5); if (!(minor > 0) || max / minor > 150) minor = 0;
      const BL = clamp(num(o.len, small ? 62 : 150), 30, 200), sensor = esc(o.sensor);
      if (minor * BL / max < 2.5) minor = 0;
      const t = syringeH({ small, BL, max, step, minor, nums: !small && o.nums !== false, vol: clamp(num(o.vol, 40), 0, max), cap: o.cap !== false, sensor, sw: sensor ? Math.max(46, tw(sensor, 14) + 16) : 0,
        push: o.push === 'in' || o.push === 'out' ? o.push : '', ghost: o.ghost, balloon: o.balloon, n: clamp(Math.round(num(o.n, 0)), 0, 40), r: clamp(num(o.r, small ? 3.2 : 4), 2, 8),
        L: ALEN[clamp(Math.round(num(o.speed, 0)), 0, 3)] * (small ? 0.72 : 1), seed: Math.round(num(o.seed, 7)) * 131 + 1 });
      return { body: move(t.left, t.top, t.body), w: t.left + t.right, h: t.top + t.bottom, x0: t.left, y0: t.top, xOf: v => t.left + v * t.s, cell: { x: t.left, y: t.top + 2, w: t.xp, h: t.BH - 4 }, pts: t.pts.map(q => [q[0] + t.left, q[1] + t.top]), r: t.r };
    },
    // 세로 주사기(끝이 아래). o: {vol, max(50), step(10), minor(5), nums(true), len(88), ghost, move}
    syringeV: o => {
      o = obj(o);
      let max = num(o.max, 50); if (!(max > 0)) max = 50;
      let step = num(o.step, 10); if (!(step > 0) || max / step > 40) step = niceStep(max, 5);
      let minor = num(o.minor, 5); if (!(minor > 0) || max / minor > 150) minor = 0;
      const BL = clamp(num(o.len, 88), 30, 160);
      if (minor * BL / max < 2.5) minor = 0;
      const t = syringeV({ BL, max, step, minor, nums: o.nums !== false, vol: clamp(num(o.vol, max / 2), 0, max), ghost: o.ghost, move: o.move, numSize: num(o.numSize, 0) });
      return { body: move(t.left, t.top, t.body), w: t.left + t.right, h: t.top + t.bottom, cx: t.left, y0: t.top, yOf: v => t.top - v * t.s };
    },
    // 실린더와 피스톤. o: {vol(0.2~1), weights(0~4), w(100), hMax(110), small, n(0), r, speed, seed}
    cylinder: o => {
      o = obj(o);
      const c = cylinderPart(o);
      const g = num(o.n, 0) > 0 ? gasFill({ bbox: c.cell, wall: rectWall(c.cell[0], c.cell[1], c.cell[2], c.cell[3]), n: clamp(Math.round(num(o.n, 0)), 0, 30), r: clamp(num(o.r, 5), 2, 9), L: ALEN[clamp(Math.round(num(o.speed, 0)), 0, 3)], seed: Math.round(num(o.seed, 7)) * 131 + 1 }) : { body: '', pts: [], r: 0 };
      return { body: c.body + g.body, w: c.w, h: c.h, cell: { x: c.cell[0], y: c.cell[1], w: c.cell[2] - c.cell[0], h: c.cell[3] - c.cell[1] }, yG: c.yG, yF: c.yF, pts: g.pts, r: g.r };
    },
    // 고무풍선. o: {x, y(가운데), d(지름), knot('down' | 'right' | false)}
    balloon: o => { o = obj(o); const d = clamp(num(o.d, 40), 6, 200), dir = o.knot === 'right' ? 'right' : 'down'; return { body: balloonShape(num(o.x, 0), num(o.y, 0), d / 2, dir === 'down' ? 0.56 * d : d / 2, dir, o.knot !== false), d }; },
  };
})(FIG);

/* ====================== 레슨 1 기체의 압력 ====================== */
// 중1 Ⅵ 기체의 성질 · 레슨 1 기체의 압력 · 레슨 전용 그림
//   FIG.l1_balloon  arrows('all' | 'down' | 'center' | 'none'), pile(true면 입자가 아래쪽에 쌓여 있다)
// 입구를 묶은 고무풍선 속 기체 입자 여덟 개의 모형이다(03번 그림 보기 다섯 장, 140 × 142).
// 공용 sphere와 다른 점: 다섯 장의 입자 자리가 똑같고(쌓인 판만 다르다) 화살표의 방향만 바뀐다.
//   'all'    입자마다 방향이 다른 화살표(여러 방향)
//   'down'   모든 화살표가 아래쪽
//   'center' 모든 화살표가 풍선의 가운데 쪽
//   'none'   화살표 없음(멈추어 있는 입자)
// 입자의 수, 크기, 색, 화살표의 길이는 다섯 장이 모두 같다. 벽에 부딪친 표시는 그리지 않는다.
// 입자의 모양과 화살표의 모양은 공용 그림(figs/common.js)의 입자 모형과 같게 맞추었다.
//
//   FIG.l1_push  arrows('out' | 'in' | 'down' | 'up' | 'sides')
// 풍선 속 기체가 풍선의 안쪽 면을 미는 힘의 화살표다(13번 그림 보기 다섯 장, 140 × 142). 풍선의 윤곽은 l1_balloon과 같고 입자는 그리지 않는다.
// 'out'은 열두 자리에서 모두 바깥쪽(정답), 'in'은 같은 자리에서 모두 가운데 쪽, 'down'과 'up'은 아래쪽과 위쪽 세 자리만, 'sides'는 양옆 여섯 자리만이다.
//   FIG.l1_snow  deep((가)가 빠진 깊이, 기본 26), shallow((나)가 빠진 깊이, 기본 6)
// 눈 위에 선 신발 둘을 옆에서 본 단면이다(19번, 360 × 172). (가)는 운동화 꼴만, (나)는 같은 운동화 밑에 넓적한 판을 댄 꼴이다. 신발의 이름은 적지 않는다.
//   FIG.l1_rods  인자 없음
// 고운 모래 위에 세운 막대 둘이다(24번, 330 × 200). (가)는 아래 끝이 뾰족하고 (나)는 평평하다. 위에서 누르는 화살표의 길이는 같고, 모래에 들어간 깊이는 그리지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, r2, svg, arrow, T, caption } = K;
  const W = 140, H = 142, CX = 70, CY = 68, R = 62, PR = 5.5, ALEN = 14, ACOL = '#3f4d61';
  // 퍼져 있는 입자의 자리(풍선 가운데가 원점)와 'all'일 때의 방향(도, 오른쪽 0, 아래쪽 90).
  // 세 가지 화살표(여러 방향, 아래쪽, 가운데 쪽)가 모두 벽과 다른 입자에 닿지 않게 고른 자리다.
  const SPOTS = [[4, -46, 30], [42, -22, 135], [42, 14, 280], [-4, 36, 180], [-38, 18, 310], [-40, -24, 100], [-10, -26, 215], [18, 22, 75]];
  // 아래쪽에 쌓인 입자의 자리(벽을 따라 다섯, 그 위에 둘, 맨 위에 하나)
  const PILE = [[-24.3, 48.2], [-12.5, 52.5], [0, 54], [12.5, 52.5], [24.3, 48.2], [-6.3, 43], [6.3, 43], [0, 32]];
  const ball = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${PR}" fill="url(#g-c6-ball)" stroke="#526177" stroke-width="1.4"/>`;
  FIG.l1_balloon = p => {
    p = p && typeof p === 'object' ? p : {};
    const mode = ['all', 'down', 'center', 'none'].includes(p.arrows) ? p.arrows : 'all';
    const pile = !!p.pile;
    let s = `<polygon points="${r2(CX)},${r2(CY + R - 0.5)} ${r2(CX - 4.2)},${r2(CY + R + 6.5)} ${r2(CX + 4.2)},${r2(CY + R + 6.5)}" fill="#e9eef4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#f8fbfe" stroke="${INK}" stroke-width="2.4"/>`;
    const pts = pile ? PILE : SPOTS;
    if (!pile && mode !== 'none') pts.forEach(q => {
      const th = mode === 'down' ? Math.PI / 2 : mode === 'center' ? Math.atan2(-q[1], -q[0]) : q[2] * Math.PI / 180;
      const ux = Math.cos(th), uy = Math.sin(th), st = PR + 1.5, x = CX + q[0], y = CY + q[1];
      s += arrow(x + ux * st, y + uy * st, x + ux * (st + ALEN), y + uy * (st + ALEN), { color: ACOL, w: 1.7, head: 6 });
    });
    pts.forEach(q => { s += ball(CX + q[0], CY + q[1]); });
    return svg(W, H, s, '입자 모형');
  };

  // ───────── FIG.l1_push  arrows('out' | 'in' | 'down' | 'up' | 'sides') ─────────
  // 입구를 묶은 고무풍선의 윤곽과, 풍선 속 기체가 풍선의 안쪽 면을 미는 힘의 화살표다(13번 그림 보기 다섯 장, 140 × 142).
  // 풍선의 크기와 모양은 l1_balloon과 같고 입자는 그리지 않는다. 화살표는 안쪽 면 바로 안쪽의 같은 자리(30도 간격 열두 곳)에 놓인다.
  //   'out'   열두 곳 모두, 바깥쪽을 향한다
  //   'in'    열두 곳 모두, 풍선의 가운데 쪽을 향한다(자리와 길이는 'out'과 같고 방향만 반대)
  //   'down'  아래쪽 면 세 곳만, 바깥쪽
  //   'up'    위쪽 면 세 곳만, 바깥쪽
  //   'sides' 양옆 면 세 곳씩 여섯 곳만, 바깥쪽
  // 화살표의 길이, 굵기, 색은 다섯 장이 모두 같다.
  const PUSH = { out: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], down: [60, 90, 120], up: [240, 270, 300], sides: [330, 0, 30, 150, 180, 210] };
  FIG.l1_push = p => {
    p = p && typeof p === 'object' ? p : {};
    const mode = ['out', 'in', 'down', 'up', 'sides'].includes(p.arrows) ? p.arrows : 'out';
    let s = `<polygon points="${r2(CX)},${r2(CY + R - 0.5)} ${r2(CX - 4.2)},${r2(CY + R + 6.5)} ${r2(CX + 4.2)},${r2(CY + R + 6.5)}" fill="#e9eef4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#f8fbfe" stroke="${INK}" stroke-width="2.4"/>`;
    const rIn = R - 26, rOut = R - 4.5; // 화살표가 놓이는 구간(가운데에서 잰 거리)
    (PUSH[mode] || PUSH.out).forEach(deg => {
      const th = deg * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th);
      const a = [CX + ux * rIn, CY + uy * rIn], b = [CX + ux * rOut, CY + uy * rOut];
      s += mode === 'in' ? arrow(b[0], b[1], a[0], a[1], { color: ACOL, w: 2.2, head: 8 }) : arrow(a[0], a[1], b[0], b[1], { color: ACOL, w: 2.2, head: 8 });
    });
    return svg(W, H, s, '풍선과 화살표');
  };

  // ───────── FIG.l1_snow  deep(26), shallow(6) ─────────
  // 눈 위에 선 신발 둘을 옆에서 본 모습이다(19번, 360 × 172). 사람은 그리지 않는다.
  //   (가) 바닥이 작은 신발(운동화 꼴). 눈에 deep만큼 빠져 있다.
  //   (나) 같은 운동화 밑에 길고 넓적한 판이 붙은 신발(눈신 꼴). 눈에 shallow만큼 빠져 있다.
  // 두 판의 운동화, 눈의 두께, 눈 표면의 높이는 같고 바닥의 크기와 빠진 깊이만 다르다. 신발의 이름은 그림에 쓰지 않는다.
  function sneaker(x, yb) { // x: 뒤꿈치 쪽 끝, yb: 밑창의 아랫면. 길이 64, 높이 41
    const ys = yb - 7;
    let g = `<path d="M${r2(x + 2)},${r2(ys)} L${r2(x + 2)},${r2(ys - 27)} Q${r2(x + 3)},${r2(ys - 34)} ${r2(x + 10)},${r2(ys - 34)} L${r2(x + 25)},${r2(ys - 34)} Q${r2(x + 29)},${r2(ys - 22)} ${r2(x + 40)},${r2(ys - 16)} Q${r2(x + 58)},${r2(ys - 12)} ${r2(x + 62)},${r2(ys - 3)} L${r2(x + 62)},${r2(ys)} Z" fill="#d5dde8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
    [[27.5, -24.5, 34, -29.5], [31.5, -19.5, 38.5, -24.5], [36.5, -15.5, 43, -20.5]].forEach(q => { g += `<line x1="${r2(x + q[0])}" y1="${r2(ys + q[1])}" x2="${r2(x + q[2])}" y2="${r2(ys + q[3])}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`; });
    g += `<rect x="${r2(x)}" y="${r2(ys)}" width="64" height="7" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>`;
    return g;
  }
  FIG.l1_snow = p => {
    p = p && typeof p === 'object' ? p : {};
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const deep = Math.max(8, Math.min(34, num(p.deep, 26))), shallow = Math.max(3, Math.min(16, num(p.shallow, 6)));
    const Wd = 360, Hd = 172, yS = 78, yB = 138, PW = 148, LC = 34;
    const rnd = FIG.parts && FIG.parts.rng ? FIG.parts.rng(23) : Math.random;
    let s = '';
    [{ tag: '(가)', d: deep, wide: false }, { tag: '(나)', d: shallow, wide: true }].forEach((c, i) => {
      const x0 = LC + i * (PW + 14), x1 = x0 + PW, cx = (x0 + x1) / 2;
      const fl = c.wide ? 128 : 64, fx0 = cx - fl / 2, fx1 = fx0 + fl, yb = yS + c.d; // 바닥(눈에 닿는 면)의 길이와 자리
      const g = 3; // 눌린 자리와 바닥 사이의 틈
      s += `<path d="M${r2(x0)},${yS} L${r2(fx0 - g - 3)},${yS} Q${r2(fx0 - g)},${yS} ${r2(fx0 - g)},${r2(yS + 3)} L${r2(fx0 - g)},${r2(yb)} L${r2(fx1 + g)},${r2(yb)} L${r2(fx1 + g)},${r2(yS + 3)} Q${r2(fx1 + g)},${yS} ${r2(fx1 + g + 3)},${yS} L${r2(x1)},${yS} L${r2(x1)},${yB} L${r2(x0)},${yB} Z" fill="#eef4fb" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
      for (let k = 0; k < 26; k++) { const x = x0 + 5 + rnd() * (PW - 10), y = yS + 5 + rnd() * (yB - yS - 10); if (x > fx0 - g - 4 && x < fx1 + g + 4 && y < yb + 5) continue; s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(1 + rnd() * 0.8)}" fill="#c4d3e6"/>`; }
      if (c.wide) {
        // 넓적한 판: 두께 6, 앞쪽 끝이 조금 들려 있다. 운동화는 판의 가운데에 끈 둘로 묶여 있다
        s += sneaker(cx - 32, yb - 6);
        s += `<rect x="${r2(fx0)}" y="${r2(yb - 6)}" width="${fl}" height="6" rx="2.5" fill="#e3b06a" stroke="${INK}" stroke-width="1.8"/>`;
        [cx - 20, cx + 16].forEach(bx => { s += `<path d="M${r2(bx)},${r2(yb - 6)} L${r2(bx)},${r2(yb - 15)} L${r2(bx + 6)},${r2(yb - 15)} L${r2(bx + 6)},${r2(yb - 6)}" fill="none" stroke="#8a5a2b" stroke-width="2.2" stroke-linejoin="round"/>`; });
      } else s += sneaker(cx - 32, yb);
      s += caption(cx, yB + 18, c.tag);
    });
    s += T(LC - 6, (yS + yB) / 2 + 8, '눈', { size: 15, anchor: 'end' });
    return svg(Wd, Hd, s, '눈 위의 신발');
  };

  // ───────── FIG.l1_rods  (인자 없음) ─────────
  // 굵기가 같은 나무 막대 둘을 고운 모래 위에 세운 모습이다(24번, 330 × 200).
  //   (가) 아래 끝이 뾰족하다.   (나) 아래 끝이 평평하다.
  // 막대의 굵기와 길이, 위에서 누르는 화살표의 길이와 굵기는 두 판이 같다. 모래에 들어간 깊이는 그리지 않는다(두 막대 모두 모래 표면에 닿아만 있다).
  FIG.l1_rods = () => {
    const Wd = 330, Hd = 200, LC = 70, PW = 116, yS = 136, SH = 36, RW = 24, RH = 88, TIP = 26;
    const rnd = FIG.parts && FIG.parts.rng ? FIG.parts.rng(41) : Math.random;
    let s = '';
    [{ tag: '(가)', sharp: true }, { tag: '(나)', sharp: false }].forEach((c, i) => {
      const x0 = LC + i * (PW + 16), cx = x0 + PW / 2, xl = cx - RW / 2, xr = cx + RW / 2, yT = yS - RH;
      s += `<rect x="${r2(x0)}" y="${yS}" width="${PW}" height="${SH}" fill="#f5e7aa" stroke="${INK}" stroke-width="1.8"/>`;
      for (let k = 0; k < 34; k++) s += `<circle cx="${r2(x0 + 5 + rnd() * (PW - 10))}" cy="${r2(yS + 5 + rnd() * (SH - 10))}" r="${r2(0.9 + rnd() * 0.9)}" fill="#d6bf6c"/>`;
      const pts = c.sharp ? [[xl, yT], [xr, yT], [xr, yS - TIP], [cx, yS], [xl, yS - TIP]] : [[xl, yT], [xr, yT], [xr, yS], [xl, yS]];
      s += K.poly(pts, '#c9965c', { sw: 1.8 });
      [0.36, 0.68].forEach(t => { const x = xl + RW * t; s += `<line x1="${r2(x)}" y1="${r2(yT + 4)}" x2="${r2(x)}" y2="${r2(yS - (c.sharp ? TIP + 2 : 4))}" stroke="#a97843" stroke-width="1"/>`; });
      s += arrow(cx, yT - 38, cx, yT - 5, { w: 3.2, head: 11 });
      s += caption(cx, yS + SH + 15, c.tag);
    });
    s += T(LC - 6, yS + SH / 2, '고운 모래', { size: 14, anchor: 'end' });
    return svg(Wd, Hd, s, '모래 위의 막대');
  };
})(FIG);

/* ====================== 레슨 2 보일 법칙 ====================== */
// 중1 Ⅵ 기체의 성질 · 레슨 2 보일 법칙 · 레슨 전용 그림(FIG.l2_이름). 공용 그림은 figs/common.js, 쓰는 법은 figs/COMMON.md.
// 시범 6문항(01~06)은 공용 그림(syringe, gasgraph)과 표만 쓴다. 전용 그림은 하나다.
//   FIG.l2_graphmodel  압력과 부피 그래프(왼쪽)와 실린더 입자 모형 하나(오른쪽)를 한 그림에 나란히 놓는다(문항 30).
//     발문 그림 하나에 그래프와 모형을 함께 보여야 하는데 공용 그림은 한 가지씩만 그려서 따로 만들었다.
//     축은 FIG.parts.axes, 실린더와 입자는 FIG.parts.cylinder로 그린다. 실린더는 폭 100, hMax는 인자 그대로라서
//     그림 보기로 쓰는 공용 cylinder(판 하나, 같은 hMax)와 칸의 폭, 높이 배율, 입자 자리가 같다.
(function (FIG) {
  const K = FIG.kit, P = FIG.parts;
  const { INK, SUB, r2, svg, T, line2, leader, caption } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

  // ■ FIG.l2_graphmodel(p)
  //   x, y   : 축(FIG.parts.axes의 x, y와 같다). 기본 x 압력(기압) 0~4 step 1, y 부피(mL) 0~60 step 15
  //   k(60)  : 반비례 곡선 x × y = k
  //   pts    : [{x, y, label, at}] 곡선 위에 표시할 점. 두 축으로 점선을 내리고 label을 점 곁에 쓴다. at은 글자 자리('r' 오른쪽, 'u' 위, 'ur' 오른쪽 위)
  //   model  : {vol(1), weights(1), n(8), r(4), speed(1), seed(7), hMax(120), tag} 오른쪽에 놓을 실린더 모형. tag는 모형 아래 이름표
  //   gw(178), gh(200) : 그래프의 폭과 높이
  //   예) FIG.l2_graphmodel({ k: 60, pts: [{ x: 1, y: 60, label: 'A', at: 'r' }, { x: 4, y: 15, label: 'B', at: 'u' }], model: { vol: 1, weights: 1, tag: 'A 상태' } })
  FIG.l2_graphmodel = p => {
    p = isObj(p) ? p : {};
    const gw = Math.max(150, Math.min(230, fin(p.gw, 178))), gh = Math.max(150, Math.min(230, fin(p.gh, 200)));
    const A = P.axes({ w: gw, h: gh, x: isObj(p.x) ? p.x : { label: '압력(기압)', min: 0, max: 4, step: 1 }, y: isObj(p.y) ? p.y : { label: '부피(mL)', min: 0, max: 60, step: 15 } });
    let s = A.body, top = '';
    // 반비례 곡선(그래프 칸 안에 드는 구간만, 촘촘히 계산해 잇는다)
    const k = Math.max(1e-6, fin(p.k, 60));
    const xa = Math.max(k / A.ymax, A.xmin, 1e-6), xb = A.ymin > 0 ? Math.min(A.xmax, k / A.ymin) : A.xmax;
    if (xb > xa) { const D = []; for (let i = 0; i <= 160; i++) { const x = xa * Math.pow(xb / xa, i / 160); D.push([A.sx(x), A.sy(k / x)]); } s += line2(D, INK, 2.4); }
    // 점, 점선, 이름
    (Array.isArray(p.pts) ? p.pts : []).filter(isObj).forEach(q => {
      const x = fin(q.x, NaN), y = fin(q.y, NaN); if (!isFinite(x) || !isFinite(y)) return;
      const X = A.sx(x), Y = A.sy(y);
      if (X > A.x0 + 1) s += `<line x1="${r2(A.x0)}" y1="${r2(Y)}" x2="${r2(X)}" y2="${r2(Y)}" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      if (Y < A.y0 - 1) s += `<line x1="${r2(X)}" y1="${r2(A.y0)}" x2="${r2(X)}" y2="${r2(Y)}" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      top += `<circle cx="${r2(X)}" cy="${r2(Y)}" r="3.8" fill="${INK}" stroke="#fff" stroke-width="1"/>`;
      if (q.label) {
        const d = q.at === 'u' ? [0, -15] : q.at === 'ur' ? [11, -12] : [14, -1];
        top += T(X + d[0], Y + d[1], String(q.label), { size: 15, weight: 700 });
      }
    });
    s += top;
    // 실린더 모형(오른쪽). 왼쪽 여백에 '추'와 '피스톤' 이름표를 단다.
    const m = isObj(p.model) ? p.model : {};
    const PT = 8, WH = 8, WW = 46; // 공용 실린더(보통 판)의 피스톤 두께, 추의 두께와 폭
    const C = P.cylinder({ vol: fin(m.vol, 1), weights: fin(m.weights, 1), w: 100, hMax: fin(m.hMax, 120), n: fin(m.n, 8), r: fin(m.r, 4), speed: fin(m.speed, 1), seed: fin(m.seed, 7) });
    const LM = P.textWidth('피스톤', 14) + 14, mx = gw + 4 + LM, my = 2;
    s += K.move(mx, my, C.body);
    const yP = my + C.yG - PT, yPi = yP + PT / 2, yWt = yP - WH / 2 - 0.6, nW = Math.max(0, Math.min(4, Math.round(fin(m.weights, 1))));
    if (nW > 0) s += T(mx - 6, yWt - 11, '추', { size: 14, anchor: 'end' }) + leader(mx - 3, yWt - 11, mx + 50 - WW / 2 + 3, yWt);
    s += T(mx - 6, yPi + 11, '피스톤', { size: 14, anchor: 'end' }) + leader(mx - 3, yPi + 11, mx + 11, yPi);
    let H = Math.max(gh, my + C.h + 2);
    if (m.tag) { s += caption(mx + 50, my + C.h + 11, String(m.tag)); H = Math.max(H, my + C.h + 22); }
    return svg(Math.ceil(mx + C.w + 3), Math.ceil(H), s, '그래프와 입자 모형');
  };
})(FIG);

/* ====================== 레슨 3 생활 속 보일 ====================== */
// 중1 Ⅵ 기체의 성질 · 레슨 3 생활 속 보일 · 레슨 전용 그림(FIG.l3_이름). 공용 그림은 figs/common.js, 쓰는 법은 figs/COMMON.md.
//   FIG.l3_books   바닥에 놓인 같은 고무공 둘(또는 셋) 위에 같은 책을 수를 달리해 올린 모습(문항 30). 사람은 그리지 않는다.
//     공의 납작한 정도는 인자 squash(0 둥글다 ~ 1 아주 납작하다)로 준다. 계산해 주지 않으므로 책이 많은 쪽에 더 큰 값을 준다.
//     공의 색과 책의 색은 판마다 같다. 눌린 정도를 알려 주는 화살표나 글은 넣지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, r2, svg, T, leader, caption } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  K.addDefs('<linearGradient id="g-l3-book" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8f3"/><stop offset="1" stop-color="#b9c9dd"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l3-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eaf0"/><stop offset="1" stop-color="#f6f8fb"/></linearGradient>');

  // 책 한 권(옆에서 본 모습): 왼쪽이 책등, 오른쪽이 종이 쪽
  const BW = 86, BH = 13;
  function book(cx, yTop) {
    const x = cx - BW / 2;
    return `<rect x="${r2(x)}" y="${r2(yTop)}" width="${BW}" height="${BH}" rx="2.5" fill="url(#g-l3-book)" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="${r2(x + 1)}" y="${r2(yTop + 1)}" width="9" height="${BH - 2}" rx="1.5" fill="#7f93ad"/>` +
      `<line x1="${r2(x + 14)}" y1="${r2(yTop + BH / 2)}" x2="${r2(x + BW - 5)}" y2="${r2(yTop + BH / 2)}" stroke="#8fa0b6" stroke-width="1.1"/>`;
  }

  // ■ FIG.l3_books(p)
  //   panels : [{books(올린 책의 수 0~4), squash(0~1 공이 납작한 정도), tag}] 3개까지   labels(true) : 첫 판에 '책', '고무공' 이름표
  //   예) FIG.l3_books({ panels: [{ tag: '(가)', books: 1, squash: 0.25 }, { tag: '(나)', books: 3, squash: 0.8 }] })
  FIG.l3_books = p => {
    p = p && typeof p === 'object' ? p : {};
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ tag: '(가)', books: 1, squash: 0.25 }, { tag: '(나)', books: 3, squash: 0.8 }];
    const labels = p.labels !== false, R = 48, LM = labels ? 62 : 10, GAP = list.length > 2 ? 106 : 148;
    const Q = list.map(q => { const sq = clamp(fin(q.squash, 0), 0, 1); return { n: clamp(Math.round(fin(q.books, 1)), 0, 4), rx: R * (1 + 0.07 * sq), ry: R * (1 - 0.45 * sq), tag: esc(q.tag) }; });
    const tall = Math.max(...Q.map(c => 2 * c.ry + c.n * BH)), yF = 10 + tall, anyTag = Q.some(c => c.tag);
    const cxs = Q.map((c, i) => LM + 56 + i * GAP), W = Math.ceil(cxs[cxs.length - 1] + 64), H = Math.ceil(yF + 12 + (anyTag ? 24 : 2));
    let s = `<rect x="${LM - 2}" y="${r2(yF)}" width="${W - LM - 4}" height="9" fill="url(#g-l3-floor)"/><line x1="${LM - 2}" y1="${r2(yF)}" x2="${W - 6}" y2="${r2(yF)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    Q.forEach((c, i) => {
      const cx = cxs[i], cy = yF - c.ry;
      s += `<ellipse cx="${cx}" cy="${r2(cy)}" rx="${r2(c.rx)}" ry="${r2(c.ry)}" fill="url(#g-c6-pball)" stroke="${INK}" stroke-width="2"/>`;
      s += `<ellipse cx="${r2(cx - c.rx * 0.45)}" cy="${r2(cy - c.ry * 0.42)}" rx="${r2(c.rx * 0.13)}" ry="${r2(c.ry * 0.16)}" fill="#fff" opacity=".75" transform="rotate(35 ${r2(cx - c.rx * 0.45)} ${r2(cy - c.ry * 0.42)})"/>`;
      for (let k = 0; k < c.n; k++) s += book(cx, yF - 2 * c.ry + 1.5 - (k + 1) * BH);
      if (c.tag) s += caption(cx, yF + 24, c.tag);
    });
    if (labels) {
      const c = Q[0], cx = cxs[0], xr = LM - 10;
      if (c.n > 0) { const yb = yF - 2 * c.ry + 1.5 - BH / 2; s += T(xr, yb, '책', { size: 14, anchor: 'end' }) + leader(xr + 3, yb, cx - BW / 2 - 1, yb); }
      const yg = yF - c.ry; s += T(xr, yg + 6, '고무공', { size: 14, anchor: 'end' }) + leader(xr + 3, yg + 6, cx - c.rx - 1, yg + 4);
    }
    return svg(W, H, s, '바닥에 놓인 물체');
  };
})(FIG);

/* ====================== 레슨 4 샤를 법칙 ====================== */
// 중1 Ⅵ 기체의 성질 · 레슨 4 샤를 법칙 · 레슨 전용 그림(FIG.l4_이름). 공용 그림은 figs/common.js, 쓰는 법은 figs/COMMON.md.
//   FIG.l4_tvgraph  온도와 부피 그래프. 세로축을 0 바로 위에서 물결로 끊어, 부피의 작은 차이를 눈금선에서 읽게 한다(문항 06, 13, 19, 23, 29).
//     공용 gasgraph는 세로축을 0이 아닌 값에서 시작할 수는 있지만 끊은 표시(물결)를 그리지 못해 따로 만들었다. 축과 눈금은 공용 부품 FIG.parts.axes로 그린다.
//   FIG.l4_bathpick 물에 담근 주사기 하나. 비커의 자리를 고정한 그림 보기용(문항 09, 26). 설명은 아래 그림 앞 주석.
(function (FIG) {
  const K = FIG.kit, P = FIG.parts;
  const { INK, r2, svg, T, line2 } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

  // ■ FIG.l4_tvgraph(p)
  //   yFirst(38) : 물결 바로 위 첫 눈금의 값   yStep(3) : 눈금 간격   yCount(7) : 눈금의 수(첫 눈금 포함)
  //   xMax(80), xStep(20) : 가로축(0 ℃부터)   line : {x1, y1, x2, y2} 두 점을 잇는 곧은 선(가로축 범위 안에서만 그린다)
  //   pts : [{x, y, label}] 선 위에 찍을 점과 이름('A', 'B'). 비우면 점을 찍지 않는다(문항 29에서만 쓴다)
  //   w(320), h(232)
  //   예) FIG.l4_tvgraph({ yFirst: 38, yStep: 3, yCount: 7, line: { x1: 0, y1: 41, x2: 80, y2: 53 } })
  FIG.l4_tvgraph = p => {
    p = p && typeof p === 'object' ? p : {};
    const step = Math.max(0.001, fin(p.yStep, 3)), first = fin(p.yFirst, 38), cnt = Math.max(2, Math.min(12, Math.round(fin(p.yCount, 7))));
    const ymin = first - step, ymax = first + step * (cnt - 1); // 맨 아래 한 칸은 물결로 끊은 자리다
    const xmax = Math.max(1, fin(p.xMax, 80)), xstep = Math.max(0.001, fin(p.xStep, 20));
    const A = P.axes({ w: fin(p.w, 320), h: fin(p.h, 232), x: { label: '온도(℃)', min: 0, max: xmax, step: xstep }, y: { label: '부피(mL)', min: ymin, max: ymax, step }, xSkip: [0], ySkip: [ymin] });
    let s = A.body;
    // 원점의 0과 세로축의 물결(0과 첫 눈금 사이를 줄였다는 표시)
    s += T(A.x0 - 7, A.y0 + 10, '0', { size: 14 });
    const yb = (A.y0 + A.sy(first)) / 2, x = A.x0;
    s += `<rect x="${r2(x - 6)}" y="${r2(yb - 4.2)}" width="12" height="8.4" fill="#fff"/>`;
    [-4.2, 4.2].forEach(d => { s += `<path d="M${r2(x - 8)},${r2(yb + d + 1.6)} q4,-5 8,-1.6 t8,-1.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`; });
    // 곧은 선
    const L = p.line && typeof p.line === 'object' ? p.line : {};
    const x1 = fin(L.x1, 0), y1 = fin(L.y1, first + step), x2 = fin(L.x2, xmax), y2 = fin(L.y2, ymax - step);
    if (Math.abs(x2 - x1) > 1e-9) {
      const f = t => y1 + (y2 - y1) * (t - x1) / (x2 - x1), a = Math.max(0, Math.min(x1, x2)), b = Math.min(xmax, Math.max(x1, x2));
      const ok = v => v >= first - 1e-9 && v <= ymax + 1e-9;
      if (ok(f(a)) && ok(f(b))) s += line2([[A.sx(a), A.sy(f(a))], [A.sx(b), A.sy(f(b))]], INK, 2.4);
    }
    // 선 위의 점과 이름(문항 29). 이름은 점의 왼쪽 위에 놓아 오른쪽 위로 올라가는 선과 겹치지 않게 한다. 값은 적지 않는다(눈금선에서 읽는다).
    (Array.isArray(p.pts) ? p.pts : []).forEach(q => {
      if (!q || typeof q !== 'object' || !isFinite(+q.x) || !isFinite(+q.y)) return;
      const X = A.sx(+q.x), Y = A.sy(+q.y);
      s += `<circle cx="${r2(X)}" cy="${r2(Y)}" r="4.2" fill="${INK}"/>`;
      if (q.label) s += T(X - 9, Y - 13, String(q.label).replace(/[<>&]/g, ''), { size: 15, weight: 700 });
    });
    return svg(A.w, A.h, s, '그래프');
  };

  // ■ FIG.l4_bathpick(p) : 물에 담근 주사기 하나(그림 보기용, 문항 09와 26).
  //   공용 bath는 내용물을 캔버스 가운데에 놓아서 피스톤의 높이에 따라 비커의 자리가 보기마다 달라진다.
  //   이 그림은 비커의 바닥을 캔버스 아래쪽에 고정해, 보기 다섯 장에서 비커와 눈금의 자리가 같고 피스톤의 자리만 다르게 한다.
  //   모양과 치수는 공용 bath의 보통 판과 같다(부품 FIG.parts.beaker, FIG.parts.syringeV). 발문 그림(bath)과 같은 len을 주면 배율이 같다.
  //   vol : 기체의 부피   ghost : 처음 피스톤 자리(점선)   label : 비커 아래의 글
  //   max(50), step(10), minor(5), len(60) : 0 눈금에서 max 눈금까지의 길이(px)   w(150), h(len × 2 + 84)
  //   예) FIG.l4_bathpick({ max: 20, minor: 1, len: 75, h: 230, vol: 15, ghost: 17, label: '20 ℃의 물' })
  FIG.l4_bathpick = p => {
    p = p && typeof p === 'object' ? p : {};
    const max = Math.max(1, fin(p.max, 50)), BL = Math.max(30, Math.min(120, fin(p.len, 60)));
    const W = Math.max(110, Math.min(300, fin(p.w, 150))), H = Math.max(120, Math.min(280, fin(p.h, Math.ceil(BL * 2 + 84))));
    const label = p.label ? String(p.label).replace(/[<>&]/g, '') : '';
    const t = P.syringeV({ vol: Math.max(0, Math.min(max, fin(p.vol, max / 2))), max, step: fin(p.step, 10), minor: fin(p.minor, 5), len: BL, ghost: p.ghost, numSize: fin(p.numSize, 0) });
    const BW = 100, hB = BL + 46.5, yBot = H - 6 - (label ? 19 : 0), yBk = yBot - hB, yZ = yBot - 18.5, mx = W / 2, bx = mx - BW / 2;
    const bk = P.beaker({ w: BW, h: hB, level: 18, marks: false });
    let s = K.move(bx, yBk, bk.liquid) + K.move(mx + 4 - t.cx, yZ - t.y0, t.body) + K.move(bx, yBk, bk.glass);
    if (label) s += T(mx, yBot + 14, label, { size: fin(p.numSize, 0) > 14 ? 16 : 14 });
    return svg(W, H, s, '물에 담근 주사기');
  };
})(FIG);

/* ====================== 레슨 5 생활 속 샤를 ====================== */
// 중1 Ⅵ 기체의 성질 · 레슨 5 생활 속 샤를 · 레슨 전용 그림(FIG.l5_이름). 공용 그림은 figs/common.js, 쓰는 법은 figs/COMMON.md.
//   FIG.l5_dropper  받침에 세워 둔 일회용 스포이트 둘(둥근 부분이 아래, 가는 관이 위). 관 속 잉크 방울의 높이만 다르고, 한쪽은 둥근 부분을 손으로 감싸 쥐었다(문항 06).
//     움직인 방향을 알려 주는 화살표나 색은 넣지 않는다. 방울이 처음 있던 높이를 두 판에 걸친 점선으로만 나타낸다.
//     문항 18(두 판), 24(발문 두 판과 그림 보기 한 판씩)도 쓴다. lines: [높이, …]로 판에 없는 높이에도 점선을 긋고, 이름표가 하나도 없으면 높이를 216으로 줄인다(06의 그림은 그대로다).
//   FIG.l5_hotair   아래가 열린 열기구 풍선 속의 입자 모형. panels: [{n, speed(0~3), r, tag, seed}] 2개까지. 풍선의 크기는 늘 같다(한 판 128 × 165, 두 판 270 × 187). 문항 15(두 판), 17(발문과 그림 보기, 한 판씩).
//   FIG.l5_bottle   입구에 풍선을 씌운 유리병을 물이 담긴 그릇에 세워 담근 모습. panels: [{tag, full}] 2개까지(full이면 풍선이 부풀고 아니면 축 처진다). 물빛은 두 그릇이 같고 온도는 적지 않는다(330 × 198). 문항 21.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, leader, caption } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  K.addDefs('<linearGradient id="g-l5-tube" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3edf6"/><stop offset=".5" stop-color="#fbfdff"/><stop offset="1" stop-color="#dbe7f2"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l5-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3d2"/><stop offset="1" stop-color="#f1c7ac"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l5-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe5ec"/><stop offset="1" stop-color="#b4bfcc"/></linearGradient>');

  const YT = 18, YN = 146, YB = 202, TW = 5, BW = 18; // 관의 위쪽 끝, 관과 둥근 부분이 만나는 높이, 둥근 부분의 바닥, 관과 둥근 부분의 반폭
  const INKH = 12, INKCOL = '#35466e';
  // 스포이트 하나. cx는 가운데의 x, ink는 잉크 방울의 높이(0 둥근 부분 바로 위 ~ 1 관의 끝)
  function dropper(cx, ink) {
    const yi = YN - 10 - clamp(ink, 0, 1) * (YN - 10 - YT - 12); // 잉크 방울 가운데의 y
    const d = `M${cx - TW},${YT} L${cx - TW},${YN - 6} C${cx - TW},${YN + 6} ${cx - BW},${YN + 4} ${cx - BW},${YN + 20} L${cx - BW},${YB - 12} Q${cx - BW},${YB} ${cx - BW + 12},${YB} L${cx + BW - 12},${YB} Q${cx + BW},${YB} ${cx + BW},${YB - 12} L${cx + BW},${YN + 20} C${cx + BW},${YN + 4} ${cx + TW},${YN + 6} ${cx + TW},${YN - 6} L${cx + TW},${YT}`;
    let s = `<path d="${d}" fill="url(#g-l5-tube)" stroke="none"/>`;
    s += `<rect x="${r2(cx - TW + 1.2)}" y="${r2(yi - INKH / 2)}" width="${r2(2 * TW - 2.4)}" height="${INKH}" rx="1.5" fill="${INKCOL}"/>`;
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    return { body: s, yi };
  }
  // 받침(스포이트를 꽂아 세워 두는 낮은 받침대)
  const base = cx => `<rect x="${cx - 34}" y="${YB - 9}" width="68" height="19" rx="4" fill="url(#g-l5-base)" stroke="${INK}" stroke-width="2"/>`;
  // 둥근 부분을 감싸 쥔 손(오른쪽에서 뻗어 와 손가락 넷이 앞쪽을 감싼 꼴). 단순한 윤곽으로만 그린다.
  function hand(cx) {
    const fh = 11, y0 = YN + 2, x0 = cx - BW - 7, x1 = cx + BW + 12, yE = y0 + 4 * fh;
    const skin = 'fill="url(#g-l5-skin)" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"';
    let s = '';
    // 손등과 손목(오른쪽 아래로 뻗는다)
    s += `<path d="M${x1 - 12},${y0 - 1} C${x1 + 8},${y0 - 5} ${x1 + 24},${y0 + 3} ${x1 + 40},${y0 + 11} L${x1 + 64},${y0 + 23} L${x1 + 64},${y0 + 49} L${x1 + 36},${yE + 1} C${x1 + 18},${yE + 3} ${x1 + 2},${yE + 3} ${x1 - 12},${yE} Z" ${skin}/>`;
    // 엄지(검지 위에 얹힌다)
    s += `<rect x="${cx + 7}" y="${y0 - 9.5}" width="27" height="11" rx="5.5" transform="rotate(-9 ${cx + 34} ${y0 - 4})" ${skin}/>`;
    // 손가락 넷
    for (let i = 0; i < 4; i++) {
      const y = y0 + i * fh, xa = x0 + (i === 0 ? 3 : i === 3 ? 5 : 0);
      s += `<rect x="${r2(xa)}" y="${r2(y)}" width="${r2(x1 - xa)}" height="${fh}" rx="${fh / 2}" ${skin}/>`;
    }
    return s;
  }

  // ■ FIG.l5_dropper(p)
  //   panels : [{ink(0~1 잉크 방울의 높이), hand(true면 둥근 부분을 손으로 감싼다), tag}] 2개   line : 점선을 그을 판의 번호(0부터, 없으면 긋지 않는다)
  //   labels(true) : 첫 판에 '잉크 방울', '가는 관', '둥근 부분' 이름표
  //   lines : [잉크 방울의 높이(0~1), …] 그 높이마다 점선을 긋는다(판에 없는 높이도 된다. 그림 보기에서 처음 높이를 나타낼 때 쓴다)
  //   이름표(tag)가 하나도 없으면 아래 이름표 자리를 빼고 높이 216으로 그린다(그림 보기용. labels: false인 한 판은 106 × 216).
  //   예) FIG.l5_dropper({ panels: [{ tag: '(가)', ink: 0.3 }, { tag: '(나)', ink: 0.66, hand: true }], line: 0 })
  //   예) FIG.l5_dropper({ labels: false, panels: [{ ink: 0.2 }], lines: [0.4, 0.7] })
  FIG.l5_dropper = p => {
    p = p && typeof p === 'object' ? p : {};
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ tag: '(가)', ink: 0.3 }, { tag: '(나)', ink: 0.66, hand: true }];
    const labels = p.labels !== false, LM = labels ? 82 : 30, GAP = 128;
    const W = LM + 36 + (list.length - 1) * GAP + (list.some(q => q.hand) ? 96 : 40), H = list.some(q => q.tag) ? 238 : 216;
    let s = '', lineY = null;
    const cxs = list.map((q, i) => LM + 18 + i * GAP);
    const parts = list.map((q, i) => dropper(cxs[i], fin(q.ink, 0.3)));
    if (fin(p.line, -1) >= 0 && parts[p.line]) lineY = parts[p.line].yi;
    list.forEach((q, i) => {
      const cx = cxs[i];
      s += parts[i].body + base(cx); // 받침의 앞면이 둥근 부분의 바닥을 가린다
      if (q.hand) s += hand(cx);
      if (q.tag) s += caption(cx, H - 12, esc(q.tag));
    });
    if (lineY != null) s += `<line x1="${r2(cxs[0] - 16)}" y1="${r2(lineY)}" x2="${r2(cxs[cxs.length - 1] + 34)}" y2="${r2(lineY)}" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    (Array.isArray(p.lines) ? p.lines : []).filter(v => typeof v === 'number' && isFinite(v)).slice(0, 3).forEach(v => {
      const y = YN - 10 - clamp(v, 0, 1) * (YN - 10 - YT - 12); // dropper()의 잉크 방울 높이와 같은 식
      s += `<line x1="${r2(cxs[0] - 16)}" y1="${r2(y)}" x2="${r2(cxs[cxs.length - 1] + 34)}" y2="${r2(y)}" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    });
    if (labels) {
      const cx = cxs[0], xr = cx - 24;
      s += T(xr, parts[0].yi - 26, '잉크 방울', { size: 14, anchor: 'end' }) + leader(xr + 3, parts[0].yi - 24, cx - TW - 1, parts[0].yi - 3);
      s += T(xr, YN - 10, '가는 관', { size: 14, anchor: 'end' }) + leader(xr + 3, YN - 10, cx - TW - 1, YN - 12);
      s += T(xr, YN + 30, '둥근 부분', { size: 14, anchor: 'end' }) + leader(xr + 3, YN + 30, cx - BW - 1, YN + 30);
    }
    return svg(W, H, s, '스포이트');
  };

  // ■ FIG.l5_hotair(p) : 아래쪽이 열린 열기구의 풍선 속 입자 모형(문항 15, 17). 풍선의 크기는 모든 판이 같고, 입자의 수, 화살표 길이, 입자 크기만 인자대로 달라진다.
  //   panels : [{n(입자 수), speed(0~3 화살표 길이), r(입자 반지름, 기본 5), tag, seed}] 2개까지. 한 판이고 tag가 없으면 그림 보기용(128 × 150)
  //   가열 장치, 불꽃, 밖으로 나가는 입자는 그리지 않는다(답이 되는 표시다). 입자의 색은 공용 그림과 같다.
  //   예) FIG.l5_hotair({ panels: [{ tag: '(가)', n: 10, speed: 1 }, { tag: '(나)', n: 6, speed: 3 }] })
  //   예) FIG.l5_hotair({ panels: [{ n: 6, speed: 3 }] })
  K.addDefs('<linearGradient id="g-l5-basket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b182"/><stop offset="1" stop-color="#b98a55"/></linearGradient>');
  FIG.l5_hotair = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ tag: '(가)', n: 10, speed: 1 }, { tag: '(나)', n: 6, speed: 3 }];
    const R = 52, PWD = 2 * R + 24, GAP = 14, anyTag = list.some(q => q.tag);
    const cy = 6 + R, hN = R * 1.34, m = 15, yM = cy + hN, yK = yM + 19, BKW = 24, BKH = 14;
    const W = list.length * PWD + (list.length - 1) * GAP, H = Math.ceil(yK + BKH + 4 + (anyTag ? 22 : 0));
    // 풍선의 테두리: 둥근 윗부분에서 아래의 열린 입구까지 곧게 좁아진다(입구 쪽 선은 긋지 않는다)
    const d0 = Math.hypot(m, hN), al = Math.atan2(hN, -m) + Math.acos(R / d0), tx = R * Math.cos(al), ty = R * Math.sin(al);
    let s = '';
    list.forEach((q, i) => {
      const cx = PWD / 2 + i * (PWD + GAP);
      const env = `M${r2(cx - m)},${r2(yM)} L${r2(cx + tx)},${r2(cy + ty)} A${R},${R} 0 1 1 ${r2(cx - tx)},${r2(cy + ty)} L${r2(cx + m)},${r2(yM)}`;
      s += `<path d="${env}" fill="#f8fbfe" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      // 줄과 바구니
      s += `<line x1="${r2(cx - m)}" y1="${r2(yM)}" x2="${r2(cx - BKW / 2 + 2)}" y2="${r2(yK)}" stroke="${INK}" stroke-width="1.5"/><line x1="${r2(cx + m)}" y1="${r2(yM)}" x2="${r2(cx + BKW / 2 - 2)}" y2="${r2(yK)}" stroke="${INK}" stroke-width="1.5"/>`;
      s += `<rect x="${r2(cx - BKW / 2)}" y="${r2(yK)}" width="${BKW}" height="${BKH}" rx="2.5" fill="url(#g-l5-basket)" stroke="${INK}" stroke-width="1.8"/>`;
      s += `<line x1="${r2(cx - BKW / 2 + 2)}" y1="${r2(yK + BKH / 2)}" x2="${r2(cx + BKW / 2 - 2)}" y2="${r2(yK + BKH / 2)}" stroke="#8a633a" stroke-width="1.1"/>`;
      // 입자(둥근 윗부분 안에 고르게)
      const g = P.gasRound({ cx, cy, R: R - 1, n: Math.round(clamp(fin(q.n, 10), 0, 20)), r: clamp(fin(q.r, 5), 2, 9), speed: Math.round(clamp(fin(q.speed, 1), 0, 3)), hits: 0, seed: Math.round(fin(q.seed, 7)) + i * 53 });
      s += g.body;
      if (q.tag) s += caption(cx, H - 12, esc(q.tag));
    });
    return svg(W, H, s, '입자 모형');
  };

  // ■ FIG.l5_bottle(p) : 물이 담긴 그릇에 세워 담근 유리병 둘. 병 입구에 고무풍선을 씌웠고, 풍선이 부푼 정도만 다르다(문항 21).
  //   panels : [{tag, full(true면 풍선이 둥글게 부풀고, 아니면 옆으로 축 처진다)}] 2개까지   labels(true) : 첫 판에 '풍선', '유리병', '물' 이름표
  //   물의 온도는 적지 않고 물빛도 두 그릇이 같다(물의 온도를 그림으로 알려 주지 않는다).
  //   예) FIG.l5_bottle({ panels: [{ tag: 'A', full: true }, { tag: 'B' }] })
  FIG.l5_bottle = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ tag: 'A', full: true }, { tag: 'B' }];
    const labels = p.labels !== false, LM = labels ? 62 : 6, PWD = 124, GAP = 14;
    const W = LM + list.length * PWD + (list.length - 1) * GAP + 6, yNeck = 66, ySh = 84, yBot = 164, yBowl = yBot + 2 - 70, H = yBowl + 74 + 28;
    const BW = 19, NW = 7; // 병 몸통과 목의 반폭
    const RUB = '#ee9f8f';
    let s = '';
    list.forEach((q, i) => {
      const x0 = LM + i * (PWD + GAP), cx = x0 + PWD / 2;
      const bk = P.beaker({ w: 112, h: 74, level: 22, marks: false });
      s += K.move(x0 + 6, yBowl, bk.liquid);
      // 유리병(바닥은 그릇의 안쪽 바닥에 놓인다)
      const bd = `M${cx - NW},${yNeck} L${cx - NW},${ySh - 6} C${cx - NW},${ySh + 6} ${cx - BW},${ySh + 4} ${cx - BW},${ySh + 20} L${cx - BW},${yBot - 6} Q${cx - BW},${yBot} ${cx - BW + 6},${yBot} L${cx + BW - 6},${yBot} Q${cx + BW},${yBot} ${cx + BW},${yBot - 6} L${cx + BW},${ySh + 20} C${cx + BW},${ySh + 4} ${cx + NW},${ySh + 6} ${cx + NW},${ySh - 6} L${cx + NW},${yNeck} Z`;
      s += `<path d="${bd}" fill="#f8fbfe" fill-opacity=".62" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      s += `<line x1="${cx - BW + 6}" y1="${ySh + 22}" x2="${cx - BW + 6}" y2="${yBot - 12}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
      s += K.move(x0 + 6, yBowl, bk.glass);
      // 풍선: 입구를 병의 목에 씌웠다
      if (q.full) {
        const d = 50, by = yNeck - 4 - 0.56 * d;
        s += `<path d="M${cx - NW - 1.5},${yNeck + 9} L${cx - NW - 1.5},${yNeck - 2} L${cx - 9},${yNeck - 12} L${cx + 9},${yNeck - 12} L${cx + NW + 1.5},${yNeck - 2} L${cx + NW + 1.5},${yNeck + 9} Z" fill="${RUB}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
        s += P.balloon({ x: cx, y: by, d, knot: false }).body;
      } else {
        // 축 처진 풍선: 목 위에서 오른쪽으로 넘어가 아래로 늘어진다
        const x = cx, y = yNeck;
        s += `<path d="M${x - NW - 1.5},${y + 9} L${x - NW - 1.5},${y - 3} Q${x - NW},${y - 10} ${x + 2},${y - 10} Q${x + 17},${y - 10} ${x + 22},${y + 2} Q${x + 28},${y + 16} ${x + 24},${y + 30} Q${x + 21},${y + 36} ${x + 16},${y + 31} Q${x + 13},${y + 18} ${x + NW + 1.5},${y + 6} L${x + NW + 1.5},${y + 9} Z" fill="${RUB}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
        s += `<path d="M${x + 12},${y - 2} Q${x + 19},${y + 8} ${x + 20},${y + 22}" fill="none" stroke="#c97c6c" stroke-width="1.3" stroke-linecap="round"/>`;
      }
      s += `<line x1="${cx - NW - 1.5}" y1="${yNeck + 9}" x2="${cx + NW + 1.5}" y2="${yNeck + 9}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
      if (q.tag) s += caption(cx, H - 12, esc(q.tag));
    });
    if (labels) {
      const cx = LM + PWD / 2, xr = LM - 2, full = !!list[0].full;
      const yb = full ? yNeck - 34 : yNeck - 12;
      s += T(xr, yb, '풍선', { size: 14, anchor: 'end' }) + leader(xr + 3, yb, full ? cx - 22 : cx - NW - 1, full ? yb : yNeck - 6);
      s += T(xr, ySh + 8, '유리병', { size: 14, anchor: 'end' }) + leader(xr + 3, ySh + 8, cx - BW + 2, ySh + 14);
      s += T(xr, yBot - 14, '물', { size: 14, anchor: 'end' }) + leader(xr + 3, yBot - 14, LM + 6 + 16, yBot - 14);
    }
    return svg(W, H, s, '물에 담근 유리병');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u6Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u6OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u6Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
