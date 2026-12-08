// @ts-nocheck
// 중1 Ⅳ 물질의 상태 변화 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고 기호, 가린 칸, 수는 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.states, phasemap, pcurve, scale, thermo, cups, heatset, parts),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l6_…)이다. 입자의 수와 자리, 눈금, 그래프의 꺾이는 점은 인자에서 계산해 그린다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u4(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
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
// 중1 Ⅳ 물질의 상태 변화 · 여러 레슨이 함께 쓰는 그림. FIG.이름 = p => svg문자열 꼴이다(이름에 lN_를 붙이지 않는다).
// 쓰는 법과 조심할 것은 figs/COMMON.md, 견본 인자는 tools/common-samples.json, 모음판은 node tools/commonsheet.cjs.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 인자가 이상하면 기본값이나 가장 가까운 값으로 그린다.
//
//   FIG.states    상태별 입자 모형          FIG.phasemap  세 상태와 화살표 여섯      FIG.pcurve  상태가 변할 때의 시간과 온도 그래프
//   FIG.scale     전자저울 위의 물체        FIG.thermo    온도계                     FIG.cups    컵이나 비커 줄
//   FIG.heatset   가열 장치 위의 비커       FIG.parts     조립용 부품
//
// 색의 약속: 입자는 상태와 상관없이 회청색 한 가지, 액체는 옅은 하늘색 한 가지, 온도계 액체는 붉은색 한 가지,
// 그래프의 선과 화살표는 모두 먹색이다. 상태, 가열과 냉각, 열에너지의 흡수와 방출을 색으로 알려 주지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;

  K.addDefs('<radialGradient id="g-c4-ball" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#d6dee8"/><stop offset="1" stop-color="#8494a9"/></radialGradient>');
  K.addDefs('<linearGradient id="g-c4-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e1f1fb"/><stop offset="1" stop-color="#bcdff4"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c4-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafbfd"/><stop offset=".55" stop-color="#e9edf2"/><stop offset="1" stop-color="#cfd6df"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c4-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset="1" stop-color="#d4dae2"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c4-wax" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ee"/><stop offset="1" stop-color="#dcd7ca"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c4-pan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset="1" stop-color="#b9c2ce"/></linearGradient>');

  // ───────────────────────── 작은 도구 ─────────────────────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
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
    let a = (Math.round(seed) >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const niceStep = (range, target) => { const raw = range / (target || 8), pw = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pw; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * pw; };
  const ticksOf = (a, b, s) => { const out = []; for (let i = 0; a + i * s <= b + 1e-9 && i < 200; i++) out.push(+(a + i * s).toFixed(6)); return out; };
  const pickEvery = (want, px, need, n) => { for (const c of [want, 2, 4, 5, 10, 20, 50]) if (c >= want && c * px >= need) return c; return Math.max(want, n); };
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  // 캔버스 크기에 맞춰 내용물을 가운데에 놓는다
  const place = (W, H, lay) => move((W - lay.W) / 2, (H - lay.H) / 2, lay.body);
  const ball = (x, y, r, k) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="url(#g-c4-ball)" stroke="#526177" stroke-width="${r2(clamp(1.4 * Math.sqrt(k || 1), 1, 1.5))}"/>`;

  // ═════════════════════════ 1. 상태별 입자 모형 ═════════════════════════
  // ■ FIG.states(p) : 칸(판) 여러 개에 고체, 액체, 기체의 입자 모형을 그린다. 입자의 수와 크기는 인자 그대로다(겹치지 않게 놓는다).
  //   panels : [{state, n(9), r(6), tag, note, motion, frame('box'), fill, arrange, spacing, size}]
  //     state   'solid' 가지런하고 매우 가깝다 | 'liquid' 흐트러져 있고 고체보다 조금 멀다 | 'gas' 매우 멀고 흐트러져 있다
  //             'sl' 한쪽은 가지런한 덩어리, 나머지는 흐트러짐 | 'lg' 아래는 액체처럼, 위는 기체처럼
  //     motion  움직임 표시(입자 옆의 나란한 짧은 선 세 줄)의 단계 0~3. 길이 0, 4, 7, 14 px. 기본은 고체 1, 액체 2, 기체 3. 0이면 표시 없음
  //     frame   'box'(네모 칸) | 'jar'(위가 열린 그릇) | 'none'
  //     fill    'bottom'(아래쪽부터) | 'all'(칸 전체에 고르게) | 'top'(위쪽에 모임). 기본은 고체와 액체 'bottom', 기체 'all'
  //     arrange 'regular' | 'irregular' 배열만 따로 덮어쓴다(고체, 액체, 기체에서만)
  //     spacing 입자 사이의 거리 배율(1 = 고체의 거리). 기본은 고체 1, 액체 1.12, 기체는 칸이 허락하는 만큼 멀리
  //     size    [w, h] 칸 크기 고정
  //   stack : 'h'(옆으로, 기본) | 'v'(위아래로)   legend : true면 약속 글 한 줄(글자열을 주면 그 글)   seed : 난수 씨앗(기본 7)
  //   w, h  : 캔버스 크기 고정(그림 보기용)   space : 판 사이 간격
  //   예) FIG.states({panels: [{tag: '(가)', state: 'gas'}, {tag: '(나)', state: 'solid'}, {tag: '(다)', state: 'liquid'}]})
  //       FIG.states({w: 170, h: 124, panels: [{state: 'liquid', frame: 'jar'}]})
  const SMARK = [0, 4, 7, 14], SPL = 1.12; // 움직임 표시의 길이, 액체의 거리 배율
  const ST = ['solid', 'liquid', 'gas', 'sl', 'lg'];

  // 움직임 표시 하나: 놓인 입자, 먼저 그린 표시, 칸의 테두리를 피하는 방향을 고른다. 자리가 좁으면 조금 줄인다.
  // order가 'up'이나 'down'이면 가지런한 배열의 대각선 빈틈(그쪽)부터 찾는다.
  function placeMark(ctx, i, order, half) {
    const { P, used, r, k, inside, rnd } = ctx, c = P[i], L0 = c.L;
    const b0 = rnd(), b1 = rnd();
    if (!(L0 > 0)) return;
    const sk = Math.sqrt(k), off = 0.44 * r, start = 2.2 * sk;
    const nb = P.filter((o, j) => j !== i && Math.hypot(o.x - c.x, o.y - c.y) < 2 * r + L0 + 8 * k);
    const nu = used.filter(u => Math.hypot(u[0] - c.x, u[1] - c.y) < r + L0 + 10 * k);
    const angs = [];
    if (order) {
      const s0 = order === 'down' ? 1 : -1, fl = b1 < 0.5 ? 1 : -1;
      angs.push(Math.atan2(s0, fl), Math.atan2(s0, -fl), Math.atan2(-s0, fl), Math.atan2(-s0, -fl));
      for (let t = 0; t < 16; t++) if (t % 4 !== 2) angs.push(t * 0.3927);
    } else {
      if (half) for (let t = 0; t < 4; t++) angs.push(half * 1.5708 + (((b0 * 7 + t * 0.37) % 1) - 0.5) * 1.5); // 쌓는 쪽의 반대(열린 쪽)를 먼저
      for (let t = 0; t < 16; t++) angs.push(b0 * 6.2832 + ((t * 7) % 16) * 0.3927);
    }
    let pick = null;
    for (const f of [1, 0.8, 0.62]) {
      const L = L0 * f, lines = [[0, L], [off, 0.62 * L], [-off, 0.62 * L]]; let best = null;
      for (const th of angs) {
        const ux = Math.cos(th), uy = Math.sin(th), sam = []; let cl = 99;
        for (const [o, len] of lines) {
          const d0 = Math.sqrt(Math.max(0, r * r - o * o)) + start, st = Math.max(1.2, len / 5);
          for (let e = 0; e <= len + 0.01; e += st) {
            const x = c.x + ux * (d0 + e) - uy * o, y = c.y + uy * (d0 + e) + ux * o; sam.push([x, y]);
            if (!inside(x, y)) cl = Math.min(cl, -4);
            for (const q of nb) cl = Math.min(cl, Math.hypot(q.x - x, q.y - y) - r - 1);
            for (const u of nu) cl = Math.min(cl, Math.hypot(u[0] - x, u[1] - y) - 2.2);
          }
        }
        if (!best || cl > best.cl) best = { cl, th, sam, lines };
        if (cl >= 1) break;
      }
      pick = best;
      if (best.cl >= 1) break;
    }
    const ux = Math.cos(pick.th), uy = Math.sin(pick.th), sw = r2(clamp(1.7 * sk, 1.2, 1.9));
    for (const [o, len] of pick.lines) {
      const d0 = Math.sqrt(Math.max(0, r * r - o * o)) + start;
      ctx.s += `<line x1="${r2(c.x + ux * d0 - uy * o)}" y1="${r2(c.y + uy * d0 + ux * o)}" x2="${r2(c.x + ux * (d0 + len) - uy * o)}" y2="${r2(c.y + uy * (d0 + len) + ux * o)}" stroke="#44546a" stroke-width="${sw}" stroke-linecap="round"/>`;
    }
    used.push(...pick.sam);
  }
  // 가지런한 덩어리: 가로 Dx, 세로 Dy 간격의 격자. at: 'bottom'(바닥 가운데) | 'top'(천장 가운데) | 'all'(한가운데) | 'left'(왼쪽 아래 구석)
  function gridBlock(n, D, R, at, colsMax) {
    const maxC = Math.min(colsMax || 99, Math.floor((R.x1 - R.x0) / D + 1e-6) + 1), maxR = Math.floor((R.y1 - R.y0) / D + 1e-6) + 1;
    if (maxC < 1 || maxR < 1 || maxC * maxR < n) return null;
    const s = Math.sqrt(n * 1.5); let cols = 0, bd = 9;
    for (let c = Math.max(1, Math.round(s) - 1); c <= Math.round(s) + 1; c++) if (n % c === 0 && Math.abs(c - s) < bd) { bd = Math.abs(c - s); cols = c; }
    cols = clamp(cols || Math.round(s), 1, Math.min(maxC, n));
    while (Math.ceil(n / cols) > maxR && cols < maxC) cols++;
    const rows = Math.ceil(n / cols);
    if (rows > maxR) return null;
    const bw = (cols - 1) * D, bh = (rows - 1) * D, xs = at === 'left' ? R.x0 : (R.x0 + R.x1 - bw) / 2, pts = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, rw = Math.floor(i / cols);
      pts.push([xs + c * D, at === 'top' ? R.y0 + rw * D : at === 'all' ? (R.y0 + R.y1 + bh) / 2 - rw * D : R.y1 - rw * D]);
    }
    return pts;
  }
  // 칸 전체에 고르게 펼친 격자(가로 간격과 세로 간격이 가장 비슷한 줄 수를 고른다)
  function spanGrid(n, r, R, k) {
    const IW = R.x1 - R.x0 + 2 * r, IH = R.y1 - R.y0 + 2 * r; let best = null;
    for (let c = 1; c <= n; c++) {
      const rw = Math.ceil(n / c), cw = IW / c, ch = IH / rw;
      if (cw < 2 * r + 2 * k || ch < 2 * r + 2 * k) continue;
      const sc = Math.abs(Math.log(cw / ch)) + (n % c ? 0.3 : 0);
      if (!best || sc < best.sc) best = { sc, c, cw, ch };
    }
    if (!best) return null;
    const pts = [];
    for (let i = 0; i < n; i++) pts.push([R.x0 - r + (i % best.c + 0.5) * best.cw, R.y1 + r - (Math.floor(i / best.c) + 0.5) * best.ch]);
    return pts;
  }
  function addRegular(ctx, pts, L, order) {
    const n0 = ctx.P.length;
    pts.forEach(q => ctx.P.push({ x: q[0], y: q[1], f: 1, L }));
    for (let i = n0; i < ctx.P.length; i++) placeMark(ctx, i, order);
  }
  // 흐트러진 쌓기: 입자를 하나씩 떨어뜨려 바닥(dir 1)이나 천장(dir -1) 쪽에 쌓는다. 놓은 입자의 움직임 표시도 다음 입자가 피한다.
  function deposit(ctx, m, D, R, dir, L, span) {
    const { P, used, r, k, rnd } = ctx, dmin = 2 * r + 1.5 * k, e = r + 1.1 * Math.sqrt(k);
    const xa = span ? span[0] : R.x0, xb = span ? span[1] : R.x1;
    const lift = Math.min(0.3 * r, Math.max(0, D - 2 * r - 2 * k) * 0.4);
    for (let i = 0; i < m; i++) {
      const f = 0.88 + 0.26 * rnd(), x1 = xa + (xb - xa) * (0.25 + 0.5 * rnd()), cand = P.length ? [] : [x1]; // 첫 입자만 아무 데나, 그다음부터는 놓인 입자 곁에
      for (let t = 0, j0 = Math.floor(rnd() * P.length); t < Math.min(14, P.length); t++) { // 놓인 입자 여럿의 양옆 자리(범위 밖은 버린다)
        const q = P[(j0 + t * 7) % P.length], d = Math.max(dmin, D * (f + q.f) / 2) * (0.94 + 0.14 * rnd());
        for (const x of [q.x - d, q.x + d]) if (x >= xa && x <= xb) cand.push(x);
      }
      if (!cand.length) cand.push(x1);
      let best = null;
      for (const x of cand) {
        let y = dir > 0 ? R.y1 : R.y0;
        for (const q of P) { const d = Math.max(dmin, D * (f + q.f) / 2), dx = Math.abs(q.x - x); if (dx < d) { const h = Math.sqrt(d * d - dx * dx); y = dir > 0 ? Math.min(y, q.y - h) : Math.max(y, q.y + h); } }
        for (const u of used) { const dx = Math.abs(u[0] - x); if (dx < e) { const h = Math.sqrt(e * e - dx * dx); y = dir > 0 ? Math.min(y, u[1] - h) : Math.max(y, u[1] + h); } }
        const sc = dir * y + rnd() * 0.5 * r;
        if (!best || sc > best.sc) best = { sc, x, y };
      }
      const y = best.y - dir * lift * rnd();
      if (y < R.y0 - 0.01 || y > R.y1 + 0.01) return false;
      P.push({ x: best.x, y, f, L });
      placeMark(ctx, P.length - 1, null, -dir);
    }
    return true;
  }
  // 흩어 놓기: 범위 안에 서로 될 수 있는 대로 멀리, 흐트러지게 놓는다
  function scatter(ctx, m, R, L, D0) {
    const { P, used, r, k, rnd } = ctx, dmin = 2 * r + 2 * k, n0 = P.length, w = R.x1 - R.x0, h = R.y1 - R.y0;
    if (m <= 0) return true;
    if (w < 0 || h < 0) return false;
    for (const f of [3.4, 2.9, 2.5, 2.2, 1.9, 1.65, 1.4, 1.2, 1.05, 0]) {
      const need = Math.max(dmin, D0 * f); let ok = true;
      for (let i = 0; i < m && ok; i++) {
        let best = null, got = 0;
        for (let t = 0; t < 140 && got < 3; t++) {
          const x = R.x0 + w * rnd(), y = R.y0 + h * rnd(); let d = 1e9, du = 1e9;
          for (const q of P) d = Math.min(d, Math.hypot(q.x - x, q.y - y));
          if (d < need) continue;
          for (const u of used) du = Math.min(du, Math.hypot(u[0] - x, u[1] - y));
          if (du < r + 3 * k) continue;
          got++;
          if (!best || d > best.d) best = { d, x, y };
        }
        if (!best) ok = false; else P.push({ x: best.x, y: best.y, f: 1, L });
      }
      if (ok) { for (let i = n0; i < P.length; i++) placeMark(ctx, i, null); return true; }
      P.length = n0;
    }
    return false;
  }
  const jarGlass = (W, H, k) => {
    const a = 4.5 * k, d = `M${r2(1.5 * k)},${r2(2.5 * k)} Q${r2(a)},${r2(3 * k)} ${r2(a)},${r2(8 * k)} L${r2(a)},${r2(H - 10 * k)} Q${r2(a)},${r2(H - 2.5 * k)} ${r2(12 * k)},${r2(H - 2.5 * k)} L${r2(W - 12 * k)},${r2(H - 2.5 * k)} Q${r2(W - a)},${r2(H - 2.5 * k)} ${r2(W - a)},${r2(H - 10 * k)} L${r2(W - a)},${r2(8 * k)} Q${r2(W - a)},${r2(3 * k)} ${r2(W - 1.5 * k)},${r2(2.5 * k)}`;
    return `<path d="${d} Z" fill="#f8fafc"/>` + path(d, { sw: r2(5 * k) }) + path(d, { stroke: '#eef6fc', sw: r2(1.8 * k) });
  };
  // 판 하나. def는 크기를 주지 않았을 때의 칸 크기 [w, h]
  function stateCluster(q, seed, k, def) {
    q = obj(q); k = k > 0 ? k : 1; def = Array.isArray(def) ? def : [112, 104];
    const state = ST.includes(q.state) ? q.state : 'solid';
    const frame = ['box', 'jar', 'none'].includes(q.frame) ? q.frame : 'box';
    const n = clamp(Math.round(num(q.n, 9)), 1, 60);
    const fixed = Array.isArray(q.size) && num(q.size[0], 0) >= 30 && num(q.size[1], 0) >= 30;
    let W = (fixed ? clamp(+q.size[0], 30, 372) : def[0]) * k, H = (fixed ? clamp(+q.size[1], 30, 260) : def[1]) * k;
    let r = clamp(num(q.r, 6), 2.5, 16) * k;
    const simple = state === 'solid' || state === 'liquid' || state === 'gas';
    const fill = simple && ['bottom', 'all', 'top'].includes(q.fill) ? q.fill : state === 'gas' ? 'all' : 'bottom';
    const regular = simple && (q.arrange === 'regular' || q.arrange === 'irregular') ? q.arrange === 'regular' : state === 'solid';
    const spGiven = simple && num(q.spacing, 0) > 0, sp0 = spGiven ? clamp(+q.spacing, 1, 8) : state === 'solid' ? 1 : state === 'liquid' ? SPL : 2.2;
    const mo = q.motion == null || q.motion === '' || q.motion === true ? null : clamp(Math.round(num(q.motion, 0)), 0, 3);
    const Lof = d => SMARK[mo == null ? d : mo] * k;
    const mx = frame === 'box' ? 5 * k : frame === 'jar' ? 9 * k : 1, mb = frame === 'box' ? 5 * k : frame === 'jar' ? 7.5 * k : 1, mt = frame === 'box' ? 5 * k : frame === 'jar' ? 10 * k : 1;
    const base = state === 'solid' ? 1 : state === 'liquid' ? 2 : 3;
    const steps = (from, f) => { const out = []; for (let s = from; s > 1.0001 && out.length < 40; s *= f) out.push(s); out.push(1); return out; };
    const build = () => {
      const R = { x0: mx + r, x1: W - mx - r, y0: mt + r, y1: H - mb - r };
      if (R.x1 < R.x0 || R.y1 < R.y0) return null;
      const g0 = Math.max(4 * k, 0.55 * r), D0 = 2 * r + g0, e2 = 2 * k;
      const mk = () => ({ P: [], used: [], s: '', r, k, rnd: rng(seed), inside: (x, y) => x >= mx - e2 && x <= W - mx + e2 && y >= mt - e2 && y <= H - mb + e2 });
      if (simple && regular) {
        const ctx = mk();
        if (fill === 'all' && !spGiven) { const pts = spanGrid(n, r, R, k); if (!pts) return null; addRegular(ctx, pts, Lof(base), 'up'); return ctx; }
        for (const sp of steps(sp0, 0.94)) { const pts = gridBlock(n, D0 * sp, R, fill); if (pts) { addRegular(ctx, pts, Lof(base), fill === 'top' ? 'down' : 'up'); return ctx; } }
        return null;
      }
      if (simple && fill === 'all') { const ctx = mk(); return scatter(ctx, n, R, Lof(base), D0) ? ctx : null; }
      const RW = R.x1 - R.x0, spanOf = (m, D, from) => { const w = Math.min(R.x1 - from, Math.max(Math.sqrt(4 * m) * D, 0.62 * RW)), a = from > R.x0 ? from : (R.x0 + R.x1 - w) / 2; return [a, a + w]; };
      if (simple) {
        for (const sp of steps(sp0, 0.93)) for (const full of [0, 1]) { const ctx = mk(); if (deposit(ctx, n, D0 * sp, R, fill === 'top' ? -1 : 1, Lof(base), full ? null : spanOf(n, D0 * sp, R.x0))) return ctx; }
        return null;
      }
      if (state === 'sl') {
        const nS = n >= 2 ? Math.round(n / 2) : 1, colsMax = Math.max(1, Math.floor(0.55 * (R.x1 - R.x0) / D0) + 1);
        const pts = gridBlock(nS, D0, R, 'left', colsMax);
        if (!pts) return null;
        const bx = Math.max(...pts.map(q => q[0]));
        for (const sp of steps(SPL, 0.93)) for (const full of [0, 1]) { const ctx = mk(); addRegular(ctx, pts, Lof(1), 'up'); if (deposit(ctx, n - nS, D0 * sp, R, 1, Lof(2), full || bx + D0 * sp > R.x1 ? null : spanOf(n - nS, D0 * sp, bx + D0 * sp))) return ctx; }
        return null;
      }
      // 'lg'
      const nL = n >= 2 ? Math.max(1, Math.round(n * 0.6)) : 1;
      for (const sp of steps(SPL, 0.93)) for (const full of [0, 1]) {
        const ctx = mk();
        if (!deposit(ctx, nL, D0 * sp, R, 1, Lof(2), full ? null : spanOf(nL, D0 * sp, R.x0))) continue;
        const top = Math.min(...ctx.P.map(c => c.y)), R2 = { x0: R.x0, x1: R.x1, y0: R.y0, y1: top - 2 * r - Math.max(8 * k, r) };
        if (scatter(ctx, n - nL, R2, Lof(3), D0)) return ctx;
      }
      return null;
    };
    let ctx = null, grown = false;
    for (let it = 0; it < 80 && !ctx; it++) {
      ctx = build();
      if (ctx) break;
      if (!fixed && W < 372 * k - 0.5 && H < 236 * k - 0.5) { W = Math.min(372 * k, W * 1.08); H = Math.min(236 * k, H * 1.08); grown = true; }
      else r = Math.max(1.5, r * 0.93);
      if (r <= 1.5) break;
    }
    let s = '';
    if (frame === 'box') s += `<rect x="1" y="1" width="${r2(W - 2)}" height="${r2(H - 2)}" rx="${r2(8 * k)}" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    if (frame === 'jar') s += jarGlass(W, H, k);
    const pts = ctx ? ctx.P.map(c => [c.x, c.y]) : [];
    if (ctx) s += ctx.s + pts.map(c => ball(c[0], c[1], r, k)).join('');
    return { w: W, h: H, body: s, pts, r, n, fixed, grown };
  }

  const LEGEND = '입자 옆의 선이 길수록 입자의 운동이 활발하다.', LEGEND2 = ['입자 옆의 선이 길수록', '입자의 운동이 활발하다.'];
  function statesLayout(p, k, maxW, maxH, fixW, fixH) {
    const seed = Math.round(num(p.seed, 7));
    let list = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!list.length) list = [{ tag: '(가)', state: 'solid' }, { tag: '(나)', state: 'liquid' }, { tag: '(다)', state: 'gas' }];
    const n = list.length, vert = p.stack === 'v', sp = clamp(num(p.space, vert ? 12 : 14), 2, 60);
    const tags = list.map(q => esc(q.tag)), notes = list.map(q => esc(q.note));
    const anyTag = tags.some(Boolean), anyNote = notes.some(Boolean);
    const own = typeof p.legend === 'string' ? esc(p.legend) : null;
    const legLines = !p.legend ? [] : own ? [own] : tw(LEGEND, 14) + 8 <= maxW ? [LEGEND] : LEGEND2, legH = legLines.length ? 4 + legLines.length * 19 : 0;
    const colW = vert ? Math.max(0, ...tags.map(t => tw(t, 15)), ...notes.map(t => tw(t, 14))) : 0, x0 = colW ? colW + 12 : 5;
    const tagH = (anyTag ? 25 : 0) + (anyNote ? (anyTag ? 19 : 23) : 0);
    // 크기를 주지 않은 판의 칸 크기: 캔버스를 고정했으면 캔버스를 채우고, 아니면 판 수에 맞춘다
    let def = vert
      ? [fixW ? maxW - x0 - 6 : 150, fixH ? (maxH - 14 - legH - sp * (n - 1)) / n : n <= 2 ? 96 : 70]
      : [fixW ? (maxW - 8 - sp * (n - 1)) / n : Math.min(150, (364 - sp * (n - 1)) / n), fixH ? maxH - 8 - tagH - legH : n <= 3 ? 104 : 96];
    def = [Math.max(30, def[0]), Math.max(30, def[1])];
    let cs;
    for (let pass = 0; pass < 3; pass++) { // 어느 판이 좁아서 커졌으면 다른 판도 같은 크기로 맞춘다
      cs = list.map((q, i) => stateCluster(q, seed * 131 + i * 977 + 1, k, def));
      const g = cs.filter(c => !c.fixed), gw = Math.max(def[0], ...g.map(c => c.w / k)), gh = Math.max(def[1], ...g.map(c => c.h / k));
      if (gw <= def[0] + 0.01 && gh <= def[1] + 0.01) break;
      def = [gw, gh];
    }
    let body = '', W, H;
    if (vert) {
      let y = 7;
      cs.forEach((c, i) => {
        const both = tags[i] && notes[i], rowH = Math.max(c.h, both ? 40 : tags[i] || notes[i] ? 18 : 0), cy = y + rowH / 2;
        body += move(x0, cy - c.h / 2, c.body);
        if (tags[i]) body += T(2, cy - (both ? 10 : 0), tags[i], { size: 15, weight: 700, anchor: 'start' });
        if (notes[i]) body += T(2, cy + (both ? 10 : 0), notes[i], { size: 14, anchor: 'start' });
        y += rowH + sp;
      });
      H = y - sp + 7; W = x0 + Math.max(...cs.map(c => c.w)) + 6;
    } else {
      const mh = Math.max(...cs.map(c => c.h)); let x = 4;
      cs.forEach((c, i) => {
        const sw = Math.max(c.w, tw(tags[i], 15) + 2, tw(notes[i], 14) + 2), mxx = x + sw / 2;
        body += move(mxx - c.w / 2, 4 + mh - c.h, c.body); // 바닥을 맞춘다(이름표가 판 바로 아래에 온다)
        if (tags[i]) body += caption(mxx, 4 + mh + 15, tags[i]);
        if (notes[i]) body += T(mxx, 4 + mh + (anyTag ? 34 : 14), notes[i], { size: 14 });
        x += sw + sp;
      });
      W = x - sp + 4; H = 4 + mh + tagH + 4;
    }
    if (legLines.length) {
      const lw = Math.max(...legLines.map(t => tw(t, 14))) + 8;
      if (lw > W) { body = move((lw - W) / 2, 0, body); W = lw; }
      legLines.forEach((t, i) => { body += T(W / 2, H + 9 + i * 19, t, { size: 14, weight: 500, fill: '#475467' }); });
      H += legH;
    }
    return { W, H, body };
  }
  FIG.states = p => {
    p = obj(p);
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0, maxW = fw ? clamp(+p.w, 80, 380) : 380, maxH = fh ? clamp(+p.h, 60, 280) : 250;
    let k = 1, lay;
    for (let it = 0; it < 10; it++) {
      lay = statesLayout(p, k, maxW, maxH, fw, fh);
      if ((lay.W <= maxW + 0.01 && lay.H <= maxH + 0.01) || k <= 0.3) break;
      k = Math.max(0.3, k * Math.min(maxW / lay.W, maxH / lay.H) * 0.97);
    }
    const W = fw ? maxW : Math.min(380, Math.ceil(lay.W)), H = fh ? maxH : Math.min(280, Math.ceil(lay.H));
    return svg(W, H, place(W, H, lay), '입자 모형');
  };

  // ═════════════════════════ 2. 세 상태와 화살표 여섯 ═════════════════════════
  // ■ FIG.phasemap(p) : 세 칸을 가로 한 줄로 놓고 그 사이에 화살표 여섯 개를 그린다. 이웃한 칸 사이에는 위아래로 두 개,
  //   양 끝 칸 사이에는 위와 아래로 돌아가는 큰 화살표 두 개. 화살표는 모두 같은 색, 같은 굵기다.
  //   order  : 세 칸의 차례(기본 ['solid', 'liquid', 'gas'])
  //   models : true면 칸 안에 입자 모형을 그린다(기본 false)
  //   names  : 칸 이름. 기본은 '고체', '액체', '기체'. {solid: '(가)', liquid: '(나)', gas: '(다)'}처럼 기호로 가릴 수 있다. false면 쓰지 않는다
  //   arrows : {melt, freeze, vapor, condense, sub, dep} 화살표마다 붙이는 글. 글자 하나면 기호 배지, 둘 이상이면 이름 글자,
  //            null이면 화살표만, false면 그 화살표를 그리지 않는다. arrows를 주지 않으면 이름을 모두 쓴다. 준 객체에 없는 화살표는 글 없이 그린다
  //            (melt 고체→액체, freeze 액체→고체, vapor 액체→기체, condense 기체→액체, sub 고체→기체, dep 기체→고체)
  //   w(372)
  //   예) FIG.phasemap({arrows: {melt: 'A', freeze: 'B', vapor: 'C', condense: 'D', sub: 'E', dep: 'F'}})
  const PH = ['solid', 'liquid', 'gas'], PHNAME = { solid: '고체', liquid: '액체', gas: '기체' };
  const PHKEY = { 'solid>liquid': 'melt', 'liquid>solid': 'freeze', 'liquid>gas': 'vapor', 'gas>liquid': 'condense', 'solid>gas': 'sub', 'gas>solid': 'dep' };
  const PHARROW = { melt: '융해', freeze: '응고', vapor: '기화', condense: '액화', sub: '승화', dep: '승화' };
  FIG.phasemap = p => {
    p = obj(p);
    const W = clamp(num(p.w, 372), 300, 380), models = !!p.models;
    let order = [...new Set(arr(p.order).filter(s => PH.includes(s)))];
    PH.forEach(s => { if (!order.includes(s)) order.push(s); });
    const nm = s => (p.names === false || p.names === null ? '' : p.names && typeof p.names === 'object' ? (p.names[s] === undefined ? PHNAME[s] : esc(p.names[s])) : PHNAME[s]);
    const names = order.map(nm), anyName = names.some(Boolean);
    const A = p.arrows && typeof p.arrows === 'object' ? p.arrows : null;
    const lbl = key => { if (!A) return PHARROW[key]; const v = A[key]; return v === false ? false : v == null ? '' : esc(v); };
    const key = (i, j) => PHKEY[order[i] + '>' + order[j]];
    const L = { up01: lbl(key(0, 1)), dn01: lbl(key(1, 0)), up12: lbl(key(1, 2)), dn12: lbl(key(2, 1)), top: lbl(key(0, 2)), bot: lbl(key(2, 0)) };
    const bw = models ? 84 : 78, hd = anyName ? 24 : 4, bh = models ? hd + 68 : 58, gap = (W - 12 - 3 * bw) / 2;
    const bandT = L.top === false ? 6 : 32, bandB = L.bot === false ? 6 : 32;
    const y0 = bandT, yM = y0 + bh / 2, H = y0 + bh + bandB, xs = [0, 1, 2].map(i => 6 + i * (bw + gap)), cx = xs.map(x => x + bw / 2);
    const AW = { w: 2.2, head: 9 };
    let s = '';
    // 글: 글자 하나는 배지, 그 밖에는 굵은 글자
    const isSym = t => [...t].length === 1, halfW = t => (isSym(t) ? 11 : tw(t, 14) / 2 + 1);
    const put = (x, y, t) => (isSym(t) ? badge(x, y, t) : T(x, y, t, { size: 14, weight: 700 }));
    // 칸
    order.forEach((st, i) => {
      s += box(xs[i], y0, bw, bh, { fill: '#f8fafc' });
      if (names[i]) s += T(cx[i], y0 + (models ? 14 : bh / 2), names[i], { size: 15, weight: 700, halo: false });
      if (models) {
        const c = stateCluster({ state: st, n: 9, r: 4.4, motion: 0, frame: 'none', size: [bw - 8, bh - hd - 5] }, 211 + PH.indexOf(st) * 37, 1);
        s += move(xs[i] + 4, y0 + hd, c.body);
      }
    });
    // 이웃한 칸 사이의 화살표 둘(위는 오른쪽으로, 아래는 왼쪽으로)
    [[0, L.up01, L.dn01], [1, L.up12, L.dn12]].forEach(([i, up, dn]) => {
      const xa = xs[i] + bw + 5, xb = xs[i + 1] - 5, xm = (xa + xb) / 2;
      if (up !== false) { s += arrow(xa, yM - 11, xb, yM - 11, AW); if (up) s += put(xm, yM - 11 - (isSym(up) ? 16 : 13), up); }
      if (dn !== false) { s += arrow(xb, yM + 11, xa, yM + 11, AW); if (dn) s += put(xm, yM + 11 + (isSym(dn) ? 16 : 13), dn); }
    });
    // 양 끝 칸 사이의 큰 화살표(위는 첫 칸에서 끝 칸으로, 아래는 끝 칸에서 첫 칸으로). 글 자리는 선을 비운다.
    const big = (ya, yb, from, to, t) => { // ya: 칸에 닿는 높이, yb: 가로선의 높이
      const q = 7 * Math.sign(ya - yb), xm = (cx[0] + cx[2]) / 2, dir = Math.sign(to - from), hw = t ? halfW(t) + 5 : 0;
      s += path(`M${r2(from)},${r2(ya - Math.sign(ya - yb) * 3)} L${r2(from)},${r2(yb + q)} Q${r2(from)},${r2(yb)} ${r2(from + dir * 7)},${r2(yb)} L${r2(xm - dir * hw)},${r2(yb)}`, { sw: 2.2 });
      s += path(`M${r2(xm + dir * hw)},${r2(yb)} L${r2(to - dir * 7)},${r2(yb)} Q${r2(to)},${r2(yb)} ${r2(to)},${r2(yb + q)}`, { sw: 2.2 });
      s += arrow(to, yb + q, to, ya - Math.sign(ya - yb) * 3, AW);
      if (t) s += put(xm, yb, t);
    };
    if (L.top !== false) big(y0, y0 - 19, cx[0], cx[2], L.top);
    if (L.bot !== false) big(y0 + bh, y0 + bh + 19, cx[2], cx[0], L.bot);
    return svg(Math.ceil(W), Math.ceil(H), s, '세 칸과 화살표');
  };

  // ═════════════════════════ 3. 온도계 ═════════════════════════
  // ■ FIG.parts.thermometer(o) / FIG.thermo(p) : 눈금 있는 막대 온도계. 액체 기둥의 꼭대기는 값에서 계산한다.
  //   items : [{value, tag, show}]  show: true면 액체 꼭대기 곁에 '35 ℃'를 쓴다(기본은 쓰지 않는다, 눈금에서 읽는다).
  //   min(0), max(100), step(작은 눈금 간격 10), labelEvery(몇 눈금마다 숫자, 기본 2. 숫자가 겹치면 저절로 늘린다), h(온도계 높이 170), nums(false면 눈금만)
  //   예) FIG.thermo({items: [{value: 20, tag: '(가)'}, {value: 45, tag: '(나)'}, {value: 70, tag: '(다)'}]})
  //       FIG.thermo({min: 10, max: 50, step: 2, labelEvery: 5, items: [{value: 36}]})
  const LIQ = '#e5484d';
  function thermometer(o) {
    o = obj(o);
    const plain = !!o.plain, thick = clamp(num(o.thick, plain ? 7 : 12), 4, 18), br = thick * 0.8;
    const h = clamp(num(o.h, plain ? 90 : 170), 36, 250);
    const min = num(o.min, 0); let max = num(o.max, 100); if (!(max > min)) max = min + 100;
    let step = num(o.step, 10); if (!(step > 0) || (max - min) / step > 80) step = (max - min) / 10;
    const nums = !plain && o.nums !== false;
    const yMax = plain ? thick : nums ? 26 : 12, yMin = h - 2 * br - (plain ? 2 : 8);
    const yOf = v => yMin - (clamp(v, min, max) - min) / (max - min) * (yMin - yMax);
    const value = plain ? min + clamp(num(o.level, 0.5), 0, 1) * (max - min) : clamp(num(o.value, (min + max) / 2), min, max);
    const show = !plain && !!o.show, below = o.showAt === 'below', vt = show ? `${lab(value)} ℃` : '';
    const tk = ticksOf(min, max, step), px = (yMin - yMax) / Math.max(1, tk.length - 1);
    const every = pickEvery(Math.max(1, Math.round(num(o.labelEvery, 2))), px, 16, tk.length);
    const labW = nums ? Math.max(...tk.filter((v, i) => i % every === 0).map(v => tw(lab(v), 14))) : 0;
    const cx = Math.max(show && !below ? tw(vt, 14) + 18 + thick / 2 : 0, br + 2);
    const w = cx + Math.max(br + 2, plain ? 0 : thick / 2 + 13 + (nums ? 5 + labW : 0) + 2);
    const yv = yOf(value);
    let s = `<rect x="${r2(cx - thick / 2)}" y="1" width="${r2(thick)}" height="${r2(h - br - 1)}" rx="${r2(thick / 2)}" fill="#f6f9fc" stroke="${INK}" stroke-width="${plain ? 1.5 : 1.8}"/>` +
      `<circle cx="${r2(cx)}" cy="${r2(h - br - 1)}" r="${r2(br)}" fill="${LIQ}" stroke="${INK}" stroke-width="${plain ? 1.5 : 1.8}"/>` +
      `<rect x="${r2(cx - thick * 0.19)}" y="${r2(yv)}" width="${r2(thick * 0.38)}" height="${r2(h - br - 1 - yv)}" rx="1" fill="${LIQ}"/>`;
    if (!plain) {
      const x1 = cx + thick / 2 + 3;
      tk.forEach((v, i) => {
        const y = yMin - i * px, major = i % every === 0;
        s += seg(x1, y, x1 + (major ? 9 : 5), y, INK, major ? 1.6 : 1.2);
        if (major && nums) s += T(x1 + 14, y, lab(v), { size: 14, anchor: 'start' });
      });
      if (nums) s += T(x1 + 14, 8, '℃', { size: 14, anchor: 'start' });
      if (show && !below) s += seg(cx - thick / 2 - 8, yv, cx - thick / 2 - 2, yv, SUB, 1.4) + T(cx - thick / 2 - 11, yv, vt, { size: 14, anchor: 'end', weight: 700 });
    }
    return { body: s, w, h, cx, yOf, value, text: vt };
  }
  FIG.thermo = p => {
    p = obj(p);
    let items = arr(p.items).filter(q => q && typeof q === 'object').slice(0, 5);
    if (!items.length) items = [{ value: 20, tag: '(가)' }, { value: 65, tag: '(나)' }];
    const mk = at => items.map(it => thermometer({ min: p.min, max: p.max, step: p.step, labelEvery: p.labelEvery, h: clamp(num(p.h, 170), 60, 222), nums: p.nums, value: it.value, show: it.show, showAt: at }));
    const slots = parts => parts.map((t, i) => { const half = Math.max(tw(esc(items[i].tag), 15), t.text && parts.below ? tw(t.text, 14) : 0) / 2 + 1; return { l: Math.max(t.cx, half), r: Math.max(t.w - t.cx, half) }; });
    let parts = mk(), sl = slots(parts), sp = 16;
    const total = () => sl.reduce((a, q) => a + q.l + q.r, 0) + sp * (items.length - 1) + 8;
    if (total() > 380) { parts = mk('below'); parts.below = true; sl = slots(parts); }
    if (total() > 380) sp = Math.max(4, sp - (total() - 380) / Math.max(1, items.length - 1));
    const hh = parts[0].h, below = parts.below && parts.some(t => t.text), anyTag = items.some(it => it.tag);
    let x = 4, s = '';
    parts.forEach((t, i) => {
      const mx = x + sl[i].l; let y = 4 + hh + 15;
      s += move(mx - t.cx, 4, t.body);
      if (below && t.text) { s += T(mx, y, t.text, { size: 14, weight: 700 }); y += 20; }
      if (items[i].tag) s += caption(mx, y, esc(items[i].tag));
      x += sl[i].l + sl[i].r + sp;
    });
    const W = Math.min(380, Math.ceil(x - sp + 4)), H = Math.ceil(4 + hh + (below ? 20 : 0) + (anyTag ? 26 : 2) + 4);
    return svg(W, H, s, '온도계');
  };

  // ═════════════════════════ 4. 컵이나 비커 줄 ═════════════════════════
  // ■ FIG.parts.beaker(o) / FIG.cups(p) : 액체가 든 비커나 컵을 나란히 놓는다. 액체 색은 모두 같다(김, 얼음 같은 온도 단서는 없다).
  //   items : [{tag, fill(0~1, 기본 0.6), temp('40 ℃' 같은 글자), thermo, w(72), h(88)}]
  //     thermo: true면 눈금 없는 작은 온도계가 꽂힌다. 액체 기둥은 temp에 숫자가 있으면 그 값(0~100 ℃)에 맞추고, 없으면 모두 같은 높이다.
  //             0~1의 수를 주면 그 높이로 그린다.
  //   kind : 'beaker'(기본) | 'cup',  gap(16)
  //   예) FIG.cups({items: [{tag: 'A', fill: 0.4, temp: '60 ℃'}, {tag: 'B', fill: 0.8, temp: '60 ℃'}]})
  //       FIG.cups({kind: 'cup', items: [{tag: '(가)', thermo: true}, {tag: '(나)', thermo: true}, {tag: '(다)', thermo: true}]})
  function beaker(o) {
    o = obj(o);
    const cup = o.kind === 'cup', w = clamp(num(o.w, 72), 36, 170), h = clamp(num(o.h, 88), 36, 190), fill = clamp(num(o.fill, 0.6), 0, 1);
    const wall = cup ? 3 : 4.5, bot = h - (cup ? 3 : 4), yL = bot - fill * (bot - (cup ? 12 : 14));
    const tap = cup ? w * 0.13 : 0, xl = y => wall + tap * clamp(y / h, 0, 1) + 2.5, xr = y => w - xl(y);
    let s = '';
    if (fill > 0.01) {
      s += cup
        ? `<path d="M${r2(xl(yL))},${r2(yL)} L${r2(xl(bot))},${r2(bot - 4)} Q${r2(xl(bot))},${r2(bot)} ${r2(xl(bot) + 5)},${r2(bot)} L${r2(xr(bot) - 5)},${r2(bot)} Q${r2(xr(bot))},${r2(bot)} ${r2(xr(bot))},${r2(bot - 4)} L${r2(xr(yL))},${r2(yL)} Z" fill="url(#g-c4-water)"/>`
        : `<path d="M${r2(xl(0))},${r2(yL)} L${r2(xl(0))},${r2(bot - 6)} Q${r2(xl(0))},${r2(bot)} ${r2(xl(0) + 6)},${r2(bot)} L${r2(xr(0) - 6)},${r2(bot)} Q${r2(xr(0))},${r2(bot)} ${r2(xr(0))},${r2(bot - 6)} L${r2(xr(0))},${r2(yL)} Z" fill="url(#g-c4-water)"/>`;
      s += seg(xl(yL), yL, xr(yL), yL, '#6fa8cf', 1.6);
    }
    const inner = s; s = '';
    // 유리: 굵은 먹선 위에 옅은 선을 겹쳐 두 줄 테두리(유리 두께)로 보이게 한다
    const d = cup
      ? `M2.5,3 L${r2(2.5 + tap)},${r2(h - 8)} Q${r2(2.5 + tap)},${r2(h - 2)} ${r2(8.5 + tap)},${r2(h - 2)} L${r2(w - 8.5 - tap)},${r2(h - 2)} Q${r2(w - 2.5 - tap)},${r2(h - 2)} ${r2(w - 2.5 - tap)},${r2(h - 8)} L${r2(w - 2.5)},3`
      : `M1.5,2.5 Q4.5,3 4.5,8 L4.5,${r2(h - 10)} Q4.5,${r2(h - 2.5)} 12,${r2(h - 2.5)} L${r2(w - 12)},${r2(h - 2.5)} Q${r2(w - 4.5)},${r2(h - 2.5)} ${r2(w - 4.5)},${r2(h - 10)} L${r2(w - 4.5)},8 Q${r2(w - 4.5)},3 ${r2(w - 1.5)},2.5`;
    s += path(d, { sw: 5 }) + path(d, { stroke: '#eef6fc', sw: 1.8 });
    if (cup) s += `<rect x="0.9" y="0.9" width="${r2(w - 1.8)}" height="5.4" rx="2.7" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    else if (w >= 50 && o.marks !== false) for (let i = 1; i <= 4; i++) { const y = bot - i * (bot - 16) / 5; s += seg(w - 8 - (i % 2 ? 6 : 10), y, w - 8, y, SUB, 1.2); }
    s += seg(xl(14) + 3, 14, xl(h - 20) + 3, h - 20, '#fff', 2);
    return { body: inner + s, liquid: inner, glass: s, w, h, yL, yB: bot, xL: xl(bot), xR: xr(bot), cx: w / 2 };
  }
  const tempLevel = (th, temp) => { if (typeof th === 'number' && isFinite(th)) return clamp(th, 0, 1); const m = /-?\d+(\.\d+)?/.exec(temp == null ? '' : String(temp)); return m ? clamp(0.12 + 0.8 * clamp(+m[0], 0, 100) / 100, 0, 1) : 0.5; };
  FIG.cups = p => {
    p = obj(p);
    let items = arr(p.items).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!items.length) items = [{ tag: '(가)', fill: 0.6 }, { tag: '(나)', fill: 0.6 }];
    const kind = p.kind === 'cup' ? 'cup' : 'beaker';
    let gap = clamp(num(p.gap, 16), 4, 60), sc = 1, bs, sws;
    const build = () => {
      bs = items.map(it => beaker({ kind, w: num(it.w, 72) * sc, h: num(it.h, 88) * sc, fill: it.fill }));
      sws = bs.map((b, i) => Math.max(b.w, tw(esc(items[i].tag), 15) + 2, tw(esc(items[i].temp), 14) + 2));
      return sws.reduce((a, v) => a + v, 0) + gap * (items.length - 1) + 12;
    };
    let tot = build();
    if (tot > 380) { gap = Math.max(6, gap - (tot - 380) / Math.max(1, items.length - 1)); tot = build(); }
    if (tot > 380) { sc = Math.max(0.5, (380 - 12 - gap * (items.length - 1)) / (tot - 12 - gap * (items.length - 1))); tot = build(); }
    const anyTh = items.some(it => it.thermo), top = anyTh ? 34 : 5, maxH = Math.max(...bs.map(b => b.h)), base = top + maxH;
    const anyTag = items.some(it => it.tag), anyTemp = items.some(it => it.temp);
    let x = 6, s = seg(3, base + 0.5, tot - 3, base + 0.5, '#b9c3d0', 2);
    bs.forEach((b, i) => {
      const it = items[i], bx = x + (sws[i] - b.w) / 2, by = base - b.h, mx = x + sws[i] / 2;
      let th = '';
      if (it.thermo) {
        const t = thermometer({ plain: true, h: Math.min(b.h + 26, b.h - 8 + top - 4), level: tempLevel(it.thermo, it.temp) });
        th = `<g transform="translate(${r2(b.w * 0.56 - t.cx)} ${r2(b.yB - 5 - t.h)}) rotate(7 ${r2(t.cx)} ${r2(t.h)})">${t.body}</g>`;
      }
      s += move(bx, by, b.liquid + th + b.glass);
      let y = base + 16;
      if (it.tag) { s += caption(mx, y, esc(it.tag)); y += 20; }
      if (it.temp) s += T(mx, y, esc(it.temp), { size: 14 });
      x += sws[i] + gap;
    });
    const H = Math.ceil(base + (anyTag ? 25 : 4) + (anyTemp ? 20 : 0) + 3);
    return svg(Math.ceil(tot), H, s, '액체가 든 그릇');
  };

  // ═════════════════════════ 5. 상태가 변할 때의 시간과 온도 그래프 ═════════════════════════
  // ■ FIG.parts.axes(o) : 축, 눈금선, 눈금 숫자, 축 이름. {body, w, h, sx, sy, x0, y0, xR, yT}를 돌려준다(sx, sy는 값을 화면 좌표로 바꾸는 함수).
  //   w(340), h(236), small, grid, x: {min(0), max(8), step, label('시간(분)'), hide, every}, y: {min(0), max(80), step, label('온도(℃)'), hide, every}
  function axes(o) {
    o = obj(o);
    const small = !!o.small, X = obj(o.x), Y = obj(o.y);
    const W = clamp(num(o.w, small ? 168 : 340), 110, 380), H = clamp(num(o.h, small ? 132 : 236), 90, 280);
    const xmin = num(X.min, 0); let xmax = num(X.max, 8); if (!(xmax > xmin)) xmax = xmin + 8;
    const ymin = num(Y.min, 0); let ymax = num(Y.max, 80); if (!(ymax > ymin)) ymax = ymin + 80;
    // 눈금 간격을 주지 않으면: 시간은 12까지 1, 온도는 범위 40~120에서 10, 그 밖에는 알맞은 간격을 고른다
    const stepOf = (v, a, b, d) => { const s = num(v, 0); return s > 0 && (b - a) / s <= 60 ? s : d || niceStep(b - a, 8); };
    const xstep = stepOf(X.step, xmin, xmax, xmax - xmin <= 12 && xmax - xmin >= 2 ? 1 : 0), ystep = stepOf(Y.step, ymin, ymax, ymax - ymin <= 120 && ymax - ymin >= 40 ? 10 : 0);
    const xl = X.label == null ? '시간(분)' : esc(X.label), yl = Y.label == null ? '온도(℃)' : esc(Y.label);
    const hideX = small || !!X.hide, hideY = small || !!Y.hide, grid = o.grid == null ? !small : !!o.grid;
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
    if (corner) s += T(x0 - 7, y0 + 10, '0', { size: F });
    if (yl) s += T(2, 9, yl, { size: F, anchor: 'start' });
    if (xl) s += T(xR + ov, y0 + (numRow ? 32 : 13), xl, { size: F, anchor: 'end' });
    return { body: s, w: W, h: H, sx, sy, x0, y0, xR, yT, xmin, xmax, ymin, ymax, xstep, ystep, numRow, yLabel: yl, xLabel: xl };
  }

  // ■ FIG.pcurve(p) : 상태가 변하는 동안의 시간과 온도 그래프. 점 목록을 곧은 선으로 차례대로 잇는다(반드시 그 점들을 지난다).
  //   pts    : [[시간, 온도], …]   기본 [[0, 20], [3, 50], [8, 50], [10, 70]]
  //   xmax, xstep, ymin, ymax, ystep : 축의 범위와 눈금 간격(비우면 점에서 정한다)
  //   xlabel('가열 시간(분)'), ylabel('온도(℃)'), title(그래프 아래 가운데에 쓰는 이름)
  //   ticks  : true(기본)면 눈금 숫자와 옅은 눈금선, false면 축만
  //   segs   : [{from, to, tag}] pts의 from번째 점부터 to번째 점까지의 구간에 기호를 붙인다(0부터 센다). 기호는 선에 겹치지 않는 자리에 놓인다
  //   marks  : [{i, tag}] pts의 i번째 점에 점을 찍고 기호를 붙인다. {t, tag}면 시간 t일 때의 선 위에 찍는다
  //   guides : true면 꺾이는 점마다 두 축으로 점선을 내린다. [{i, xtag, ytag, x, y}]면 고른 점에만 내리고 축에 기호를 쓴다(x: false, y: false로 한쪽만)
  //   small  : true면 그림 보기용 작은 판(168 × 132, 눈금 숫자와 눈금선 없음)   w(340), h(236)
  //   예) FIG.pcurve({pts: [[0, 20], [3, 50], [8, 50], [10, 70]], xmax: 10, ymax: 80})
  //       FIG.pcurve({ticks: false, pts: [[0, 10], [3, 40], [7, 40], [10, 70]], segs: [{from: 0, to: 1, tag: '(가)'}, {from: 1, to: 2, tag: '(나)'}, {from: 2, to: 3, tag: '(다)'}]})
  //       FIG.pcurve({small: true, xlabel: '냉각 시간(분)', pts: [[0, 70], [3, 40], [7, 40], [10, 10]]})
  FIG.pcurve = p => {
    p = obj(p);
    const small = !!p.small, ticks = !small && p.ticks !== false;
    let pts = [];
    arr(p.pts).forEach(q => { if (Array.isArray(q) && q[0] !== null && q[1] !== null && q[0] !== '' && q[1] !== '' && isFinite(+q[0]) && isFinite(+q[1]) && (!pts.length || +q[0] >= pts[pts.length - 1][0])) pts.push([+q[0], +q[1]]); });
    if (pts.length < 2 || !(pts[pts.length - 1][0] > pts[0][0])) pts = [[0, 20], [3, 50], [8, 50], [10, 70]];
    const n = pts.length, xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), lo = Math.min(...ys), hi = Math.max(...ys), xe = xs[n - 1];
    const xmin = Math.min(0, xs[0]);
    let xstep = num(p.xstep, 0); if (!(xstep > 0)) xstep = xe - xmin <= 12 ? 1 : niceStep(xe - xmin, 8);
    let xmax = num(p.xmax, NaN); if (!(xmax >= xe)) xmax = Math.ceil(xe / xstep - 1e-9) * xstep;
    let ystep = num(p.ystep, 0); if (!(ystep > 0)) { const rg = hi - Math.min(lo, 0) || 10; ystep = rg >= 40 && rg <= 120 ? 10 : niceStep(rg, 7); }
    let ymin = num(p.ymin, NaN); if (!(ymin <= lo)) { ymin = lo >= 0 ? 0 : Math.floor(lo / ystep + 1e-9) * ystep; if (lo < 0 && lo - ymin < ystep * 0.5) ymin -= ystep; }
    let ymax = num(p.ymax, NaN); if (!(ymax >= hi) || !(ymax > ymin)) { ymax = Math.ceil(hi / ystep - 1e-9) * ystep; if (ymax - hi < ystep * 0.5) ymax += ystep; }
    // 점선
    let gl = [];
    const bend = i => { const a = pts[i - 1], b = pts[i], c = pts[i + 1]; return Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-9; };
    if (p.guides === true) { for (let i = 1; i < n - 1; i++) if (bend(i)) gl.push({ i, x: true, y: true, xtag: '', ytag: '' }); }
    else gl = arr(p.guides).filter(q => q && typeof q === 'object' && Number.isInteger(+q.i) && q.i !== null && +q.i >= 0 && +q.i < n).map(q => ({ i: +q.i, x: q.x !== false, y: q.y !== false, xtag: q.x === false ? '' : esc(q.xtag), ytag: q.y === false ? '' : esc(q.ytag) }));
    const title = esc(p.title), th = title ? 22 : 0;
    const W0 = clamp(num(p.w, small ? 168 : 340), 110, 380), H0 = clamp(num(p.h, small ? 132 : 236), 90 + th, 280);
    const A = axes({
      w: W0, h: H0 - th, small, grid: ticks,
      x: { min: xmin, max: xmax, step: xstep, label: p.xlabel == null ? '가열 시간(분)' : p.xlabel, hide: !ticks },
      y: { min: ymin, max: ymax, step: ystep, label: p.ylabel == null ? '온도(℃)' : p.ylabel, hide: !ticks },
      padLeft: Math.max(0, ...gl.filter(g => g.ytag).map(g => tw(g.ytag, 14) + 12)),
      tagRow: gl.some(g => g.xtag), xSkip: gl.filter(g => g.xtag).map(g => xs[g.i]), ySkip: gl.filter(g => g.ytag).map(g => ys[g.i]),
    });
    const { sx, sy } = A, S = pts.map(q => [sx(q[0]), sy(q[1])]);
    let s = A.body;
    // 점선(같은 높이, 같은 시간의 것은 가장 긴 것 하나만)
    const hz = new Map(), vt = new Map(), obst = [];
    gl.forEach(g => {
      const X = S[g.i][0], Y = S[g.i][1];
      if (g.y && X > A.x0 + 1) { const key = r2(Y); if (!hz.has(key) || hz.get(key) < X) hz.set(key, X); }
      if (g.x && Y < A.y0 - 1) { const key = r2(X); if (!vt.has(key) || vt.get(key) > Y) vt.set(key, Y); }
    });
    hz.forEach((X, Y) => { s += seg(A.x0, Y, X, Y, SUB, 1.5, '4 3'); for (let x = A.x0; x <= X; x += 3) obst.push([x, Y]); });
    vt.forEach((Y, X) => { s += seg(X, A.y0, X, Y, SUB, 1.5, '4 3'); for (let y = Y; y <= A.y0; y += 3) obst.push([X, y]); });
    const xt = new Set(), yt = new Set();
    gl.forEach(g => {
      if (g.xtag && !xt.has(xs[g.i])) { xt.add(xs[g.i]); s += T(S[g.i][0], A.y0 + 12, g.xtag, { size: 14, weight: 700 }); }
      if (g.ytag && !yt.has(ys[g.i])) { yt.add(ys[g.i]); s += T(A.x0 - 6, S[g.i][1], g.ytag, { size: 14, weight: 700, anchor: 'end' }); }
    });
    // 꺾은선(모든 구간이 같은 색, 같은 굵기)
    s += line2(S, INK, 2.4);
    for (let i = 0; i < n - 1; i++) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]), m = Math.max(1, Math.ceil(d / 2)); for (let j = 0; j <= m; j++) obst.push([S[i][0] + (S[i + 1][0] - S[i][0]) * j / m, S[i][1] + (S[i + 1][1] - S[i][1]) * j / m]); }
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
      for (const c of cands) { const d = clear(c[0], c[1], w, h); if (!best || d > best.d) best = { d, c }; if (d >= need) { best = { d, c }; break; } }
      boxes.push([best.c[0], best.c[1], w, h]);
      return T(best.c[0], best.c[1], t, { size: 15, weight: 700 });
    };
    let top = '';
    // 점 기호
    arr(p.marks).forEach(q => {
      if (!q || typeof q !== 'object') return;
      let X, Y;
      if (Number.isInteger(+q.i) && q.i != null && q.i !== '' && +q.i >= 0 && +q.i < n) { X = S[+q.i][0]; Y = S[+q.i][1]; }
      else if (isFinite(+q.t) && q.t != null && q.t !== '') { const t = clamp(+q.t, xs[0], xe); let j = 0; while (j < n - 2 && t > xs[j + 1]) j++; const u = xs[j + 1] > xs[j] ? (t - xs[j]) / (xs[j + 1] - xs[j]) : 0; X = sx(t); Y = sy(ys[j] + (ys[j + 1] - ys[j]) * u); }
      else return;
      top += `<circle cx="${r2(X)}" cy="${r2(Y)}" r="3.8" fill="${INK}" stroke="#fff" stroke-width="1"/>`;
      for (let a = 0; a < 6.28; a += 0.8) obst.push([X + 3.8 * Math.cos(a), Y + 3.8 * Math.sin(a)]);
      const t = esc(q.tag); if (!t) return;
      const hw = tw(t, 15) / 2 + 9;
      top += settle([[X, Y - 16], [X - hw, Y - 13], [X + hw, Y - 13], [X + hw, Y + 13], [X, Y + 17], [X - hw, Y + 13], [X + hw + 2, Y], [X - hw - 2, Y]], t, 3.5);
    });
    // 구간 기호
    arr(p.segs).forEach(q => {
      if (!q || typeof q !== 'object') return;
      const t = esc(q.tag); if (!t) return;
      const a = clamp(Math.round(num(q.from, 0)), 0, n - 2), b = clamp(Math.round(num(q.to, a + 1)), a + 1, n - 1);
      // 구간의 길이 한가운데와 그곳의 방향
      const ls = []; let tot = 0;
      for (let i = a; i < b; i++) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]); ls.push(d); tot += d; }
      const at = f => { let g = tot * f, i = 0; while (i < ls.length - 1 && g > ls[i]) { g -= ls[i]; i++; } const u = ls[i] > 0 ? g / ls[i] : 0, P0 = S[a + i], P1 = S[a + i + 1]; return [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u, (P1[0] - P0[0]) / (ls[i] || 1), (P1[1] - P0[1]) / (ls[i] || 1)]; };
      const cands = [], hw = tw(t, 15) / 2;
      for (const dist of [13, 17, 22, 28]) for (const f of [0.5, 0.36, 0.64, 0.22, 0.78]) for (const side of [1, -1]) {
        const m = at(f); let nx = m[3], ny = -m[2]; if (ny > 0 || (Math.abs(ny) < 1e-9 && nx > 0)) { nx = -nx; ny = -ny; } // 위쪽(또는 왼쪽)을 먼저
        const ex = Math.abs(nx) * hw * 0.8; // 글자가 옆으로 길면 그만큼 더 띄운다
        cands.push([m[0] + side * nx * (dist + ex), m[1] + side * ny * (dist + ex)]);
      }
      top += settle(cands, t, 4);
    });
    s += top;
    if (title) s += caption((A.x0 + A.xR) / 2, H0 - 11, title);
    return svg(A.w, H0, s, '시간과 온도 그래프');
  };

  // ═════════════════════════ 6. 전자저울 위의 물체 ═════════════════════════
  // ■ FIG.parts.bottle(o) : 유리병. o: {w(56), h(78), lid(true면 뚜껑, false면 열린 병), liquid(0~1), solid, mark(0~1)}
  //   {body, w, h, cx, yL(내용물의 윗면), yB(안쪽 바닥), yS(내용물이 찰 수 있는 가장 높은 곳)}를 돌려준다.
  function bottle(o) {
    o = obj(o);
    const w = clamp(num(o.w, 56), 36, 120), h = clamp(num(o.h, 78), 54, 160), lid = o.lid !== false;
    const nw = w * 0.54, xa = (w - nw) / 2, xb = (w + nw) / 2, yS = 34, yB = h - 5, xl = 5.8, xr = w - 5.8;
    const lv = clamp(num(o.liquid, 0.5), 0, 1), yL = yB - lv * (yB - yS);
    const g = `M${r2(xa)},10 L${r2(xa)},17 C${r2(xa)},26 3,23 3,${yS} L3,${r2(h - 10)} Q3,${r2(h - 2.5)} 10.5,${r2(h - 2.5)} L${r2(w - 10.5)},${r2(h - 2.5)} Q${r2(w - 3)},${r2(h - 2.5)} ${r2(w - 3)},${r2(h - 10)} L${r2(w - 3)},${yS} C${r2(w - 3)},23 ${r2(xb)},26 ${r2(xb)},17 L${r2(xb)},10`;
    let s = `<path d="${g} Z" fill="#f6fafd"/>`;
    if (lv > 0.02) {
      const d = `L${r2(xl)},${r2(yB - 6)} Q${r2(xl)},${r2(yB)} ${r2(xl + 6)},${r2(yB)} L${r2(xr - 6)},${r2(yB)} Q${r2(xr)},${r2(yB)} ${r2(xr)},${r2(yB - 6)} L${r2(xr)},${r2(yL)}`;
      if (o.solid) { // 굳은 내용물: 불투명한 옅은 회백색, 윗면이 가운데로 살짝 꺼져 있다
        const dip = Math.min(3, (yB - yL) * 0.3);
        s += `<path d="M${r2(xl)},${r2(yL)} ${d} Q${r2(w / 2)},${r2(yL + 2 * dip)} ${r2(xl)},${r2(yL)} Z" fill="url(#g-c4-wax)"/>` + path(`M${r2(xl)},${r2(yL)} Q${r2(w / 2)},${r2(yL + 2 * dip)} ${r2(xr)},${r2(yL)}`, { stroke: '#8f897b', sw: 1.6 });
        if (yB - yL > 16) s += seg(w * 0.56, yL + 10, w * 0.7, yL + 10, '#fbfaf6', 2) + seg(w * 0.3, yB - 7, w * 0.48, yB - 7, '#c9c3b4', 1.4);
      } else s += `<path d="M${r2(xl)},${r2(yL)} ${d} Z" fill="url(#g-c4-${o.tint === 'wax' ? 'wax' : 'water'})"/>` + seg(xl, yL, xr, yL, o.tint === 'wax' ? '#8f897b' : '#6fa8cf', 1.6);
    }
    s += path(g, { sw: 4.4 }) + path(g, { stroke: '#eef6fc', sw: 1.5 }) + seg(xl + 3.6, yS + 5, xl + 3.6, h - 20, '#fff', 2);
    if (lid) {
      const lw = w * 0.68, lx = (w - lw) / 2;
      s += `<rect x="${r2(lx)}" y="1" width="${r2(lw)}" height="11.5" rx="3" fill="#9aa6b6" stroke="${INK}" stroke-width="1.8"/>`;
      for (let i = 1; i <= 4; i++) s += seg(lx + lw * i / 5, 4, lx + lw * i / 5, 9.5, '#cfd6df', 1.3);
    } else s += `<rect x="${r2(xa - 3.5)}" y="7" width="${r2(nw + 7)}" height="5.6" rx="2.8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    const mk = num(o.mark, NaN);
    if (isFinite(mk)) { const y = yB - clamp(mk, 0, 1) * (yB - yS); s += seg(-3, y, w * 0.42, y, INK, 2.6); }
    return { body: s, w, h, cx: w / 2, yL, yB, yS };
  }
  // ■ FIG.parts.dish(o) : 넓고 얕은 접시. o: {w(88), h(22), liquid(0~1), solid}
  function dish(o) {
    o = obj(o);
    const w = clamp(num(o.w, 88), 50, 170), h = clamp(num(o.h, 22), 14, 46), sl = Math.min(12, w * 0.14), lv = clamp(num(o.liquid, 0.5), 0, 1);
    const yB = h - 4.4, yT = 5.5, yL = yB - lv * (yB - yT), wx = y => 1.8 + (sl - 1.8) * clamp((y - 2) / (h - 9), 0, 1) + 2.8;
    const g = `M1.8,2 L${r2(sl)},${r2(h - 7)} Q${r2(sl + 1.6)},${r2(h - 2.2)} ${r2(sl + 8)},${r2(h - 2.2)} L${r2(w - sl - 8)},${r2(h - 2.2)} Q${r2(w - sl - 1.6)},${r2(h - 2.2)} ${r2(w - sl)},${r2(h - 7)} L${r2(w - 1.8)},2`;
    let s = `<path d="${g} Z" fill="#f6fafd"/>`;
    if (lv > 0.02) {
      const pp = [[wx(yL), yL], [wx(yB - 2.5), yB - 2.5], [wx(yB) + 3, yB], [w - wx(yB) - 3, yB], [w - wx(yB - 2.5), yB - 2.5], [w - wx(yL), yL]];
      s += `<polygon points="${pp.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ')}" fill="url(#g-c4-${o.solid ? 'wax' : 'water'})"/>` + seg(wx(yL), yL, w - wx(yL), yL, o.solid ? '#8f897b' : '#6fa8cf', 1.6);
    }
    s += path(g, { sw: 4 }) + path(g, { stroke: '#eef6fc', sw: 1.4 });
    return { body: s, w, h, cx: w / 2, yL, yB };
  }
  // 액체를 떨어뜨린 거름종이(비스듬히 본 둥근 종이와 젖은 자국). wet 0~1은 자국의 크기
  function paper(o) {
    o = obj(o);
    const w = clamp(num(o.w, 86), 50, 150), h = 19, cx = w / 2, cy = 8.6, rx = w / 2 - 1.5, ry = 7.2, wet = clamp(num(o.liquid, 0.6), 0, 1);
    let s = `<ellipse cx="${r2(cx)}" cy="${r2(cy + 1.8)}" rx="${r2(rx)}" ry="${ry}" fill="#dfe5ec" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${r2(cx)}" cy="${cy}" rx="${r2(rx)}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    if (wet > 0.02) {
      const a = rx * 0.66 * Math.sqrt(wet), b = ry * 0.66 * Math.sqrt(wet), x = cx - 1;
      s += `<path d="M${r2(x - a)},${r2(cy)} C${r2(x - a)},${r2(cy - b * 1.2)} ${r2(x - a * 0.2)},${r2(cy - b * 1.1)} ${r2(x + a * 0.3)},${r2(cy - b)} C${r2(x + a * 0.8)},${r2(cy - b * 0.9)} ${r2(x + a * 1.08)},${r2(cy - b * 0.3)} ${r2(x + a)},${r2(cy + b * 0.2)} C${r2(x + a * 0.9)},${r2(cy + b * 1.1)} ${r2(x + a * 0.1)},${r2(cy + b * 1.15)} ${r2(x - a * 0.4)},${r2(cy + b)} C${r2(x - a * 0.8)},${r2(cy + b * 0.9)} ${r2(x - a)},${r2(cy + b * 0.5)} ${r2(x - a)},${r2(cy)} Z" fill="#cfe1ef" stroke="#9fbbd1" stroke-width="1.1"/>`;
    }
    return { body: s, w, h, cx, yL: cy, yB: cy };
  }
  // ■ FIG.parts.balance(o) : 전자저울. o: {w(150), reading('2.50 g' 같은 표시창 글, 없으면 빈 표시창)}
  //   {body, w, h(54), cx}를 돌려준다. 접시의 윗면이 y = 0이다.
  function balance(o) {
    o = obj(o);
    const B = clamp(num(o.w, 150), 84, 220), txt = esc(o.reading), pw = B * 0.9, cx = B / 2;
    const dw = clamp(Math.max(B * 0.56, tw(txt, 15) + 22), 40, B - 36), two = 10 + dw + 10 + 30 <= B - 6;
    let s = `<rect x="14" y="47" width="18" height="6" rx="1.5" fill="${INK}"/><rect x="${r2(B - 32)}" y="47" width="18" height="6" rx="1.5" fill="${INK}"/>` +
      `<rect x="${r2(cx - 8)}" y="5" width="16" height="8" fill="#8792a1" stroke="${INK}" stroke-width="1.6"/>` +
      `<rect x="1" y="11" width="${r2(B - 2)}" height="38" rx="7" fill="url(#g-c4-plate)" stroke="${INK}" stroke-width="2"/>` +
      seg(9, 15.5, B - 9, 15.5, '#fff', 1.6) +
      `<rect x="${r2(cx - pw / 2)}" y="0.9" width="${r2(pw)}" height="5.6" rx="2.6" fill="url(#g-c4-pan)" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="10" y="20" width="${r2(dw)}" height="22" rx="3.5" fill="#edf3ea" stroke="${INK}" stroke-width="1.6"/>`;
    if (txt) s += T(10 + dw / 2, 31.5, txt, { size: 15, weight: 700, halo: false });
    s += `<circle cx="${r2(B - 17)}" cy="31" r="4.6" fill="#c3ccd8" stroke="${SUB}" stroke-width="1.1"/>`;
    if (two) s += `<circle cx="${r2(B - 32)}" cy="31" r="4.6" fill="#c3ccd8" stroke="${SUB}" stroke-width="1.1"/>`;
    return { body: s, w: B, h: 54, cx };
  }
  // ■ FIG.scale(p) : 전자저울(숫자 표시창)과 그 위에 놓인 물체. 저울을 셋까지 나란히 놓는다(하나나 둘이면 폭 176씩, 셋이면 124씩).
  //   items : [{tag, reading, on, liquid, solid, mark, label}]
  //     tag     저울 아래 이름표('처음', '5분 뒤', '(가)')      reading 표시창 글('2.50 g'). null이면 빈 표시창, '?'도 된다
  //     on      'paper' 액체를 떨어뜨린 거름종이 | 'bottle' 뚜껑을 닫은 유리병 | 'openbottle' 뚜껑이 없는 유리병 | 'dish' 넓은 접시 | 'none' 빈 저울
  //     liquid  병이나 접시 속 내용물의 높이 0~1(거름종이는 젖은 자국의 크기)   solid  true면 내용물을 굳은 것으로 그린다
  //     mark    병 옆면의 높이 표시선 0~1(없으면 안 그린다)   label  내용물의 이름표('액체 A', 지시선으로 잇는다)
  //   예) FIG.scale({items: [{tag: '처음', reading: '2.50 g', on: 'paper'}, {tag: '5분 뒤', reading: '2.18 g', on: 'paper', liquid: 0.3}]})
  //       FIG.scale({items: [{reading: '38.4 g', on: 'bottle', liquid: 0.6, mark: 0.6, label: '액체 A'}]})
  FIG.scale = p => {
    p = obj(p);
    let items = arr(Array.isArray(p.items) ? p.items : p.scales).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!items.length) items = [{ tag: '(가)', reading: '52.0 g', on: 'bottle' }, { tag: '(나)', reading: '31.5 g', on: 'dish' }];
    const n = items.length, slot = n === 3 ? 124 : 176, B = slot - 26, W = slot * n;
    const objs = items.map(it => {
      const on = ['paper', 'bottle', 'openbottle', 'dish', 'none'].includes(it.on) ? it.on : 'paper';
      const o = on === 'paper' ? paper({ liquid: it.liquid }) : on === 'dish' ? dish({ liquid: it.liquid, solid: it.solid }) : on === 'none' ? { body: '', w: 0, h: 0, cx: 0, yL: 0, yB: 0 } : bottle({ lid: on === 'bottle', liquid: it.liquid, tint: it.tint, solid: it.solid, mark: it.mark });
      return Object.assign(o, { on, empty: on !== 'paper' && on !== 'none' && clamp(num(it.liquid, 0.5), 0, 1) <= 0.02 });
    });
    const labs = items.map((it, i) => (objs[i].on === 'none' ? '' : esc(it.label))), tags = items.map(it => esc(it.tag));
    const anyLab = labs.some(Boolean), maxH = Math.max(20, ...objs.map(o => o.h)), top = anyLab ? 26 : 6, yPan = top + maxH, base = yPan + 54;
    let s = seg(4, base - 0.5, W - 4, base - 0.5, '#b9c3d0', 2);
    items.forEach((it, i) => {
      const cx = slot * (i + 0.5), o = objs[i], bal = balance({ w: B, reading: it.reading }), ox = cx - o.w / 2, oy = yPan - o.h;
      s += move(cx - B / 2, yPan, bal.body) + move(ox, oy, o.body);
      if (labs[i]) { // 이름표는 물체의 오른쪽 위에 쓰고 내용물까지 지시선을 긋는다
        const lw = tw(labs[i], 14), lx = clamp(cx + (o.on === 'dish' || o.on === 'paper' ? 14 : o.w * 0.34 + 8) + lw / 2, slot * i + 3 + lw / 2, slot * (i + 1) - 3 - lw / 2), ly = oy - 14;
        const tx = cx + (o.on === 'paper' ? 2 : o.w * 0.12), ty = o.on === 'paper' ? oy + o.yL : o.empty ? oy + o.yB - 4 : oy + (o.yL + o.yB) / 2;
        const fx = clamp(tx + 14, lx - lw / 2 + 4, lx + lw / 2 - 4);
        s += leader(fx, ly + 9, tx, ty) + `<circle cx="${r2(tx)}" cy="${r2(ty)}" r="2" fill="${SUB}"/>` + T(lx, ly, labs[i], { size: 14, weight: 700 });
      }
      if (tags[i]) s += caption(cx, base + 15, tags[i]);
    });
    return svg(W, Math.ceil(base + (tags.some(Boolean) ? 28 : 5)), s, '전자저울');
  };

  // ═════════════════════════ 7. 가열 장치 위의 비커 ═════════════════════════
  // 작은 가열 장치(불꽃). (x, y)는 불꽃 꼭대기
  const flame = (x, y) => `<path d="M${r2(x)},${r2(y)} C${r2(x + 9)},${r2(y + 9)} ${r2(x + 9)},${r2(y + 22)} ${r2(x)},${r2(y + 22)} C${r2(x - 9)},${r2(y + 22)} ${r2(x - 9)},${r2(y + 9)} ${r2(x)},${r2(y)} Z" fill="#f5a244" stroke="#b9661c" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M${r2(x)},${r2(y + 10)} C${r2(x + 4)},${r2(y + 15)} ${r2(x + 4)},${r2(y + 21)} ${r2(x)},${r2(y + 21)} C${r2(x - 4)},${r2(y + 21)} ${r2(x - 4)},${r2(y + 15)} ${r2(x)},${r2(y + 10)} Z" fill="#fde7a3"/>` +
    `<rect x="${r2(x - 2)}" y="${r2(y + 21)}" width="4" height="5" fill="${INK}"/>` +
    `<path d="M${r2(x - 9)},${r2(y + 26)} L${r2(x + 9)},${r2(y + 26)} L${r2(x + 15)},${r2(y + 38)} L${r2(x - 15)},${r2(y + 38)} Z" fill="#e3e8ef" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  // ■ FIG.parts.heaterPlate(o) : 전기 가열판. o: {w(240), h(40)}. 윗면이 y = 0이다.
  function heaterPlate(o) {
    o = obj(o);
    const w = clamp(num(o.w, 240), 90, 372), h = clamp(num(o.h, 40), 28, 70), my = 9 + (h - 15) / 2;
    const s = `<rect x="16" y="${h - 6}" width="18" height="5" rx="1.5" fill="${INK}"/><rect x="${w - 34}" y="${h - 6}" width="18" height="5" rx="1.5" fill="${INK}"/>` +
      `<rect x="7" y="8" width="${w - 14}" height="${h - 14}" rx="5" fill="url(#g-c4-plate)" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="1" y="1" width="${w - 2}" height="8.5" rx="3" fill="#5b6675" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="${r2(w * 0.22)}" y="2.6" width="${r2(w * 0.56)}" height="2.4" rx="1.2" fill="#8792a1"/>` +
      `<circle cx="${w - 34}" cy="${r2(my)}" r="6.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + seg(w - 34, my, w - 30.5, my - 3.5, INK, 1.8) +
      `<rect x="20" y="${r2(my - 3)}" width="26" height="6" rx="3" fill="#c3ccd8" stroke="${SUB}" stroke-width="1"/>`;
    return { body: s, w, h, cx: w / 2 };
  }
  // ■ FIG.heatset(p) : 가열 장치(전기 가열판) 위에 나란히 놓인 비커. 비커는 가열판 가운데에서 양쪽으로 같은 거리에 놓인다.
  //   beakers: [{tag, label('물 100 g' 같은 글자), fill(0.6), sensor: 'mid'(액체 가운데, 기본) | 'bottom'(바닥에 닿음) | 'top'(액체 밖) | null}]
  //   plate(true): false면 가열판 없이 바닥에 놓는다.  off: 비커 묶음을 가열판 가운데에서 옆으로 옮긴 거리(px, 기본 0. 잘못 놓은 실험 그림용)
  //   bw(84), bh(96): 비커 크기
  //   예) FIG.heatset({beakers: [{tag: 'A', label: '물 100 g'}]})
  FIG.heatset = p => {
    p = obj(p);
    let list = arr(p.beakers).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ label: '물' }];
    const n = list.length, plate = p.plate !== false, bw = clamp(num(p.bw, 84), 50, 110), bh = clamp(num(p.bh, 96), 60, 130);
    const labs = list.map(q => esc(q.label)), tags = list.map(q => esc(q.tag));
    const slot = Math.max(bw + (n === 3 ? 20 : 40), ...labs.map(t => tw(t, 14) + 10)), grp = slot * (n - 1) + bw;
    const off = plate ? clamp(num(p.off, 0), -60, 60) : 0;
    const pw = Math.min(372, Math.max(grp + 2 * Math.abs(off) + 56, 200)), W = Math.min(380, Math.max(pw + 8, slot * n + 8)), cx = W / 2;
    const anySensor = list.some(q => q.sensor !== null && q.sensor !== false && q.sensor !== 'none'), top = anySensor ? 36 : 6, base = top + bh;
    const hp = plate ? heaterPlate({ w: pw, h: 40 }) : null;
    let s = plate ? move(cx - pw / 2, base, hp.body) : seg(4, base + 1, W - 4, base + 1, '#b9c3d0', 2);
    list.forEach((q, i) => {
      const mx = cx + off + (i - (n - 1) / 2) * slot, b = beaker({ w: bw, h: bh, fill: q.fill }), kind = q.sensor === null || q.sensor === false || q.sensor === 'none' ? null : ['mid', 'bottom', 'top'].includes(q.sensor) ? q.sensor : 'mid';
      let sn = '';
      if (kind) { // 온도 센서: 위에서 내려온 가는 막대. 끝의 위치만 다르다.
        const x = b.w * 0.5, ty = kind === 'bottom' ? b.yB - 1.5 : kind === 'top' ? Math.max(9, b.yL - 11) : (b.yL + b.yB) / 2;
        sn = path(`M${r2(x)},-24 C${r2(x)},-36 ${r2(x + 16)},-30 ${r2(x + 22)},-37`, { stroke: SUB, sw: 1.8 }) +
          seg(x, -14, x, ty - 2, '#5d6979', 4.2) + `<circle cx="${r2(x)}" cy="${r2(ty - 2.6)}" r="2.6" fill="${INK}"/>` +
          `<rect x="${r2(x - 4.5)}" y="-26" width="9" height="14" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      }
      s += move(mx - bw / 2, top, b.liquid + sn + b.glass);
      let y = base + (plate ? hp.h : 4) + 14;
      if (tags[i]) { s += caption(mx, y, tags[i]); y += 20; }
      if (labs[i]) s += T(mx, y, labs[i], { size: 14 });
    });
    const H = base + (plate ? hp.h : 4) + (tags.some(Boolean) ? 24 : 2) + (labs.some(Boolean) ? 20 : 0) + 4;
    return svg(Math.ceil(W), Math.ceil(H), s, '가열 장치 위의 비커');
  };

  // ═════════════════════════ 8. 조립용 부품 ═════════════════════════
  // 레슨 전용 그림(figs/lN.js)에서 다시 쓰는 속 부품. 모두 왼쪽 위가 원점인 {body, w, h, …}를 돌려준다. K.move(x, y, 부품.body)로 놓는다.
  //   stateCluster(o)    상태별 입자 판 하나(o는 FIG.states의 panels 한 칸과 같고 seed를 더 받는다. 이름표는 그리지 않는다)
  //   particleCluster(o) 격자 입자 판 하나({cols, rows, gap, r, level(0~4), frame('box' | 'round' | 'bar' | 'none'), jitter, size, seed})
  //   thermometer(o)     온도계({value, min, max, step, labelEvery, h, show, nums} 또는 눈금 없는 {plain: true, level: 0~1, h, thick})
  //   beaker(o)          비커나 컵({kind, w, h, fill}). liquid(액체)와 glass(유리)를 따로도 준다. yL 수면, yB 안쪽 바닥
  //   bottle(o) 유리병   dish(o) 접시   balance(o) 전자저울   axes(o) 축과 눈금, sx, sy   heaterPlate(o) 가열판   flame(x, y) 불꽃
  // 격자 입자 판(Ⅲ단원의 FIG.particles에 쓰던 것). 움직임 표시의 길이는 1~4단계가 5, 10, 16, 23 px.
  const GMARK = [0, 5, 10, 16, 23];
  function gridCluster(q, seed) {
    q = obj(q);
    const frame = ['box', 'round', 'bar', 'none'].includes(q.frame) ? q.frame : 'box';
    const cols = clamp(Math.round(num(q.cols, 3)), 1, 14), rows = clamp(Math.round(num(q.rows, 3)), 1, 8);
    const level = clamp(Math.round(num(q.level, 2)), 0, 4), L = GMARK[level];
    let r = clamp(num(q.r, 6), 3, 16);
    let gap = Math.max(num(q.gap, 0) > 0 ? num(q.gap, 0) : 2 * r + L + 8, 2 * r + 2);
    const jit = clamp(num(q.jitter, frame === 'bar' ? 0 : 0.5), 0, 1);
    const sz = Array.isArray(q.size) && num(q.size[0], 0) >= 30 && num(q.size[1], 0) >= 30 && (frame === 'box' || frame === 'round') ? [+q.size[0], +q.size[1]] : null;
    const pad = frame === 'box' ? 4 : 0;
    if (sz) { // 고정한 칸에 격자가 들어가게 간격을 줄인다
      const f = frame === 'box' ? Math.min((sz[0] - 2 * pad) / (cols * gap), (sz[1] - 2 * pad) / (rows * gap)) : 1 / Math.hypot(cols * gap / sz[0], rows * gap / sz[1]);
      if (f < 1) { gap *= f; r = Math.max(2, Math.min(r, (gap - 2) / 2)); }
    }
    const rnd = rng(seed), amp = jit * Math.max(0, (gap - 2 * r - 3) / 2), rel = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = rnd() * 6.2832, d = amp * Math.sqrt(rnd());
      rel.push([(i - (cols - 1) / 2) * gap + d * Math.cos(a), (j - (rows - 1) / 2) * gap + d * Math.sin(a)]);
    }
    let fw, fh, rx = 0, ry = 0;
    if (frame === 'round') {
      if (sz) { rx = sz[0] / 2; ry = sz[1] / 2; }
      else {
        const a = cols * gap / 2, b = rows * gap / 2; let s = 0;
        for (const c of rel) for (let t = 0; t < 8; t++) s = Math.max(s, Math.hypot((c[0] + (r + 4) * Math.cos(t * 0.7854)) / a, (c[1] + (r + 4) * Math.sin(t * 0.7854)) / b));
        rx = Math.max(a * s, r + 6); ry = Math.max(b * s, r + 6);
      }
      fw = 2 * rx; fh = 2 * ry;
    } else if (sz) { fw = sz[0]; fh = sz[1]; }
    else { fw = cols * gap + 2 * pad; fh = rows * gap + 2 * pad; }
    const cx = fw / 2, cy = fh / 2;
    const inside = (x, y) => frame === 'round'
      ? Math.pow((x - cx) / Math.max(1, rx - 3), 2) + Math.pow((y - cy) / Math.max(1, ry - 3), 2) <= 1
      : x >= 3 && x <= fw - 3 && y >= 3 && y <= fh - 3;
    let s = '';
    if (frame === 'box') s += `<rect x="1" y="1" width="${r2(fw - 2)}" height="${r2(fh - 2)}" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    if (frame === 'round') s += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx - 1)}" ry="${r2(ry - 1)}" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    if (frame === 'bar') s += `<rect x="1" y="1" width="${r2(fw - 2)}" height="${r2(fh - 2)}" rx="4" fill="url(#g-c4-bar)" stroke="${INK}" stroke-width="2"/>`;
    const ctx = { P: rel.map(c => ({ x: cx + c[0], y: cy + c[1], f: 1, L })), used: [], s: '', r, k: 1, rnd, inside };
    ctx.P.forEach((c, i) => placeMark(ctx, i, null));
    const pts = ctx.P.map(c => [c.x, c.y]);
    return { w: fw, h: fh, body: s + ctx.s + pts.map(c => ball(c[0], c[1], r, 1)).join(''), pts, gap, r };
  }
  FIG.parts = {
    stateCluster: o => { const c = stateCluster(o, Math.round(num(obj(o).seed, 7)) * 131 + 1, 1, [112, 104]); return { body: c.body, w: c.w, h: c.h, pts: c.pts, r: c.r }; },
    particleCluster: o => gridCluster(o, Math.round(num(obj(o).seed, 7)) * 131 + 1),
    thermometer, beaker, bottle, dish, balance, axes, heaterPlate, flame,
    textWidth: tw,
  };
})(FIG);

/* ====================== 레슨 1 입자의 운동 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 1 입자의 운동 · 레슨 전용 그림. FIG.l1_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l1_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l1_ink    물이 든 유리컵과 그 속에 놓인 잉크의 색(그림 보기용 작은 판 하나, 또는 cups로 컵 둘이나 셋을 나란히)
//   FIG.l1_dots   위에서 본 뚜껑 덮은 둥근 접시, 한쪽 가장자리의 식초와 거리가 서로 다른 용액 방울
//   FIG.l1_box    뚜껑을 닫은 투명한 상자(옆에서 본 모습)와 그 속에 놓인 입자(그림 보기용 작은 판, 입자가 놓인 모습만 바꾼다)
//   FIG.l1_evap   접시에 담긴 액체와 그 곁의 입자, 화살표(그림 보기용 작은 판, 한 가지씩만 바꾼다)
//   FIG.l1_models 입자 모형 두 판: 한곳에 모여 있던 입자가 사방으로 퍼져 나가는 모습, 액체 표면의 입자가 날아가는 모습
//
// 색의 약속: 물은 공용 그림과 같은 옅은 하늘색, 잉크는 남보라색 한 가지다(진하기만 다르다). 용액 방울은 모두 같은 색이다.
// 입자는 공용 그림과 같은 회청색 한 가지다(l1_evap의 'color'만 오답 그림용으로 날아간 입자의 색을 바꾼다).
// 컵은 figs/common.js의 FIG.parts.beaker({kind: 'cup'})를 그대로 쓴다(FIG.cups의 컵과 같은 모양).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, leader, badge, move, arrow, caption } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { beaker: o => FIG.parts.beaker(o), textWidth: (t, z) => FIG.parts.textWidth(t, z), stateCluster: o => FIG.parts.stateCluster(o) };

  const INKC = '#4a3fc0'; // 잉크의 색
  const stops = list => list.map(s => `<stop offset="${s[0]}" stop-color="${INKC}" stop-opacity="${s[1]}"/>`).join('');
  // 잉크가 놓인 모습(물이 든 자리를 통째로 칠한다. 좌표는 칠하는 도형의 테두리 상자에 맞춰진다)
  K.addDefs(`<linearGradient id="g-l1-ink-bottom" x1="0" y1="0" x2="0" y2="1">${stops([[0, 0], [0.44, 0], [0.6, 0.6], [1, 0.8]])}</linearGradient>`);
  K.addDefs(`<linearGradient id="g-l1-ink-top" x1="0" y1="0" x2="0" y2="1">${stops([[0, 0.78], [0.32, 0.62], [0.5, 0], [1, 0]])}</linearGradient>`);
  K.addDefs(`<linearGradient id="g-l1-ink-grade" x1="0" y1="0" x2="0" y2="1">${stops([[0, 0.2], [0.45, 0.42], [1, 0.92]])}</linearGradient>`);
  K.addDefs(`<linearGradient id="g-l1-ink-side" x1="0" y1="0" x2="1" y2="0">${stops([[0, 0.78], [0.36, 0.62], [0.54, 0], [1, 0]])}</linearGradient>`);
  K.addDefs(`<radialGradient id="g-l1-ink-drop" cx=".5" cy=".42" r=".6">${stops([[0, 0.98], [0.6, 0.9], [0.86, 0.5], [1, 0]])}</radialGradient>`);
  K.addDefs(`<radialGradient id="g-l1-ink-cloud" cx=".5" cy="0" r=".78">${stops([[0, 0.74], [0.32, 0.6], [0.66, 0.26], [1, 0]])}</radialGradient>`);
  K.addDefs(`<radialGradient id="g-l1-ink-bdrop" cx=".5" cy=".92" r=".8">${stops([[0, 0.98], [0.56, 0.9], [0.84, 0.5], [1, 0]])}</radialGradient>`);
  K.addDefs('<radialGradient id="g-l1-dot" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#c9ecdf"/><stop offset="1" stop-color="#7cc7ac"/></radialGradient>');
  K.addDefs('<radialGradient id="g-l1-vin" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fdf6d2"/><stop offset="1" stop-color="#efd98a"/></radialGradient>');
  K.addDefs('<radialGradient id="g-l1-dish" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef3f8"/></radialGradient>');
  K.addDefs('<radialGradient id="g-l1-ball2" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#fbe6c6"/><stop offset="1" stop-color="#e29a4c"/></radialGradient>');
  K.addDefs('<radialGradient id="g-l1-cotton" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffef6"/><stop offset="1" stop-color="#f1ead0"/></radialGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  // 입자 하나(공용 그림의 입자와 같은 모양). alt가 참이면 다른 색(오답 그림용)
  const ball = (x, y, r, alt) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="url(#g-${alt ? 'l1-ball2' : 'c4-ball'})" stroke="${alt ? '#9a5a17' : '#526177'}" stroke-width="1.4"/>`;
  // 씨앗 있는 난수(같은 씨앗이면 늘 같은 수열)
  const rng = seed => {
    let a = (Math.round(seed) >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };

  // ═════════════════════════ 1. 물이 든 유리컵 속의 잉크 ═════════════════════════
  // ■ FIG.l1_ink(p) : 물이 든 유리컵 하나와 그 속에 놓인 잉크의 색. 그림 보기 다섯 장을 같은 크기로 만들고 mode만 바꾼다.
  //   mode : 잉크의 색이 놓인 모습
  //     'even'   물 전체가 고르게 옅은 색          'bottom' 아래쪽에만 색(위쪽은 맑다)
  //     'top'    위쪽에만 색(아래쪽은 맑다)        'drop'   수면 가운데 바로 아래에 진한 덩어리(나머지는 맑다)
  //     'grade'  물 전체에 색이 있지만 아래로 갈수록 진하다      'side'  왼쪽에만 색(오른쪽은 맑다)
  //     'cloud'  수면 가운데에서 조금 퍼진 모습(덩어리보다 넓고 옅다, 바닥 쪽은 아직 맑다)
  //     'bdrop'  바닥 가운데에 진한 덩어리(나머지는 맑다)
  //     'none'   잉크 없음(물만)
  //   fill(0.8) : 물의 양 0~1,   cw(108), ch(116) : 컵의 크기,   w(160), h(134) : 캔버스 크기
  //   cups : [{mode, tag}] 컵을 둘이나 셋 나란히 놓는다(발문 그림용). 이때 컵은 둘이면 108 × 116, 셋이면 96 × 104이고
  //          캔버스는 컵 수에 맞춰 정해진다(둘 340, 셋 366). tag는 컵 아래 이름표((가), (나)). cups를 주지 않으면 컵 하나짜리 그림이다.
  //   조심할 것: 색이 놓인 모습이 그대로 보기이므로 그림 안에 글자를 쓰지 않는다. 색의 뜻(색이 진한 곳일수록 잉크가 많다)은 발문에서 밝힌다.
  //   예) FIG.l1_ink({mode: 'even'})   FIG.l1_ink({mode: 'drop'})   FIG.l1_ink({cups: [{mode: 'drop', tag: '(가)'}, {mode: 'even', tag: '(나)'}]})
  const INK_MODES = ['even', 'bottom', 'top', 'drop', 'grade', 'side', 'none', 'cloud', 'bdrop'];
  // 컵 하나(왼쪽 위가 원점). 물, 잉크, 수면의 선, 유리를 차례로 겹친다
  const inkCup = (mode, cw, ch, fill) => {
    const b = P.beaker({ kind: 'cup', w: cw, h: ch, fill });
    // 물이 든 자리의 테두리(공용 컵이 그린 물의 길을 그대로 가져온다)
    const m = /<path d="([^"]+)" fill="url\(#g-c4-water\)"/.exec(b.liquid);
    const water = m ? m[1] : `M${r2(b.xL)},${r2(b.yL)} L${r2(b.xL)},${r2(b.yB)} L${r2(b.xR)},${r2(b.yB)} L${r2(b.xR)},${r2(b.yL)} Z`;
    let ink = '';
    if (mode === 'even') ink = `<path d="${water}" fill="#cfe8f7"/><path d="${water}" fill="${INKC}" fill-opacity="0.36"/>`; // 물 바탕을 한 색으로 덮은 뒤 칠한다(위아래 색 차이가 없어야 한다)
    else if (mode === 'drop') {
      // 수면 가운데 바로 아래에 맺힌 진한 덩어리(아래로 조금 늘어진 물방울 꼴)
      const x = b.cx, y = b.yL + 2, a = cw * 0.17, d = ch * 0.3;
      ink = `<path d="M${r2(x - a)},${r2(y)} C${r2(x - a * 1.25)},${r2(y + d * 0.55)} ${r2(x - a * 0.7)},${r2(y + d)} ${r2(x)},${r2(y + d)} C${r2(x + a * 0.7)},${r2(y + d)} ${r2(x + a * 1.25)},${r2(y + d * 0.55)} ${r2(x + a)},${r2(y)} Z" fill="url(#g-l1-ink-drop)"/>`;
    } else if (mode === 'bdrop') {
      // 바닥 가운데에 놓인 진한 덩어리(위로 볼록한 낮은 언덕 꼴)
      const x = b.cx, y = b.yB, a = cw * 0.21, d = ch * 0.2;
      ink = `<path d="M${r2(x - a)},${r2(y)} C${r2(x - a * 1.12)},${r2(y - d * 0.7)} ${r2(x - a * 0.6)},${r2(y - d)} ${r2(x)},${r2(y - d)} C${r2(x + a * 0.6)},${r2(y - d)} ${r2(x + a * 1.12)},${r2(y - d * 0.7)} ${r2(x + a)},${r2(y)} Z" fill="url(#g-l1-ink-bdrop)"/>`;
    } else if (mode !== 'none') ink = `<path d="${water}" fill="url(#g-l1-ink-${mode})"/>`;
    // 수면의 선은 잉크 색 위에 한 번 더 긋는다(공용 컵이 그린 선을 그대로 가져온다)
    const sm = /<line [^>]*\/>/.exec(b.liquid), surf = sm ? sm[0] : '';
    return b.liquid + ink + (ink ? surf : '') + b.glass;
  };
  FIG.l1_ink = p => {
    p = obj(p);
    const row = (Array.isArray(p.cups) ? p.cups : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (row.length) {
      // 컵 둘이나 셋을 나란히(발문 그림용)
      const n = row.length, cw = clamp(num(p.cw, n === 3 ? 96 : 108), 60, 150), ch = clamp(num(p.ch, n === 3 ? 104 : 116), 60, 200);
      const slot = clamp(num(p.slot, n === 3 ? 122 : 170), cw + 10, 190), W = Math.min(380, slot * n);
      const tags = row.map(q => esc(q.tag)), anyTag = tags.some(Boolean), y0 = 8, H = Math.ceil(y0 + ch + 9 + (anyTag ? 24 : 0));
      let s = seg(6, y0 + ch + 0.5, W - 6, y0 + ch + 0.5, '#b9c3d0', 2);
      row.forEach((q, i) => {
        const cx = slot * (i + 0.5);
        s += move(cx - cw / 2, y0, inkCup(INK_MODES.includes(q.mode) ? q.mode : 'even', cw, ch, clamp(num(q.fill, num(p.fill, 0.8)), 0.3, 1)));
        if (tags[i]) s += caption(cx, y0 + ch + 20, tags[i]);
      });
      return svg(W, H, s, '액체가 든 유리컵');
    }
    const mode = INK_MODES.includes(p.mode) ? p.mode : 'even';
    const W = clamp(num(p.w, 160), 100, 300), H = clamp(num(p.h, 134), 90, 250);
    const cw = clamp(num(p.cw, 108), 60, W - 8), ch = clamp(num(p.ch, 116), 60, H - 12);
    const x0 = (W - cw) / 2, y0 = H - ch - 9;
    const s = seg(6, y0 + ch + 0.5, W - 6, y0 + ch + 0.5, '#b9c3d0', 2) + move(x0, y0, inkCup(mode, cw, ch, clamp(num(p.fill, 0.8), 0.3, 1)));
    return svg(W, H, s, '액체가 든 유리컵');
  };

  // ═════════════════════════ 2. 위에서 본 접시 속의 식초와 용액 방울 ═════════════════════════
  // ■ FIG.l1_dots(p) : 뚜껑을 덮은 둥근 접시를 위에서 본 모습. 접시의 왼쪽 가장자리에 식초를 떨어뜨린 자리가 있고,
  //   식초에서 거리가 서로 다른 곳에 용액 방울이 놓여 있다. 방울은 모두 같은 크기, 같은 색이다(색이 변하기 전).
  //   drops : [{tag('A'), d(식초를 떨어뜨린 자리에서 방울까지의 거리 px), a(방향, 도. 0이 오른쪽, 양수가 아래쪽), ta(기호를 놓는 방향, 도)}]  6개까지
  //   R(100)   : 접시 안쪽 반지름. 뚜껑은 이보다 8 크다
  //   vin(18)  : 식초를 떨어뜨린 자리가 접시 안쪽 벽에서 떨어진 거리
  //   labels   : {vinegar('식초'), lid('뚜껑')} 이름표 글. false면 그 이름표를 쓰지 않는다
  //   조심할 것: 거리의 차례가 문항의 답이므로 d를 서로 35 이상 다르게 준다. 방울이 접시 밖으로 나가면 벽 안쪽으로 당겨 그리므로
  //             (거리가 달라진다) 모음판에서 자리를 확인한다. 거리나 차례를 알려 주는 선, 숫자는 그리지 않는다.
  //   예) FIG.l1_dots({drops: [{tag: 'A', d: 80, a: 30}, {tag: 'B', d: 168, a: 5}, {tag: 'C', d: 38, a: -25}, {tag: 'D', d: 122, a: -40}]})
  FIG.l1_dots = p => {
    p = obj(p);
    const R = clamp(num(p.R, 100), 60, 110), RL = R + 8, vin = clamp(num(p.vin, 18), 10, 40);
    const lab = obj(p.labels), nameV = lab.vinegar === false ? '' : esc(lab.vinegar || '식초'), nameL = lab.lid === false ? '' : esc(lab.lid || '뚜껑');
    let list = (Array.isArray(p.drops) ? p.drops : []).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!list.length) list = [{ tag: 'A', d: 80, a: 30, ta: 100 }, { tag: 'B', d: 168, a: 5, ta: -100 }, { tag: 'C', d: 38, a: -25, ta: -60 }, { tag: 'D', d: 122, a: -40, ta: 20 }];
    const padL = nameV ? P.textWidth(nameV, 15) + 14 : 6, padR = nameL ? P.textWidth(nameL, 15) + 16 : 6;
    const cx = padL + RL, cy = RL + 8, W = Math.ceil(cx + RL + padR), H = Math.ceil(cy + RL + 8);
    const vx = cx - R + vin, vy = cy, rad = v => v * Math.PI / 180, DR = 8.5;
    let s = '';
    // 뚜껑(바깥 테두리)과 접시(안쪽 테두리). 위에서 본 모습이라 동심원 두 개로 보인다.
    s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(RL)}" fill="#f3f7fb" stroke="${INK}" stroke-width="2"/>`;
    s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(R)}" fill="url(#g-l1-dish)" stroke="${INK}" stroke-width="2"/>`;
    s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(R - 4.5)}" fill="none" stroke="#cbd6e2" stroke-width="1.3"/>`;
    // 유리의 반짝임(뚜껑 테두리 위의 짧은 호)
    const arc = (r, a0, a1, c, w) => `<path d="M${r2(cx + r * Math.cos(rad(a0)))},${r2(cy + r * Math.sin(rad(a0)))} A${r2(r)},${r2(r)} 0 0 1 ${r2(cx + r * Math.cos(rad(a1)))},${r2(cy + r * Math.sin(rad(a1)))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    s += arc(RL - 4, 200, 238, '#fff', 2.6) + arc(RL - 4, 20, 44, '#fff', 2.2);
    // 식초를 떨어뜨린 자리
    s += `<ellipse cx="${r2(vx)}" cy="${r2(vy)}" rx="9.5" ry="9" fill="url(#g-l1-vin)" stroke="#a88a2e" stroke-width="1.5"/><path d="M${r2(vx - 4.5)},${r2(vy - 3)} Q${r2(vx - 2.5)},${r2(vy - 6)} ${r2(vx + 1)},${r2(vy - 6)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    // 용액 방울과 기호
    const tags = [];
    list.forEach(q => {
      const d = clamp(num(q.d, 60), 22, 2 * R), a = rad(num(q.a, 0));
      let x = vx + d * Math.cos(a), y = vy + d * Math.sin(a);
      const far = Math.hypot(x - cx, y - cy), lim = R - DR - 5;
      if (far > lim) { x = cx + (x - cx) * lim / far; y = cy + (y - cy) * lim / far; }
      s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${DR}" fill="url(#g-l1-dot)" stroke="#3a8770" stroke-width="1.5"/><path d="M${r2(x - 4)},${r2(y - 2.6)} Q${r2(x - 2.2)},${r2(y - 5.2)} ${r2(x + 0.8)},${r2(y - 5.2)}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`;
      const tag = esc(q.tag);
      if (tag) { const ta = rad(num(q.ta, num(q.a, 0))); tags.push([x + 21 * Math.cos(ta), y + 21 * Math.sin(ta), tag]); }
    });
    tags.forEach(t => { s += badge(t[0], t[1], t[2], { r: 10 }); });
    // 이름표(접시 바깥 여백에 쓰고 지시선으로 잇는다)
    if (nameV) {
      const tx = 4 + P.textWidth(nameV, 15) / 2, ty = cy - 50;
      s += leader(tx + 6, ty + 10, vx - 4, vy - 7) + `<circle cx="${r2(vx - 4)}" cy="${r2(vy - 7)}" r="2" fill="${SUB}"/>` + T(tx, ty, nameV, { size: 15, weight: 700 });
    }
    if (nameL) {
      const a = rad(-52), ex = cx + (RL - 4) * Math.cos(a), ey = cy + (RL - 4) * Math.sin(a), tx = W - 4 - P.textWidth(nameL, 15) / 2, ty = 16;
      s += leader(tx - 8, ty + 9, ex, ey) + `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="2" fill="${SUB}"/>` + T(tx, ty, nameL, { size: 15, weight: 700 });
    }
    return svg(W, H, s, '위에서 본 접시');
  };

  // ═════════════════════════ 3. 뚜껑을 닫은 상자 속의 입자 ═════════════════════════
  // ■ FIG.l1_box(p) : 뚜껑을 닫은 투명한 상자를 옆에서 본 모습. 왼쪽 아래 구석에 솜이 놓여 있고 상자 속에 입자가 있다.
  //   그림 보기 다섯 장을 같은 크기로 만들고 mode만 바꾼다. 입자의 수와 크기는 모든 mode에서 같다.
  //   mode : 입자가 놓인 모습
  //     'even'   상자 전체에 고르게               'near'  솜 곁에만 모여 있다
  //     'bottom' 바닥에만 깔려 있다               'top'   위쪽에만 모여 있다
  //     'grade'  상자 전체에 있지만 솜 쪽에 많고 멀수록 적다       'far'  솜의 맞은편 위쪽 구석에만 모여 있다
  //   n(14) : 입자 수(8~18),   r(5) : 입자 반지름,   label('솜') : 솜의 이름표(false면 쓰지 않는다),   seed(3)
  //   캔버스는 170 × 124로 고정이다(상자 154 × 88).
  //   조심할 것: 입자가 무엇인지(식초 입자, 공기 입자는 그리지 않음)는 발문에서 밝힌다. 움직임 표시와 화살표는 없다.
  //   예) FIG.l1_box({mode: 'even'})   FIG.l1_box({mode: 'near'})
  const BOX_MODES = ['even', 'near', 'bottom', 'top', 'grade', 'far'];
  FIG.l1_box = p => {
    p = obj(p);
    const mode = BOX_MODES.includes(p.mode) ? p.mode : 'even';
    const n = clamp(Math.round(num(p.n, 14)), 8, 18), r = clamp(num(p.r, 5), 3.5, 6), rnd = rng(num(p.seed, 3) * 977 + BOX_MODES.indexOf(mode) * 131 + 5);
    const W = 170, H = 124, x0 = 8, y0 = 13, bw = 154, bh = 88, x1 = x0 + bw, y1 = y0 + bh;
    const cxC = x0 + 19, cyC = y1 - 14, RC = 20; // 솜의 가운데와 입자가 들어가지 않는 반지름
    const ax = x0 + 3 + r, bx = x1 - 3 - r, ay = y0 + 4 + r, by = y1 - 3 - r; // 입자 중심이 놓일 수 있는 범위
    const free = (c, pts, minD) => c[0] >= ax && c[0] <= bx && c[1] >= ay && c[1] <= by && Math.hypot(c[0] - cxC, c[1] - cyC) >= RC + r && pts.every(q => Math.hypot(q[0] - c[0], q[1] - c[1]) >= minD);
    // 네모 구역 안에 m개를 서로 minD 넘게 떨어뜨려 아무 데나 놓는다
    const sow = (pts, m, X0, X1, Y0, Y1, minD) => {
      for (let i = 0; i < m; i++) for (let t = 0; t < 600; t++) {
        const c = [X0 + (X1 - X0) * rnd(), Y0 + (Y1 - Y0) * rnd()];
        if (free(c, pts, minD)) { pts.push(c); break; }
      }
    };
    const pts = [];
    if (mode === 'even') {
      // 칸을 가로 5, 세로 3으로 나누고 칸마다 하나씩 조금 흐트러뜨려 놓는다(솜이 있는 칸은 비운다)
      const cols = 5, rows = 3, cw = (bx - ax) / cols, ch = (by - ay) / rows, cells = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (!(i === 0 && j === rows - 1)) cells.push([i, j]);
      cells.slice(0, n).forEach(([i, j]) => {
        for (let t = 0; t < 200; t++) {
          const c = [ax + (i + 0.5 + (rnd() - 0.5) * 0.62) * cw, ay + (j + 0.5 + (rnd() - 0.5) * 0.62) * ch];
          if (free(c, pts, 2 * r + 6)) { pts.push(c); break; }
        }
      });
      sow(pts, n - pts.length, ax, bx, ay, by, 2 * r + 8);
    } else if (mode === 'near' || mode === 'far') {
      // 구석에서 가까운 자리부터 벌집 꼴 자리를 채우고 조금 흐트러뜨린다
      const ox = mode === 'near' ? cxC : bx + 6, oy = mode === 'near' ? cyC : ay - 6, D = 2 * r + 5.5, cand = [];
      for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) {
        const c = [ox + (i + (j & 1 ? 0.5 : 0)) * D, oy + j * D * 0.866];
        if (c[0] >= ax + 1.5 && c[0] <= bx - 1.5 && c[1] >= ay + 1.5 && c[1] <= by - 1.5 && Math.hypot(c[0] - cxC, c[1] - cyC) >= RC + r + 1.5) cand.push(c);
      }
      cand.sort((a, b) => Math.hypot(a[0] - ox, a[1] - oy) - Math.hypot(b[0] - ox, b[1] - oy));
      cand.slice(0, n).forEach(c => pts.push([c[0] + (rnd() - 0.5) * 3, c[1] + (rnd() - 0.5) * 3]));
    } else if (mode === 'bottom' || mode === 'top') {
      // 한쪽 벽을 따라 두 겹으로 불규칙하게 깔린다
      const yA = mode === 'bottom' ? by : ay, dir = mode === 'bottom' ? -1 : 1, m1 = Math.round(n * 0.57);
      const xa = mode === 'bottom' ? cxC + RC + r + 2 : ax, step = (bx - xa) / (m1 - 1), jit = Math.max(0, Math.min(3, step - 2 * r - 2.5));
      for (let i = 0; i < m1; i++) pts.push([clamp(xa + i * step + (rnd() - 0.5) * jit, xa, bx), yA + dir * rnd() * 2.2]);
      const slots = []; for (let i = 0; i < m1 - 1; i++) slots.push(i);
      for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
      slots.slice(0, n - m1).forEach(i => pts.push([xa + (i + 0.5) * step + (rnd() - 0.5) * 2, yA + dir * (2 * r + 2.5 + rnd() * 2.5)]));
    } else {
      // 'grade': 솜에서 가까운 쪽 셋째 칸에 많이, 먼 쪽 셋째 칸에 조금
      const w3 = (bx - ax) / 3, q1 = Math.round(n * 0.57), q2 = Math.round(n * 0.29), q3 = n - q1 - q2;
      sow(pts, q1, ax, ax + w3, ay, by, 2 * r + 3.5);
      sow(pts, q2, ax + w3 + 3, ax + 2 * w3 - 3, ay, by, 2 * r + 9);
      sow(pts, q3, ax + 2 * w3 + 6, bx, ay, by, 2 * r + 22);
    }
    let s = '';
    // 상자(투명한 벽)와 뚜껑(상자보다 조금 넓은 판이 위를 덮는다)
    s += `<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" rx="5" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    s += seg(x0 + 5, y0 + 9, x0 + 5, y1 - 22, '#fff', 2);
    s += `<rect x="${x0 - 4.5}" y="${y0 - 8}" width="${bw + 9}" height="10" rx="3" fill="#c5cfdb" stroke="${INK}" stroke-width="1.8"/>` + seg(x0 + 2, y0 - 5, x1 - 2, y0 - 5, '#eef2f6', 1.6);
    // 솜(뭉게뭉게한 덩어리): 바깥 테두리를 먼저 그리고 같은 자리에 채움을 한 번 더 얹어 안쪽 선을 지운다
    const puffs = [[-7, 3, 8], [3, 4.5, 8.5], [-2.5, -4.5, 8], [7, -2, 6.5], [-9.5, -3, 5.5]];
    s += puffs.map(c => `<circle cx="${r2(cxC + c[0])}" cy="${r2(cyC + c[1])}" r="${c[2]}" fill="#f7f1d8" stroke="#8a8f7a" stroke-width="1.5"/>`).join('');
    s += puffs.map(c => `<circle cx="${r2(cxC + c[0])}" cy="${r2(cyC + c[1])}" r="${r2(c[2] - 0.75)}" fill="url(#g-l1-cotton)"/>`).join('');
    s += `<path d="M${r2(cxC - 6)},${r2(cyC + 1)} q3,-3 6,0 M${r2(cxC + 1)},${r2(cyC + 5)} q3,-2.5 5.5,0.5" fill="none" stroke="#c9c19a" stroke-width="1.2" stroke-linecap="round"/>`;
    s += pts.map(c => ball(c[0], c[1], r)).join('');
    const name = p.label === false ? '' : esc(p.label || '솜');
    if (name) s += leader(cxC + 1, y1 + 8, cxC + 1, cyC + 9) + `<circle cx="${r2(cxC + 1)}" cy="${r2(cyC + 9)}" r="2" fill="${SUB}"/>` + T(cxC + 1, y1 + 15, name, { size: 14, weight: 700 });
    return svg(W, H, s, '상자와 입자 모형');
  };

  // ═════════════════════════ 4. 접시에 담긴 액체와 입자 ═════════════════════════
  // 접시와 액체 속 입자, 접시 밖의 입자 셋과 화살표를 그린 조각. 접시의 자리와 액체 속 입자의 자리는 mode가 달라도 똑같다.
  //   below가 거짓이면 접시 아래 여백을 두지 않는다(l1_models용)
  const evapPart = (mode, below) => {
    const W = 170, yT = 52, yBo = 100, xL = 22, xR = 148, r = 6, H = below ? 144 : yBo + 8;
    // 액체 속 입자: 공용 부품의 액체 무리(두 겹쯤으로 불규칙하게 쌓인다)에서 자리만 가져온다
    const cl = P.stateCluster({ state: 'liquid', n: 13, r, motion: 0, frame: 'none', size: [xR - xL - 8, 36], seed: 11 });
    const ox = xL + 4, oy = yBo - 3 - cl.h, pts = cl.pts.map(c => [c[0] + ox, c[1] + oy]);
    const ys = Math.min(...pts.map(c => c[1])) - r - 3.5; // 수면
    const a = xL + 2.2, b = xR - 2.2, yb = yBo - 2.2;
    const glass = `M${xL - 2.5},${yT} Q${xL},${yT + 1} ${xL},${yT + 7} L${xL},${yBo - 9} Q${xL},${yBo} ${xL + 9},${yBo} L${xR - 9},${yBo} Q${xR},${yBo} ${xR},${yBo - 9} L${xR},${yT + 7} Q${xR},${yT + 1} ${xR + 2.5},${yT}`;
    let s = `<path d="${glass} Z" fill="#f6fafd"/>`;
    s += `<path d="M${a},${r2(ys)} L${a},${yb - 6} Q${a},${yb} ${a + 6},${yb} L${b - 6},${yb} Q${b},${yb} ${b},${yb - 6} L${b},${r2(ys)} Z" fill="url(#g-c4-water)"/>` + seg(a, ys, b, ys, '#6fa8cf', 1.6);
    s += `<path d="${glass}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${glass}" fill="none" stroke="#eef6fc" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += pts.map(c => ball(c[0], c[1], mode === 'small' ? 3.7 : r)).join('');
    // 접시 밖의 입자 셋: 수면(또는 바닥)의 세 자리에서 곧게 떨어진 곳
    const AR = { w: 2.2, head: 8 };
    if (mode === 'bottom') {
      [[xL + 30, -3], [xL + 66, 2], [xL + 100, -2]].forEach(c => {
        const x = c[0], y = H - 12 + c[1];
        s += arrow(x, yBo + 5, x, y - r - 5, AR) + ball(x, y, r);
      });
    } else {
      // 수면에 드러난 입자 가운데 왼쪽, 가운데, 오른쪽에서 하나씩 고른다
      const top = pts.filter(c => !pts.some(q => q !== c && q[1] < c[1] - r && Math.abs(q[0] - c[0]) < r * 1.6));
      const near = f => top.reduce((m, c) => (Math.abs(c[0] - (a + (b - a) * f)) < Math.abs(m[0] - (a + (b - a) * f)) ? c : m), top[0]);
      [[0.2, -7, 30], [0.52, 6, 13], [0.82, -4, 23]].forEach(q => {
        const src = near(q[0]), x = src[0] + q[1], y = q[2], xs = src[0];
        s += mode === 'down' ? arrow(x, y + r + 5, xs, ys - 3, AR) : arrow(xs, ys - 5, x, y + r + 5, AR);
        s += ball(x, y, r, mode === 'color');
      });
    }
    return { body: s, w: W, h: H };
  };
  // ■ FIG.l1_evap(p) : 접시에 담긴 액체(옆에서 본 모습)와 접시 밖의 입자 셋, 입자가 움직이는 방향의 화살표.
  //   그림 보기 다섯 장을 같은 크기(170 × 144)로 만들고 mode만 바꾼다. 정답 그림('up')과 한 가지씩만 다르다.
  //   mode : 'up'     액체 표면에서 나온 입자가 위쪽 공기 중으로 날아간다(입자의 크기와 색은 그대로)
  //          'small'  'up'과 같지만 액체 속 입자가 작다
  //          'color'  'up'과 같지만 날아간 입자의 색이 다르다
  //          'bottom' 입자가 접시 바닥에서 아래쪽으로 빠져나간다
  //          'down'   'up'과 같은 자리이지만 화살표가 공기 중에서 액체 쪽을 향한다
  //   조심할 것: 화살표의 뜻(입자가 움직이는 방향), 색이 다른 입자의 뜻, 공기 입자를 그리지 않았다는 것은 발문에서 밝힌다.
  //             접시 아래에 받침이나 바닥선을 그리지 않는다('bottom'의 입자가 놓일 자리다).
  //   예) FIG.l1_evap({mode: 'up'})   FIG.l1_evap({mode: 'small'})
  const EVAP_MODES = ['up', 'small', 'color', 'bottom', 'down'];
  FIG.l1_evap = p => {
    p = obj(p);
    const e = evapPart(EVAP_MODES.includes(p.mode) ? p.mode : 'up', true);
    return svg(e.w, e.h, e.body, '접시의 액체와 입자 모형');
  };

  // ═════════════════════════ 5. 입자 모형 두 판 ═════════════════════════
  // ■ FIG.l1_models(p) : 입자의 운동으로 나타나는 두 가지 모습을 나란히 그린다. 현상의 이름은 쓰지 않는다.
  //   'spread' 칸의 가운데에 모여 있던 입자가 사방으로 퍼져 나가는 모습(화살표 여덟)
  //   'fly'    접시에 담긴 액체의 표면에서 입자가 위쪽 공기 중으로 날아가는 모습(l1_evap의 'up'과 같다)
  //   order : 두 판의 차례. 기본 ['spread', 'fly']       tags : 판 아래 이름표. 기본 ['(가)', '(나)']
  //   조심할 것: 화살표의 뜻(입자가 움직이는 방향)은 발문에서 밝힌다. 'fly' 판은 l1_evap의 정답 그림과 같으므로
  //             두 그림을 쓰는 문항은 같은 시험지에 넣지 않는다.
  //   예) FIG.l1_models({})   FIG.l1_models({order: ['fly', 'spread']})
  FIG.l1_models = p => {
    p = obj(p);
    const order = Array.isArray(p.order) && p.order.length === 2 && p.order.every(v => v === 'spread' || v === 'fly') && p.order[0] !== p.order[1] ? p.order : ['spread', 'fly'];
    const tags = (Array.isArray(p.tags) ? p.tags : ['(가)', '(나)']).map(esc);
    const fly = evapPart('up', false), PH = fly.h, r = 6;
    // 퍼져 나가는 판: 네모 칸 가운데의 무리와 바깥쪽 입자 여덟, 가운데에서 바깥으로 향하는 화살표
    const bw = 160, bh = PH - 4, cx = bw / 2, cy = bh / 2 + 2;
    let sp = `<rect x="1" y="3" width="${bw - 2}" height="${bh - 2}" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    [[-6.5, -5.5], [6.5, -6], [-7, 7], [6, 6.5]].forEach(c => { sp += ball(cx + c[0], cy + c[1], r); });
    const rnd = rng(431), rx = 64, ry = bh / 2 - 12;
    for (let i = 0; i < 8; i++) {
      const th = (i * 45 + 8 + (rnd() - 0.5) * 14) * Math.PI / 180, f = 0.9 + rnd() * 0.1, ux = Math.cos(th), uy = Math.sin(th);
      const R = f / Math.hypot(ux / rx, uy / ry); // 타원 위의 자리
      sp += arrow(cx + ux * 20, cy + uy * 20, cx + ux * (R - r - 5), cy + uy * (R - r - 5), { w: 2.2, head: 8 }) + ball(cx + ux * R, cy + uy * R, r);
    }
    const panel = { spread: { body: sp, w: bw }, fly: { body: fly.body, w: fly.w } };
    const gap = 18, A = panel[order[0]], B = panel[order[1]], W = 6 + A.w + gap + B.w + 6;
    let s = move(6, 0, A.body) + move(6 + A.w + gap, 0, B.body);
    if (tags[0]) s += caption(6 + A.w / 2, PH + 14, tags[0]);
    if (tags[1]) s += caption(6 + A.w + gap + B.w / 2, PH + 14, tags[1]);
    return svg(W, PH + (tags[0] || tags[1] ? 28 : 4), s, '입자 모형 두 판');
  };
})(FIG);

/* ====================== 레슨 2 물질의 상태 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 2 물질의 상태 · 레슨 전용 그림. FIG.l2_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l2_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l2_transfer  네모 그릇 여럿을 바닥선 위에 나란히 놓는다(액체가 든 그릇, 기체가 든 그릇, 빈 그릇). 그릇의 크기를 비교하게 하는 그림.
//                    뚜껑이 없는 그릇과, 옮겨 담은 뒤의 액체 모습(낮게 찬 것, 덩어리로 선 것, 한쪽에 붙은 것, 기운 것)도 그린다(2-15)
//   FIG.l2_box       닫힌 네모 그릇 속의 입자(왼쪽 칸에만, 그릇 전체에, 바닥에만)와 가운데 칸막이(2-23)
//
// 색의 약속은 공용 그림과 같다: 액체는 옅은 하늘색 한 가지, 기체를 나타내는 점은 입자와 같은 회청색 한 가지다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, caption, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { textWidth: (t, z) => FIG.parts.textWidth(t, z), stateCluster: o => FIG.parts.stateCluster(o) };

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  // 씨앗 있는 난수(같은 씨앗이면 늘 같은 수열)
  const rng = seed => { let a = (Math.round(seed) >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // 네모 그릇 하나. iw, ih는 안쪽(내용물이 들어가는 자리)의 폭과 높이다. 왼쪽 위가 원점이고 {body, w, h}를 돌려준다.
  //   content : 'liquid' 액체(form이 없으면 가득 든 모습) | 'gas' 그릇 전체에 고르게 흩어진 점 | 'empty' 빈 그릇
  //   o.lid   : false면 뚜껑이 없는 그릇(기본은 뚜껑 있음)
  //   o.form  : 액체가 가득 차지 않은 모습(content가 'liquid'일 때만). 넷 가운데 하나를 준다
  //             {level: 0~1} 바닥부터 평평하게 찬 높이(안쪽 높이에 대한 비)
  //             {block: [폭, 높이]} 퍼지지 않고 바닥 가운데에 덩어리로 서 있는 모습(px)
  //             {lump: [폭, 높이]} 왼쪽 벽에 붙은 둥근 덩어리(px. 차지한 넓이는 폭 × 높이의 3분의 2)
  //             {tilt: [왼쪽 높이, 오른쪽 높이]} 윗면이 기운 모습(px)
  const WALL = 4, LID = 9, OPEN = 3, WATER = 'url(#g-c4-water)', EDGE = '#6fa8cf';
  function jar(iw, ih, content, seed, o) {
    o = obj(o);
    const lid = o.lid !== false, top = lid ? LID : OPEN;
    const w = iw + 2 * WALL, h = top + ih + WALL, x0 = WALL, y0 = top, x1 = WALL + iw, y1 = top + ih;
    const f = content === 'liquid' ? obj(o.form) : {};
    const part = typeof f.level === 'number' || Array.isArray(f.block) || Array.isArray(f.lump) || Array.isArray(f.tilt); // 가득 차지 않은 액체
    const inner = `M${x0},${y0} L${x0},${r2(y1 - 6)} Q${x0},${y1} ${r2(x0 + 6)},${y1} L${r2(x1 - 6)},${y1} Q${x1},${y1} ${x1},${r2(y1 - 6)} L${x1},${y0} Z`;
    let s = `<path d="${inner}" fill="${content === 'liquid' && !part ? WATER : '#f8fafc'}"/>`;
    if (content === 'gas') {
      // 점은 가로세로로 고르게 나눈 칸마다 하나씩, 칸 안에서 조금씩 흐트러뜨려 놓는다(그릇 전체에 고르게 퍼진 모습)
      const rnd = rng(seed || 7), cols = Math.max(3, Math.round(iw / 15)), rows = Math.max(3, Math.round(ih / 15)), dx = (iw - 8) / cols, dy = (ih - 8) / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = x0 + 4 + dx * (i + 0.5) + (rnd() - 0.5) * dx * 0.5, y = y0 + 4 + dy * (j + 0.5) + (rnd() - 0.5) * dy * 0.5;
        s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.5" fill="#8494a9" stroke="#526177" stroke-width="0.9"/>`;
      }
    }
    let shineTo = y1 - 12; // 왼쪽 벽 안쪽의 흰 빛줄이 내려오는 곳(액체 위에서 멈춘다)
    if (part) {
      const edge = d => `<path d="${d}" fill="none" stroke="${EDGE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      const q = (a, b) => Math.min(6, Math.max(0.5, a), Math.max(0.5, b)); // 바닥 모서리의 둥글기(액체가 얕으면 줄인다)
      if (typeof f.level === 'number') {
        const d = clamp(f.level, 0, 1) * ih, yL = y1 - d, c = q(d, d);
        if (d > 0.5) s += `<path d="M${x0},${r2(yL)} L${x0},${r2(y1 - c)} Q${x0},${y1} ${r2(x0 + c)},${y1} L${r2(x1 - c)},${y1} Q${x1},${y1} ${x1},${r2(y1 - c)} L${x1},${r2(yL)} Z" fill="${WATER}"/>` + seg(x0, yL, x1, yL, EDGE, 1.6);
        shineTo = Math.min(shineTo, yL - 5);
      } else if (Array.isArray(f.block)) {
        const bw = clamp(num(f.block[0], iw / 3), 6, iw - 8), bh = clamp(num(f.block[1], ih / 2), 4, ih - 1), xa = x0 + (iw - bw) / 2, yT = y1 - bh;
        s += `<rect x="${r2(xa)}" y="${r2(yT)}" width="${r2(bw)}" height="${r2(bh)}" fill="${WATER}"/>` + edge(`M${r2(xa)},${y1} L${r2(xa)},${r2(yT)} L${r2(xa + bw)},${r2(yT)} L${r2(xa + bw)},${y1}`);
      } else if (Array.isArray(f.lump)) {
        const lw = clamp(num(f.lump[0], iw / 2), 8, iw - 4), lh = clamp(num(f.lump[1], ih / 2), 6, ih - 1), yT = y1 - lh;
        s += `<path d="M${x0},${r2(yT)} Q${r2(x0 + lw)},${r2(yT)} ${r2(x0 + lw)},${y1} L${r2(x0 + 6)},${y1} Q${x0},${y1} ${x0},${r2(y1 - 6)} Z" fill="${WATER}"/>` + edge(`M${x0},${r2(yT)} Q${r2(x0 + lw)},${r2(yT)} ${r2(x0 + lw)},${y1}`);
        shineTo = Math.min(shineTo, yT - 5);
      } else {
        const hL = clamp(num(f.tilt[0], ih / 2), 0, ih - 1), hR = clamp(num(f.tilt[1], 0), 0, ih - 1), cL = q(hL, hL), cR = q(hR, hR);
        s += `<path d="M${x0},${r2(y1 - hL)} L${x1},${r2(y1 - hR)} L${x1},${r2(y1 - cR)} Q${x1},${y1} ${r2(x1 - cR)},${y1} L${r2(x0 + cL)},${y1} Q${x0},${y1} ${x0},${r2(y1 - cL)} Z" fill="${WATER}"/>` + seg(x0, y1 - hL, x1, y1 - hR, EDGE, 1.6);
        shineTo = Math.min(shineTo, y1 - hL - 5);
      }
    }
    // 유리: 굵은 먹선 위에 옅은 선을 겹쳐 두 줄 테두리(유리 두께)로 보이게 한다
    const g = `M${r2(WALL / 2)},${y0} L${r2(WALL / 2)},${r2(h - 8)} Q${r2(WALL / 2)},${r2(h - WALL / 2)} ${r2(WALL / 2 + 6)},${r2(h - WALL / 2)} L${r2(w - WALL / 2 - 6)},${r2(h - WALL / 2)} Q${r2(w - WALL / 2)},${r2(h - WALL / 2)} ${r2(w - WALL / 2)},${r2(h - 8)} L${r2(w - WALL / 2)},${y0}`;
    s += `<path d="${g}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${g}" fill="none" stroke="#eef6fc" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (content !== 'liquid') s += seg(WALL + 4, y0 + 8, WALL + 4, y1 - 12, '#fff', 2);
    else if (part && shineTo > y0 + 14) s += seg(WALL + 4, y0 + 8, WALL + 4, shineTo, '#fff', 2);
    // 뚜껑(그릇보다 조금 넓은 납작한 판)
    if (lid) s += `<rect x="-3" y="1" width="${r2(w + 6)}" height="${LID}" rx="3" fill="#9aa6b6" stroke="${INK}" stroke-width="1.8"/>` + seg(4, 4.2, w - 4, 4.2, '#cfd6df', 1.4);
    return { body: s, w, h };
  }

  // ═════════════════════════ 1. 크기가 다른 네모 그릇 ═════════════════════════
  // ■ FIG.l2_transfer(p) : 네모 그릇을 바닥선 위에 왼쪽부터 나란히 놓는다. 그릇마다 안쪽 크기와 내용물을 준다.
  //   items : [{tag('(가)'), size([안쪽 폭, 안쪽 높이]), content('liquid' | 'gas' | 'empty'), lid(false면 뚜껑 없음), form(가득 차지 않은 액체의 모습, 위의 jar 설명)}]  4개까지
  //   gaps  : 이웃한 그릇 사이의 간격(px). 수 하나면 모두 같게, 배열이면 사이마다. 기본 26
  //   seed  : 기체를 나타내는 점의 흐트러짐(기본 7)
  //   w, h  : 캔버스 크기를 고정한다(그림 보기 다섯 장의 크기 맞추기, 발문 그림과 그림 보기의 배율 맞추기). 내용물은 가운데에 놓인다
  //   조심할 것: form을 주지 않은 액체는 그릇에 가득 찬 모습이다. form의 넓이(부피)가 처음 그릇의 액체와 같은지는 인자를 주는 사람이 셈한다.
  //             그릇의 크기가 문항의 조건이므로 크기를 숫자나 글로 쓰지 않는다. 내용물의 이름은 발문에서 밝힌다.
  //   예) FIG.l2_transfer({gaps: [24, 44], items: [{tag: '(가)', size: [68, 72], content: 'liquid'}, {tag: '(나)', size: [68, 72], content: 'gas'}, {tag: '(다)', size: [118, 88], content: 'empty'}]})
  //       FIG.l2_transfer({w: 170, h: 84, items: [{size: [132, 60], lid: false, content: 'liquid', form: {level: 0.37}}]})
  FIG.l2_transfer = p => {
    p = obj(p);
    let list = (Array.isArray(p.items) ? p.items : []).filter(q => q && typeof q === 'object').slice(0, 4);
    if (!list.length) list = [{ tag: '(가)', size: [68, 72], content: 'liquid' }, { tag: '(나)', size: [68, 72], content: 'gas' }, { tag: '(다)', size: [118, 88], content: 'empty' }];
    const seed = Math.round(num(p.seed, 7));
    const jars = list.map((q, i) => {
      const sz = Array.isArray(q.size) ? q.size : [];
      return jar(clamp(num(sz[0], 60), 30, 150), clamp(num(sz[1], 64), 30, 150), ['liquid', 'gas', 'empty'].includes(q.content) ? q.content : 'empty', seed + i * 13, { lid: q.lid, form: q.form });
    });
    const tags = list.map(q => esc(q.tag)), anyTag = tags.some(Boolean);
    const gapOf = i => clamp(Array.isArray(p.gaps) ? num(p.gaps[i], 26) : num(p.gaps, 26), 8, 90);
    const maxH = Math.max(...jars.map(j => j.h)), base = 6 + maxH;
    let x = 14, s = '';
    const xs = jars.map((j, i) => { const at = x; x += j.w + (i < jars.length - 1 ? gapOf(i) : 0); return at; });
    const W = Math.ceil(x + 14), H = Math.ceil(base + (anyTag ? 27 : 6));
    s += seg(4, base + 0.5, W - 4, base + 0.5, '#b9c3d0', 2);
    jars.forEach((j, i) => {
      s += move(xs[i], base - j.h, j.body);
      if (tags[i]) s += caption(xs[i] + j.w / 2, base + 16, tags[i]);
    });
    const label = list.every(q => q.lid !== false) ? '뚜껑이 있는 그릇' : '그릇';
    const fw = num(p.w, 0), fh = num(p.h, 0);
    if (!(fw > 0) && !(fh > 0)) return svg(W, H, s, label);
    const CW = fw > 0 ? clamp(Math.round(fw), W, 380) : W, CH = fh > 0 ? clamp(Math.round(fh), H, 280) : H;
    return svg(CW, CH, move((CW - W) / 2, (CH - H) / 2, s), label);
  };

  // ═════════════════════════ 2. 닫힌 네모 그릇 속의 입자와 칸막이 ═════════════════════════
  // ■ FIG.l2_box(p) : 닫힌 네모 그릇 하나와 그 속의 입자. 입자는 움직임 표시 없이 그린다(수를 셀 수 있게).
  //   size  : [그릇의 폭, 높이]. 기본 [160, 112]
  //   n     : 입자 수(기본 8)   r : 입자 반지름(기본 6.5)
  //   where : 'left' 왼쪽 절반에만 흩어져 있다 | 'all' 그릇 전체에 고르게 흩어져 있다 | 'bottom' 바닥에만 흐트러져 깔려 있다. 기본 'all'
  //   wall  : true면 그릇 한가운데에 위로 뽑을 수 있는 칸막이를 그린다(손잡이가 그릇 위로 나온다)
  //   seed  : 입자 자리의 난수 씨앗(기본 7). 같은 where, n, r, seed면 자리도 같다
  //   w, h  : 캔버스 크기를 고정한다(그릇은 가운데에 놓인다)
  //   조심할 것: 같은 물질의 앞뒤 모습은 n과 r을 같게 준다(다르게 주는 것은 오답 그림뿐이다). 발문 그림과 그림 보기는 size를 같게 준다.
  //   예) FIG.l2_box({w: 350, h: 134, wall: true, where: 'left', n: 8})   FIG.l2_box({w: 170, h: 124, where: 'all', n: 8})
  FIG.l2_box = p => {
    p = obj(p);
    const sz = Array.isArray(p.size) ? p.size : [], bw = clamp(num(sz[0], 160), 80, 360), bh = clamp(num(sz[1], 112), 60, 240);
    const n = clamp(Math.round(num(p.n, 8)), 1, 40), r = clamp(num(p.r, 6.5), 3, 14), seed = Math.round(num(p.seed, 7));
    const where = ['left', 'all', 'bottom'].includes(p.where) ? p.where : 'all', wall = p.wall === true, pad = 6;
    const base = { n, r, motion: 0, frame: 'none', seed };
    const c = where === 'left' ? P.stateCluster(Object.assign({ state: 'gas', size: [bw / 2 - pad - 5, bh - 2 * pad] }, base))
      : where === 'bottom' ? P.stateCluster(Object.assign({ state: 'liquid', spacing: 1.3, size: [bw - 2 * pad, bh - 2 * pad] }, base))
        : P.stateCluster(Object.assign({ state: 'gas', size: [bw - 2 * pad, bh - 2 * pad] }, base));
    const top = wall ? 16 : 5, W = bw + 10, H = top + bh + 6;
    let s = `<rect x="5" y="${top}" width="${bw}" height="${bh}" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="2.4"/>` + move(5 + pad, top + pad, c.body);
    if (wall) {
      const cx = 5 + bw / 2;
      s += `<rect x="${r2(cx - 2.6)}" y="${top - 8}" width="5.2" height="${bh + 7}" rx="1.5" fill="#9aa6b6" stroke="${INK}" stroke-width="1.6"/>` +
        `<rect x="${r2(cx - 10)}" y="${top - 14}" width="20" height="7" rx="3" fill="#9aa6b6" stroke="${INK}" stroke-width="1.6"/>`;
    }
    const fw = num(p.w, 0), fh = num(p.h, 0);
    if (!(fw > 0) && !(fh > 0)) return svg(W, H, s, '닫힌 그릇 속의 입자');
    const CW = fw > 0 ? clamp(Math.round(fw), W, 380) : W, CH = fh > 0 ? clamp(Math.round(fh), H, 280) : H;
    return svg(CW, CH, move((CW - W) / 2, (CH - H) / 2, s), '닫힌 그릇 속의 입자');
  };
})(FIG);

/* ====================== 레슨 3 물질의 상태 변화 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 3 물질의 상태 변화 · 레슨 전용 그림. FIG.l3_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l3_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l3_watchglass  물이 든 비커 위에 얼음을 담은 시계 접시를 얹은 모습(접시 아랫면의 물방울, 접시 위의 얼음, 비커 속 물에 기호를 붙인다)
//   FIG.l3_arrowmap    고체, 액체, 기체 세 칸과 고른 화살표 하나나 둘(그림 보기용, 어떤 화살표를 고르든 캔버스 크기가 같다)
//
// 비커는 figs/common.js의 FIG.parts.beaker를 그대로 쓴다(유리 두께, 눈금, 액체 색이 공용 그림과 같다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, leader, badge, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { beaker: o => FIG.parts.beaker(o), textWidth: (t, z) => FIG.parts.textWidth(t, z) };

  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2" fill="${SUB}"/>`;

  K.addDefs('<linearGradient id="g-l3-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d3e8f6"/></linearGradient>');

  // ═════════════════════════ 1. 비커 위에 얹은 시계 접시 ═════════════════════════
  // ■ FIG.l3_watchglass(p) : 물이 든 비커 위에 얼음 조각을 담은 시계 접시를 얹은 모습. 시계 접시의 아랫면(비커 안쪽)에 물방울이 맺혀 있다.
  //   기호 셋을 지시선으로 붙인다. 김이나 수증기, 화살표, 온도를 알려 주는 색은 그리지 않는다(물이 뜨겁다는 것은 발문이 말한다).
  //   drop  : 시계 접시 아랫면에 맺힌 물방울에 붙이는 기호(기본 'A')
  //   ice   : 시계 접시 위의 얼음에 붙이는 기호(기본 'B')
  //   water : 비커 속 물에 붙이는 기호(기본 'C')        기호에 ''를 주면 그 기호와 지시선을 그리지 않는다
  //   dish  : 시계 접시의 이름표(기본 '시계 접시', ''면 쓰지 않는다)
  //   drops : false면 물방울을 그리지 않는다(올려놓은 직후의 모습)
  //   조심할 것: 기호의 글은 한 글자로 쓴다(동그란 배지). 상태나 상태 변화의 이름을 이름표로 쓰지 않는다.
  //   예) FIG.l3_watchglass({})   FIG.l3_watchglass({drop: '(가)', ice: '(나)', water: '(다)'})
  FIG.l3_watchglass = p => {
    p = obj(p);
    const lab = (v, d) => (v === undefined ? d : esc(v));
    const tDrop = lab(p.drop, 'A'), tIce = lab(p.ice, 'B'), tWater = lab(p.water, 'C'), tDish = lab(p.dish, '시계 접시');
    const W = 304, H = 222, cx = 152;
    const bk = P.beaker({ w: 132, h: 124, fill: 0.5 }), bx = cx - bk.w / 2, by = H - 8 - bk.h;
    // 시계 접시: 가운데 선이 포물선인 휜 유리(두께 6.5). 접시의 아랫면이 비커의 입 양쪽 끝에 닿게 높이를 맞춘다.
    const hw = 92, sag = 24, th = 6.5, rimDx = bk.w / 2 - 1.5;
    const yTip = by - th / 2 - sag * (1 - (rimDx / hw) * (rimDx / hw));
    const yc = dx => yTip + sag * (1 - (dx / hw) * (dx / hw)), yLow = yTip + sag;
    const curve = `M${r2(cx - hw)},${r2(yTip)} Q${cx},${r2(yTip + 2 * sag)} ${r2(cx + hw)},${r2(yTip)}`;
    let s = seg(30, H - 7.5, W - 30, H - 7.5, '#b9c3d0', 2) + move(bx, by, bk.body);
    // 접시 안에 고인 물(얼음이 녹은 물)과 얼음 조각
    const pd = 5, pw = hw * Math.sqrt(pd / sag), yP = yLow - th / 2 - pd;
    s += `<path d="M${r2(cx - pw)},${r2(yP)} L${r2(cx + pw)},${r2(yP)} L${r2(cx + pw)},${r2(yLow - pd)} Q${cx},${r2(yLow + pd)} ${r2(cx - pw)},${r2(yLow - pd)} Z" fill="url(#g-c4-water)"/>` + seg(cx - pw + 1, yP, cx + pw - 1, yP, '#6fa8cf', 1.5);
    const cube = (x, y, z, rot) => `<g transform="rotate(${rot} ${r2(x)} ${r2(y)})"><rect x="${r2(x - z / 2)}" y="${r2(y - z / 2)}" width="${z}" height="${z}" rx="3.5" fill="url(#g-l3-ice)" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M${r2(x - z / 2 + 4)},${r2(y - z / 2 + 8.5)} L${r2(x - z / 2 + 4)},${r2(y - z / 2 + 4)} L${r2(x - z / 2 + 8.5)},${r2(y - z / 2 + 4)}" fill="none" stroke="#9fc4de" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const top = [cx - 2, yP - 26.5];
    s += cube(cx - 17, yP - 7.5, 21, -9) + cube(cx + 13, yP - 7, 22, 8) + cube(top[0], top[1], 19, 5);
    // 접시의 유리(굵은 먹선 위에 옅은 선을 겹쳐 두께가 보이게)
    s += `<path d="${curve}" fill="none" stroke="${INK}" stroke-width="${th}" stroke-linecap="round"/><path d="${curve}" fill="none" stroke="#eef6fc" stroke-width="${th - 3.8}" stroke-linecap="round"/>`;
    // 접시 아랫면에 매달린 물방울(비커 안쪽에만)
    const drops = [[-45, 3.6, 7.5], [-27, 4.2, 9.5], [-9, 3.4, 7], [10, 4.3, 10], [29, 3.6, 8], [46, 3.2, 6.5]];
    const yU = dx => yc(dx) + th / 2 - 0.8;
    if (p.drops !== false) drops.forEach(([dx, a, h]) => {
      const x = cx + dx, y = yU(dx);
      s += `<path d="M${r2(x - a)},${r2(y)} C${r2(x - a * 1.15)},${r2(y + h * 1.25)} ${r2(x + a * 1.15)},${r2(y + h * 1.25)} ${r2(x + a)},${r2(y)} Z" fill="#cfe6f6" stroke="#4f89b5" stroke-width="1.3" stroke-linejoin="round"/>`;
    });
    // 기호와 이름표(그림 바깥 여백에 두고 지시선으로 잇는다)
    if (tDrop && p.drops !== false) { const d = drops[1], tx = cx + d[0], ty = yU(d[0]) + d[2] * 0.5, lx = 30, ly = by + 46; s += leader(lx + 10, ly - 3, tx, ty) + dot(tx, ty) + badge(lx, ly, tDrop); }
    if (tIce) { const lx = W - 44, ly = 26; s += leader(lx - 10, ly + 4, top[0] + 3, top[1] - 1) + dot(top[0] + 3, top[1] - 1) + badge(lx, ly, tIce); }
    if (tWater) { const tx = cx + 26, ty = by + 88.8, lx = W - 30; s += leader(lx - 11, ty, tx, ty) + dot(tx, ty) + badge(lx, ty, tWater); } // 높이 88.8은 비커 눈금 두 줄(78.4, 99.2)의 한가운데
    if (tDish) { const tx = cx - 76, ty = yc(-76) - 1, lx = 44, ly = 26; s += leader(lx + 12, ly + 10, tx, ty) + T(lx, ly, tDish, { size: 14, weight: 700 }); }
    return svg(W, H, s, '비커 위에 얹은 시계 접시');
  };

  // ═════════════════════════ 2. 세 상태 칸과 고른 화살표(그림 보기용) ═════════════════════════
  // ■ FIG.l3_arrowmap(p) : 고체, 액체, 기체 세 칸을 가로 한 줄로 놓고, 고른 화살표만 그린다(화살표 하나나 둘짜리 그림 보기).
  //   공용 phasemap은 큰 화살표를 빼면 캔버스 높이가 달라져 그림 보기 다섯 장의 크기를 맞출 수 없다. 이 그림은 어떤 화살표를 고르든
  //   캔버스 크기가 같다(폭 300, 높이는 top과 bot으로만 정해진다). 칸의 크기와 자리, 화살표의 색과 굵기는 늘 같다.
  //   arrows   : {melt, freeze, vapor, condense, sub, dep} 가운데 그릴 화살표만 적는다. 값이 글자 하나('1', 'A')면 기호 배지로, 두 글자 이상('먼저', '나중')이면
  //              굵은 글자로 붙인다. ''나 null이면 화살표만 그린다. false면 그리지 않는다. 이웃한 칸 사이에는 한글 두 글자까지 들어간다.
  //              (melt 고체→액체, freeze 액체→고체, vapor 액체→기체, condense 기체→액체, sub 고체→기체, dep 기체→고체)
  //   order    : 세 칸의 차례(기본 ['solid', 'liquid', 'gas'])
  //   top, bot : false면 위쪽(아래쪽) 큰 화살표가 지나갈 자리를 두지 않는다. 다섯 장에 같은 값을 준다(기본 true)
  //   이웃한 칸 사이의 화살표는 오른쪽으로 가는 것이 위, 왼쪽으로 가는 것이 아래다. 그림에 화살표가 하나뿐이고 기호가 없으면 칸의 가운데 높이에 그린다.
  //   양 끝 칸 사이의 화살표는 첫 칸에서 끝 칸으로 가는 것이 위로, 끝 칸에서 첫 칸으로 가는 것이 아래로 돌아간다(공용 phasemap과 같다).
  //   조심할 것: 화살표에 상태 변화의 이름을 쓰지 않는다. top이나 bot을 false로 주고 그쪽 큰 화살표를 그리면 잘린다.
  //   예) FIG.l3_arrowmap({top: false, arrows: {freeze: ''}})   FIG.l3_arrowmap({arrows: {melt: '먼저', freeze: '나중'}})
  const PH = ['solid', 'liquid', 'gas'], PHNAME = { solid: '고체', liquid: '액체', gas: '기체' };
  const PHKEY = { 'solid>liquid': 'melt', 'liquid>solid': 'freeze', 'liquid>gas': 'vapor', 'gas>liquid': 'condense', 'solid>gas': 'sub', 'gas>solid': 'dep' };
  FIG.l3_arrowmap = p => {
    p = obj(p);
    const order = [...new Set((Array.isArray(p.order) ? p.order : []).filter(st => PH.includes(st)))];
    PH.forEach(st => { if (!order.includes(st)) order.push(st); });
    const A = obj(p.arrows);
    const has = k => Object.prototype.hasOwnProperty.call(A, k) && A[k] !== false;
    const tag = k => esc(A[k]);
    const isSym = t => [...t].length === 1;
    const put = (x, y, t) => (isSym(t) ? badge(x, y, t) : T(x, y, t, { size: 14, weight: 700 }));
    const key = (i, j) => PHKEY[order[i] + '>' + order[j]];
    const W = 300, bw = 64, bh = 52, gap = (W - 16 - 3 * bw) / 2, bandT = p.top === false ? 12 : 32, bandB = p.bot === false ? 12 : 32;
    const y0 = bandT, yM = y0 + bh / 2, H = y0 + bh + bandB, xs = [0, 1, 2].map(i => 8 + i * (bw + gap)), cx = xs.map(x => x + bw / 2);
    const AW = { w: 2.2, head: 9 };
    const drawn = Object.values(PHKEY).filter(has), lone = drawn.length === 1 && !tag(drawn[0]);
    let s = '';
    order.forEach((st, i) => { s += K.box(xs[i], y0, bw, bh, { fill: '#f8fafc' }) + T(cx[i], yM, PHNAME[st], { size: 15, weight: 700, halo: false }); });
    // 이웃한 칸 사이(위는 오른쪽으로, 아래는 왼쪽으로)
    [0, 1].forEach(i => {
      const xa = xs[i] + bw + 5, xb = xs[i + 1] - 5, xm = (xa + xb) / 2, up = key(i, i + 1), dn = key(i + 1, i), off = lone ? 0 : 10;
      if (has(up)) { s += K.arrow(xa, yM - off, xb, yM - off, AW); if (tag(up)) s += put(xm, yM - off - (isSym(tag(up)) ? 16 : 14), tag(up)); }
      if (has(dn)) { s += K.arrow(xb, yM + off, xa, yM + off, AW); if (tag(dn)) s += put(xm, yM + off + (isSym(tag(dn)) ? 16 : 14), tag(dn)); }
    });
    // 양 끝 칸 사이의 큰 화살표. 기호가 놓이는 자리는 선을 비운다.
    const pth = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const big = (ya, yb, from, to, t) => { // ya: 칸에 닿는 높이, yb: 가로선의 높이
      const sg = Math.sign(ya - yb), q = 7 * sg, xm = (cx[0] + cx[2]) / 2, dir = Math.sign(to - from), hw = !t ? 0 : isSym(t) ? 16 : P.textWidth(t, 14) / 2 + 6;
      s += pth(`M${r2(from)},${r2(ya - sg * 3)} L${r2(from)},${r2(yb + q)} Q${r2(from)},${r2(yb)} ${r2(from + dir * 7)},${r2(yb)} L${r2(xm - dir * hw)},${r2(yb)}`);
      s += pth(`M${r2(xm + dir * hw)},${r2(yb)} L${r2(to - dir * 7)},${r2(yb)} Q${r2(to)},${r2(yb)} ${r2(to)},${r2(yb + q)}`);
      s += K.arrow(to, yb + q, to, ya - sg * 3, AW);
      if (t) s += put(xm, yb, t);
    };
    if (has(key(0, 2))) big(y0, y0 - 19, cx[0], cx[2], tag(key(0, 2)));
    if (has(key(2, 0))) big(y0 + bh, y0 + bh + 19, cx[2], cx[0], tag(key(2, 0)));
    return svg(W, H, s, '세 칸과 화살표');
  };
})(FIG);

/* ====================== 레슨 4 상태 변화와 입자 배열 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 4 상태 변화와 입자 배열 · 레슨 전용 그림. FIG.l4_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l4_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l4_balloon     입구에 풍선을 씌운 유리병의 두 모습. 기본은 처음(액체가 조금, 늘어진 풍선)과 물이 든 그릇에 담근 뒤(부푼 풍선).
//                      first, second 인자로 풍선의 크기, 병 속 내용물(액체, 덩어리, 없음), 그릇(물, 얼음, 없음)을 바꾼다.
//   FIG.l4_bottle      높이 표시선이 있는 뚜껑 닫은 유리병 하나(내용물의 높이, 굳은 것인지, 떠 있는지). 그림 보기용(폭 170)과 발문용.
//   FIG.l4_bag         입구를 묶은 비닐 주머니의 두 모습(바닥에 놓인 납작한 주머니, 물이 든 그릇에 담긴 부푼 주머니).
//   FIG.l4_weigh       전자저울 위의 뚜껑 닫은 병 둘. FIG.scale과 같은 모습에 병 겉면의 물방울(dew)을 그릴 수 있다.
//   FIG.l4_weighmodel  전자저울 위의 뚜껑 닫은 병 둘(위)과 입자 모형 둘(아래)을 한 그림에.
//
// 설계표의 l4_bottle(저울 위의 뚜껑 닫은 병과 높이 표시선)은 시범 04에서 공용 그림 FIG.scale로 그렸다. 여기의 FIG.l4_bottle은 저울 없이 병만 크게 그린다.
// 물이 든 그릇은 figs/common.js의 FIG.parts.beaker를 쓴다(액체 색이 공용 그림과 같다. 물이 따뜻하다는 것은 이름표로만 알린다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, leader, caption, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = {
    beaker: o => FIG.parts.beaker(o), textWidth: (t, z) => FIG.parts.textWidth(t, z),
    bottle: o => FIG.parts.bottle(o), balance: o => FIG.parts.balance(o), stateCluster: o => FIG.parts.stateCluster(o),
  };

  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2" fill="${SUB}"/>`;
  const pts = list => list.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ');

  K.addDefs('<radialGradient id="g-l4-balloon" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#e3f4e8"/><stop offset="1" stop-color="#8fcda6"/></radialGradient>');
  K.addDefs('<linearGradient id="g-l4-lump" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l4-bag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfdff"/><stop offset="1" stop-color="#dfeaf4"/></linearGradient>');

  // 목이 있는 유리병(삼각 플라스크가 아닌 곧은 병). 병 입구의 가운데 위 끝이 (0, 0)이고 바닥은 y = BH.
  const BH = 96, BW = 31, NW = 11; // 병의 높이, 몸통의 반폭, 목의 반폭
  const glassD = `M${-NW},0 L${-NW},19 C${-NW},31 ${-BW},27 ${-BW},42 L${-BW},${BH - 10} Q${-BW},${BH - 2} ${-BW + 8},${BH - 2} L${BW - 8},${BH - 2} Q${BW},${BH - 2} ${BW},${BH - 10} L${BW},42 C${BW},27 ${NW},31 ${NW},19 L${NW},0`;
  // 병 바닥에 놓인 흰 덩어리(k는 크기 배율). 모서리가 진 조각으로 그린다.
  const lumpAt = (yB, k) => {
    const q = list => list.map(c => [c[0] * k, yB + c[1] * k]);
    return `<polygon points="${pts(q([[-15, 0], [-17, -8], [-9, -15], [4, -17], [14, -12], [17, -4], [15, 0]]))}" fill="url(#g-l4-lump)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<polyline points="${pts(q([[-9, -15], [-3, -7], [-15, 0]]))}" fill="none" stroke="#9aa8b8" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<polyline points="${pts(q([[-3, -7], [14, -12]]))}" fill="none" stroke="#9aa8b8" stroke-width="1.1"/>`;
  };
  const bottle = (liquid, lump) => { // liquid: 바닥에 고인 액체의 깊이(px, 0이면 없다). lump: 바닥에 놓인 덩어리의 크기 배율(없으면 그리지 않는다)
    const xi = BW - 2.8, yB = BH - 4.4;
    let s = `<path d="${glassD} Z" fill="#f6fafd"/>`;
    if (liquid > 0) s += `<path d="M${-xi},${yB - liquid} L${-xi},${yB - 5} Q${-xi},${yB} ${-xi + 6},${yB} L${xi - 6},${yB} Q${xi},${yB} ${xi},${yB - 5} L${xi},${yB - liquid} Z" fill="url(#g-c4-water)"/>` + seg(-xi, yB - liquid, xi, yB - liquid, '#6fa8cf', 1.6);
    if (lump > 0) s += lumpAt(yB - 0.8, lump);
    return s + `<path d="${glassD}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${glassD}" fill="none" stroke="#eef6fc" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>` +
      seg(-BW + 6.4, 47, -BW + 6.4, BH - 20, '#fff', 2);
  };
  // 병 입구에 씌운 풍선. big이 false면 바람이 빠져 옆으로 늘어진 모습, true면 크게 부푼 모습. 입구를 감싼 부분과 말린 끝은 두 모습이 같다.
  const balloon = big => {
    const fill = 'url(#g-l4-balloon)', st = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
    const body = big
      ? `<path d="M-12.5,-1 C-15,-15 -46,-30 -46,-60 C-46,-87 -25,-104 0,-104 C25,-104 46,-87 46,-60 C46,-30 15,-15 12.5,-1 Z" fill="${fill}" ${st}/>` +
        `<path d="M-30,-70 C-29,-82 -21,-91 -10,-94" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`
      : `<path d="M-12.5,-1 C-14,-11 -6,-17 5,-15 C18,-12.5 30,-5 37,8 C44,20 44,35 33,37.5 C23,39.5 16.5,31 18.5,22 C19.5,15 16.5,6 12.5,0 Z" fill="${fill}" ${st}/>` +
        `<path d="M1,-9.5 C12,-8.5 22,-2.5 29,8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M22,13 C24.5,17 24.5,21 23,25" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>` +
        `<path d="M28,11.5 C31,16 31.5,20 30.5,24" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`;
    // 입구를 감싼 부분과 말린 끝
    return body + `<rect x="-13.2" y="-2" width="26.4" height="12.5" rx="2" fill="#a9d9b9" ${st}/><rect x="-15" y="9" width="30" height="5.4" rx="2.7" fill="#8fcda6" stroke="${INK}" stroke-width="1.8"/>`;
  };
  // 그릇 속의 얼음 조각들(그릇의 왼쪽 위가 원점, 폭 124 × 높이 76 그릇에 맞춘 자리). 가운데(병이 놓이는 곳)는 비워 둔다.
  const ICE = [[12, 62, 0], [24, 63, 1], [16, 51, 2], [27, 52, 0], [11, 40, 1], [22, 40, 2], [17, 29, 0], [28, 30, 1],
    [100, 63, 1], [112, 62, 2], [97, 52, 0], [108, 51, 1], [102, 40, 2], [113, 40, 0], [96, 30, 1], [107, 29, 2]];
  const ICE_FRONT = [[34, 65, 2], [90, 65, 0]];
  const iceShape = [[[-5.5, -4], [3.5, -5.5], [6, 1.5], [1.5, 5.5], [-5, 4]], [[-4.5, -5.5], [5, -3.5], [5.5, 3.5], [-2, 5.5], [-6, 0.5]], [[-6, -2], [-1, -5.5], [5.5, -3], [4.5, 4.5], [-3.5, 5]]];
  const iceBits = list => list.map(([x, y, k]) => `<polygon points="${pts(iceShape[k].map(c => [x + c[0], y + c[1]]))}" fill="#f4f9fd" stroke="#7f95ac" stroke-width="1.3" stroke-linejoin="round"/>` +
    seg(x - 2.5, y - 1.5, x + 1, y - 2.5, '#fff', 1.4)).join('');

  // ═════════════════════════ 1. 입구에 풍선을 씌운 유리병의 두 모습 ═════════════════════════
  // ■ FIG.l4_balloon(p) : 왼쪽은 바닥에 액체가 조금 든 유리병의 입구에 풍선을 씌운 처음 모습(풍선이 늘어져 있다),
  //   오른쪽은 같은 병을 물이 든 그릇에 담근 뒤의 모습(병 속 액체가 보이지 않고 풍선이 크게 부풀어 있다). 입자와 화살표는 그리지 않는다.
  //   tags   : 두 판 아래의 이름(기본 ['처음', '따뜻한 물에 담근 뒤'])
  //   liquid : 처음 모습에서 병 속 내용물의 이름표(기본 '액체 A', ''면 쓰지 않는다)
  //   bath   : 그릇 속에 든 것의 이름표(기본은 쓰지 않는다. 판 이름 '따뜻한 물에 담근 뒤'가 알려 준다. '물'처럼 주면 그릇 왼쪽 위에 쓴다)
  //   balloon: 풍선의 이름표(기본 '풍선', ''면 쓰지 않는다)
  //   first  : 왼쪽 판 {balloon: 'limp'(기본, 늘어진 풍선) | 'big'(부푼 풍선), inside: 'liquid'(기본) | 'lump'(흰 덩어리) | 'none'}
  //   second : 오른쪽 판 {balloon: 'big'(기본) | 'limp', inside: 'none'(기본) | 'liquid' | 'lump'(작아진 덩어리),
  //            bath: 'water'(기본, 물이 든 그릇) | 'ice'(얼음 조각이 든 그릇) | 'none'(그릇 없이 바닥에), label: 오른쪽 병 속 내용물의 이름표}
  //   first와 second를 주지 않으면 시범 02의 그림과 똑같다.
  //   조심할 것: 풍선과 물의 색은 두 판이 같다(가열을 색으로 알리지 않는다). 상태나 상태 변화의 이름을 이름표로 쓰지 않는다.
  //   예) FIG.l4_balloon({})   FIG.l4_balloon({liquid: '액체 X', tags: ['처음', '10분 뒤']})
  //       FIG.l4_balloon({liquid: '드라이아이스', tags: ['처음', '20분 뒤'], first: {inside: 'lump'}, second: {inside: 'lump', bath: 'none'}})
  //       FIG.l4_balloon({liquid: '', tags: ['(가)', '(나)'], bath: '얼음과 소금', first: {balloon: 'big', inside: 'none'}, second: {balloon: 'limp', inside: 'liquid', bath: 'ice', label: '액체 A'}})
  FIG.l4_balloon = p => {
    p = obj(p);
    const lab = (v, d) => (v === undefined ? d : esc(v));
    const tags = Array.isArray(p.tags) ? p.tags.slice(0, 2).map(esc) : ['처음', '따뜻한 물에 담근 뒤'];
    const tLiq = lab(p.liquid, '액체 A'), tBath = lab(p.bath, ''), tBal = lab(p.balloon, '풍선');
    const one = obj(p.first), two = obj(p.second);
    const big1 = one.balloon === 'big', in1 = ['liquid', 'lump', 'none'].includes(one.inside) ? one.inside : 'liquid';
    const big2 = two.balloon !== 'limp', in2 = ['liquid', 'lump', 'none'].includes(two.inside) ? two.inside : 'none';
    const bk = ['water', 'ice', 'none'].includes(two.bath) ? two.bath : 'water', tIn2 = lab(two.label, '');
    const W = 352, H = 236, base = 208, x1 = 78, x2 = 258;
    const bath = P.beaker({ w: 124, h: 76, fill: bk === 'ice' ? 0 : 0.8, marks: false });
    const top1 = base - BH, top2 = bk === 'none' ? base - BH : base - 4 - BH; // 병 입구의 높이(그릇에 담근 병은 그릇의 안쪽 바닥에 놓인다)
    const inner = (kind, k) => (kind === 'liquid' ? bottle(k ? 7 : 9) : kind === 'lump' ? bottle(0, k ? 0.55 : 1) : bottle(0));
    let s = seg(12, base + 0.5, W - 12, base + 0.5, '#b9c3d0', 2);
    // 왼쪽 판
    s += move(x1, top1, inner(in1, 0) + balloon(big1));
    // 오른쪽 판: 그릇 속의 것, 병, 잠긴 부분에 물빛을 옅게 덧입히고 그릇의 유리를 맨 앞에
    const bx = x2 - bath.w / 2, byy = base - bath.h, b2 = move(x2, top2, inner(in2, 1) + balloon(big2));
    if (bk === 'water') s += move(bx, byy, bath.liquid) + b2 + `<g opacity=".16">${move(bx, byy, bath.liquid)}</g>` + move(bx, byy, bath.glass);
    else if (bk === 'ice') s += move(bx, byy, iceBits(ICE)) + b2 + move(bx, byy, iceBits(ICE_FRONT)) + move(bx, byy, bath.glass);
    else s += b2;
    // 이름표
    if (tBal && !big1) { const lx = x1 + 58, ly = top1 - 30; s += leader(lx - 12, ly + 9, x1 + 19, top1 - 8) + dot(x1 + 19, top1 - 8) + T(lx, ly, tBal, { size: 14, weight: 700 }); }
    if (tBal && big1) { const lx = x1 + 80, ly = top1 - 96; s += leader(lx - 14, ly + 9, x1 + 34, top1 - 66) + dot(x1 + 34, top1 - 66) + T(lx, ly, tBal, { size: 14, weight: 700 }); }
    if (tLiq && in1 !== 'none') { const tx = x1 + 12, ty = top1 + BH - 9, lx = Math.max(x1 + 64, x1 + BW + 10 + P.textWidth(tLiq, 14) / 2), ly = top1 + BH - 34; s += leader(lx - 14, ly + 9, tx, ty) + dot(tx, ty) + T(lx, ly, tLiq, { size: 14, weight: 700 }); }
    if (tBath && bk !== 'none') { const tx = bx + 17, ty = bk === 'ice' ? byy + 36 : byy + bath.yL + 15, lx = bx - 30, ly = byy - 14; s += leader(lx + 8, ly + 10, tx, ty) + dot(tx, ty) + T(lx, ly, tBath, { size: 14, weight: 700 }); }
    if (tIn2 && in2 !== 'none') { const tx = x2 - 14, ty = top2 + BH - 8, lx = bx - 14 - P.textWidth(tIn2, 14) / 2, ly = top2 + BH - 30; s += leader(lx + P.textWidth(tIn2, 14) / 2 + 3, ly + 3, tx, ty) + dot(tx, ty) + T(lx, ly, tIn2, { size: 14, weight: 700 }); }
    if (tags[0]) s += caption(x1, base + 16, tags[0]);
    if (tags[1]) s += caption(x2, base + 16, tags[1]);
    return svg(W, H, s, '입구에 풍선을 씌운 유리병');
  };

  // ═════════════════════════ 2. 높이 표시선이 있는 뚜껑 닫은 유리병 ═════════════════════════
  // ■ FIG.l4_bottle(p) : 바닥에 놓인 뚜껑 닫은 유리병 하나(폭 84, 높이 118). 옆면에 높이 표시선이 있고 내용물의 높이를 인자로 준다.
  //   level  : 내용물 윗면의 높이 0~1(1이 병의 어깨. 기본 0.6)
  //   from   : 내용물 아랫면의 높이 0~1(기본 0, 바닥부터 찬다. 0보다 크면 내용물이 바닥에서 떠 있는 그림이 된다. 굳은 것으로만 그린다)
  //   solid  : true면 굳은 것(불투명한 옅은 회백색, 윗면이 평평하다), false면 액체(물빛)   tint: 'wax'면 액체를 회백색으로
  //   mark   : 높이 표시선 0~1(없으면 그리지 않는다)
  //   label  : 내용물의 이름표(병 오른쪽에 쓰고 지시선으로 잇는다)   markLabel : 표시선의 이름표(병 왼쪽에 쓴다)
  //   w      : 캔버스 폭(기본 170. 발문 그림은 350으로 주면 폰에서 그림 보기와 같은 배율로 보인다)
  //   조심할 것: 물과 얼음에는 쓰지 않는다(얼 때 부피가 늘어나는 내용은 범위 밖이다). 상태 이름을 이름표로 쓰지 않는다.
  //   예) FIG.l4_bottle({w: 350, level: 0.62, mark: 0.62, label: '액체 A', markLabel: '표시한 선'})
  //       FIG.l4_bottle({level: 0.52, solid: true, mark: 0.62})   FIG.l4_bottle({from: 0.48, level: 1, solid: true, mark: 0.62})
  FIG.l4_bottle = p => {
    p = obj(p);
    const W = clamp(num(p.w, 170), 120, 380), H = 146, bw = 84, bh = 118, ox = (W - bw) / 2, oy = 12, base = oy + bh;
    const level = clamp(num(p.level, 0.6), 0, 1), from = clamp(num(p.from, 0), 0, Math.max(0, level - 0.1));
    const mark = typeof p.mark === 'number' && isFinite(p.mark) ? clamp(p.mark, 0, 1) : null, solid = !!p.solid || from > 0.001;
    // 액체는 공용 부품이 그리고, 굳은 것은 빈 병 위에 여기서 그린다(윗면이 평평해서 표시선과 높이를 비교하기 쉽다)
    const b = P.bottle({ w: bw, h: bh, liquid: solid ? 0 : level, tint: p.tint, mark: mark == null ? undefined : mark });
    const yAt = v => b.yB - v * (b.yB - b.yS), xl = 5.8, xr = bw - 5.8;
    let s = seg(Math.max(6, ox - 34), base + 0.5, Math.min(W - 6, ox + bw + 34), base + 0.5, '#b9c3d0', 2), body = b.body;
    if (solid && level > 0.02) { // 굳은 덩어리(공용 부품의 굳은 내용물과 같은 색). from이 0보다 크면 바닥에서 떠 있다
      const yT = yAt(level), yU = yAt(from), edge = 'fill="none" stroke="#8f897b" stroke-width="1.6" stroke-linecap="round"';
      body += `<path d="M${xl},${r2(yT)} L${xr},${r2(yT)} L${xr},${r2(yU - 6)} Q${xr},${r2(yU)} ${xr - 6},${r2(yU)} L${xl + 6},${r2(yU)} Q${xl},${r2(yU)} ${xl},${r2(yU - 6)} Z" fill="url(#g-c4-wax)"/>` +
        `<path d="M${xl},${r2(yT)} L${xr},${r2(yT)}" ${edge}/>` +
        (from > 0.001 ? `<path d="M${xl},${r2(yU - 6)} Q${xl},${r2(yU)} ${xl + 6},${r2(yU)} L${xr - 6},${r2(yU)} Q${xr},${r2(yU)} ${xr},${r2(yU - 6)}" ${edge}/>` : '') +
        seg(bw * 0.56, yT + 9, bw * 0.72, yT + 9, '#fbfaf6', 2) + seg(bw * 0.3, yU - 7, bw * 0.5, yU - 7, '#c9c3b4', 1.4) +
        seg(xl + 3.6, b.yS + 5, xl + 3.6, bh - 20, '#fff', 2);
      if (mark != null) body += seg(-3, yAt(mark), bw * 0.42, yAt(mark), INK, 2.6);
    }
    s += move(ox, oy, body);
    const tLab = esc(p.label), tMark = esc(p.markLabel);
    if (tMark && mark != null) { const y = oy + yAt(mark), w = P.textWidth(tMark, 14), lx = ox - 22 - w / 2; s += leader(lx + w / 2 + 3, y, ox - 5, y) + T(lx, y, tMark, { size: 14, weight: 700 }); }
    if (tLab) { const tx = ox + bw * 0.62, ty = oy + (yAt(level) + yAt(from)) / 2, w = P.textWidth(tLab, 14), lx = ox + bw + 24 + w / 2, ly = ty - 16; s += leader(lx - w / 2 - 3, ly + 2, tx, ty) + dot(tx, ty) + T(lx, ly, tLab, { size: 14, weight: 700 }); }
    return svg(Math.ceil(W), H, s, '높이 표시선이 있는 유리병');
  };

  // ═════════════════════════ 3. 입구를 묶은 비닐 주머니의 두 모습 ═════════════════════════
  // ■ FIG.l4_bag(p) : 왼쪽은 입구를 묶은 얇은 비닐 주머니가 바닥에 납작하게 놓인 모습(안쪽 한구석에 액체가 조금 고여 있다),
  //   오른쪽은 같은 주머니가 물이 든 그릇에 담긴 모습(주머니가 둥글게 부풀어 있고 안에 액체가 보이지 않는다). 입자와 화살표는 그리지 않는다.
  //   tags   : 두 판 아래의 이름(기본 ['처음', '따뜻한 물에 담근 뒤'])
  //   liquid : 처음 모습에서 주머니 속 액체의 이름표(기본 '액체 A', ''면 쓰지 않는다)
  //   bag    : 주머니의 이름표(기본 '비닐 주머니', ''면 쓰지 않는다)
  //   조심할 것: 물의 색은 공용 그림과 같다(가열을 색으로 알리지 않는다). 상태나 상태 변화의 이름을 이름표로 쓰지 않는다.
  //   예) FIG.l4_bag({})   FIG.l4_bag({liquid: '액체 X', tags: ['(가)', '(나)']})
  FIG.l4_bag = p => {
    p = obj(p);
    const lab = (v, d) => (v === undefined ? d : esc(v));
    const tags = Array.isArray(p.tags) ? p.tags.slice(0, 2).map(esc) : ['처음', '따뜻한 물에 담근 뒤'];
    const tLiq = lab(p.liquid, '액체 A'), tBag = lab(p.bag, '비닐 주머니');
    const W = 352, H = 178, base = 148, x1 = 86, x2 = 256;
    const st = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`, fill = 'fill="url(#g-l4-bag)" fill-opacity=".82"';
    const tie = `fill="#e2a23c" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
    const crease = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" opacity=".42"/>`;
    // 납작한 주머니: 바닥(y = 0)에 누워 있고 묶은 입구가 오른쪽에 있다
    const flat = `<path d="M57,-12 L79,-22 L75,-14 L83,-9 L75,-4.5 L79,-0.7 L58.5,-3.2 Z" ${fill} ${st}/>` +
      `<path d="M-66,-4.5 C-71.5,-14 -58.5,-22 -38,-24 C-13,-26.5 15.5,-25.5 35,-21 C44,-19 52,-15.5 57,-12 L58.5,-3.2 C52,-1 44,0 36.5,0 L-56,0 C-62.5,0 -65,-1.5 -66,-4.5 Z" ${fill} ${st}/>` +
      `<path d="M-63,-5.4 C-52,-9.8 -28,-10.4 -6,-8.4 L3,-2 L-57,-2 C-61.5,-2.2 -63.5,-3.4 -63,-5.4 Z" fill="url(#g-c4-water)"/>` + `<path d="M-63,-5.4 C-52,-9.8 -28,-10.4 -6,-8.4" fill="none" stroke="#6fa8cf" stroke-width="1.6" stroke-linecap="round"/>` +
      crease('M-36,-20.5 C-26,-16 -14,-16.5 -1,-13') + crease('M10.5,-22 C18,-16 31,-14.5 44,-8.5') + crease('M-52,-16 C-47,-13 -41,-12.4 -35,-13') +
      `<path d="M-56,-17.5 C-50,-20.5 -44,-21.6 -38,-22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>` +
      `<rect x="54.8" y="-13.8" width="6" height="12.4" rx="2" ${tie}/>`;
    // 부푼 주머니: 바닥 가운데가 (0, 0)이고 묶은 입구가 위에 있다
    const puffed = `<path d="M-5.5,-73 L-15,-88 L-7.5,-84 L0,-91 L7.5,-84 L15,-88 L5.5,-73 Z" ${fill} ${st}/>` +
      `<path d="M-5.5,-71 C-26,-66 -43,-52 -43,-32 C-43,-12 -26,0 0,0 C26,0 43,-12 43,-32 C43,-52 26,-66 5.5,-71 Z" ${fill} ${st}/>` +
      crease('M-3.5,-69 C-8,-61 -14,-57 -21,-55') + crease('M3.5,-69 C7,-61 12,-58 18,-56') + crease('M0,-69 C0,-63 -1,-59 -2,-56') +
      `<path d="M-30,-36 C-30,-47 -24,-55 -15,-59" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>` +
      `<rect x="-6.8" y="-75.5" width="13.6" height="5.4" rx="2" ${tie}/>`;
    const bath = P.beaker({ w: 132, h: 80, fill: 0.6, marks: false }), bx = x2 - bath.w / 2, byy = base - bath.h, by = byy + bath.yL + 15; // 주머니의 바닥은 수면보다 15 아래
    let s = seg(12, base + 0.5, W - 12, base + 0.5, '#b9c3d0', 2);
    s += move(x1, base - 1, flat);
    s += move(bx, byy, bath.liquid) + move(x2, by, puffed) + `<g opacity=".2">${move(bx, byy, bath.liquid)}</g>` + move(bx, byy, bath.glass);
    if (tBag) { const lx = x1 + 30, ly = base - 62; s += leader(lx - 10, ly + 9, x1 + 12, base - 24) + dot(x1 + 12, base - 24) + T(lx, ly, tBag, { size: 14, weight: 700 }); }
    if (tLiq) { const lx = x1 - 52, ly = base - 46, tx = x1 - 40, ty = base - 6; s += leader(lx + 4, ly + 9, tx, ty) + dot(tx, ty) + T(lx, ly, tLiq, { size: 14, weight: 700 }); }
    if (tags[0]) s += caption(x1, base + 16, tags[0]);
    if (tags[1]) s += caption(x2, base + 16, tags[1]);
    return svg(W, H, s, '입구를 묶은 비닐 주머니');
  };

  // 전자저울 위의 뚜껑 닫은 병들을 나란히 그린다(l4_weigh와 l4_weighmodel이 함께 쓴다). 저울 한 칸의 폭이 slot, 저울 접시의 높이가 yPan, 바닥선이 base.
  // 병 겉면의 물방울 자리(병 몸통 안에서의 비율)와 물방울 하나
  const DEW = [[0.16, 0.14], [0.5, 0.06], [0.84, 0.2], [0.32, 0.42], [0.68, 0.5], [0.14, 0.68], [0.5, 0.8], [0.86, 0.76]];
  const drop = (x, y) => `<path d="M${r2(x)},${r2(y - 3.6)} C${r2(x + 3)},${r2(y - 0.4)} ${r2(x + 2.8)},${r2(y + 2.8)} ${r2(x)},${r2(y + 2.8)} C${r2(x - 2.8)},${r2(y + 2.8)} ${r2(x - 3)},${r2(y - 0.4)} ${r2(x)},${r2(y - 3.6)} Z" fill="#e3f2ff" stroke="#3f86bd" stroke-width="1.2" stroke-linejoin="round"/>`;
  const scaleRow = (items, slot, yPan, base) => {
    let s = '';
    items.forEach((it, i) => {
      const cx = slot * (i + 0.5), b = P.bottle({ lid: true, liquid: it.liquid, solid: it.solid, mark: it.mark, tint: it.tint }), bal = P.balance({ w: 150, reading: it.reading });
      const bx = cx - b.w / 2, by = yPan - b.h;
      s += move(cx - 75, yPan, bal.body) + move(bx, by, b.body);
      if (it.dew) { // 병 겉면에 맺힌 물방울(이름을 주면 오른쪽에 이름표)
        const at = ([u, v]) => [bx + 9 + u * (b.w - 18), by + b.yS + 3 + v * (b.yB - b.yS - 8)];
        s += DEW.map(q => drop(...at(q))).join('');
        const t = typeof it.dew === 'string' ? esc(it.dew) : '';
        if (t) { const [tx, ty] = at(DEW[2]), w = P.textWidth(t, 14), lx = bx + b.w + 20 + w / 2, ly = ty - 20; s += leader(lx - w / 2 - 3, ly + 3, tx + 3.4, ty - 2) + T(lx, ly, t, { size: 14, weight: 700 }); }
      }
      if (it.tag) s += caption(cx, base + 15, esc(it.tag));
    });
    return s;
  };
  const twoItems = v => (Array.isArray(v) ? v.filter(q => q && typeof q === 'object').slice(0, 2) : []);

  // ═════════════════════════ 4. 저울 위의 병 둘 ═════════════════════════
  // ■ FIG.l4_weigh(p) : 전자저울 위의 뚜껑 닫은 유리병 둘(공용 그림 FIG.scale의 병 저울 둘과 같은 모습과 크기). 병 겉면에 맺힌 물방울을 그릴 수 있다.
  //   items : 저울 둘 [{tag, reading, liquid(0~1), solid, mark(0~1), tint, dew}]
  //           dew가 true면 병 겉면에 물방울을 그리고, 글자열이면 그 글을 이름표로 단다(예: '물방울')
  //   조심할 것: 물방울이 없는 저울 그림은 공용 그림 FIG.scale로 그린다. 표시창의 숫자는 준 대로 찍힌다. 물과 얼음에는 쓰지 않는다.
  //   예) FIG.l4_weigh({items: [{tag: '(가)', reading: '86.4 g', liquid: 0.7, tint: 'wax'}, {tag: '(나)', reading: '86.7 g', liquid: 0.6, solid: true, dew: '물방울'}]})
  FIG.l4_weigh = p => {
    p = obj(p);
    let items = twoItems(p.items);
    if (items.length < 2) items = [{ tag: '(가)', reading: '86.4 g', liquid: 0.7, tint: 'wax' }, { tag: '(나)', reading: '86.7 g', liquid: 0.6, solid: true, dew: '물방울' }];
    const W = 352, yPan = 84, base = yPan + 54, H = base + 28;
    return svg(W, H, seg(4, base - 0.5, W - 4, base - 0.5, '#b9c3d0', 2) + scaleRow(items, 176, yPan, base), '전자저울 위의 유리병');
  };

  // ═════════════════════════ 5. 저울 위의 병 둘과 입자 모형 둘 ═════════════════════════
  // ■ FIG.l4_weighmodel(p) : 위쪽에 전자저울 위의 뚜껑 닫은 유리병 둘, 아래쪽에 입자 모형 둘을 그린다(측정 결과와 모형을 엮어 묻는 문항용).
  //   items  : 저울 둘 [{tag, reading, liquid(0~1), solid, mark(0~1), tint}] FIG.l4_weigh의 items와 같다(tag는 저울 아래 이름)
  //   models : 입자 모형 둘 [{tag, state('solid' | 'liquid' | 'gas'), n(10), r(6)}] 움직임 표시는 그리지 않는다. tag는 칸 왼쪽에 쓴다
  //   seed   : 흐트러진 배열의 난수 씨앗(기본 7)
  //   조심할 것: 같은 물질이면 두 모형의 n과 r을 같게 준다. 표시창의 숫자는 준 대로 찍힌다(닫힌 병은 상태가 변해도 같게).
  //             물과 얼음에는 쓰지 않는다. 모형의 이름표에 상태 이름을 쓰지 않는다.
  //   예) FIG.l4_weighmodel({items: [{tag: '(가)', reading: '52.0 g', liquid: 0.56, solid: true, mark: 0.66}, {tag: '(나)', reading: '52.0 g', liquid: 0.66, mark: 0.66}],
  //         models: [{tag: '㉠', state: 'liquid'}, {tag: '㉡', state: 'solid'}]})
  FIG.l4_weighmodel = p => {
    p = obj(p);
    let items = twoItems(p.items), models = twoItems(p.models);
    if (items.length < 2) items = [{ tag: '(가)', reading: '52.0 g', liquid: 0.56, solid: true, mark: 0.66 }, { tag: '(나)', reading: '52.0 g', liquid: 0.66, mark: 0.66 }];
    if (models.length < 2) models = [{ tag: '㉠', state: 'liquid' }, { tag: '㉡', state: 'solid' }];
    const seed = Math.round(num(p.seed, 7));
    const W = 352, slot = 176, top = 6, yPan = top + 78, base = yPan + 54, y2 = base + 34, mw = 132, mh = 62, H = y2 + mh + 6;
    let s = seg(4, base - 0.5, W - 4, base - 0.5, '#b9c3d0', 2) + scaleRow(items, slot, yPan, base);
    models.forEach((m, i) => {
      const cx = slot * (i + 0.5) + 12, st = ['solid', 'liquid', 'gas'].includes(m.state) ? m.state : 'solid';
      const c = P.stateCluster({ state: st, n: clamp(Math.round(num(m.n, 10)), 1, 30), r: clamp(num(m.r, 6), 3, 9), motion: 0, size: [mw, mh], seed: seed + i * 7 });
      s += move(cx - mw / 2, y2, c.body);
      if (m.tag) s += T(cx - mw / 2 - 17, y2 + mh / 2, esc(m.tag), { size: 20, weight: 700 }); // ㉠ 같은 동그라미 글자는 속 글자가 작아서 크게 쓴다
    });
    return svg(W, H, s, '전자저울 위의 유리병과 입자 모형');
  };
})(FIG);

/* ====================== 레슨 5 열에너지를 흡수하는 상태 변화 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 5 열에너지를 흡수하는 상태 변화 · 레슨 전용 그림. FIG.l5_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l5_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
// 시범 5문항에는 레슨 전용 그림이 없다. 그림은 모두 공용 그림(figs/common.js)과 표로 그린다.
//   03 가열 시간에 따른 온도 그래프(눈금 숫자, 꺾이는 점의 점선)  → FIG.pcurve
//   04 구간 기호를 붙인 가열 그래프(발문)와 입자 모형 다섯 장(그림 보기) → FIG.pcurve, FIG.states('solid', 'sl', 'liquid', 'lg', 'gas')
//   05 측정표 → table
// 넓힌 문항(06~27)에서 레슨 전용 그림은 하나다.
//   21 구간 기호를 붙인 가열 그래프와 입자 모형 판 셋을 한 그림에 → FIG.l5_graphmodels
// 나머지는 공용 그림이다: 07, 15, 17, 18, 20 FIG.pcurve / 16, 24 FIG.pcurve(그림 보기) / 12 FIG.heatset / 23 FIG.thermo
// 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;

  // ■ FIG.l5_graphmodels(p) : 네 칸(2 × 2)에 눈금 숫자 없는 가열 그래프(왼쪽 위, 구간마다 기호)와 입자 모형 판 셋(오른쪽 위, 왼쪽 아래, 오른쪽 아래)을 놓는다(21번).
  //   그래프의 좌표는 FIG.parts.axes의 sx, sy로만 구한다. 입자 판은 FIG.parts.stateCluster(공용 그림 states의 판과 같은 것)이고 움직임 표시는 그리지 않는다.
  //   pts    : [[시간, 온도], …] 그래프의 점(차례대로 곧은 선으로 잇는다). 기본 [[0, 8], [5, 40], [9, 40], [12, 72]]
  //   ymax   : 세로축의 끝 값. 기본은 가장 높은 온도보다 12 큰 값(구간 기호가 놓일 자리)
  //   tags   : 점 사이 구간마다 붙이는 기호(앞 구간부터). 기본 ['(가)', '(나)', '(다)']
  //   models : [{tag, state}] 판 셋(오른쪽 위, 왼쪽 아래, 오른쪽 아래 차례). state는 'solid', 'liquid', 'gas', 'sl', 'lg'. 기본 ㉠ liquid, ㉡ sl, ㉢ solid
  //   n(18), r(6) : 입자의 수와 반지름. 세 판에 똑같이 쓴다(같은 물질이므로 상태가 달라도 수와 크기가 같다).  seed(7): 흐트러진 입자의 자리
  //   예) FIG.l5_graphmodels({})
  //       FIG.l5_graphmodels({models: [{tag: '㉠', state: 'sl'}, {tag: '㉡', state: 'solid'}, {tag: '㉢', state: 'liquid'}]})
  FIG.l5_graphmodels = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    const ok = q => Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1]);
    let pts = (Array.isArray(p.pts) ? p.pts : []).filter(ok).map(q => [+q[0], +q[1]]);
    if (pts.length < 2 || !(pts[pts.length - 1][0] > pts[0][0])) pts = [[0, 8], [5, 40], [9, 40], [12, 72]];
    const tags = Array.isArray(p.tags) ? p.tags : ['(가)', '(나)', '(다)'];
    const STATES = ['solid', 'liquid', 'gas', 'sl', 'lg'];
    let models = (Array.isArray(p.models) ? p.models : []).filter(m => m && STATES.includes(m.state)).slice(0, 3);
    if (models.length < 3) models = [{ tag: '㉠', state: 'liquid' }, { tag: '㉡', state: 'sl' }, { tag: '㉢', state: 'solid' }];
    const n = Math.max(4, Math.min(24, Math.round(+p.n || 18))), r = Math.max(3.5, Math.min(7, +p.r || 6)), seed = Math.round(+p.seed || 7);
    const W = 372, RT = 140, RB = 114, GAPY = 6, H = RT + GAPY + RB, GW = 186; // 윗줄(그래프가 든 줄)을 조금 더 높게
    const hi = Math.max(...pts.map(q => q[1])), xe = pts[pts.length - 1][0];
    const ymax = +p.ymax > hi ? +p.ymax : hi + 12;
    // 왼쪽 위: 그래프(눈금 숫자와 눈금선 없음)
    const A = P.axes({ w: GW, h: RT, grid: false, x: { min: 0, max: xe, label: '가열 시간(분)', hide: true }, y: { min: 0, max: ymax, label: '온도(℃)', hide: true } });
    const S = pts.map(q => [A.sx(q[0]), A.sy(q[1])]);
    let s = A.body + line2(S, INK, 2.4);
    // 구간 기호: 구간 한가운데에서 선과 직각으로 띄운 자리. 위쪽(왼쪽 위)이 축이나 칸 밖에 닿으면 아래쪽(오른쪽 아래)에 놓는다.
    for (let i = 0; i < S.length - 1; i++) {
      const t = tags[i]; if (!t) continue;
      const a = S[i], b = S[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len; if (ny > 0) { nx = -nx; ny = -ny; }
      const hw = P.textWidth(t, 15) / 2, d = 12 + Math.abs(nx) * hw * 0.8, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      let x = mx + nx * d, y = my + ny * d;
      if (x - hw < A.x0 + 5 || y - 9 < A.yT - 8) { x = mx - nx * d; y = my - ny * d; }
      s += T(x, y, t, { size: 15, weight: 700 });
    }
    // 입자 모형 판 셋. 판의 크기, 입자의 수와 크기가 모두 같다. 기호는 판의 왼쪽에 쓴다.
    const PW = 154, PH = 110, TG = 22;
    const cell = [[GW + 2, 0, RT], [0, RT + GAPY, RB], [GW + 2, RT + GAPY, RB]];
    models.forEach((m, k) => {
      const x = cell[k][0], y = cell[k][1] + (cell[k][2] - PH) / 2;
      const c = P.stateCluster({ state: m.state, n, r, motion: 0, size: [PW, PH], seed: seed + k });
      s += move(x + TG + 4, y, c.body);
      if (m.tag) s += T(x + TG / 2 + 1, y + PH / 2, m.tag, { size: 17, weight: 700, halo: false });
    });
    return svg(W, H, s, '시간과 온도 그래프와 입자 모형');
  };
})(FIG);

/* ====================== 레슨 6 열에너지를 방출하는 상태 변화 ====================== */
// 중1 Ⅳ 물질의 상태 변화 · 레슨 6 열에너지를 방출하는 상태 변화 · 레슨 전용 그림. FIG.l6_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l6_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
// 시범 5문항에는 레슨 전용 그림이 없다. 그림은 모두 공용 그림(figs/common.js)과 표로 그린다.
//   01 상태 변화의 방향 표 → table
//   03 냉각 시간에 따른 온도 측정표 → table
//   04 냉각 시간에 따른 온도 그래프 다섯 장(그림 보기, 작은 판) → FIG.pcurve({ small: true, xlabel: '냉각 시간(분)' })
// 확장 문항(06~26)의 레슨 전용 그림은 하나다.
//   14, 26 얼음과 소금을 섞은 것이 든 비커에 시험관을 꽂고 온도 센서를 넣은 장치 → FIG.l6_icebath
// 공용 부품은 figs/common.js의 FIG.parts(beaker)를 쓴다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;

  // 씨앗 있는 난수(같은 씨앗이면 늘 같은 그림)
  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const esc = s => (typeof s === 'string' ? s : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');

  // ■ FIG.l6_icebath(p) : 잘게 부순 얼음과 소금을 섞은 것이 든 비커에 액체가 든 시험관을 꽂고, 시험관 속 액체에 온도 센서를 넣은 장치.
  //   온도 센서의 끝은 시험관 속 액체의 가운데에 있고 시험관 바닥에 닿지 않는다. 시험관 속 액체의 윗면은 비커 속 얼음보다 낮다.
  //   온도 숫자, 화살표, 가열이나 냉각을 알려 주는 색은 없다(얼음은 흰 조각, 소금은 작은 회색 알갱이, 액체는 공용 그림의 하늘색).
  //   인자: liquid(시험관 속 액체의 이름표, 기본 '물'), mix(비커 속 내용물의 이름표 두 줄, 기본 ['얼음과 소금을', '섞은 것']),
  //         sensor(센서의 이름표, 기본 '온도 센서'), names(false면 이름표를 모두 뺀다)
  //   예) FIG.l6_icebath({})   FIG.l6_icebath({ liquid: '액체 A' })
  FIG.l6_icebath = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    const W = 304, H = 236, base = 224;
    const bw = 150, bh = 124, bx = 14, by = base - bh;
    const b = P.beaker({ w: bw, h: bh, fill: 0, marks: false });
    const xl = bx + 7, xr = bx + bw - 7, yB = by + b.yB, yMix = by + 24;
    const tx = bx + 60, tr = 15, tTop = 52, tBot = yB - 12, yW = yMix + 18, tipY = (yW + tBot) / 2 + 2;
    let s = `<line x1="4" y1="${base + 0.5}" x2="${bx + bw + 14}" y2="${base + 0.5}" stroke="#b9c3d0" stroke-width="2" stroke-linecap="round"/>`;
    // 비커 속 얼음과 소금을 섞은 것: 옅은 바탕 위에 얼음 조각과 소금 알갱이
    s += `<path d="M${xl},${yMix} L${xl},${yB - 6} Q${xl},${yB} ${xl + 6},${yB} L${xr - 6},${yB} Q${xr},${yB} ${xr},${yB - 6} L${xr},${yMix} Z" fill="#e6eff7"/>`;
    const rnd = rng(4711), chunks = [], inTube = (x, y, m) => Math.abs(x - tx) < tr + m && y < tBot + m;
    const chunk = (cx, cy, r) => {
      const n = 5 + Math.floor(rnd() * 2), a0 = rnd() * 6.2832, pts = [];
      for (let i = 0; i < n; i++) { const a = a0 + i * 6.2832 / n + (rnd() - 0.5) * 0.5, d = r * (0.74 + rnd() * 0.34); pts.push([cx + d * Math.cos(a), cy + d * Math.sin(a)]); }
      return `<polygon points="${pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ')}" fill="#ffffff" stroke="#9db1c6" stroke-width="1.2" stroke-linejoin="round"/>`;
    };
    let ice = '';
    for (let t = 0; t < 900 && chunks.length < 44; t++) {
      const r = 6.2 + rnd() * 2.6, x = xl + r + 1 + rnd() * (xr - xl - 2 * r - 2), y = yMix - 3 + rnd() * (yB - yMix - r + 2);
      if (inTube(x, y, r + 1) || y + r > yB - 1) continue;
      if (chunks.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + r + 0.6)) continue;
      chunks.push([x, y, r]); ice += chunk(x, y, r);
    }
    let salt = '';
    for (let t = 0, k = 0; t < 600 && k < 46; t++) {
      const x = xl + 3 + rnd() * (xr - xl - 6), y = yMix + 2 + rnd() * (yB - yMix - 5);
      if (inTube(x, y, 3) || chunks.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] - 1.5)) continue;
      salt += `<rect x="${r2(x - 1.1)}" y="${r2(y - 1.1)}" width="2.2" height="2.2" fill="#77859a" transform="rotate(${Math.round(rnd() * 80)} ${r2(x)} ${r2(y)})"/>`; k++;
    }
    s += ice + salt;
    // 시험관(안쪽을 먼저 칠해 얼음을 가리고, 그 위에 액체와 센서, 유리 테두리를 올린다)
    const tubeD = `M${tx - tr},${tTop} L${tx - tr},${r2(tBot - tr)} A${tr},${tr} 0 0 0 ${tx + tr},${r2(tBot - tr)} L${tx + tr},${tTop}`;
    s += `<path d="${tubeD} Z" fill="#fafcfe"/>`;
    const wr = tr - 2.2;
    s += `<path d="M${tx - wr},${yW} L${tx - wr},${r2(tBot - tr)} A${wr},${wr} 0 0 0 ${tx + wr},${r2(tBot - tr)} L${tx + wr},${yW} Z" fill="url(#g-c4-water)"/>` +
      `<line x1="${tx - wr}" y1="${yW}" x2="${tx + wr}" y2="${yW}" stroke="#6fa8cf" stroke-width="1.6"/>`;
    // 온도 센서: 위에서 내려온 가는 막대, 손잡이, 줄
    s += `<path d="M${tx},20 C${tx},6 ${tx + 20},14 ${tx + 30},3" fill="none" stroke="${SUB}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<line x1="${tx}" y1="32" x2="${tx}" y2="${r2(tipY - 2)}" stroke="#5d6979" stroke-width="4.2" stroke-linecap="round"/>` +
      `<circle cx="${tx}" cy="${r2(tipY - 2.6)}" r="2.6" fill="${INK}"/>` +
      `<rect x="${tx - 5}" y="18" width="10" height="16" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    s += `<path d="${tubeD}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<line x1="${tx - tr - 3}" y1="${tTop}" x2="${tx - tr + 1}" y2="${tTop}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><line x1="${tx + tr - 1}" y1="${tTop}" x2="${tx + tr + 3}" y2="${tTop}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="${tx - tr + 4}" y1="${tTop + 8}" x2="${tx - tr + 4}" y2="${r2(yMix - 6)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    s += move(bx, by, b.glass);
    // 이름표(오른쪽 여백)와 지시선
    if (p.names !== false) {
      const lx = bx + bw + 22, dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2" fill="${SUB}"/>`;
      const sensor = p.sensor == null ? '온도 센서' : esc(p.sensor), liquid = p.liquid == null ? '물' : esc(p.liquid);
      const mix = Array.isArray(p.mix) ? p.mix.map(esc).filter(Boolean).slice(0, 2) : ['얼음과 소금을', '섞은 것'];
      if (sensor) s += leader(lx - 4, 70, tx + 4, 70) + dot(tx + 2.5, 70) + T(lx, 70, sensor, { size: 15, anchor: 'start' });
      if (liquid) { const y = yW + 12; s += leader(lx - 4, y, tx + 8, y) + dot(tx + 8, y) + T(lx, y, liquid, { size: 15, anchor: 'start' }); }
      if (mix.length) { const y = yB - 28; s += leader(lx - 4, y, xr - 22, y) + dot(xr - 22, y); mix.forEach((t, i) => { s += T(lx, y + (i - (mix.length - 1) / 2) * 19, t, { size: 15, anchor: 'start' }); }); }
    }
    return svg(W, H, s, '시험관을 비커에 꽂은 장치');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u4Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u4OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u4Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
