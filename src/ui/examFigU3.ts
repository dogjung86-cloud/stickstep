// @ts-nocheck
// 중1 Ⅲ 열 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고 기호, 가린 칸, 수는 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.particles, cups, thermo, bars, tgraph, contact, heatset, bistrip 등),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l5_…)이다. 방향이 답인 그림(두 겹 띠가 휘는 쪽, 회로의 접점)은 인자에서 계산해 그린다.
// 그라데이션과 자르기 정의는 K.addDefs로 모아 두고 그림마다 svg 안에 함께 넣는다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u3(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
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
// 중1 Ⅲ 열 · 여러 레슨이 함께 쓰는 그림. FIG.이름 = p => svg문자열 꼴이다(이름에 lN_를 붙이지 않는다).
// 쓰는 법과 조심할 것은 figs/COMMON.md, 견본 인자는 tools/common-samples.json, 모음판은 node tools/commonsheet.cjs.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 인자가 이상하면 기본값으로 그린다.
//
//   FIG.particles  입자 모형            FIG.thermo   온도계               FIG.cups     컵이나 비커 줄
//   FIG.tgraph     시간과 온도 그래프   FIG.contact  맞닿은 두 물체       FIG.bars     막대그래프
//   FIG.bistrip    두 겹 띠             FIG.heatset  가열 장치 위의 비커  FIG.parts    조립용 부품
//
// 색의 약속: 입자는 온도와 상관없이 회청색 한 가지, 액체는 옅은 하늘색 한 가지, 온도계 액체는 붉은색 한 가지,
// 그래프 곡선은 모두 먹색이다. 온도는 숫자, 눈금, 움직임 표시의 길이, 입자 사이의 거리로만 드러난다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;

  K.addDefs('<radialGradient id="g-c3-ball" cx=".38" cy=".34" r=".85"><stop offset="0" stop-color="#d6dee8"/><stop offset="1" stop-color="#8494a9"/></radialGradient>');
  K.addDefs('<linearGradient id="g-c3-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e1f1fb"/><stop offset="1" stop-color="#bcdff4"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c3-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafbfd"/><stop offset=".55" stop-color="#e9edf2"/><stop offset="1" stop-color="#cfd6df"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c3-blockA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset="1" stop-color="#d3d9e1"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c3-blockB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f1e2"/><stop offset="1" stop-color="#e4d6b8"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c3-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset="1" stop-color="#d4dae2"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c3-col" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3c1d2"/><stop offset="1" stop-color="#8fa1b7"/></linearGradient>');
  K.addDefs('<pattern id="g-c3-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#eef1f5"/><line x1="0" y1="0" x2="0" y2="6" stroke="#8a96a6" stroke-width="2"/></pattern>');

  // ───────────────────────── 작은 도구 ─────────────────────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  // 그림에 쓸 글자: 글자열과 유한한 수만 받는다(그 밖의 값은 빈 글자)
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => String(+(+v).toFixed(4));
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

  // ═════════════════════════ 1. 입자 모형 ═════════════════════════
  // ■ FIG.particles(p) : 칸 안에 입자를 가로 cols, 세로 rows로 늘어놓은 입자 모형. 판 여러 개를 옆으로 또는 위아래로 놓는다.
  //   입자의 운동이 활발한 정도는 입자 옆에 붙는 나란한 짧은 선 세 줄(움직임 표시)의 길이로 나타낸다.
  //   panels : [{tag, cols(3), rows(3), gap, r(6), level(2), frame('box'), jitter, size, note}]
  //     tag    판 이름표((가), A, '가열 전'). 없으면 안 그린다.   note  이름표 아래 둘째 줄('20 ℃' 등)
  //     gap    이웃한 입자 중심 사이의 거리(px). 비우면 level에서 정한다(2r + 표시 길이 + 8 → r 6일 때 0~4단계가 20, 25, 30, 36, 43).
  //     level  0~4. 0은 표시 없음(멈춘 입자, 오답 그림용). 표시 길이는 1~4단계가 5, 10, 16, 23 px.
  //     frame  'box'(네모 칸) | 'round'(둥근 칸) | 'bar'(금속 막대, 입자 격자에 꼭 맞는 테두리) | 'none'
  //     jitter 0~1 격자에서 흐트러진 정도(기본: bar는 0, 나머지는 0.5)
  //     size   [w, h] 칸 크기 고정(box, round만). 입자 격자가 칸보다 크면 gap을 줄여 넣는다.
  //   stack  : 'h'(옆으로, 기본) | 'v'(위아래로, 왼쪽 끝 맞춤, 이름표는 왼쪽)   refLine : v 쌓기에서 첫 판 오른쪽 끝에 세로 점선
  //   legend : true면 그림 아래에 약속 글을 넣는다(글자열을 주면 그 글)   seed : 난수 씨앗(기본 7)   space : 판 사이 간격
  //   w, h   : 캔버스 크기를 고정한다(그림 보기 다섯 장의 크기를 맞출 때). 내용물이 넘치면 입자와 간격을 함께 줄인다.
  //   예) FIG.particles({panels: [{tag: '(가)', level: 1}, {tag: '(나)', level: 2}, {tag: '(다)', level: 4}]})
  //       FIG.particles({stack: 'v', refLine: true, panels: [{tag: '가열 전', frame: 'bar', cols: 8, rows: 2, gap: 24, level: 1}, {tag: '가열 후', frame: 'bar', cols: 8, rows: 2, gap: 28, level: 3}]})
  //       FIG.particles({w: 170, h: 124, panels: [{cols: 4, rows: 3, gap: 34, level: 2}]})
  const MARK = [0, 5, 10, 16, 23];
  function cluster(q, seed, k) {
    q = obj(q); k = k > 0 ? k : 1;
    const frame = ['box', 'round', 'bar', 'none'].includes(q.frame) ? q.frame : 'box';
    const cols = clamp(Math.round(num(q.cols, 3)), 1, 14), rows = clamp(Math.round(num(q.rows, 3)), 1, 8);
    const level = clamp(Math.round(num(q.level, 2)), 0, 4), L = MARK[level] * k;
    let r = clamp(num(q.r, 6), 3, 16) * k;
    let gap = Math.max(num(q.gap, 0) > 0 ? num(q.gap, 0) * k : 2 * r + L + 8 * k, 2 * r + 2);
    const jit = clamp(num(q.jitter, frame === 'bar' ? 0 : 0.5), 0, 1);
    const sz = Array.isArray(q.size) && num(q.size[0], 0) >= 30 && num(q.size[1], 0) >= 30 && (frame === 'box' || frame === 'round') ? [q.size[0] * k, q.size[1] * k] : null;
    const pad = frame === 'box' ? 4 * k : 0;
    if (sz) { // 고정한 칸에 격자가 들어가게 간격을 줄인다
      const f = frame === 'box' ? Math.min((sz[0] - 2 * pad) / (cols * gap), (sz[1] - 2 * pad) / (rows * gap)) : 1 / Math.hypot(cols * gap / sz[0], rows * gap / sz[1]);
      if (f < 1) { gap *= f; r = Math.max(2, Math.min(r, (gap - 2) / 2)); }
    }
    const rnd = rng(seed), amp = jit * Math.max(0, (gap - 2 * r - 3) / 2);
    const rel = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = rnd() * 6.2832, d = amp * Math.sqrt(rnd());
      rel.push([(i - (cols - 1) / 2) * gap + d * Math.cos(a), (j - (rows - 1) / 2) * gap + d * Math.sin(a)]);
    }
    let fw, fh, rx = 0, ry = 0;
    if (frame === 'round') {
      if (sz) { rx = sz[0] / 2; ry = sz[1] / 2; }
      else {
        const a = cols * gap / 2, b = rows * gap / 2; let s = 0;
        for (const c of rel) for (let t = 0; t < 8; t++) s = Math.max(s, Math.hypot((c[0] + (r + 4 * k) * Math.cos(t * 0.7854)) / a, (c[1] + (r + 4 * k) * Math.sin(t * 0.7854)) / b));
        rx = Math.max(a * s, r + 6); ry = Math.max(b * s, r + 6);
      }
      fw = 2 * rx; fh = 2 * ry;
    } else if (sz) { fw = sz[0]; fh = sz[1]; }
    else { fw = cols * gap + 2 * pad; fh = rows * gap + 2 * pad; }
    const cx = fw / 2, cy = fh / 2, pts = rel.map(c => [cx + c[0], cy + c[1]]);
    const inside = (x, y, m) => frame === 'round'
      ? Math.pow((x - cx) / Math.max(1, rx - m - 1), 2) + Math.pow((y - cy) / Math.max(1, ry - m - 1), 2) <= 1
      : x >= m + 1 && x <= fw - m - 1 && y >= m + 1 && y <= fh - m - 1;

    let s = '';
    if (frame === 'box') s += `<rect x="1" y="1" width="${r2(fw - 2)}" height="${r2(fh - 2)}" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    if (frame === 'round') s += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="${r2(rx - 1)}" ry="${r2(ry - 1)}" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    if (frame === 'bar') s += `<rect x="1" y="1" width="${r2(fw - 2)}" height="${r2(fh - 2)}" rx="4" fill="url(#g-c3-bar)" stroke="${INK}" stroke-width="2"/>`;

    // 움직임 표시: 나란한 선 세 줄(가운데가 가장 길다). 이웃 입자, 먼저 그린 표시, 칸의 테두리를 피하는 방향을 고른다.
    let marks = '';
    if (L > 0) {
      const off = 0.58 * r, lines = [[0, L], [off, 0.62 * L], [-off, 0.62 * L]], used = [];
      const sw = r2(clamp(1.7 * Math.sqrt(k), 1.2, 1.9));
      pts.forEach((c, idx) => {
        const reach = r + 3 + L + 4, nearC = pts.filter((o, i) => i !== idx && Math.hypot(o[0] - c[0], o[1] - c[1]) < reach + r + 2), nearU = used.filter(u => Math.hypot(u[0] - c[0], u[1] - c[1]) < reach + 3);
        const base = rnd() * 6.2832; let best = null;
        for (let t = 0; t < 16; t++) {
          const th = base + ((t * 7) % 16) * 0.3927, ux = Math.cos(th), uy = Math.sin(th), sam = []; let cl = 99;
          for (const [o, len] of lines) {
            const d0 = Math.sqrt(Math.max(0, r * r - o * o)) + 2.5 * Math.sqrt(k);
            for (let e = 0; e <= len + 0.01; e += Math.max(1.2, len / 6)) {
              const x = c[0] + ux * (d0 + e) - uy * o, y = c[1] + uy * (d0 + e) + ux * o; sam.push([x, y]);
              if (!inside(x, y, 2)) cl = Math.min(cl, -4);
              for (const n of nearC) cl = Math.min(cl, Math.hypot(n[0] - x, n[1] - y) - r - 1.5);
              for (const u of nearU) cl = Math.min(cl, Math.hypot(u[0] - x, u[1] - y) - 2.4);
            }
          }
          if (!best || cl > best.cl) best = { cl, th, sam };
          if (cl >= 1.5) break;
        }
        const ux = Math.cos(best.th), uy = Math.sin(best.th);
        for (const [o, len] of lines) {
          const d0 = Math.sqrt(Math.max(0, r * r - o * o)) + 2.5 * Math.sqrt(k);
          marks += `<line x1="${r2(c[0] + ux * d0 - uy * o)}" y1="${r2(c[1] + uy * d0 + ux * o)}" x2="${r2(c[0] + ux * (d0 + len) - uy * o)}" y2="${r2(c[1] + uy * (d0 + len) + ux * o)}" stroke="#44546a" stroke-width="${sw}" stroke-linecap="round"/>`;
        }
        used.push(...best.sam);
      });
    }
    s += marks;
    for (const c of pts) s += `<circle cx="${r2(c[0])}" cy="${r2(c[1])}" r="${r2(r)}" fill="url(#g-c3-ball)" stroke="#526177" stroke-width="${r2(clamp(1.4 * Math.sqrt(k), 1, 1.5))}"/>`;
    return { w: fw, h: fh, body: s, cols, rows, gap, r, level, pts };
  }

  const LEGEND = '입자 옆의 선이 길수록 입자의 운동이 활발하다.', LEGEND2 = ['입자 옆의 선이 길수록', '입자의 운동이 활발하다.'];
  function particlesLayout(p, k, maxW) {
    const seed = Math.round(num(p.seed, 7));
    let list = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!list.length) list = [{ tag: '(가)', level: 1 }, { tag: '(나)', level: 3 }];
    const vert = p.stack === 'v', sp = clamp(num(p.space, vert ? 12 : 14), 2, 60);
    const cs = list.map((q, i) => cluster(q, seed * 131 + i * 977 + 1, k));
    const tags = list.map(q => esc(q.tag)), notes = list.map(q => esc(q.note));
    let body = '', W, H;
    if (vert) {
      const colW = Math.max(0, ...tags.map(t => tw(t, 15)), ...notes.map(t => tw(t, 14)));
      const x0 = colW ? colW + 12 : 5; let y = 7;
      cs.forEach((c, i) => {
        const both = tags[i] && notes[i], rowH = Math.max(c.h, both ? 40 : tags[i] || notes[i] ? 18 : 0), cy = y + rowH / 2;
        body += move(x0, cy - c.h / 2, c.body);
        if (tags[i]) body += T(2, cy - (both ? 10 : 0), tags[i], { size: 15, weight: 700, anchor: 'start' });
        if (notes[i]) body += T(2, cy + (both ? 10 : 0), notes[i], { size: 14, anchor: 'start' });
        y += rowH + sp;
      });
      H = y - sp + 7; W = x0 + Math.max(...cs.map(c => c.w)) + 6;
      if (p.refLine) body += seg(x0 + cs[0].w - 1, 2, x0 + cs[0].w - 1, H - 2, SUB, 1.5, '4 3');
    } else {
      const maxH = Math.max(...cs.map(c => c.h)), anyTag = tags.some(Boolean), anyNote = notes.some(Boolean); let x = 4;
      cs.forEach((c, i) => {
        const sw = Math.max(c.w, tw(tags[i], 15) + 2, tw(notes[i], 14) + 2), mx = x + sw / 2;
        body += move(mx - c.w / 2, 4 + maxH - c.h, c.body); // 바닥을 맞춘다(이름표가 판 바로 아래에 온다)
        if (tags[i]) body += caption(mx, 4 + maxH + 15, tags[i]);
        if (notes[i]) body += T(mx, 4 + maxH + (anyTag ? 34 : 14), notes[i], { size: 14 });
        x += sw + sp;
      });
      W = x - sp + 4; H = 4 + maxH + (anyTag ? 25 : 0) + (anyNote ? (anyTag ? 19 : 23) : 0) + 4;
    }
    if (p.legend) {
      const own = typeof p.legend === 'string' ? esc(p.legend) : null, lines = own ? [own] : tw(LEGEND, 14) + 8 <= Math.max(W, maxW) ? [LEGEND] : LEGEND2;
      const lw = Math.max(...lines.map(t => tw(t, 14))) + 8;
      if (lw > W) { body = move((lw - W) / 2, 0, body); W = lw; }
      lines.forEach((t, i) => { body += T(W / 2, H + 9 + i * 19, t, { size: 14, weight: 500, fill: '#475467' }); });
      H += 4 + lines.length * 19;
    }
    return { W, H, body };
  }
  FIG.particles = p => {
    p = obj(p);
    const fw = num(p.w, 0) > 0, fh = num(p.h, 0) > 0, maxW = fw ? clamp(p.w, 80, 380) : 380, maxH = fh ? clamp(p.h, 60, 280) : 250;
    let k = 1, lay;
    for (let it = 0; it < 10; it++) {
      lay = particlesLayout(p, k, maxW);
      if ((lay.W <= maxW + 0.01 && lay.H <= maxH + 0.01) || k <= 0.3) break;
      k = Math.max(0.3, k * Math.min(maxW / lay.W, maxH / lay.H) * 0.97);
    }
    const W = fw ? maxW : Math.min(380, Math.ceil(lay.W)), H = fh ? maxH : Math.min(280, Math.ceil(lay.H));
    return svg(W, H, place(W, H, lay), '입자 모형');
  };

  // ═════════════════════════ 2. 온도계 ═════════════════════════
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
    const show = !plain && !!o.show, below = o.showAt === 'below', vt = show ? `${fmt(value)} ℃` : '';
    const tk = ticksOf(min, max, step), px = (yMin - yMax) / Math.max(1, tk.length - 1);
    const every = pickEvery(Math.max(1, Math.round(num(o.labelEvery, 2))), px, 16, tk.length);
    const labW = nums ? Math.max(...tk.filter((v, i) => i % every === 0).map(v => tw(fmt(v), 14))) : 0;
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
        if (major && nums) s += T(x1 + 14, y, fmt(v), { size: 14, anchor: 'start' });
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

  // ═════════════════════════ 3. 컵이나 비커 줄 ═════════════════════════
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
        ? `<path d="M${r2(xl(yL))},${r2(yL)} L${r2(xl(bot))},${r2(bot - 4)} Q${r2(xl(bot))},${r2(bot)} ${r2(xl(bot) + 5)},${r2(bot)} L${r2(xr(bot) - 5)},${r2(bot)} Q${r2(xr(bot))},${r2(bot)} ${r2(xr(bot))},${r2(bot - 4)} L${r2(xr(yL))},${r2(yL)} Z" fill="url(#g-c3-water)"/>`
        : `<path d="M${r2(xl(0))},${r2(yL)} L${r2(xl(0))},${r2(bot - 6)} Q${r2(xl(0))},${r2(bot)} ${r2(xl(0) + 6)},${r2(bot)} L${r2(xr(0) - 6)},${r2(bot)} Q${r2(xr(0))},${r2(bot)} ${r2(xr(0))},${r2(bot - 6)} L${r2(xr(0))},${r2(yL)} Z" fill="url(#g-c3-water)"/>`;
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

  // ═════════════════════════ 4. 시간과 온도 그래프 ═════════════════════════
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
    const yLabW = hideY ? 0 : Math.max(...yt.map(v => tw(fmt(v), F)));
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
      const ex = pickEvery(Math.max(1, Math.round(num(X.every, 1))), (xR - x0) / Math.max(1, xt.length - 1), Math.max(...xt.map(v => tw(fmt(v), F))) + 7, xt.length);
      xt.forEach((v, i) => { if (i % ex === 0 && !(corner && i === 0) && !skip(o.xSkip, v)) s += T(sx(v), y0 + 12, fmt(v), { size: F }); });
    }
    if (!hideY) {
      const ey = pickEvery(Math.max(1, Math.round(num(Y.every, 1))), (y0 - yT) / Math.max(1, yt.length - 1), 16, yt.length);
      yt.forEach((v, i) => { if (i % ey === 0 && !(corner && i === 0) && !skip(o.ySkip, v)) s += T(x0 - 6, sy(v), fmt(v), { size: F, anchor: 'end' }); });
    }
    if (corner) s += T(x0 - 7, y0 + 10, '0', { size: F });
    if (yl) s += T(2, 9, yl, { size: F, anchor: 'start' });
    if (xl) s += T(xR + ov, y0 + (numRow ? 32 : 13), xl, { size: F, anchor: 'end' });
    return { body: s, w: W, h: H, sx, sy, x0, y0, xR, yT, xmin, xmax, ymin, ymax, xstep, ystep, numRow, yLabel: yl, xLabel: xl };
  }

  // 곡선 하나의 모형: {kind, t0, t1, f(t) 값, path(sx, sy) 화면 경로}. FIG.parts.curveAt(curve, t)로 값을 얻을 수 있다.
  function curveModel(c, xmin, xmax) {
    c = obj(c); xmin = num(xmin, 0); xmax = num(xmax, 8);
    if (c.eq && typeof c.eq === 'object') {
      const e = c.eq, from = num(e.from, 70), to = num(e.to, 40), s = num(e.start, xmin), at = Math.max(1e-6, num(e.at, (xmax - xmin) / 2)), end = Math.max(s + at, num(e.end, xmax));
      return {
        kind: 'eq', t0: s, t1: end, pts: [[s, from], [s + at, to], [end, to]],
        f: t => (t <= s ? from : t >= s + at ? to : to + (from - to) * Math.pow(1 - (t - s) / at, 2)),
        path: (sx, sy) => `M${r2(sx(s))},${r2(sy(from))} Q${r2(sx(s + at / 2))},${r2(sy(to))} ${r2(sx(s + at))},${r2(sy(to))}` + (end > s + at + 1e-9 ? ` L${r2(sx(end))},${r2(sy(to))}` : ''),
      };
    }
    let pts = arr(c.pts).filter(q => Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1]) && q[0] !== null && q[1] !== null).map(q => [+q[0], +q[1]]).sort((a, b) => a[0] - b[0]);
    pts = pts.filter((q, i) => !i || q[0] > pts[i - 1][0] + 1e-9);
    const n = pts.length; if (n < 2) return null;
    const find = t => { let k = 0; while (k < n - 2 && t > pts[k + 1][0]) k++; return k; };
    if (c.kind === 'line') return {
      kind: 'line', t0: pts[0][0], t1: pts[n - 1][0], pts,
      f: t => { if (t <= pts[0][0]) return pts[0][1]; if (t >= pts[n - 1][0]) return pts[n - 1][1]; const k = find(t); return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (t - pts[k][0]) / (pts[k + 1][0] - pts[k][0]); },
      path: (sx, sy) => pts.map((q, i) => `${i ? 'L' : 'M'}${r2(sx(q[0]))},${r2(sy(q[1]))}`).join(' '),
    };
    // 단조 보간(점 사이에서 출렁이거나 넘치지 않는다. 이웃한 두 점의 값이 같으면 그 사이는 수평)
    const hh = [], dd = [], m = new Array(n).fill(0);
    for (let k = 0; k < n - 1; k++) { hh.push(pts[k + 1][0] - pts[k][0]); dd.push((pts[k + 1][1] - pts[k][1]) / hh[k]); }
    if (n === 2) m[0] = m[1] = dd[0];
    else {
      for (let k = 1; k < n - 1; k++) m[k] = dd[k - 1] * dd[k] <= 0 ? 0 : 3 * (hh[k - 1] + hh[k]) / ((2 * hh[k] + hh[k - 1]) / dd[k - 1] + (hh[k] + 2 * hh[k - 1]) / dd[k]);
      const end = (h0, h1, d0, d1) => { let v = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1); if (v * d0 <= 0) v = 0; else if (d0 * d1 <= 0 && Math.abs(v) > 3 * Math.abs(d0)) v = 3 * d0; return v; };
      m[0] = end(hh[0], hh[1], dd[0], dd[1]); m[n - 1] = end(hh[n - 2], hh[n - 3], dd[n - 2], dd[n - 3]);
    }
    return {
      kind: 'smooth', t0: pts[0][0], t1: pts[n - 1][0], pts,
      f: t => {
        if (t <= pts[0][0]) return pts[0][1]; if (t >= pts[n - 1][0]) return pts[n - 1][1];
        const k = find(t), h = hh[k], u = (t - pts[k][0]) / h, u2 = u * u, u3 = u2 * u;
        return (2 * u3 - 3 * u2 + 1) * pts[k][1] + (u3 - 2 * u2 + u) * h * m[k] + (-2 * u3 + 3 * u2) * pts[k + 1][1] + (u3 - u2) * h * m[k + 1];
      },
      path: (sx, sy) => {
        let d = `M${r2(sx(pts[0][0]))},${r2(sy(pts[0][1]))}`;
        for (let k = 0; k < n - 1; k++) d += ` C${r2(sx(pts[k][0] + hh[k] / 3))},${r2(sy(pts[k][1] + m[k] * hh[k] / 3))} ${r2(sx(pts[k + 1][0] - hh[k] / 3))},${r2(sy(pts[k + 1][1] - m[k + 1] * hh[k] / 3))} ${r2(sx(pts[k + 1][0]))},${r2(sy(pts[k + 1][1]))}`;
        return d;
      },
    };
  }

  // ■ FIG.tgraph(p) : 시간과 온도 그래프. 값은 모두 인자에서 계산해 그린다. 곡선은 모두 먹색이고 이름표로 구별한다.
  //   x: {max(8), step(1), label('시간(분)'), hide, every},  y: {min(0), max(80), step(10), label('온도(℃)'), hide, every}
  //   curves: [{tag, pts: [[t, T], …], kind: 'smooth'(기본, 단조 보간) | 'line'(꺾은선), dash, tagAt: 'start' | 'end' | 'mid' | [t, T]}]
  //           또는 {tag, eq: {from, to, at}} : from에서 출발해 at분에 정확히 to에 닿고 그 뒤 수평(T = to + (from − to)(1 − t/at)²)
  //           tagAt 기본값: eq는 'start'. 나머지는 끝이 다른 곡선과 떨어져 있으면 'end', 끝이 만나면 'start', 처음과 끝이 다 만나면 'mid'(가장 벌어진 곳)
  //   vlines: [{x, tag, to}], hlines: [{y, tag, to}] 점선 표시선(tag는 축 바깥에 쓴다. to는 선이 닿는 곳),  dots: [{x, y, tag, at: 'tr'|'tl'|'br'|'bl'}]
  //   w(340), h(236), small: true면 그림 보기용 작은 판(168 × 132, 눈금 숫자와 눈금선 없음), grid
  //   예) FIG.tgraph({x: {max: 8}, y: {max: 80}, curves: [{tag: 'A', eq: {from: 68, to: 40, at: 4}}, {tag: 'B', eq: {from: 16, to: 40, at: 4}}]})
  //       FIG.tgraph({x: {max: 5}, y: {max: 70}, curves: [{tag: '(가)', kind: 'line', pts: [[0, 20], [5, 60]]}, {tag: '(나)', kind: 'line', pts: [[0, 20], [5, 40]]}]})
  //       FIG.tgraph({small: true, curves: [{tag: 'A', pts: [[0, 70], [3, 55], [8, 50]]}, {tag: 'B', pts: [[0, 20], [3, 32], [8, 36]]}]})
  FIG.tgraph = p => {
    p = obj(p);
    const small = !!p.small, X = obj(p.x), Y = obj(p.y);
    const xmin = num(X.min, 0); let xmax = num(X.max, 8); if (!(xmax > xmin)) xmax = xmin + 8;
    const src = Array.isArray(p.curves) ? p.curves : [{ tag: 'A', eq: { from: 70, to: 40, at: 5 } }, { tag: 'B', eq: { from: 20, to: 40, at: 5 } }];
    const cs = src.map(c => { const m = curveModel(c, xmin, xmax); if (!m) return null; const o = obj(c); m.tag = esc(o.tag); m.dash = !!o.dash; m.tagAt = Array.isArray(o.tagAt) || ['start', 'end', 'mid'].includes(o.tagAt) ? o.tagAt : m.kind === 'eq' ? 'start' : null; return m; }).filter(Boolean).slice(0, 6);
    const ymin0 = num(Y.min, 0), yspan = Math.max(1e-9, num(Y.max, 80) - ymin0);
    // 이름표 자리를 정하지 않은 곡선: 끝이 다른 곡선과 떨어져 있으면 끝, 끝은 만나고 처음이 떨어져 있으면 처음, 둘 다 만나면 가장 벌어진 곳('mid')
    const meet = (c, at) => cs.some(o => o !== c && Math.abs(o[at] - c[at]) < 1e-6 && Math.abs(o.f(o[at]) - c.f(c[at])) < yspan * 0.06);
    cs.forEach(c => { if (c.tagAt === null) c.tagAt = !meet(c, 't1') ? 'end' : !meet(c, 't0') ? 'start' : 'mid'; });
    const vl = arr(p.vlines).filter(q => q && isFinite(+q.x)), hl = arr(p.hlines).filter(q => q && isFinite(+q.y)), dots = arr(p.dots).filter(q => q && isFinite(+q.x) && isFinite(+q.y));
    const endTagW = Math.max(0, ...cs.filter(c => c.tag && c.tagAt === 'end' && c.t1 >= xmax - (xmax - xmin) * 0.06).map(c => tw(c.tag, 15)));
    const A = axes({
      w: p.w, h: p.h, small, grid: p.grid, x: X, y: Y,
      padRight: endTagW ? endTagW + 12 : 0, padLeft: Math.max(0, ...hl.filter(q => q.tag).map(q => tw(esc(q.tag), 14) + 12)),
      tagRow: vl.some(q => q.tag), xSkip: vl.filter(q => q.tag).map(q => +q.x), ySkip: hl.filter(q => q.tag).map(q => +q.y),
    });
    const { sx, sy } = A; let s = A.body;
    vl.forEach(q => { const x = sx(+q.x); s += seg(x, A.y0, x, sy(num(q.to, A.ymax)), SUB, 1.5, '4 3'); if (q.tag) s += T(x, A.y0 + 12, esc(q.tag), { size: 14, weight: 700 }); });
    hl.forEach(q => { const y = sy(+q.y); s += seg(A.x0, y, sx(num(q.to, A.xmax)), y, SUB, 1.5, '4 3'); if (q.tag) s += T(A.x0 - 6, y, esc(q.tag), { size: 14, weight: 700, anchor: 'end' }); });
    cs.forEach(c => { s += path(c.path(sx, sy), { sw: 2.4, dash: c.dash ? '7 4' : null }); });
    // 이름표
    const tags = [];
    cs.forEach(c => {
      if (!c.tag) return;
      if (Array.isArray(c.tagAt)) { tags.push({ x: sx(num(c.tagAt[0], c.t0)), y: sy(num(c.tagAt[1], c.f(c.t0))), t: c.tag, free: true }); return; }
      if (c.tagAt === 'mid') { // 다른 곡선과 가장 벌어진 곳에서, 곡선에 수직인 쪽으로 띄워 쓴다
        let bt = (c.t0 + c.t1) / 2, bd = -1, up = true;
        for (let i = 2; i <= 38; i++) {
          const t = c.t0 + (c.t1 - c.t0) * i / 40, y = sy(c.f(t)); let d = Math.min(y - A.yT, A.y0 - y) * 0.6, u = true, dm = 1e9;
          cs.forEach(o => { if (o === c || t < o.t0 || t > o.t1) return; const g = Math.abs(sy(o.f(t)) - y); if (g < dm) { dm = g; u = y <= sy(o.f(t)); } });
          vl.forEach(q => { d = Math.min(d, Math.abs(sx(t) - sx(+q.x)) * 0.8); });
          d = Math.min(d, dm); if (d > bd) { bd = d; bt = t; up = u; }
        }
        const e = (c.t1 - c.t0) / 200, tx = sx(bt + e) - sx(bt - e), ty = sy(c.f(bt + e)) - sy(c.f(bt - e)), tl = Math.hypot(tx, ty) || 1;
        let nx = -ty / tl, ny = tx / tl; if ((ny < 0) !== up) { nx = -nx; ny = -ny; }
        tags.push({ x: sx(bt) + nx * 15, y: sy(c.f(bt)) + ny * 15, t: c.tag, free: true });
        return;
      }
      if (c.tagAt === 'start') {
        const rise = c.f(c.t0 + (c.t1 - c.t0) * 0.04) > c.f(c.t0) + 1e-9; let t = c.t0;
        for (let i = 0; i <= 40; i++) { t = c.t0 + (c.t1 - c.t0) * i / 80; const y = sy(c.f(t)); if (rise ? y + 22 <= A.y0 - 3 : y - 21 >= (A.yLabel ? 17 : 1)) break; }
        tags.push({ x: sx(t) + 9 + tw(c.tag, 15) / 2, y: sy(c.f(t)) + (rise ? 13 : -12), t: c.tag, g: 's' });
      } else tags.push({ x: sx(c.t1) + 7 + tw(c.tag, 15) / 2, y: sy(c.f(c.t1)), t: c.tag, g: 'e' });
    });
    // 끝 이름표가 서로 겹치면 위아래로 벌린다
    const ends = tags.filter(t => t.g === 'e').sort((a, b) => a.y - b.y);
    for (let it = 0; it < 6; it++) for (let i = 1; i < ends.length; i++) { const d = ends[i].y - ends[i - 1].y; if (d < 16 && Math.abs(ends[i].x - ends[i - 1].x) < 24) { ends[i - 1].y -= (16 - d) / 2; ends[i].y += (16 - d) / 2; } }
    tags.forEach(t => { s += T(t.x, t.y, t.t, { size: 15, weight: 700 }); });
    dots.forEach(q => {
      const x = sx(+q.x), y = sy(+q.y), at = ['tr', 'tl', 'br', 'bl'].includes(q.at) ? q.at : 'tr';
      s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="3.8" fill="${INK}" stroke="#fff" stroke-width="1"/>`;
      if (q.tag) s += T(x + (at[1] === 'r' ? 8 : -8), y + (at[0] === 't' ? -11 : 11), esc(q.tag), { size: 14, weight: 700, anchor: at[1] === 'r' ? 'start' : 'end' });
    });
    return svg(A.w, A.h, s, '시간과 온도 그래프');
  };

  // ═════════════════════════ 5. 맞닿은 두 물체 ═════════════════════════
  // ■ FIG.contact(p) : 두 물체(네모 덩어리)가 맞닿아 있다. 두 물체의 색은 온도와 무관한 옅은 회색과 옅은 베이지다.
  //   a: {tag('A'), temp, w(120), h(84)}, b: {tag('B'), temp, w(96), h(64)}  temp('70 ℃')는 물체 안에 쓴다(없으면 안 쓴다).
  //   arrow: 'none'(기본) | 'ab'(a에서 b로) | 'ba' | 'both' | 'ask'(물음표가 든 빈 자리)   arrowText: 화살표 안의 글(기본 '열')
  //   apart: true면 두 물체를 떼어 놓는다(맞닿기 전)
  //   예) FIG.contact({a: {tag: 'A', temp: '70 ℃'}, b: {tag: 'B', temp: '25 ℃'}, arrow: 'ask'})
  FIG.contact = p => {
    p = obj(p);
    const a = obj(p.a), b = obj(p.b), kind = ['ab', 'ba', 'both', 'ask'].includes(p.arrow) ? p.arrow : 'none';
    const ta = esc(a.temp), tb = esc(b.temp), ga = a.tag === undefined ? 'A' : esc(a.tag), gb = b.tag === undefined ? 'B' : esc(b.tag);
    const aw = clamp(Math.max(num(a.w, 120), tw(ta, 15) + 14), 48, 190), ah = clamp(num(a.h, 84), 36, 160);
    const bw = clamp(Math.max(num(b.w, 96), tw(tb, 15) + 14), 48, 190), bh = clamp(num(b.h, 64), 36, 160);
    const gap = p.apart ? 28 : 0, top = kind === 'none' ? 6 : 46, base = top + Math.max(ah, bh);
    const W = Math.max(aw + gap + bw + 24, 150), xa = (W - aw - gap - bw) / 2, xb = xa + aw + gap, xc = xa + aw + gap / 2;
    let s = seg(4, base + 1, W - 4, base + 1, '#b9c3d0', 2);
    s += `<rect x="${r2(xa)}" y="${r2(base - ah)}" width="${r2(aw)}" height="${r2(ah)}" rx="3" fill="url(#g-c3-blockA)" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="${r2(xb)}" y="${r2(base - bh)}" width="${r2(bw)}" height="${r2(bh)}" rx="3" fill="url(#g-c3-blockB)" stroke="${INK}" stroke-width="2"/>`;
    if (ta) s += T(xa + aw / 2, base - ah / 2, ta, { size: 15, weight: 700, halo: false });
    if (tb) s += T(xb + bw / 2, base - bh / 2, tb, { size: 15, weight: 700, halo: false });
    if (ga) s += caption(xa + aw / 2, base + 17, ga);
    if (gb) s += caption(xb + bw / 2, base + 17, gb);
    if (kind !== 'none') {
      const y = 22, at = p.arrowText == null ? '열' : esc(p.arrowText);
      if (kind === 'ask') s += `<rect x="${r2(xc - 40)}" y="${y - 15}" width="80" height="30" rx="8" fill="#fff" stroke="${SUB}" stroke-width="1.8" stroke-dasharray="5 4"/>` + T(xc, y + 0.5, '?', { size: 18, weight: 800, halo: false });
      else {
        const hw = 42, sh = 10, hh = 17, hl = 18, R = kind !== 'ba', Lh = kind !== 'ab';
        const pts = [];
        if (Lh) pts.push([xc - hw, y], [xc - hw + hl, y - hh], [xc - hw + hl, y - sh]); else pts.push([xc - hw, y - sh]);
        if (R) pts.push([xc + hw - hl, y - sh], [xc + hw - hl, y - hh], [xc + hw, y], [xc + hw - hl, y + hh], [xc + hw - hl, y + sh]); else pts.push([xc + hw, y - sh], [xc + hw, y + sh]);
        if (Lh) pts.push([xc - hw + hl, y + sh], [xc - hw + hl, y + hh]); else pts.push([xc - hw, y + sh]);
        s += poly(pts, '#fff', { sw: 2 }) + (at ? T(xc + (kind === 'ab' ? -5 : kind === 'ba' ? 5 : 0), y + 0.5, at, { size: 14, weight: 700, halo: false }) : '');
      }
    }
    return svg(Math.ceil(W), Math.ceil(base + (ga || gb ? 30 : 8)), s, '맞닿은 두 물체');
  };

  // ═════════════════════════ 6. 막대그래프 ═════════════════════════
  // ■ FIG.bars(p) : 막대그래프(물의 비열을 1로 했을 때의 값 자료용). 막대 색은 모두 같다.
  //   items: [{name, value}], max, step, yLabel('비열(물을 1로 했을 때)'), showValue(true), ref(점선 기준선을 그을 값), w(340), h(230)
  //   예) FIG.bars({items: [{name: '철', value: 0.11}, {name: '모래', value: 0.19}, {name: '알루미늄', value: 0.21}, {name: '콩기름', value: 0.47}, {name: '물', value: 1}]})
  FIG.bars = p => {
    p = obj(p);
    let items = arr(p.items).filter(q => q && typeof q === 'object' && isFinite(+q.value) && q.value !== null && q.value !== '').slice(0, 8);
    if (!items.length) items = [{ name: 'A', value: 0.2 }, { name: 'B', value: 0.5 }, { name: 'C', value: 1 }];
    const vals = items.map(q => Math.max(0, +q.value)), names = items.map(q => esc(q.name)), n = items.length;
    const W = clamp(num(p.w, 340), 150, 380), H = clamp(num(p.h, 230), 130, 280), showV = p.showValue !== false;
    const vmax = Math.max(...vals, 1e-9);
    let step = num(p.step, 0); if (!(step > 0)) step = niceStep(vmax * 1.1, 5);
    let max = num(p.max, 0); if (!(max >= vmax)) max = Math.ceil(vmax * (showV ? 1.12 : 1.02) / step - 1e-9) * step;
    if (max / step > 30) step = niceStep(max, 5);
    const yt = ticksOf(0, max, step), yl = p.yLabel == null ? '비열(물을 1로 했을 때)' : esc(p.yLabel);
    const ml = Math.max(...yt.map(v => tw(fmt(v), 14))) + 12, x0 = ml, xR = W - 8, slot = (xR - x0) / n;
    const stag = names.some((t, i) => i && (tw(t, 14) + tw(names[i - 1], 14)) / 2 + 6 > slot), mt = yl ? 30 : 12, y0 = H - (stag ? 42 : 24), yT = mt;
    const sy = v => y0 - v / max * (y0 - yT), bw = Math.min(42, slot * 0.56);
    const ey = pickEvery(1, (y0 - yT) / Math.max(1, yt.length - 1), 16, yt.length);
    let s = '';
    yt.forEach((v, i) => { if (i) s += seg(x0, sy(v), xR, sy(v), '#dde3ea', 1); if (i % ey === 0) s += T(x0 - 6, sy(v), fmt(v), { size: 14, anchor: 'end' }); });
    if (isFinite(+p.ref) && p.ref != null && +p.ref > 0 && +p.ref <= max) s += seg(x0, sy(+p.ref), xR, sy(+p.ref), SUB, 1.5, '5 4');
    vals.forEach((v, i) => {
      const cx = x0 + slot * (i + 0.5), y = sy(Math.min(v, max));
      s += `<rect x="${r2(cx - bw / 2)}" y="${r2(y)}" width="${r2(bw)}" height="${r2(Math.max(0, y0 - y))}" fill="url(#g-c3-col)" stroke="${INK}" stroke-width="1.8"/>`;
      if (showV) s += T(cx, y - 10, fmt(v), { size: 14 });
      if (names[i]) s += T(cx, y0 + 13 + (stag && i % 2 ? 18 : 0), names[i], { size: 14, weight: 700 });
    });
    s += seg(x0, yT - 6, x0, y0, INK, 2) + seg(x0, y0, xR, y0, INK, 2);
    if (yl) s += T(2, 10, yl, { size: 14, anchor: 'start' });
    return svg(W, H, s, '막대그래프');
  };

  // ═════════════════════════ 7. 두 겹 띠 ═════════════════════════
  // ■ FIG.parts.bendDir(p) : 띠 끝이 움직이는 방향 'up' | 'down' | 'none'.
  //   state가 'hot'이 아니면 'none'. bend가 'auto'면 열팽창 정도(exp)가 큰 쪽이 바깥(볼록한 쪽)이 되게 정한다:
  //   위쪽 exp가 크면 'down', 아래쪽 exp가 크면 'up', 같으면 'none'.
  function bendDir(p) {
    p = obj(p);
    if (p.state !== 'hot') return 'none';
    if (p.bend === 'up' || p.bend === 'down' || p.bend === 'none') return p.bend;
    const et = num(obj(p.top).exp, 2), eb = num(obj(p.bottom).exp, 1);
    return et > eb ? 'down' : et < eb ? 'up' : 'none';
  }
  // 띠의 모양: 고정된 끝(또는 가운데)을 원점으로 하고, 길이 s인 곳의 가운데 선 위치와 위쪽 법선을 돌려준다.
  function stripGeom(len, phi, dir, fixed) {
    const R = dir && phi > 1e-6 ? len / phi : 0, mir = fixed === 'right' ? -1 : 1;
    const at = sv => { if (!R) return [mir * sv, 0, 0, -1]; const a = sv / R; return [mir * R * Math.sin(a), dir * R * (1 - Math.cos(a)), mir * dir * Math.sin(a), -Math.cos(a)]; };
    return { at, s0: fixed === 'none' ? -len / 2 : 0, s1: fixed === 'none' ? len / 2 : len };
  }
  // ■ FIG.parts.strip(o) : 두 겹 띠의 몸통만. o: {len(200), th(한 겹 두께 8), dir(-1 위로, 0 곧게, 1 아래로), phi(휜 각도, 라디안 0.75), fixed}
  //   {body, w, h, ox, oy(원점의 자리), at(s)}를 돌려준다.
  const TOPC = '#f1f4f8', BOTC = '#8d9cb0';
  function stripRaw(len, th, phi, dir, fixed) {
    const g = stripGeom(len, phi, dir, fixed), N = 28, up = [], mid = [], dn = [];
    for (let i = 0; i <= N; i++) { const q = g.at(g.s0 + (g.s1 - g.s0) * i / N); up.push([q[0] + q[2] * th, q[1] + q[3] * th]); mid.push([q[0], q[1]]); dn.push([q[0] - q[2] * th, q[1] - q[3] * th]); }
    const body = poly(up.concat(mid.slice().reverse()), TOPC, { sw: 1.8 }) + poly(mid.concat(dn.slice().reverse()), BOTC, { sw: 1.8 });
    return { g, body, pts: up.concat(dn) };
  }
  function strip(o) {
    o = obj(o);
    const len = clamp(num(o.len, 200), 40, 360), th = clamp(num(o.th, 8), 3, 16), dir = num(o.dir, 0) > 0 ? 1 : num(o.dir, 0) < 0 ? -1 : 0, fixed = ['left', 'right', 'none'].includes(o.fixed) ? o.fixed : 'left';
    const raw = stripRaw(len, th, clamp(num(o.phi, 0.75), 0, 1.4), dir, fixed);
    const xs = raw.pts.map(q => q[0]), ys = raw.pts.map(q => q[1]), x0 = Math.min(...xs) - 2, y0 = Math.min(...ys) - 2;
    return { body: move(-x0, -y0, raw.body), w: Math.max(...xs) - x0 + 2, h: Math.max(...ys) - y0 + 2, ox: -x0, oy: -y0, at: sv => { const q = raw.g.at(sv); return [q[0] - x0, q[1] - y0, q[2], q[3]]; } };
  }
  // 작은 가열 장치(불꽃). (x, y)는 불꽃 꼭대기
  const flame = (x, y) => `<path d="M${r2(x)},${r2(y)} C${r2(x + 9)},${r2(y + 9)} ${r2(x + 9)},${r2(y + 22)} ${r2(x)},${r2(y + 22)} C${r2(x - 9)},${r2(y + 22)} ${r2(x - 9)},${r2(y + 9)} ${r2(x)},${r2(y)} Z" fill="#f5a244" stroke="#b9661c" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M${r2(x)},${r2(y + 10)} C${r2(x + 4)},${r2(y + 15)} ${r2(x + 4)},${r2(y + 21)} ${r2(x)},${r2(y + 21)} C${r2(x - 4)},${r2(y + 21)} ${r2(x - 4)},${r2(y + 15)} ${r2(x)},${r2(y + 10)} Z" fill="#fde7a3"/>` +
    `<rect x="${r2(x - 2)}" y="${r2(y + 21)}" width="4" height="5" fill="${INK}"/>` +
    `<path d="M${r2(x - 9)},${r2(y + 26)} L${r2(x + 9)},${r2(y + 26)} L${r2(x + 15)},${r2(y + 38)} L${r2(x - 15)},${r2(y + 38)} Z" fill="#e3e8ef" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const FLAME_H = 39;

  function stripPanel(p, W0) {
    p = obj(p);
    const top = obj(p.top), bottom = obj(p.bottom), fixed = ['left', 'right', 'none'].includes(p.fixed) ? p.fixed : 'left';
    const tt = top.tag === undefined ? 'A' : esc(top.tag), tb = bottom.tag === undefined ? 'B' : esc(bottom.tag);
    const dn = bendDir(p), dir = dn === 'down' ? 1 : dn === 'up' ? -1 : 0;
    const th = clamp(num(p.th, 8), 5, 12), amount = clamp(num(p.amount, 1), 0.3, 1.6), phi = 0.75 * amount;
    const len = clamp(num(p.len, W0 - 16 - (fixed === 'none' ? 0 : 19)), 60, 345);
    const raw = stripRaw(len, th, phi, dir, fixed), g = raw.g, mir = fixed === 'right' ? -1 : 1;
    const bb = [1e9, 1e9, -1e9, -1e9], ext = (x, y) => { bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], y); };
    raw.pts.forEach(q => ext(q[0], q[1]));
    let s = raw.body;
    if (fixed !== 'none') { // 받침(띠의 끝을 물고 있다)
      const x = mir > 0 ? -18 : -3;
      s += `<rect x="${x}" y="-25" width="21" height="50" rx="3" fill="url(#g-c3-hatch)" stroke="${INK}" stroke-width="2"/>`;
      ext(x - 1, -26); ext(x + 22, 26);
    }
    if (p.room === 'both') { // 그림 보기 여러 장의 크기를 맞추려고 위아래로 휠 자리를 모두 비워 둔다
      const d = (len / phi) * (1 - Math.cos(fixed === 'none' ? phi / 2 : phi)) + th;
      ext(0, -d); ext(0, d);
    }
    // 이름표: 띠의 법선 쪽으로 띄워 쓰고 지시선으로 잇는다
    const sl = fixed === 'none' ? -0.27 * len : 0.36 * len, q = g.at(sl), hw = Math.max(tw(tt, 15), tw(tb, 15)) / 2;
    const label = (txt, sign) => {
      if (!txt) return;
      const lx = q[0] + sign * q[2] * (th + 22), ly = q[1] + sign * q[3] * (th + 22);
      s += leader(lx - sign * q[2] * 10, ly - sign * q[3] * 10, q[0] + sign * q[2] * th * 0.5, q[1] + sign * q[3] * th * 0.5) +
        `<circle cx="${r2(q[0] + sign * q[2] * th * 0.5)}" cy="${r2(q[1] + sign * q[3] * th * 0.5)}" r="1.9" fill="${sign > 0 ? SUB : '#fff'}"/>` + T(lx, ly, txt, { size: 15, weight: 700 });
      ext(lx - tw(txt, 15) / 2 - 2, ly - 9); ext(lx + tw(txt, 15) / 2 + 2, ly + 9);
    };
    label(tt, 1); label(tb, -1);
    if (p.heater) {
      const sf = fixed === 'none' ? 0.12 * len : Math.min(0.86 * len, Math.max(0.66 * len, sl + hw + 26));
      const f = g.at(sf); let yb = -1e9;
      for (let e = -14; e <= 14; e += 4) { const c = g.at(clamp(sf + e, g.s0, g.s1)); yb = Math.max(yb, c[1] - c[3] * th); }
      s += flame(f[0], yb + 8); ext(f[0] - 16, yb + 8); ext(f[0] + 16, yb + 8 + FLAME_H);
    }
    return { body: s, bb, dir: dn };
  }
  // ■ FIG.bistrip(p) : 서로 다른 두 재료를 붙인 띠. 휘는 방향은 재료의 열팽창 정도에서 계산한다.
  //   top: {tag('A'), exp(2)}, bottom: {tag('B'), exp(1)}  exp는 열팽창 정도(그림에 쓰지 않고 휘는 방향 계산에만 쓴다)
  //   fixed: 'left'(기본) | 'right' | 'none'   state: 'cold'(기본, 곧은 띠) | 'hot'
  //   bend: 'auto'(기본. exp가 큰 쪽이 바깥. 위쪽이 크면 띠 끝이 아래로) | 'up' | 'down' | 'none'(오답 그림용으로 강제)
  //   amount(1, 0.3~1.6 휘는 정도), heater(true면 띠 아래에 불꽃), w(300), room: 'both'면 위아래 휠 자리를 모두 비워 캔버스 크기를 맞춘다
  //   panels: [{tag, …위 인자}] 여러 장을 위아래로 쌓는다(인자는 바깥 것을 물려받는다)
  //   예) FIG.bistrip({top: {tag: 'A', exp: 1}, bottom: {tag: 'B', exp: 2}, state: 'hot', heater: true})
  //       FIG.bistrip({w: 170, room: 'both', state: 'hot', bend: 'up'})
  FIG.bistrip = p => {
    p = obj(p);
    const Wd = clamp(num(p.w, 300), 110, 380);
    const list = Array.isArray(p.panels) && p.panels.length ? p.panels.slice(0, 3).map(q => Object.assign({}, p, obj(q), { panels: null })) : [p];
    const tags = list.map(q => (list.length > 1 || q.tag ? esc(q.tag) : '')), colW = Math.max(0, ...tags.map(t => tw(t, 15)));
    const xoff = colW ? colW + 8 : 0, ps = list.map(q => stripPanel(q, Wd - xoff));
    const minX = Math.min(...ps.map(q => q.bb[0])), maxX = Math.max(...ps.map(q => q.bb[2]));
    const W = Math.min(380, Math.max(Wd, Math.ceil(xoff + maxX - minX + 12)));
    const dx = xoff + (W - xoff - (maxX - minX)) / 2 - minX;
    let y = 6, s = '';
    ps.forEach((q, i) => {
      const hgt = q.bb[3] - q.bb[1];
      s += move(dx, y - q.bb[1], q.body);
      if (tags[i]) s += T(2, y - q.bb[1], tags[i], { size: 15, weight: 700, anchor: 'start' });
      y += hgt + 12;
    });
    return svg(W, Math.min(280, Math.ceil(y - 12 + 6)), s, '두 겹 띠');
  };

  // ═════════════════════════ 8. 가열 장치 위의 비커 ═════════════════════════
  // ■ FIG.parts.heaterPlate(o) : 전기 가열판. o: {w(240), h(40)}. 윗면이 y = 0이다.
  function heaterPlate(o) {
    o = obj(o);
    const w = clamp(num(o.w, 240), 90, 372), h = clamp(num(o.h, 40), 28, 70), my = 9 + (h - 15) / 2;
    const s = `<rect x="16" y="${h - 6}" width="18" height="5" rx="1.5" fill="${INK}"/><rect x="${w - 34}" y="${h - 6}" width="18" height="5" rx="1.5" fill="${INK}"/>` +
      `<rect x="7" y="8" width="${w - 14}" height="${h - 14}" rx="5" fill="url(#g-c3-plate)" stroke="${INK}" stroke-width="2"/>` +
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
  //   예) FIG.heatset({beakers: [{tag: 'A', label: '물 100 g'}, {tag: 'B', label: '식용유 100 g'}]})
  FIG.heatset = p => {
    p = obj(p);
    let list = arr(p.beakers).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ tag: 'A', label: '물 100 g' }, { tag: 'B', label: '식용유 100 g' }];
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

  // ═════════════════════════ 9. 조립용 부품 ═════════════════════════
  // 레슨 전용 그림(figs/lN.js)에서 다시 쓰는 속 부품. 모두 왼쪽 위가 원점인 {body, w, h, …}를 돌려준다. K.move(x, y, 부품.body)로 놓는다.
  //   particleCluster(o) 입자 판 하나(o는 FIG.particles의 panels 한 칸과 같고 seed를 더 받는다. 이름표는 그리지 않는다)
  //   thermometer(o)     온도계({value, min, max, step, labelEvery, h, show, nums} 또는 눈금 없는 {plain: true, level: 0~1, h, thick})
  //   beaker(o)          비커나 컵({kind, w, h, fill}). liquid(액체)와 glass(유리)를 따로도 준다. yL 수면, yB 안쪽 바닥
  //   axes(o)            축과 눈금, sx, sy         heaterPlate(o) 가열판        strip(o) 두 겹 띠 몸통
  //   curveAt(curve, t, xmax) FIG.tgraph의 곡선 한 줄이 t일 때 가지는 값     bendDir(p) 두 겹 띠 끝이 움직이는 방향
  FIG.parts = {
    particleCluster: o => { const c = cluster(o, Math.round(num(obj(o).seed, 7)) * 131 + 1, 1); return { body: c.body, w: c.w, h: c.h, pts: c.pts, gap: c.gap, r: c.r }; },
    thermometer, beaker, axes, heaterPlate, strip, bendDir, flame,
    curveAt: (c, t, xmax) => { const m = curveModel(c, 0, num(xmax, 8)); return m ? m.f(+t) : null; },
    textWidth: tw,
  };
})(FIG);

/* ====================== 레슨 1 온도와 입자 운동 ====================== */
// 중1 Ⅲ 열 · 레슨 1 온도와 입자 운동 · 레슨 전용 그림. FIG.l1_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l1_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l1_models  입자 모형 판 여럿을 격자로 놓는다. 공용 FIG.particles로 안 되는 두 가지에 쓴다:
//                  판 넷을 두 줄로 놓기(18번), 판 사이에 물음표가 든 빈칸 두기(19번).
//
// 입자 판은 figs/common.js의 FIG.parts.particleCluster를 그대로 쓴다(입자 색, 움직임 표시의 길이 단계가 공용 그림과 같다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { cluster: o => FIG.parts.particleCluster(o), textWidth: (t, z) => FIG.parts.textWidth(t, z) };

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const LEGEND = '입자 옆의 선이 길수록 입자의 운동이 활발하다.';

  // ═════════════════════════ 1. 입자 모형 판 여럿(격자, 빈칸) ═════════════════════════
  // ■ FIG.l1_models(p) : 입자 모형 판을 한 줄에 perRow개씩 격자로 놓는다. 판마다 이름표를 붙이고, 판 하나를 물음표가 든 빈칸으로 둘 수 있다.
  //   panels : [{tag, blank, size, cols, rows, gap, r, level, jitter, seed}]
  //     tag    판 이름표('(가)', '30 ℃'). 없으면 안 쓴다.
  //     blank  true면 입자 대신 점선 테두리와 물음표만 그린다(size가 칸의 크기).
  //     size   [w, h] 칸 크기. 한 그림의 판은 모두 같은 크기로 준다(주지 않으면 [110, 110]).
  //     cols, rows, gap, r, level, jitter : FIG.particles의 판 하나와 같다(공용 부품이 그린다).
  //     seed   그 판의 난수 씨앗(주지 않으면 그림의 seed와 판의 차례에서 정한다).
  //   perRow : 한 줄에 놓는 판의 수(기본: 모두 한 줄)
  //   tagAt  : 'below'(판 아래 가운데, 기본) | 'left'(판 왼쪽. 두 줄로 놓을 때 높이를 아낀다)
  //   space  : 판 사이 가로 간격(기본 12)   rowSpace : 줄 사이 간격(기본 10)
  //   legend : true면 그림 아래에 "입자 옆의 선이 길수록 입자의 운동이 활발하다."를 쓴다   seed : 난수 씨앗(기본 7)
  //   조심할 것: 한 그림의 판끼리는 cols, rows, r을 같게 하고, 온도가 높은 판일수록 level과 gap을 크게 준다(GUIDE 8절).
  //             이름표나 그림 설명글에 답이 되는 말을 쓰지 않는다. 4단계(표시 23px)는 gap 41 이상에서만 표시가 엉키지 않는다.
  //   예) FIG.l1_models({perRow: 2, tagAt: 'left', legend: true, panels: [
  //         {tag: '(가)', cols: 3, rows: 2, level: 3, gap: 36, size: [138, 96]}, {tag: '(나)', cols: 3, rows: 2, level: 1, gap: 24, size: [138, 96]},
  //         {tag: '(다)', cols: 3, rows: 2, level: 4, gap: 43, size: [138, 96]}, {tag: '(라)', cols: 3, rows: 2, level: 2, gap: 30, size: [138, 96]}]})
  //       FIG.l1_models({legend: true, panels: [
  //         {tag: '30 ℃', cols: 2, rows: 3, level: 1, gap: 24, size: [100, 140]}, {tag: '50 ℃', blank: true, size: [100, 140]},
  //         {tag: '70 ℃', cols: 2, rows: 3, level: 3, gap: 37, size: [100, 140]}]})
  FIG.l1_models = p => {
    p = obj(p);
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!list.length) list = [{ tag: '(가)', level: 1 }, { tag: '(나)', blank: true }, { tag: '(다)', level: 3 }];
    const seed = Math.round(num(p.seed, 7));
    const perRow = clamp(Math.round(num(p.perRow, list.length)), 1, list.length);
    const sp = clamp(num(p.space, 12), 2, 60), rowSp = clamp(num(p.rowSpace, 10), 2, 60), left = p.tagAt === 'left';
    const cells = list.map((q, i) => {
      const sz = Array.isArray(q.size) && num(q.size[0], 0) >= 30 && num(q.size[1], 0) >= 30 ? [q.size[0], q.size[1]] : [110, 110];
      const tag = esc(q.tag);
      if (q.blank) {
        const body = `<rect x="1" y="1" width="${r2(sz[0] - 2)}" height="${r2(sz[1] - 2)}" rx="8" fill="#fff" stroke="${SUB}" stroke-width="2" stroke-dasharray="6 5"/>` +
          T(sz[0] / 2, sz[1] / 2 + 1, '?', { size: 26, weight: 800, fill: SUB, halo: false });
        return { w: sz[0], h: sz[1], body, tag };
      }
      const c = P.cluster(Object.assign({}, q, { size: sz, frame: 'box', seed: num(q.seed, seed + i * 9) }));
      return { w: c.w, h: c.h, body: c.body, tag };
    });
    const anyTag = cells.some(c => c.tag);
    const tagW = Math.max(0, ...cells.map(c => P.textWidth(c.tag, 15)));
    const cw = Math.max(...cells.map(c => c.w)), ch = Math.max(...cells.map(c => c.h));
    const slotW = left ? (anyTag ? tagW + 8 : 0) + cw : Math.max(cw, tagW + 2);
    const slotH = ch + (!left && anyTag ? 25 : 0);
    const nRow = Math.ceil(cells.length / perRow);
    let W = 4 + perRow * slotW + (perRow - 1) * sp + 4, H = 4 + nRow * slotH + (nRow - 1) * rowSp + 4, body = '';
    cells.forEach((c, i) => {
      const col = i % perRow, row = Math.floor(i / perRow), x = 4 + col * (slotW + sp), y = 4 + row * (slotH + rowSp);
      if (left) {
        const bx = x + (anyTag ? tagW + 8 : 0);
        body += move(bx + (cw - c.w) / 2, y + (ch - c.h) / 2, c.body);
        if (c.tag) body += T(x + tagW / 2, y + ch / 2, c.tag, { size: 15, weight: 700 });
      } else {
        body += move(x + (slotW - c.w) / 2, y + ch - c.h, c.body);
        if (c.tag) body += caption(x + slotW / 2, y + ch + 15, c.tag);
      }
    });
    if (p.legend) {
      const lw = P.textWidth(LEGEND, 14) + 8;
      if (lw > W) { body = move((lw - W) / 2, 0, body); W = lw; }
      body += T(W / 2, H + 9, LEGEND, { size: 14, weight: 500, fill: '#475467' });
      H += 4 + 19;
    }
    return svg(Math.ceil(W), Math.ceil(H), body, '입자 모형');
  };
})(FIG);

/* ====================== 레슨 2 열평형 ====================== */
// 중1 Ⅲ 열 · 레슨 2 열평형 · 레슨 전용 그림. FIG.l2_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l2_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l2_blocks       바닥선 위에 나란히 놓은 물체 여럿(맞닿거나 떨어져 있다)과 이웃한 두 물체 사이의 화살표
//   FIG.l2_calorimeter  열량계에 알루미늄 컵을 넣고 온도 센서 둘을 꽂은 실험 장치의 단면(기호 또는 이름표, 센서 끝의 위치)
//   FIG.l2_bath         물이 든 그릇에 담근 물이 든 컵(두 물의 온도 숫자)
//   FIG.l2_twograph     시간과 온도 그래프 두 장을 나란히 놓은 그림
//
// 색의 약속은 공용 그림과 같다: 물은 온도와 상관없이 옅은 하늘색 한 가지, 물체의 색은 자리에 따른 색이지 온도와 상관없다.
// 비커, 축, 곡선의 값은 figs/common.js의 FIG.parts(beaker, axes, curveAt)를 쓴다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { beaker: o => FIG.parts.beaker(o), axes: o => FIG.parts.axes(o), curveAt: (c, t, m) => FIG.parts.curveAt(c, t, m), textWidth: (t, z) => FIG.parts.textWidth(t, z) };

  K.addDefs('<linearGradient id="g-l2-blockC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eff3ec"/><stop offset="1" stop-color="#d2dccb"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0f3f7"/><stop offset="1" stop-color="#dbe1e9"/></linearGradient>');

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const tw = (t, z) => P.textWidth(t, z);
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // 지시선이 닿는 곳의 작은 점(짙은 선 위에서도, 옅은 면 위에서도 보이게 흰 속과 먹 테두리)
  const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.5" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`;

  // ═════════════════════════ 1. 나란히 놓은 물체 ═════════════════════════
  // ■ FIG.l2_blocks(p) : 바닥선 위에 네모 물체를 왼쪽부터 나란히 놓는다. 이웃한 두 물체는 맞닿거나 떨어져 있고,
  //   이웃한 두 물체의 경계 위에 열이 이동하는 방향을 나타내는 화살표를 그릴 수 있다.
  //   items  : [{tag('A'), temp('55 ℃', 물체 안에 쓴다), w(60), h(56)}]  4개까지
  //   joins  : 이웃한 물체 사이마다 'touch'(기본. 맞닿아 있다) | 'apart'(떨어져 있다)   예) 셋이면 ['touch', 'apart']
  //   arrows : 이웃한 물체 사이마다 'r'(왼쪽 물체에서 오른쪽 물체로) | 'l'(오른쪽에서 왼쪽으로) | 'none'(기본. 화살표 없음)
  //            방향은 온도에서 계산하지 않고 준 대로 그린다(그림 보기의 오답을 만들 수 있게). 정답 그림은 온도와 맞는지 직접 확인한다.
  //   arrowRow : true면 화살표가 하나도 없어도 화살표 줄의 자리를 비워 둔다(그림 보기 다섯 장의 크기를 맞춘다)
  //   gap(30) : 떨어져 있는 물체 사이의 거리,  w : 캔버스 폭을 고정한다(내용물은 가운데에 놓인다)
  //   예) FIG.l2_blocks({arrowRow: true, arrows: ['r', 'l'], items: [{tag: 'A', temp: '55 ℃', w: 58, h: 62}, {tag: 'B', temp: '30 ℃', w: 50, h: 48}, {tag: 'C', temp: '95 ℃', w: 48, h: 36}]})
  //       FIG.l2_blocks({joins: ['touch', 'apart'], items: [{tag: 'A', temp: '85 ℃'}, {tag: 'B', temp: '15 ℃'}, {tag: 'C', temp: '45 ℃'}]})
  FIG.l2_blocks = p => {
    p = obj(p);
    let items = arr(p.items).filter(q => q && typeof q === 'object').slice(0, 4);
    if (!items.length) items = [{ tag: 'A', temp: '55 ℃' }, { tag: 'B', temp: '30 ℃' }, { tag: 'C', temp: '95 ℃' }];
    const n = items.length, joins = arr(p.joins), arrows = arr(p.arrows);
    const bs = items.map(it => { const t = esc(it.temp); return { tag: esc(it.tag), temp: t, w: clamp(Math.max(num(it.w, 60), tw(t, 14) + 10), 40, 150), h: clamp(num(it.h, 56), 30, 150) }; });
    const gapOf = i => (joins[i] === 'apart' ? clamp(num(p.gap, 30), 12, 80) : 0);
    const isArrow = a => a === 'r' || a === 'l';
    const anyArrow = p.arrowRow === true || arrows.slice(0, n - 1).some(isArrow);
    const top = anyArrow ? 32 : 6, base = top + Math.max(...bs.map(b => b.h));
    let cw = 0; bs.forEach((b, i) => { cw += b.w + (i < n - 1 ? gapOf(i) : 0); });
    const W = Math.ceil(clamp(num(p.w, cw + 16), cw + 12, 380)), anyTag = bs.some(b => b.tag);
    const FILL = ['url(#g-c3-blockA)', 'url(#g-c3-blockB)', 'url(#g-l2-blockC)', 'url(#g-c3-blockA)'];
    let x = (W - cw) / 2, s = seg(4, base + 1, W - 4, base + 1, '#b9c3d0', 2);
    const jx = [];
    bs.forEach((b, i) => {
      s += `<rect x="${r2(x)}" y="${r2(base - b.h)}" width="${r2(b.w)}" height="${r2(b.h)}" rx="3" fill="${FILL[i]}" stroke="${INK}" stroke-width="2"/>`;
      if (b.temp) s += T(x + b.w / 2, base - b.h / 2, b.temp, { size: 14, weight: 700, halo: false });
      if (b.tag) s += caption(x + b.w / 2, base + 17, b.tag);
      x += b.w;
      if (i < n - 1) { jx.push(x + gapOf(i) / 2); x += gapOf(i); }
    });
    // 화살표: 두 물체의 경계 바로 위쪽 줄에, 경계를 가운데로 하여 그린다
    jx.forEach((cx, i) => {
      if (!isArrow(arrows[i])) return;
      const d = arrows[i] === 'r' ? 1 : -1, y = 15;
      s += poly([[cx - 15 * d, y - 4.5], [cx + 3 * d, y - 4.5], [cx + 3 * d, y - 9.5], [cx + 15 * d, y], [cx + 3 * d, y + 9.5], [cx + 3 * d, y + 4.5], [cx - 15 * d, y + 4.5]], '#fff', { sw: 1.8 });
    });
    return svg(W, Math.ceil(base + (anyTag ? 30 : 8)), s, '나란히 놓은 물체');
  };

  // ═════════════════════════ 2. 열량계 실험 장치의 단면 ═════════════════════════
  // ■ FIG.l2_calorimeter(p) : 뚜껑을 닫은 열량계(바깥의 큰 통)에 물을 담고, 물이 든 알루미늄 컵을 그 속에 넣은 뒤
  //   온도 센서 둘을 뚜껑을 지나 컵 속의 물과 컵 바깥의 물에 하나씩 꽂은 모습의 단면. 두 물의 색은 같다.
  //   names   : {cal('A'), cup('B'), sensor('C')}  열량계, 알루미늄 컵, 온도 센서(컵 바깥의 물에 꽂은 것)에 붙이는 글. ''를 주면 붙이지 않는다.
  //   badge   : true(기본. names를 동그란 기호로 그린다: 이름을 묻는 문항) | false(names를 글자 이름표로 쓴다)
  //   sensors : [{tag, tip}, {tag, tip}]  첫째는 컵 속의 물에, 둘째는 컵 바깥의 물에 꽂은 센서.
  //             tag는 센서 머리 옆에 쓰는 글('(가)' 등, 기본 없음),  tip은 센서 끝의 위치 'mid'(기본. 물 가운데) | 'bottom'(바닥에 닿아 있다)
  //   water   : true(기본)면 물의 이름표를 쓴다.  hot('뜨거운 물') 컵 바깥의 물, cold('찬물') 컵 속의 물의 이름표 글
  //   예) FIG.l2_calorimeter({})                                이름을 묻는 그림(기호 A, B, C)
  //       FIG.l2_calorimeter({badge: false, names: {cal: '열량계', cup: '알루미늄 컵', sensor: ''}, sensors: [{tag: '(가)'}, {tag: '(나)', tip: 'bottom'}]})
  FIG.l2_calorimeter = p => {
    p = obj(p);
    const nm = obj(p.names), sym = p.badge !== false, F = 14;
    const nCal = nm.cal === undefined ? 'A' : esc(nm.cal), nCup = nm.cup === undefined ? 'B' : esc(nm.cup), nSen = nm.sensor === undefined ? 'C' : esc(nm.sensor);
    const sens = [obj(arr(p.sensors)[0]), obj(arr(p.sensors)[1])];
    const water = p.water !== false, hot = p.hot === undefined ? '뜨거운 물' : esc(p.hot), cold = p.cold === undefined ? '찬물' : esc(p.cold);
    const lw = sym ? (nCal || nCup ? 24 : 0) : Math.max(tw(nCal, F), tw(nCup, F));
    const x0 = lw ? lw + 24 : 12, CW = 176, wall = 11, x1 = x0 + CW, xi0 = x0 + wall, xi1 = x1 - wall; // 열량계의 바깥 벽과 안쪽 벽
    const yT = 62, yB = 216, yIB = yB - wall, yS = 98;       // 열량계의 윗면, 바깥 바닥, 안쪽 바닥, 컵 바깥 물의 수면
    const cl = xi0 + 14, cr = cl + 74, cT = 80, cB = yIB - 2.2, cS = 104; // 컵의 왼쪽, 오른쪽, 위, 바닥, 컵 속 물의 수면
    const s1x = (cl + cr) / 2, s2x = (cr + xi1) / 2 + 2;
    const rw = Math.max(water && hot ? tw(hot, F) : 0, nSen ? (sym ? 24 : tw(nSen, F)) : 0);
    const W = Math.ceil(x1 + (rw ? 22 + rw + 6 : 14)), H = 228;
    let s = '';
    // 열량계 몸통(두꺼운 벽)과 안쪽
    s += path(`M${x0},${yT} L${x0},${yB - 9} Q${x0},${yB} ${x0 + 9},${yB} L${x1 - 9},${yB} Q${x1},${yB} ${x1},${yB - 9} L${x1},${yT} Z`, { fill: 'url(#g-l2-wall)' });
    s += path(`M${xi0},${yT} L${xi0},${yIB - 5} Q${xi0},${yIB} ${xi0 + 5},${yIB} L${xi1 - 5},${yIB} Q${xi1},${yIB} ${xi1},${yIB - 5} L${xi1},${yT} Z`, { fill: '#fff', sw: 1.6 });
    // 컵 바깥의 물
    s += `<path d="M${xi0 + 0.8},${yS} L${xi0 + 0.8},${yIB - 5} Q${xi0 + 0.8},${yIB - 0.8} ${xi0 + 5},${yIB - 0.8} L${xi1 - 5},${yIB - 0.8} Q${xi1 - 0.8},${yIB - 0.8} ${xi1 - 0.8},${yIB - 5} L${xi1 - 0.8},${yS} Z" fill="url(#g-c3-water)"/>` + seg(xi0 + 1.5, yS, xi1 - 1.5, yS, '#6fa8cf', 1.6);
    // 알루미늄 컵: 안쪽을 흰색으로 가린 뒤 컵 속의 물, 얇은 금속 벽을 그린다
    s += `<rect x="${r2(cl)}" y="${cT}" width="${r2(cr - cl)}" height="${r2(cB - cT)}" fill="#fff"/>`;
    s += `<rect x="${r2(cl + 2)}" y="${cS}" width="${r2(cr - cl - 4)}" height="${r2(cB - cS - 1.5)}" fill="url(#g-c3-water)"/>` + seg(cl + 3, cS, cr - 3, cS, '#6fa8cf', 1.6);
    const cd = `M${r2(cl - 5)},${cT} L${r2(cl)},${cT} L${r2(cl)},${r2(cB - 5)} Q${r2(cl)},${r2(cB)} ${r2(cl + 5)},${r2(cB)} L${r2(cr - 5)},${r2(cB)} Q${r2(cr)},${r2(cB)} ${r2(cr)},${r2(cB - 5)} L${r2(cr)},${cT} L${r2(cr + 5)},${cT}`;
    s += path(cd, { sw: 5 }) + path(cd, { stroke: '#dfe4ea', sw: 2 });
    // 뚜껑
    s += `<rect x="${r2(x0 - 7)}" y="${yT - 14}" width="${CW + 14}" height="14" rx="3.5" fill="#cbd3dd" stroke="${INK}" stroke-width="2"/>`;
    // 온도 센서: 뚜껑을 지나 내려온 가는 막대. 끝의 위치만 다르다.
    const sensor = (x, tipY, tag) => {
      let t = path(`M${r2(x)},20 C${r2(x)},8 ${r2(x + 16)},14 ${r2(x + 22)},6`, { stroke: SUB, sw: 1.8 });
      t += seg(x, 32, x, tipY - 2.6, '#5d6979', 4.2) + `<circle cx="${r2(x)}" cy="${r2(tipY - 2.6)}" r="2.6" fill="${INK}"/>`;
      t += `<rect x="${r2(x - 5)}" y="18" width="10" height="16" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      if (tag) t += T(x - 10 - tw(tag, F) / 2, 27, tag, { size: F, weight: 700 });
      return t;
    };
    const tip1 = sens[0].tip === 'bottom' ? cB - 2.5 : (cS + cB) / 2 + 2, tip2 = sens[1].tip === 'bottom' ? yIB - 0.8 : (yS + yIB) / 2 + 2;
    s += sensor(s1x, tip1, esc(sens[0].tag)) + sensor(s2x, tip2, esc(sens[1].tag));
    // 이름표: 열량계와 컵은 왼쪽, 센서와 컵 바깥의 물은 오른쪽, 컵 속의 물은 컵 안에 쓴다
    const lab = (x, y, t) => (sym ? badge(x - 11, y, t) : T(x, y, t, { size: F, anchor: 'end' }));
    if (nCal) s += leader(x0 - 12, 182, x0 + wall / 2, 182) + dot(x0 + wall / 2, 182) + lab(x0 - 15, 182, nCal);
    if (nCup) s += leader(x0 - 12, 128, cl, 128) + dot(cl, 128) + lab(x0 - 15, 128, nCup);
    if (nSen) s += leader(s2x + 6, 26, x1 + 19, 26) + (sym ? badge(x1 + 31, 26, nSen) : T(x1 + 22, 26, nSen, { size: F, anchor: 'start' }));
    if (water && hot) s += leader(xi1 - 15, 166, x1 + 19, 166) + dot(xi1 - 15, 166) + T(x1 + 22, 166, hot, { size: F, anchor: 'start' });
    if (water && cold) s += T(s1x, sens[0].tip === 'bottom' ? cS + 18 : cB - 17, cold, { size: F, halo: sens[0].tip === 'bottom' });
    return svg(W, H, s, '두 물의 온도 변화를 알아보는 실험 장치의 단면');
  };

  // ═════════════════════════ 3. 그릇에 담근 컵 ═════════════════════════
  // ■ FIG.l2_bath(p) : 물이 든 넓은 그릇에 물이 든 컵을 담가 놓은 모습. 두 물의 색은 같고, 온도는 숫자로만 드러난다.
  //   cup  : {temp('18 ℃'), fill(0.66)}  컵의 물. temp는 컵 위쪽에 쓰고 컵 속의 물까지 지시선을 잇는다(없으면 쓰지 않는다).
  //   bath : {temp('62 ℃'), fill(0.62)}  그릇의 물. temp는 그릇 오른쪽에 쓰고 그릇의 물까지 지시선을 잇는다.
  //   예) FIG.l2_bath({cup: {temp: '18 ℃'}, bath: {temp: '62 ℃'}})
  FIG.l2_bath = p => {
    p = obj(p);
    const cu = obj(p.cup), ba = obj(p.bath), cupT = esc(cu.temp), bathT = esc(ba.temp), F = 15;
    const bh = 100, cwd = 78, ch = 118;
    const B = P.beaker({ w: 170, h: bh, fill: clamp(num(ba.fill, 0.62), 0.25, 0.85), marks: false });
    const C = P.beaker({ kind: 'cup', w: cwd, h: ch, fill: clamp(num(cu.fill, 0.66), 0.25, 0.85) });
    const bw = B.w, bx = 14, top = cupT ? 34 : 8, cy = top, by = cy + ch - B.yB, cx = bx + 36, tap = cwd * 0.13; // 컵의 바닥이 그릇의 안쪽 바닥에 놓인다
    let s = seg(4, by + bh + 0.5, bx + bw + 10, by + bh + 0.5, '#b9c3d0', 2);
    s += move(bx, by, B.liquid);
    s += `<polygon points="${r2(cx + 2.5)},${r2(cy + 3)} ${r2(cx + 2.5 + tap)},${r2(cy + ch - 2)} ${r2(cx + cwd - 2.5 - tap)},${r2(cy + ch - 2)} ${r2(cx + cwd - 2.5)},${r2(cy + 3)}" fill="#fff"/>`; // 컵 안쪽을 가린다
    s += move(cx, cy, C.liquid + C.glass) + move(bx, by, B.glass);
    if (cupT) { const mx = cx + cwd / 2, ty = cy + C.yL + 16; s += leader(mx, 24, mx, ty) + dot(mx, ty) + T(mx, 13, cupT, { size: F, weight: 700 }); }
    const yy = by + (B.yL + B.yB) / 2 + 2, rx = bx + bw;
    if (bathT) s += leader(rx - 26, yy, rx + 11, yy) + dot(rx - 26, yy) + T(rx + 14, yy, bathT, { size: F, weight: 700, anchor: 'start' });
    return svg(Math.ceil(rx + (bathT ? 14 + tw(bathT, F) + 8 : 12)), Math.ceil(by + bh + 8), s, '물이 든 그릇에 담근 물이 든 컵');
  };

  // ═════════════════════════ 4. 그래프 두 장 ═════════════════════════
  // ■ FIG.l2_twograph(p) : 시간과 온도 그래프 두 장을 나란히 놓는다. 두 장의 축은 같고(x, y), 곡선만 다르다.
  //   panels : [{tag('(가)'), curves}, {tag('(나)'), curves}]  curves는 FIG.tgraph의 곡선과 같다:
  //            {tag, eq: {from, to, at}}(from에서 출발해 at분에 to에 닿고 그 뒤 수평) 또는 {tag, pts: [[시간, 온도], …], kind}
  //            tagAt: [시간, 온도]를 주면 그 자리에, 없으면 곡선이 출발하는 곳 곁에 이름표를 쓴다.
  //   x : {max(8), step, every},  y : {max(90), step, every}  FIG.tgraph의 축 인자와 같다(두 장에 똑같이 쓴다)
  //   pw(176), ph(196) : 한 장의 폭과 높이
  //   읽어야 하는 값(처음 온도, 열평형 온도, 걸린 시간)은 눈금선 위에 오게 정한다. 좌표는 공용 축(FIG.parts.axes)의 sx, sy로만 구한다.
  //   예) FIG.l2_twograph({x: {max: 8}, y: {max: 90}, panels: [
  //         {tag: '(가)', curves: [{tag: 'A', eq: {from: 80, to: 60, at: 5}}, {tag: 'B', eq: {from: 30, to: 60, at: 5}}]},
  //         {tag: '(나)', curves: [{tag: 'A', eq: {from: 80, to: 50, at: 5}}, {tag: 'B', eq: {from: 5, to: 50, at: 5}}]}]})
  FIG.l2_twograph = p => {
    p = obj(p);
    let panels = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!panels.length) panels = [
      { tag: '(가)', curves: [{ tag: 'A', eq: { from: 80, to: 60, at: 5 } }, { tag: 'B', eq: { from: 30, to: 60, at: 5 } }] },
      { tag: '(나)', curves: [{ tag: 'A', eq: { from: 80, to: 50, at: 5 } }, { tag: 'B', eq: { from: 5, to: 50, at: 5 } }] }];
    const pw = clamp(num(p.pw, 176), 150, 186), ph = clamp(num(p.ph, 196), 150, 230), gap = 8, n = panels.length;
    const X = Object.assign({ max: 8 }, obj(p.x)), Y = Object.assign({ max: 90 }, obj(p.y)), xmax = num(X.max, 8);
    const anyTag = panels.some(q => q.tag);
    let s = '';
    panels.forEach((q, i) => {
      const A = P.axes({ w: pw, h: ph, x: X, y: Y });
      let b = A.body;
      arr(q.curves).filter(c => c && typeof c === 'object').slice(0, 4).forEach(c => {
        const f = t => P.curveAt(c, t, xmax);
        if (f(0) == null) return;
        let d, t0 = 0, t1 = xmax;
        if (c.eq && typeof c.eq === 'object') { // 공용 그래프와 같은 식: 처음에 빠르고 점점 느려지다 at에서 수평이 된다
          const e = c.eq, st = num(e.start, 0), at = Math.max(1e-6, num(e.at, xmax / 2)), end = Math.max(st + at, num(e.end, xmax));
          t0 = st; t1 = end;
          d = `M${r2(A.sx(st))},${r2(A.sy(e.from))} Q${r2(A.sx(st + at / 2))},${r2(A.sy(e.to))} ${r2(A.sx(st + at))},${r2(A.sy(e.to))} L${r2(A.sx(end))},${r2(A.sy(e.to))}`;
        } else {
          const ps = arr(c.pts).filter(Array.isArray).map(v => +v[0]).filter(isFinite); t0 = Math.min(...ps); t1 = Math.max(...ps);
          d = ''; for (let k = 0; k <= 80; k++) { const t = t0 + (t1 - t0) * k / 80; d += `${k ? 'L' : 'M'}${r2(A.sx(t))},${r2(A.sy(f(t)))} `; }
        }
        b += path(d, { sw: 2.4 });
        const tag = esc(c.tag);
        if (tag) {
          if (Array.isArray(c.tagAt)) b += T(A.sx(num(c.tagAt[0], t0)), A.sy(num(c.tagAt[1], f(t0))), tag, { size: 15, weight: 700 });
          else { // 곡선이 출발하는 곳 곁: 올라가는 곡선은 아래쪽, 내려가는 곡선은 위쪽
            const rise = f(t0 + (t1 - t0) * 0.04) > f(t0) + 1e-9; let t = t0;
            for (let k = 0; k <= 40; k++) { t = t0 + (t1 - t0) * k / 80; const y = A.sy(f(t)); if (rise ? y + 22 <= A.y0 - 3 : y - 21 >= 17) break; }
            b += T(A.sx(t) + 9 + tw(tag, 15) / 2, A.sy(f(t)) + (rise ? 13 : -12), tag, { size: 15, weight: 700 });
          }
        }
      });
      s += move(i * (pw + gap), 0, b);
      if (q.tag) s += caption(i * (pw + gap) + (A.x0 + A.xR) / 2, ph + 13, esc(q.tag));
    });
    return svg(pw * n + gap * (n - 1), ph + (anyTag ? 26 : 0), s, '시간과 온도 그래프 두 장');
  };
})(FIG);

/* ====================== 레슨 3 열의 이동 ====================== */
// 중1 Ⅲ 열 · 레슨 3 열의 이동 · 레슨 전용 그림. FIG.l3_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l3_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l3_rod     한쪽을 가열하는 금속 막대와 위치 기호          FIG.l3_pot    아래쪽을 가열하는 냄비(단면)와 물의 흐름 화살표
//   FIG.l3_plates  뜨거운 물에 담근 판들의 열화상 그림            FIG.l3_rooms  냉난방기를 단 방의 단면
//   FIG.l3_rodcam  옆으로 놓인 막대의 열화상 그림(그림 보기용)    FIG.l3_shield 난로와 손, 그 사이에 세운 판(옆에서 본 모습)
//   FIG.l3_kettle  가열 장치 위의 주전자(단면)와 옆에 있는 손     FIG.l3_relay  사람과 상자로 나타낸 세 가지 전달 방법
//   FIG.l3_topview 위에서 본 방의 난로와 세운 판과 두 자리
//
// 색의 약속: 막대, 냄비의 물, 방의 공기는 온도와 상관없는 색 한 가지로 그린다. 흐름 화살표도 모두 같은 먹색이다(올라가는 쪽과
// 내려오는 쪽을 색으로 나누지 않는다). 열화상 그림(l3_plates, l3_rodcam)만 온도가 높을수록 붉게 칠하고 색 범례를 넣는다.
// 사람은 얼굴을 그리지 않는다(l3_shield와 l3_kettle은 손만, l3_relay는 얼굴 없는 단순한 사람).
// 불꽃(가열 장치)은 figs/common.js의 FIG.parts.flame을 가져다 쓴다(common.js가 먼저 읽혀 있어야 한다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;

  K.addDefs('<linearGradient id="g-l3-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeb8c5"/><stop offset=".5" stop-color="#eef1f5"/><stop offset="1" stop-color="#aeb8c5"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l3-pole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1f4f7"/><stop offset="1" stop-color="#aab4c1"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l3-unit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe5ec"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l3-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2262"/><stop offset="1" stop-color="#141848"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l3-air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfb"/><stop offset="1" stop-color="#f4f3ee"/></linearGradient>');

  // ───────────────────────── 작은 도구 ─────────────────────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w, cap) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="${cap || 'round'}"/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${o.r == null ? 0 : o.r}" fill="${o.fill || '#fff'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"`}/>`;
  const tw = (s, size) => (FIG.parts && FIG.parts.textWidth ? FIG.parts.textWidth(s, size) : String(s == null ? '' : s).length * (size || 15));
  // 불꽃(가열 장치). (x, y)는 불꽃 꼭대기, k는 크기 배율(불꽃 꼭대기를 중심으로 키운다). 높이는 39 × k.
  const FLAME_H = 39;
  const flame = (x, y, k) => {
    if (!FIG.parts || typeof FIG.parts.flame !== 'function') throw new Error('figs/common.js(FIG.parts.flame)가 먼저 읽혀 있어야 한다');
    const s = FIG.parts.flame(x, y);
    return k && k !== 1 ? K.scaleAt(r2(x), r2(y), k, s) : s;
  };

  // 흐름 화살표: 모두 같은 색(먹색), 같은 두께로 그린다.
  const AC = INK, AW = 2.6, AH = 9;
  // 화살촉 하나. (x, y)는 화살촉의 가운데, a는 향하는 각도(라디안, 화면 좌표)
  const head = (x, y, a, h) => {
    h = h || AH; const c = Math.cos(a), n = Math.sin(a), w = h * 0.58;
    const tx = x + c * h * 0.55, ty = y + n * h * 0.55, bx = x - c * h * 0.45, by = y - n * h * 0.45;
    return `<polygon points="${r2(tx)},${r2(ty)} ${r2(bx - n * w)},${r2(by + c * w)} ${r2(bx + n * w)},${r2(by - c * w)}" fill="${AC}" stroke="${AC}" stroke-width="1" stroke-linejoin="round"/>`;
  };
  const flowArrow = (x1, y1, x2, y2) => arrow(x1, y1, x2, y2, { color: AC, w: AW, head: AH + 1 });
  // 한 바퀴 도는 흐름(둥근 네모 고리). cw가 true면 화면에서 시계 방향: 위쪽 변은 오른쪽으로, 오른쪽 변은 아래로, 아래쪽 변은 왼쪽으로, 왼쪽 변은 위로.
  function ring(x0, y0, x1, y1, cw, o) {
    o = o || {};
    const r = Math.min(o.r == null ? 10 : o.r, (x1 - x0) / 2, (y1 - y0) / 2), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, q = Math.PI / 2;
    const d = `M${r2(x0 + r)},${r2(y0)} L${r2(x1 - r)},${r2(y0)} Q${r2(x1)},${r2(y0)} ${r2(x1)},${r2(y0 + r)} L${r2(x1)},${r2(y1 - r)} Q${r2(x1)},${r2(y1)} ${r2(x1 - r)},${r2(y1)} L${r2(x0 + r)},${r2(y1)} Q${r2(x0)},${r2(y1)} ${r2(x0)},${r2(y1 - r)} L${r2(x0)},${r2(y0 + r)} Q${r2(x0)},${r2(y0)} ${r2(x0 + r)},${r2(y0)} Z`;
    return `<path d="${d}" fill="none" stroke="${AC}" stroke-width="${AW}" stroke-linejoin="round"/>` +
      head(mx, y0, cw ? 0 : Math.PI, o.head) + head(mx, y1, cw ? Math.PI : 0, o.head) + head(x1, my, cw ? q : -q, o.head) + head(x0, my, cw ? -q : q, o.head);
  }

  // ═════════════════════════ 1. 한쪽을 가열하는 금속 막대 ═════════════════════════
  // ■ FIG.l3_rod(p) : 받침대(스탠드)의 집게에 한쪽 끝이 물린 가로 금속 막대와, 막대 아래의 가열 장치(불꽃). 막대 위에 위치 기호를 붙인다.
  //   막대 색은 어느 곳이나 같다(가열하는 쪽을 붉게 칠하지 않는다). 입자는 그리지 않는다.
  //   heat  : 가열하는 곳. 'left'(기본, 화면 왼쪽 끝) | 'right' | 'center' | 0~1의 수(막대의 화면 왼쪽 끝에서 잰 비율)
  //   marks : [{tag, at}] 위치 기호와 자리(at은 막대의 화면 왼쪽 끝에서 잰 비율 0~1). 기본 A 0.07, B 0.5, C 0.9. []를 주면 기호 없음.
  //   stand : 받침대가 서는 쪽 'right' | 'left'. 기본은 가열하는 곳의 반대쪽.
  //   flow  : 막대 위에 긋는 '열의 이동 방향' 화살표 'none'(기본) | 'right' | 'left'. 방향이 답인 문항에서는 쓰지 않는다.
  //   w     : 캔버스 폭(기본 330, 220~380). 높이는 172.
  //   예) FIG.l3_rod({})
  //       FIG.l3_rod({heat: 'right', marks: [{tag: '(가)', at: 0.15}, {tag: '(나)', at: 0.9}]})
  //       FIG.l3_rod({heat: 'center', marks: [{tag: 'A', at: 0.2}, {tag: 'B', at: 0.5}, {tag: 'C', at: 0.8}]})
  FIG.l3_rod = p => {
    p = obj(p);
    const W = Math.round(clamp(num(p.w, 330), 220, 380)), H = 172, tableY = 160, ry = 96, th = 16, fk = 1.25;
    const heatAt = p.heat === 'right' ? 0.93 : p.heat === 'center' ? 0.5 : typeof p.heat === 'number' && isFinite(p.heat) ? clamp(p.heat, 0, 1) : 0.07;
    const standRight = p.stand === 'right' ? true : p.stand === 'left' ? false : heatAt <= 0.6;
    // 받침대가 오른쪽일 때의 좌표로 만들고, 왼쪽이면 좌우를 뒤집어 놓는다(글자는 뒤집지 않는다).
    const poleX = W - 38, x0 = 22, x1 = poleX - 18, L = x1 - x0;
    const R = (x, y, w, h, o) => rect(standRight ? x : W - x - w, y, w, h, o), fx = x => (standRight ? x : W - x);
    const rodL = standRight ? x0 : W - x1, along = a => rodL + clamp(a, 0, 1) * L;
    let s = seg(6, tableY + 0.5, W - 6, tableY + 0.5, '#b9c3d0', 2);
    // 받침대: 밑판, 기둥
    s += R(poleX - 34, tableY - 9, 64, 9, { r: 2.5, fill: '#5b6675' }) + R(poleX - 3.5, 20, 7, tableY - 29, { r: 3, fill: 'url(#g-l3-pole)', sw: 1.8 });
    // 가열 장치
    const hx = clamp(along(heatAt), rodL + 12, rodL + L - 12);
    s += flame(hx, tableY - FLAME_H * fk, fk);
    // 막대(윤기 있는 둥근 금속 막대). 받침대 반대쪽 끝에는 둥근 단면이 보인다.
    s += R(x0, ry - th / 2, L + 6, th, { r: 4, fill: 'url(#g-metal)' }) +
      seg(fx(x0 + 7), ry - th / 2 + 3.6, fx(x1 - 6), ry - th / 2 + 3.6, '#ffffff', 2) +
      `<ellipse cx="${r2(fx(x0 + 1))}" cy="${ry}" rx="3.6" ry="${th / 2}" fill="#eef1f5" stroke="${INK}" stroke-width="1.8"/>`;
    // 집게: 기둥의 조임쇠, 팔, 막대 끝을 문 턱
    s += R(x1 + 2, ry - 4, poleX - x1 - 6, 8, { fill: '#8793a3', sw: 1.6 }) + R(poleX - 8.5, ry - 11, 17, 22, { r: 3, fill: '#7a8696', sw: 1.8 }) +
      `<circle cx="${r2(fx(poleX))}" cy="${ry}" r="3" fill="#dfe5ec" stroke="${INK}" stroke-width="1.4"/>` +
      R(x1 - 8, ry - 12, 14, 24, { r: 3, fill: '#5b6675', sw: 1.8 });
    // 위치 기호
    const marks = p.marks === undefined ? [{ tag: 'A', at: 0.07 }, { tag: 'B', at: 0.5 }, { tag: 'C', at: 0.9 }] : arr(p.marks).filter(q => q && typeof q === 'object').slice(0, 5);
    marks.forEach(q => {
      const x = along(num(q.at, 0.5)), t = esc(q.tag); if (!t) return;
      const wide = tw(t, 14) > 16;
      s += leader(x, ry - th / 2 - 2, x, ry - th / 2 - 10);
      s += wide ? T(x, ry - th / 2 - 21, t, { size: 15, weight: 700 }) : badge(x, ry - th / 2 - 22, t, { r: 12 });
    });
    if (p.flow === 'right' || p.flow === 'left') {
      const a = along(0.2), b = along(0.8), y = 40;
      s += (p.flow === 'right' ? arrow(a, y, b, y, { w: 2.6 }) : arrow(b, y, a, y, { w: 2.6 })) + T((a + b) / 2, y - 16, '열의 이동 방향', { size: 14 });
    }
    return svg(W, H, s, '한쪽을 가열하는 금속 막대');
  };

  // ═════════════════════════ 2. 아래쪽을 가열하는 냄비 ═════════════════════════
  // ■ FIG.l3_pot(p) : 물이 든 그릇을 옆에서 본 단면과 그 아래의 가열 장치(불꽃). 물속에 흐름 화살표를 그린다.
  //   그림 보기 다섯 장으로 쓸 때는 flow만 바꾼다(나머지는 똑같이 그려진다). 화살표는 모두 같은 색이다. 김이나 끓는 방울은 그리지 않는다.
  //   flow   : 'none'(기본, 화살표 없음)
  //            'loop'    가열한 곳 위에서 올라가 먼 쪽에서 내려와 바닥을 따라 돌아오는 흐름(가열 위치 heat에서 계산한다. 옳은 그림)
  //            'reverse' loop와 방향만 반대(가열한 곳 위에서 내려간다)
  //            'loopC'   가열 위치와 상관없이 가운데에서 올라가 양옆에서 내려오는 흐름(가열 장치가 옆에 있으면 틀린 그림)
  //            'up' 모두 위로 | 'down' 모두 아래로 | 'side' 모두 오른쪽으로 | 'sideL' 모두 왼쪽으로
  //   heat   : 가열 장치의 자리 'center'(기본, 바닥 가운데) | 'left' | 'right' | 'none'(가열 장치 없음)
  //   vessel : 'pot'(기본, 손잡이가 둘 달린 냄비) | 'beaker'(비커)
  //   fill   : 물의 양 0.3~0.9(기본 0.8)
  //   marks  : [{tag, x, y}] 물속의 위치 기호(x, y는 물이 찬 곳의 왼쪽 위에서 잰 비율 0~1)
  //   tags   : [{tag, part}] 그릇의 한 부분을 지시선으로 짚는 기호. part는 'base'(그릇의 바닥. 기호는 받침 아래, 가열 장치 옆에 놓인다)
  //   w      : 캔버스 폭(기본 168, 150~300). 높이는 폭에 맞춰 정해진다(폭 168이면 146).
  //   예) FIG.l3_pot({flow: 'loop'})                       바닥 가운데를 가열할 때의 옳은 흐름
  //       FIG.l3_pot({flow: 'loop', heat: 'left'})          왼쪽 아래를 가열하면 한 바퀴로 크게 돈다
  //       FIG.l3_pot({w: 240, marks: [{tag: 'A', x: 0.5, y: 0.75}, {tag: 'B', x: 0.1, y: 0.3}]})
  //       FIG.l3_pot({w: 240, tags: [{tag: 'A', part: 'base'}], marks: [{tag: 'B', x: 0.5, y: 0.45}]})
  FIG.l3_pot = p => {
    p = obj(p);
    const W = Math.round(clamp(num(p.w, 168), 150, 300)), k = W / 168, H = Math.round(146 * k);
    const heat = ['center', 'left', 'right', 'none'].includes(p.heat) ? p.heat : 'center';
    const flow = ['loop', 'reverse', 'loopC', 'up', 'down', 'side', 'sideL'].includes(p.flow) ? p.flow : 'none';
    const fillv = clamp(num(p.fill, 0.8), 0.3, 0.9);
    // 아래 좌표는 폭 168일 때의 것이다(k배로 키워 놓는다).
    const tableY = 140, fk = 0.85, standY = tableY - FLAME_H * fk - 13;
    let s = seg(6, tableY + 0.5, 162, tableY + 0.5, '#b9c3d0', 2);
    let wx0, wx1, wy0, wy1; // 물이 찬 곳
    if (p.vessel === 'beaker') {
      if (!FIG.parts || typeof FIG.parts.beaker !== 'function') throw new Error('figs/common.js(FIG.parts.beaker)가 먼저 읽혀 있어야 한다');
      const b = FIG.parts.beaker({ w: 118, h: 86, fill: fillv, marks: false }), bx = 25, by = standY - b.h + 1.5;
      s += move(bx, by, b.body);
      wx0 = bx + b.xL; wx1 = bx + b.xR; wy0 = by + b.yL; wy1 = by + b.yB;
    } else {
      const xo0 = 24, xo1 = 144, yT = 9, yB = standY, t = 5, xi0 = xo0 + t, xi1 = xo1 - t, yi = yB - t;
      wy1 = yi; wy0 = yi - fillv * (yi - yT - 4); wx0 = xi0; wx1 = xi1;
      // 물
      s += `<path d="M${xi0},${r2(wy0)} L${xi0},${r2(yi - 7)} Q${xi0},${r2(yi)} ${xi0 + 7},${r2(yi)} L${xi1 - 7},${r2(yi)} Q${xi1},${r2(yi)} ${xi1},${r2(yi - 7)} L${xi1},${r2(wy0)} Z" fill="url(#g-c3-water)"/>` + seg(xi0 + 1, wy0, xi1 - 1, wy0, '#6fa8cf', 1.6);
      // 냄비의 단면(두께가 있는 금속 벽)과 양쪽 손잡이
      s += rect(xo0 - 15, yT + 6, 16, 8, { r: 3.5, fill: '#5b6675', sw: 1.8 }) + rect(xo1 - 1, yT + 6, 16, 8, { r: 3.5, fill: '#5b6675', sw: 1.8 });
      s += `<path d="M${xo0},${yT} L${xo0},${r2(yB - 10)} Q${xo0},${r2(yB)} ${xo0 + 10},${r2(yB)} L${xo1 - 10},${r2(yB)} Q${xo1},${r2(yB)} ${xo1},${r2(yB - 10)} L${xo1},${yT} L${xi1},${yT} L${xi1},${r2(yi - 7)} Q${xi1},${r2(yi)} ${xi1 - 7},${r2(yi)} L${xi0 + 7},${r2(yi)} Q${xi0},${r2(yi)} ${xi0},${r2(yi - 7)} L${xi0},${yT} Z" fill="url(#g-l3-steel)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    // 삼발이(그릇을 받치는 틀)
    s += seg(24, standY + 5, 15, tableY - 1, INK, 5.4) + seg(144, standY + 5, 153, tableY - 1, INK, 5.4) + seg(24, standY + 5, 15, tableY - 1, '#9aa5b3', 2.4) + seg(144, standY + 5, 153, tableY - 1, '#9aa5b3', 2.4);
    s += rect(15, standY + 0.6, 138, 5, { r: 2, fill: '#8793a3', sw: 1.6 });
    // 가열 장치
    const hx = heat === 'left' ? 50 : heat === 'right' ? 118 : 84;
    if (heat !== 'none') s += flame(hx, tableY - FLAME_H * fk, fk);
    // 흐름 화살표
    const m = 8, ax0 = wx0 + m, ax1 = wx1 - m, ay0 = wy0 + 10, ay1 = wy1 - 9, cx = (wx0 + wx1) / 2;
    if (flow === 'loop' || flow === 'reverse' || flow === 'loopC') {
      // 올라가는 곳(가열한 곳 위)과 내려오는 곳(먼 쪽), 위쪽과 바닥의 가로 흐름을 곧은 화살표로 나눠 그린다.
      const rev = flow === 'reverse', g = 10, v = (x, up) => (up ? flowArrow(x, ay1 + 2, x, ay0 - 3) : flowArrow(x, ay0 - 2, x, ay1 + 3));
      const hz = (y, xa, xb) => flowArrow(xa, y, xb, y); // xa에서 xb로
      if ((heat === 'left' || heat === 'right') && flow !== 'loopC') {
        const xu = heat === 'left' ? ax0 + 1 : ax1 - 1, xd = heat === 'left' ? ax1 - 1 : ax0 + 1, d = heat === 'left' ? 1 : -1; // xu: 가열한 쪽, xd: 먼 쪽
        s += v(xu, !rev) + v(xd, rev);
        s += rev ? hz(ay0, xd - d * g, xu + d * g) + hz(ay1, xu + d * g, xd - d * g) : hz(ay0, xu + d * g, xd - d * g) + hz(ay1, xd - d * g, xu + d * g);
      } else {
        s += v(cx, !rev) + v(ax0 + 1, rev) + v(ax1 - 1, rev);
        [[ax0 + 1, 1], [ax1 - 1, -1]].forEach(([xs, d]) => { // xs: 벽 쪽 세로 화살표, d: 벽에서 가운데로 향하는 방향
          s += rev ? hz(ay0, xs + d * g, cx - d * g) + hz(ay1, cx - d * g, xs + d * g) : hz(ay0, cx - d * g, xs + d * g) + hz(ay1, xs + d * g, cx - d * g);
        });
      }
    } else if (flow === 'up' || flow === 'down') {
      for (let i = 0; i < 5; i++) { const x = ax0 + 1 + (ax1 - ax0 - 2) * i / 4; s += flow === 'up' ? flowArrow(x, ay1 + 2, x, ay0 - 3) : flowArrow(x, ay0 - 2, x, ay1 + 3); }
    } else if (flow === 'side' || flow === 'sideL') {
      const g = 8, xm = (ax0 + ax1) / 2;
      [ay0, (ay0 + ay1) / 2, ay1].forEach(y => {
        s += flow === 'side' ? flowArrow(ax0 - 2, y, xm - g, y) + flowArrow(xm + g - 3, y, ax1 + 2, y) : flowArrow(ax1 + 2, y, xm + g, y) + flowArrow(xm - g + 3, y, ax0 - 2, y);
      });
    }
    let out = k === 1 ? s : `<g transform="scale(${r2(k)})">${s}</g>`;
    arr(p.marks).filter(q => q && typeof q === 'object').slice(0, 5).forEach(q => {
      const t = esc(q.tag); if (!t) return;
      out += badge((wx0 + clamp(num(q.x, 0.5), 0, 1) * (wx1 - wx0)) * k, (wy0 + clamp(num(q.y, 0.5), 0, 1) * (wy1 - wy0)) * k, t, { r: 10.5 });
    });
    // 그릇의 한 부분을 짚는 기호(지시선 끝의 점이 그 부분에 놓인다)
    arr(p.tags).filter(q => q && typeof q === 'object').slice(0, 3).forEach(q => {
      const t = esc(q.tag); if (!t || q.part !== 'base') return;
      const rb = 10.5 / k, bx = heat === 'left' ? 112 : 46, by = Math.min(standY + 15 + rb, tableY - 2 - rb), ty = standY - 2.5;
      out += `<line x1="${r2(bx * k)}" y1="${r2((by - rb) * k)}" x2="${r2(bx * k)}" y2="${r2(ty * k)}" stroke="${INK}" stroke-width="1.4"/><circle cx="${r2(bx * k)}" cy="${r2(ty * k)}" r="2.2" fill="${INK}"/>` + badge(bx * k, by * k, t, { r: 10.5 });
    });
    return svg(W, H, out, '가열 장치 위에 놓인 물이 든 그릇');
  };

  // ═════════════════════════ 3. 열화상 판 ═════════════════════════
  // ■ FIG.l3_plates(p) : 크기가 같은 판 여러 장을 세워 아래쪽 끝을 뜨거운 물에 담그고 열화상 카메라로 찍은 모습을 흉내 낸 그림.
  //   온도가 높을수록 붉게, 낮을수록 푸르게 칠한다. 색은 물에 잠긴 쪽에서 위로 올라가며 붉은색, 노란색, 푸른색으로 바뀌고,
  //   색이 바뀌는 높이는 판마다 reach에서 계산한다(색 띠가 멎는 높이 = 물 위로 드러난 판 높이 × reach). 오른쪽에 색 범례를 넣는다.
  //   재료 이름은 쓰지 않고 기호만 쓴다(금속끼리의 순서를 외워서 답하게 하지 않는다).
  //   plates : [{tag, reach, marks, flip}] 1~4장. reach는 0~1.2(1이면 색 띠가 판의 꼭대기까지 닿는다). 기본 A 0.86, B 0.56, C 0.26.
  //            marks: [{tag, at}] 판의 한 부분을 짚는 기호(at은 물 위로 드러난 판에서 잰 높이 0 물 쪽 ~ 1 꼭대기. 기호는 판의 오른쪽에 놓인다)
  //            flip: true면 색을 거꾸로 칠한다(위쪽 끝이 가장 붉다. 틀린 그림 보기에만 쓴다)
  //   water  : 물그릇에 쓰는 글(기본 '뜨거운 물', ''이면 쓰지 않는다)
  //   legend : false면 색 범례를 뺀다(색을 읽는 문항이면 빼지 않는다)
  //   panels : [{cap, plates}] 시각이 다른 두 장을 나란히 놓는다(cap은 '1분 뒤' 같은 판 이름). 주면 바깥의 plates는 쓰지 않는다.
  //   w      : 캔버스 폭(150~380). 주지 않으면 한 장일 때 356(범례를 빼면 284), 두 장일 때 380. 240보다 좁게 주면 그림 보기용 작은 판이 된다
  //            (범례와 여백이 좁아진다. 다섯 장의 w와 fh를 같게 준다).
  //   fh     : 열화상 칸의 높이(110~196, 기본 196)
  //   예) FIG.l3_plates({plates: [{tag: 'A', reach: 0.86}, {tag: 'B', reach: 0.56}, {tag: 'C', reach: 0.26}]})
  //       FIG.l3_plates({panels: [{cap: '1분 뒤', plates: [{tag: 'A', reach: 0.3}, {tag: 'B', reach: 0.15}]}, {cap: '3분 뒤', plates: [{tag: 'A', reach: 0.8}, {tag: 'B', reach: 0.4}]}]})
  //       FIG.l3_plates({w: 168, fh: 130, plates: [{tag: '금속', reach: 0.8}, {tag: '유리', reach: 0.25}]})                      그림 보기용
  //       FIG.l3_plates({panels: [{cap: '1분 뒤', plates: [{reach: 0.3, marks: [{tag: 'P', at: 0.5}]}]}, {cap: '3분 뒤', plates: [{reach: 0.8, marks: [{tag: 'P', at: 0.5}]}]}]})
  const TSTOPS = [[0, [43, 78, 196]], [0.2, [45, 152, 224]], [0.4, [64, 196, 132]], [0.6, [255, 224, 77]], [0.8, [255, 146, 43]], [1, [224, 49, 49]]];
  const tcolor = t => {
    t = clamp(t, 0, 1); let i = 0; while (i < TSTOPS.length - 2 && t > TSTOPS[i + 1][0]) i++;
    const a = TSTOPS[i], b = TSTOPS[i + 1], u = (t - a[0]) / (b[0] - a[0]);
    return '#' + a[1].map((v, n) => Math.round(v + (b[1][n] - v) * u).toString(16).padStart(2, '0')).join('');
  };
  // 세로 색 띠: (x, y0)에서 아래로 h만큼. tOf(v)는 위에서 잰 비율 v(0 꼭대기 ~ 1 바닥)의 온도(0~1)
  const band = (x, y0, w, h, tOf) => {
    const n = Math.max(8, Math.round(h / 2.5)), sh = h / n; let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${r2(x)}" y="${r2(y0 + i * sh)}" width="${r2(w)}" height="${r2(sh + 0.7)}" fill="${tcolor(tOf((i + 0.5) / n))}"/>`;
    return s;
  };
  const DEF_PLATES = [{ tag: 'A', reach: 0.86 }, { tag: 'B', reach: 0.56 }, { tag: 'C', reach: 0.26 }];
  FIG.l3_plates = p => {
    p = obj(p);
    const clean = list => { const a = arr(list).filter(q => q && typeof q === 'object').slice(0, 4); return a.length >= 1 ? a : DEF_PLATES; };
    const panels = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, 2);
    const list = panels.length ? panels.map(q => ({ cap: esc(q.cap), plates: clean(q.plates) })) : [{ cap: '', plates: clean(p.plates) }];
    const n = list.length, legend = p.legend !== false, wArg = num(p.w, 0), compact = wArg > 0 && wArg < 240, LW = legend ? (compact ? 54 : 72) : 0, anyCap = list.some(q => q.cap);
    const W = wArg > 0 ? Math.round(clamp(wArg, 150, 380)) : n === 1 ? 284 + LW : 380, gap = 10, padL = compact ? 4 : 8, fw = (W - 2 * padL - LW - gap * (n - 1)) / n, fy = 30, fh = clamp(num(p.fh, 196), 110, 196), H = fy + fh + (anyCap ? 30 : 10);
    const water = p.water === undefined ? '뜨거운 물' : esc(p.water);
    let s = '';
    list.forEach((q, i) => {
      const fx = padL + i * (fw + gap), m = q.plates.length, slot = (fw - 24) / m, pw = Math.min(46, slot * 0.6);
      const yTop = fy + (compact ? 10 : 16), yW = fy + fh - (compact ? 40 : 52), trayH = compact ? 30 : 40; // yW: 물그릇의 윗면(물에 잠기는 높이)
      s += rect(fx, fy, fw, fh, { r: 10, fill: 'url(#g-l3-night)' });
      q.plates.forEach((pl, j) => {
        const cx = fx + 12 + slot * (j + 0.5), reach = clamp(num(pl.reach, 0.5), 0, 1.2), tag = esc(pl.tag);
        // 물 위로 드러난 높이를 1로 볼 때, 물에서 잰 높이 u(0 물 ~ 1 꼭대기)의 온도는 1 − (u / reach)^1.45. u가 reach를 넘으면 0(처음 온도)이다.
        s += band(cx - pw / 2, yTop, pw, yW - yTop + 4, v => (reach > 0 ? 1 - Math.pow(Math.min(1, Math.max(0, pl.flip === true ? v : 1 - v) / reach), 1.45) : 0));
        s += `<rect x="${r2(cx - pw / 2)}" y="${r2(yTop)}" width="${r2(pw)}" height="${r2(yW - yTop + 4)}" fill="none" stroke="#e8ecff" stroke-opacity=".75" stroke-width="1.3"/>`;
        if (tag) s += T(cx, fy - 14, tag, { size: 16, weight: 800 });
      });
      // 뜨거운 물이 든 그릇(가장 온도가 높다)
      s += `<rect x="${r2(fx + 10)}" y="${r2(yW)}" width="${r2(fw - 20)}" height="${trayH}" rx="7" fill="${tcolor(1)}" stroke="#ffb199" stroke-opacity=".8" stroke-width="1.3"/>` +
        `<rect x="${r2(fx + 14)}" y="${r2(yW + 3)}" width="${r2(fw - 28)}" height="5" rx="2.5" fill="#ff7a52" opacity=".85"/>`;
      // 물에 잠긴 판의 아래쪽 끝: 물과 온도가 같아 색은 같고, 윤곽선만 비쳐 보인다.
      q.plates.forEach((pl, j) => {
        const cx = fx + 12 + slot * (j + 0.5), x0 = r2(cx - pw / 2), x1 = r2(cx + pw / 2), dip = 12;
        s += `<rect x="${x0}" y="${r2(yW + 1.5)}" width="${r2(pw)}" height="${dip - 1.5}" fill="${tcolor(1)}"/>` +
          `<path d="M${x0} ${r2(yW)}V${r2(yW + dip)}H${x1}V${r2(yW)}" fill="none" stroke="#ffe3da" stroke-opacity=".8" stroke-width="1.3"/>`;
      });
      if (water && tw(water, 14) <= fw - 26) s += T(fx + fw / 2, yW + trayH / 2 + (compact ? 4 : 5), water, { size: 14, weight: 700, fill: '#ffffff', halo: false });
      // 판의 한 부분을 짚는 기호
      q.plates.forEach((pl, j) => {
        const cx = fx + 12 + slot * (j + 0.5);
        arr(pl.marks).filter(t => t && typeof t === 'object').slice(0, 3).forEach(t => {
          const tag = esc(t.tag); if (!tag) return;
          const y = yW - clamp(num(t.at, 0.5), 0, 1) * (yW - yTop), bx = cx + pw / 2 + 21;
          s += `<line x1="${r2(cx + pw / 2 - 5)}" y1="${r2(y)}" x2="${r2(bx - 10)}" y2="${r2(y)}" stroke="#ffffff" stroke-width="1.6"/><circle cx="${r2(cx + pw / 2 - 5)}" cy="${r2(y)}" r="2.2" fill="#ffffff"/>` + badge(bx, y, tag, { r: 10.5 });
        });
      });
      if (q.cap) s += caption(fx + fw / 2, fy + fh + 15, q.cap);
    });
    if (legend && compact) {
      const lx = W - LW + 6, ly = fy + 28, lh = fh - 40;
      s += T(lx + 20, fy + 11, '온도', { size: 14, weight: 700 });
      s += band(lx, ly, 10, lh, v => 1 - v) + rect(lx, ly, 10, lh, { fill: 'none', sw: 1.4 });
      s += T(lx + 14, ly + 8, '높음', { size: 14, anchor: 'start' }) + T(lx + 14, ly + lh - 8, '낮음', { size: 14, anchor: 'start' });
    } else if (legend) {
      const lx = W - LW + 10, ly = fy + 36, lh = fh - 72;
      s += T(lx + 8, fy + 14, '온도', { size: 14, weight: 700 });
      s += band(lx, ly, 16, lh, v => 1 - v) + rect(lx, ly, 16, lh, { fill: 'none', sw: 1.6 });
      s += T(lx + 23, ly + 8, '높음', { size: 14, anchor: 'start' }) + T(lx + 23, ly + lh - 8, '낮음', { size: 14, anchor: 'start' });
    }
    return svg(Math.round(W), H, s, '뜨거운 물에 담근 판을 열화상 카메라로 찍은 모습');
  };

  // ═════════════════════════ 4. 냉난방기를 단 방 ═════════════════════════
  // ■ FIG.l3_rooms(p) : 방을 옆에서 본 단면. 벽에 냉방기나 난방기가 달려 있고, 방 안의 지점에 위치 기호를 붙인다.
  //   공기는 색으로 나누지 않는다(따뜻한 공기와 찬 공기를 붉은색, 푸른색으로 칠하지 않는다). 사람은 그리지 않는다.
  //   rooms  : [{tag, device, at, side, label, flow, points}] 한 칸이나 두 칸. 기본은 (가) 난방기 위쪽, (나) 난방기 아래쪽.
  //     tag    방 아래 이름((가), (나)). 없으면 쓰지 않는다.
  //     device 'heater'(난방기, 기본) | 'cooler'(냉방기) | 'none'. 기기의 모양은 같고 이름표만 다르다.
  //     at     기기의 높이 'top'(천장 가까이) | 'bottom'(바닥 가까이, 기본) | 0~1의 수(0 천장 ~ 1 바닥)
  //     side   기기가 달린 벽 'left'(기본) | 'right'
  //     label  기기 옆에 쓰는 이름. 기본은 '난방기'나 '냉방기'. ''이면 쓰지 않는다(기기의 종류를 가리고 물을 때).
  //     flow   공기의 흐름 화살표 'none'(기본) | 'cw'(화면에서 시계 방향으로 한 바퀴) | 'ccw'
  //            | 'auto'(난방기 쪽 벽에서는 올라가고 냉방기 쪽 벽에서는 내려가는 한 바퀴. 난방기가 아래쪽, 냉방기가 위쪽일 때 옳은 그림이다)
  //            흐름은 기기가 'top'이나 'bottom'에 있을 때만 쓴다(벽 가운데에 달면 고리가 기기를 지난다). 흐름을 그리는 방에는
  //            기본 위치 기호(P, Q)를 붙이지 않는다. 붙이려면 points로 고리 선을 피한 자리를 직접 준다.
  //     points 그 방에만 붙이는 위치 기호(없으면 바깥의 points를 쓴다)
  //     slots  [{tag, at}] 기기를 달 수 있는 빈 자리(점선 테두리)와 기호. at은 기기의 높이와 같은 값. device: 'none'과 함께 쓴다.
  //   points : [{tag, x, y}] 모든 방에 같은 자리에 붙이는 위치 기호(x, y는 방 안쪽의 왼쪽 위에서 잰 비율 0~1). 기본 P(위쪽), Q(아래쪽). []이면 없음.
  //   pw     : 방 한 칸의 폭(기본 172, 150~300). 한 칸만 그리면 캔버스 폭이 pw다(그림 보기는 170 이하로).
  //   예) FIG.l3_rooms({})
  //       FIG.l3_rooms({rooms: [{tag: '(가)', device: 'cooler', at: 'top'}, {tag: '(나)', device: 'cooler', at: 'bottom'}], points: []})
  //       FIG.l3_rooms({pw: 170, rooms: [{device: 'heater', at: 'bottom', flow: 'auto'}], points: []})
  //       FIG.l3_rooms({pw: 220, rooms: [{device: 'none', slots: [{tag: 'P', at: 'top'}, {tag: 'Q', at: 0.5}, {tag: 'R', at: 'bottom'}]}], points: []})
  FIG.l3_rooms = p => {
    p = obj(p);
    let rooms = arr(p.rooms).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!rooms.length) rooms = [{ tag: '(가)', device: 'heater', at: 'top' }, { tag: '(나)', device: 'heater', at: 'bottom' }];
    const pw = Math.round(clamp(num(p.pw, 172), 150, rooms.length === 1 ? 300 : 186)), ph = 152, gap = 8, anyTag = rooms.some(q => esc(q.tag));
    const sideOf = q => (q.side === 'right' ? 'right' : 'left');
    const defPts = sideOf(rooms[0]) === 'right' ? [{ tag: 'P', x: 0.26, y: 0.16 }, { tag: 'Q', x: 0.26, y: 0.84 }] : [{ tag: 'P', x: 0.74, y: 0.16 }, { tag: 'Q', x: 0.74, y: 0.84 }];
    const basePts = p.points === undefined ? defPts : arr(p.points);
    let s = '';
    rooms.forEach((q, i) => {
      const ox = i * (pw + gap), wall = 7, ix0 = ox + 3 + wall, ix1 = ox + pw - 3 - wall, iy0 = 3 + wall, iy1 = ph - 3 - 13, iw = ix1 - ix0, ih = iy1 - iy0;
      // 벽과 천장, 바닥의 단면
      s += rect(ox + 3, 3, pw - 6, ph - 6, { r: 3, fill: '#cfd6df' }) + rect(ix0, iy0, iw, ih, { fill: 'url(#g-l3-air)', sw: 1.8 });
      s += rect(ix0, iy1 - 4, iw, 4, { fill: '#dcc7a2', sw: 1.4 }); // 바닥 마감
      const dev = q.device === 'cooler' ? 'cooler' : q.device === 'none' ? 'none' : 'heater', side = sideOf(q);
      const uw = 28, uh = 21, at = q.at === 'top' ? 0 : typeof q.at === 'number' && isFinite(q.at) ? clamp(q.at, 0, 1) : 1;
      const uy = iy0 + 7 + at * (ih - 4 - 14 - uh), ux = side === 'left' ? ix0 : ix1 - uw;
      if (dev !== 'none') {
        // 벽걸이 기기: 몸통, 바람이 나오는 틈, 작은 표시등
        s += rect(ux, uy, uw, uh, { r: 4, fill: 'url(#g-l3-unit)', sw: 1.8 });
        for (let j = 0; j < 3; j++) s += seg(ux + 5, uy + uh - 4.5 - j * 3.6, ux + uw - 5, uy + uh - 4.5 - j * 3.6, '#7b8797', 1.4);
        s += `<circle cx="${r2(side === 'left' ? ux + uw - 5.5 : ux + 5.5)}" cy="${r2(uy + 5.2)}" r="1.7" fill="#7b8797"/>`;
        const lab = q.label === undefined ? (dev === 'cooler' ? '냉방기' : '난방기') : esc(q.label);
        if (lab) s += T(side === 'left' ? ux + uw + 5 : ux - 5, uy + uh / 2, lab, { size: 14, weight: 700, anchor: side === 'left' ? 'start' : 'end' });
      }
      // 기기를 달 수 있는 빈 자리
      arr(q.slots).filter(t => t && typeof t === 'object').slice(0, 4).forEach(t => {
        const a = t.at === 'top' ? 0 : t.at === 'bottom' ? 1 : clamp(num(t.at, 0.5), 0, 1), sy = iy0 + 7 + a * (ih - 4 - 14 - uh), tag = esc(t.tag);
        s += `<rect x="${r2(ux)}" y="${r2(sy)}" width="${uw}" height="${uh}" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
        if (tag) s += badge(side === 'left' ? ux + uw + 16 : ux - 16, sy + uh / 2, tag, { r: 11.5 });
      });
      const fl = q.flow === 'cw' || q.flow === 'ccw' ? q.flow : q.flow === 'auto' && dev !== 'none' ? ((dev === 'heater') === (side === 'left') ? 'cw' : 'ccw') : 'none';
      // 고리는 기기와 이름표를 피해 놓는다(기기가 위쪽이면 고리를 내리고, 아래쪽이면 올린다).
      if (fl !== 'none') s += ring(ix0 + 20, iy0 + (dev !== 'none' && at < 0.34 ? 40 : 24), ix1 - 20, iy1 - (dev !== 'none' && at > 0.66 ? 44 : 26), fl === 'cw', { r: 16 });
      // 흐름을 그리는 방에는 기본 위치 기호를 붙이지 않는다(고리 선과 겹친다). 붙이려면 points로 자리를 직접 준다.
      (q.points !== undefined ? arr(q.points) : fl !== 'none' && p.points === undefined ? [] : basePts).filter(t => t && typeof t === 'object').slice(0, 5).forEach(t => {
        const tag = esc(t.tag); if (!tag) return;
        s += badge(ix0 + 13 + clamp(num(t.x, 0.5), 0, 1) * (iw - 26), iy0 + 13 + clamp(num(t.y, 0.5), 0, 1) * (ih - 4 - 26), tag, { r: 11.5 });
      });
      if (esc(q.tag)) s += caption(ox + pw / 2, ph + 12, esc(q.tag));
    });
    const W = rooms.length * pw + (rooms.length - 1) * gap, H = ph + (anyTag ? 24 : 0);
    return svg(W, H, s, '냉난방기를 단 방을 옆에서 본 모습');
  };

  // ───────────────────────── 손, 난로, 사람(새 그림들이 함께 쓰는 부품) ─────────────────────────
  K.addDefs('<linearGradient id="g-l3-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6cfa6"/><stop offset="1" stop-color="#c9a875"/></linearGradient>');
  const SKIN = '#f3d6bb', CLOTH = '#93a7c9';
  const rr = (cx, cy, w, h, r, rot) => a => `<rect x="${r2(cx - w / 2)}" y="${r2(cy - h / 2)}" width="${w}" height="${h}" rx="${r}"${rot ? ` transform="rotate(${rot} ${r2(cx)} ${r2(cy)})"` : ''} ${a}/>`;
  // 펼친 손. (x, y)는 손바닥 가운데, k는 크기, dir은 손바닥(엄지 쪽)이 향하는 쪽(-1 왼쪽, 1 오른쪽). 팔은 반대쪽 아래로 뻗는다. 얼굴과 몸은 그리지 않는다.
  function hand(x, y, k, dir) {
    const skin = [rr(9, 29, 15, 32, 5, -31), rr(0, 1, 27, 30, 8), rr(-10.2, -21, 6, 22, 3), rr(-3.4, -24, 6, 26, 3), rr(3.4, -23, 6, 24, 3), rr(10.2, -19.5, 6, 19, 3), rr(-16, 0.5, 7, 19, 3.5, -28)];
    const cuff = rr(19.5, 46.5, 22, 19, 4, -31);
    const line = `fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    const body = skin.map(f => f(line)).join('') + skin.map(f => f(`fill="${SKIN}"`)).join('') + cuff(line) + cuff(`fill="${CLOTH}"`);
    return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2((dir > 0 ? -1 : 1) * (k || 1))} ${r2(k || 1)})">${body}</g>`;
  }
  // 전기난로(앞에서 본 모습). (x, y)는 바닥 가운데. 폭 48, 높이 82.
  function stove(x, y) {
    let s = rect(x - 24, y - 6, 48, 6, { r: 2, fill: '#5b6675', sw: 1.8 }) + rect(x - 20, y - 82, 40, 76, { r: 7, fill: 'url(#g-l3-unit)' }) + rect(x - 14, y - 74, 28, 48, { r: 4, fill: '#eef1f5', sw: 1.5 });
    [-64, -50, -36].forEach(d => { s += seg(x - 10, y + d, x + 10, y + d, INK, 5.4) + seg(x - 10, y + d, x + 10, y + d, '#f0a04b', 2.8); });
    s += seg(x - 5, y - 73, x - 5, y - 27, '#7b8797', 1.2, 'butt') + seg(x + 5, y - 73, x + 5, y - 27, '#7b8797', 1.2, 'butt');
    return s + `<circle cx="${r2(x)}" cy="${r2(y - 16)}" r="3.2" fill="#dfe5ec" stroke="${INK}" stroke-width="1.5"/>`;
  }

  // ═════════════════════════ 5. 옆으로 놓인 막대의 열화상 ═════════════════════════
  // ■ FIG.l3_rodcam(p) : 옆으로 놓인 막대 하나를 열화상 카메라로 찍은 모습을 흉내 낸 작은 그림(그림 보기용). 온도가 높을수록 붉게 칠하고
  //   아래에 색 범례를 넣는다. 가열 장치와 받침대는 그리지 않는다(막대만 찍힌 모습).
  //   hot   : 온도가 높은 곳 'left'(기본, 왼쪽 끝이 가장 붉고 오른쪽으로 갈수록 푸르다) | 'right' | 'center' | 'ends'(양 끝) | 'none'(모두 처음 온도)
  //   reach : 온도가 높아진 부분이 퍼진 길이(막대 길이에 대한 비율 0.2~1.2, 기본 0.85. 'center'와 'ends'는 한쪽으로 퍼진 길이가 이 값의 절반)
  //   w     : 캔버스 폭(기본 168, 150~300). 높이는 96.
  //   예) FIG.l3_rodcam({hot: 'left'})   FIG.l3_rodcam({hot: 'ends'})
  FIG.l3_rodcam = p => {
    p = obj(p);
    const W = Math.round(clamp(num(p.w, 168), 150, 300)), H = 96, hot = ['left', 'right', 'center', 'ends', 'none'].includes(p.hot) ? p.hot : 'left', reach = clamp(num(p.reach, 0.85), 0.2, 1.2);
    const fall = (d, len) => (d < len ? 1 - Math.pow(d / len, 1.45) : 0); // 가열한 곳에서 d만큼 떨어진 곳의 온도(0~1)
    const tOf = u => hot === 'left' ? fall(u, reach) : hot === 'right' ? fall(1 - u, reach) : hot === 'center' ? fall(Math.abs(u - 0.5), reach / 2) : hot === 'ends' ? Math.max(fall(u, reach / 2), fall(1 - u, reach / 2)) : 0;
    const x0 = 16, x1 = W - 16, y0 = 24, th = 18, n = Math.round((x1 - x0) / 2.5), sw = (x1 - x0) / n;
    let s = rect(4, 4, W - 8, 60, { r: 9, fill: 'url(#g-l3-night)' });
    for (let i = 0; i < n; i++) s += `<rect x="${r2(x0 + i * sw)}" y="${y0}" width="${r2(sw + 0.7)}" height="${th}" fill="${tcolor(tOf((i + 0.5) / n))}"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${th}" rx="2" fill="none" stroke="#e8ecff" stroke-opacity=".8" stroke-width="1.3"/>`;
    // 색 범례(가로): 온도 낮음 [색 띠] 높음
    const ly = 80, bw = W - 16 - 30 - 6 - 28 - 5 - 5 - 28, bx = 8 + 30 + 6 + 28 + 5;
    s += T(8, ly, '온도', { size: 14, weight: 700, anchor: 'start' }) + T(8 + 30 + 6, ly, '낮음', { size: 14, anchor: 'start' });
    const m = Math.max(8, Math.round(bw / 2.5));
    for (let i = 0; i < m; i++) s += `<rect x="${r2(bx + i * bw / m)}" y="${ly - 5}" width="${r2(bw / m + 0.6)}" height="10" fill="${tcolor((i + 0.5) / m)}"/>`;
    s += rect(bx, ly - 5, bw, 10, { fill: 'none', sw: 1.4 }) + T(bx + bw + 5, ly, '높음', { size: 14, anchor: 'start' });
    return svg(W, H, s, '막대를 열화상 카메라로 찍은 모습');
  };

  // ═════════════════════════ 6. 난로와 손, 그 사이에 세운 판 ═════════════════════════
  // ■ FIG.l3_shield(p) : 켜 놓은 난로 앞에 손을 대고 있는 모습을 옆에서 본 그림. 난로와 손 사이에 판을 세울 수 있다. 사람은 손만 그린다.
  //   열이 이동하는 길(화살표, 물결선)은 그리지 않는다. 난로와 손, 공기는 온도에 따라 색을 나누지 않는다.
  //   panels : [{tag, board}] 한 칸이나 두 칸. board가 true면 난로와 손 사이에 판이 서 있다. 기본은 (가) 판 없음, (나) 판 있음.
  //   labels : false면 '난로', '판' 이름표를 쓰지 않는다(기본 true)
  //   pw     : 한 칸의 폭(기본 176, 160~220)
  //   예) FIG.l3_shield({})   FIG.l3_shield({panels: [{board: true}], pw: 220})
  FIG.l3_shield = p => {
    p = obj(p);
    let panels = arr(p.panels).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!panels.length) panels = [{ tag: '(가)', board: false }, { tag: '(나)', board: true }];
    const pw = Math.round(clamp(num(p.pw, 176), 160, panels.length === 1 ? 220 : 186)), gap = 8, gy = 132, anyTag = panels.some(q => esc(q.tag)), labels = p.labels !== false;
    let s = '';
    panels.forEach((q, i) => {
      const ox = i * (pw + gap), sx = ox + 36, hx = ox + pw - 44, bx = (sx + 24 + hx - 22) / 2;
      s += seg(ox + 4, gy + 0.5, ox + pw - 4, gy + 0.5, '#b9c3d0', 2) + stove(sx, gy);
      if (labels) s += T(sx, gy - 96, '난로', { size: 14, weight: 700 });
      if (q.board === true) {
        s += rect(bx - 15, gy - 5, 30, 5, { r: 1.5, fill: '#8a6f4a', sw: 1.6 }) + rect(bx - 5, gy - 104, 10, 100, { r: 2, fill: 'url(#g-l3-wood)' });
        if (labels) s += T(bx, gy - 117, '판', { size: 14, weight: 700 });
      }
      s += hand(hx, gy - 52, 1, -1);
      if (esc(q.tag)) s += caption(ox + pw / 2, gy + 16, esc(q.tag));
    });
    return svg(panels.length * pw + (panels.length - 1) * gap, gy + (anyTag ? 28 : 8), s, '난로 앞에 손을 대고 있는 모습');
  };

  // ═════════════════════════ 7. 가열 장치 위의 주전자와 옆에 있는 손 ═════════════════════════
  // ■ FIG.l3_kettle(p) : 가열 장치(불꽃) 위의 받침에 놓인 금속 주전자(속이 보이는 단면, 물이 들어 있다)와 주전자에서 옆으로 떨어져 있는 손.
  //   물과 주전자는 온도와 상관없는 색이고, 흐름 화살표는 그리지 않는다. 사람은 손만 그린다.
  //   tags : [{tag, part}] 기호를 붙일 곳. part는 'water'(주전자 속의 물) | 'handle'(위쪽의 금속 손잡이) | 'base'(가열 장치 쪽 주전자의 바닥) | 'hand'(떨어져 있는 손).
  //          기본은 A water, B handle, C base, D hand. []이면 기호 없음.
  //   hand : false면 손을 그리지 않는다(기본 true)
  //   예) FIG.l3_kettle({})   FIG.l3_kettle({tags: [{tag: '(가)', part: 'base'}, {tag: '(나)', part: 'water'}], hand: false})
  FIG.l3_kettle = p => {
    p = obj(p);
    const showHand = p.hand !== false, W = showHand ? 340 : 280, H = 200, tableY = 190, fk = 1.1, standY = tableY - FLAME_H * fk - 13, cx = 150;
    const xo0 = 84, xo1 = 216, yT = 66, yB = standY, t = 5, xi0 = xo0 + t, xi1 = xo1 - t, yi = yB - t, wy = 88;
    let s = seg(6, tableY + 0.5, W - 6, tableY + 0.5, '#b9c3d0', 2);
    // 손잡이(위로 둥글게 걸친 금속 고리)
    const hd = `M${xo0 + 12},${yT + 2} C${xo0 + 12},8 ${xo1 - 12},8 ${xo1 - 12},${yT + 2}`;
    s += `<path d="${hd}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/><path d="${hd}" fill="none" stroke="#c9d1dc" stroke-width="5.5" stroke-linecap="round"/>`;
    // 주둥이
    s += poly([[xo1 - 3, yT + 26], [xo1 + 27, yT + 2], [xo1 + 37, yT + 9], [xo1 - 3, yT + 48]], 'url(#g-l3-steel)');
    // 물
    s += `<path d="M${xi0},${wy} L${xi0},${r2(yi - 10)} Q${xi0},${r2(yi)} ${xi0 + 10},${r2(yi)} L${xi1 - 10},${r2(yi)} Q${xi1},${r2(yi)} ${xi1},${r2(yi - 10)} L${xi1},${wy} Z" fill="url(#g-c3-water)"/>` + seg(xi0 + 1, wy, xi1 - 1, wy, '#6fa8cf', 1.6);
    // 몸통의 단면(두께가 있는 금속 벽)
    s += `<path d="M${xo0},${yT} L${xo0},${r2(yB - 14)} Q${xo0},${r2(yB)} ${xo0 + 14},${r2(yB)} L${xo1 - 14},${r2(yB)} Q${xo1},${r2(yB)} ${xo1},${r2(yB - 14)} L${xo1},${yT} L${xi1},${yT} L${xi1},${r2(yi - 10)} Q${xi1},${r2(yi)} ${xi1 - 10},${r2(yi)} L${xi0 + 10},${r2(yi)} Q${xi0},${r2(yi)} ${xi0},${r2(yi - 10)} L${xi0},${yT} Z" fill="url(#g-l3-steel)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    // 뚜껑과 꼭지
    s += `<path d="M${xo0 - 2},${yT} Q${cx},${yT - 26} ${xo1 + 2},${yT} Z" fill="url(#g-l3-steel)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + rect(cx - 7, yT - 22, 14, 10, { r: 3.5, fill: '#5b6675', sw: 1.8 });
    // 받침(삼발이)과 가열 장치
    s += seg(xo0 - 4, standY + 5, xo0 - 16, tableY - 1, INK, 5.6) + seg(xo1 + 4, standY + 5, xo1 + 16, tableY - 1, INK, 5.6) + seg(xo0 - 4, standY + 5, xo0 - 16, tableY - 1, '#9aa5b3', 2.6) + seg(xo1 + 4, standY + 5, xo1 + 16, tableY - 1, '#9aa5b3', 2.6);
    s += rect(xo0 - 16, standY + 0.6, xo1 - xo0 + 32, 5.4, { r: 2, fill: '#8793a3', sw: 1.6 }) + flame(cx, tableY - FLAME_H * fk, fk);
    const hx = 292, hy = 98;
    if (showHand) s += hand(hx, hy, 1, -1);
    const tags = p.tags === undefined ? [{ tag: 'A', part: 'water' }, { tag: 'B', part: 'handle' }, { tag: 'C', part: 'base' }, { tag: 'D', part: 'hand' }] : arr(p.tags).filter(q => q && typeof q === 'object').slice(0, 4);
    const dot = (x, y) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.2" fill="${INK}"/>`, ln = (x1, y1, x2, y2) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${INK}" stroke-width="1.4"/>`;
    tags.forEach(q => {
      const g = esc(q.tag); if (!g) return;
      if (q.part === 'water') s += badge(cx, (wy + yi) / 2 + 1, g, { r: 11.5 });
      else if (q.part === 'handle') s += ln(79, 27, 107, 33) + dot(109, 33.4) + badge(68, 24, g, { r: 11.5 });
      else if (q.part === 'base') s += ln(108, standY + 15, 108, yB - 2.5) + dot(108, yB - 2.5) + badge(108, standY + 26, g, { r: 11.5 });
      else if (q.part === 'hand' && showHand) s += ln(hx, hy - 52, hx, hy - 39) + badge(hx, hy - 63, g, { r: 11.5 });
    });
    return svg(W, H, s, '가열 장치 위에 놓인 주전자');
  };

  // ═════════════════════════ 8. 사람과 상자로 나타낸 세 가지 전달 방법 ═════════════════════════
  // ■ FIG.l3_relay(p) : 상자를 한쪽에서 다른 쪽으로 전하는 세 가지 방법을 세 줄로 그린 그림. 사람은 얼굴 없는 단순한 모습이다.
  //   rows : [{tag, kind, note}] 1~3줄. kind는
  //          'pass'  한 줄로 선 사람들이 제자리에서 옆 사람에게 차례로 건넨다
  //          'carry' 상자를 든 사람이 걸어가서 전한다(흐린 사람은 걷기 전의 자리)
  //          'throw' 떨어져 있는 사람에게 던져서 전한다(사이에 아무도 없다)
  //          note는 그 줄 위에 쓰는 한 줄 설명(주지 않으면 위의 설명, ''이면 쓰지 않는다). 기본은 (가) pass, (나) carry, (다) throw.
  //   예) FIG.l3_relay({})   FIG.l3_relay({rows: [{tag: '(가)', kind: 'carry'}, {tag: '(나)', kind: 'pass'}, {tag: '(다)', kind: 'throw'}]})
  const BODY = '#b7c4d6', HEAD = '#e6ebf1', BOXC = '#e9c98b';
  // 사람. (x, y)는 발의 자리. arms는 두 팔 끝의 자리(사람 기준 [dx, dy] 둘). 주지 않으면 팔을 내린다.
  function person(x, y, arms, ghost) {
    const a = arms || [[-8, -15], [8, -15]];
    let s = seg(x - 3, y - 14, x - 4.5, y - 1, INK, 5) + seg(x + 3, y - 14, x + 4.5, y - 1, INK, 5) + seg(x - 3, y - 14, x - 4.5, y - 1, '#7f8ea3', 2.4) + seg(x + 3, y - 14, x + 4.5, y - 1, '#7f8ea3', 2.4);
    a.forEach((e, i) => { const sx = x + (i ? 5 : -5), sy = y - 28; s += seg(sx, sy, x + e[0], y + e[1], INK, 4.8) + seg(sx, sy, x + e[0], y + e[1], BODY, 2.2); });
    s += rect(x - 6.5, y - 32, 13, 20, { r: 5, fill: BODY, sw: 1.8 }) + `<circle cx="${r2(x)}" cy="${r2(y - 39.5)}" r="6.5" fill="${HEAD}" stroke="${INK}" stroke-width="1.8"/>`;
    return ghost ? `<g opacity=".32">${s}</g>` : s;
  }
  const parcel = (x, y, ghost) => { const s = rect(x - 7, y - 7, 14, 14, { r: 2, fill: BOXC, sw: 1.7 }) + seg(x - 7, y - 1.5, x + 7, y - 1.5, '#a9743b', 1.6, 'butt'); return ghost ? `<g opacity=".32">${s}</g>` : s; };
  const NOTE = { pass: '제자리에서 옆 사람에게 차례로 건넨다.', carry: '상자를 든 사람이 걸어가서 전한다.', throw: '떨어져 있는 사람에게 던져서 전한다.' };
  FIG.l3_relay = p => {
    p = obj(p);
    let rows = arr(p.rows).filter(q => q && typeof q === 'object' && NOTE[q.kind]).slice(0, 3);
    if (!rows.length) rows = [{ tag: '(가)', kind: 'pass' }, { tag: '(나)', kind: 'carry' }, { tag: '(다)', kind: 'throw' }];
    const W = 340, rh = 80, H = rows.length * rh + 4;
    let s = '';
    rows.forEach((q, i) => {
      const y0 = i * rh + 2, yF = y0 + 73, note = q.note === undefined ? NOTE[q.kind] : esc(q.note), xs = [66, 124, 182, 240, 298];
      if (i) s += seg(8, y0, W - 8, y0, '#d5dbe3', 1.4);
      if (esc(q.tag)) s += caption(22, y0 + 46, esc(q.tag));
      if (note) s += T(48, y0 + 11, note, { size: 14, anchor: 'start' });
      s += seg(44, yF + 0.5, W - 10, yF + 0.5, '#b9c3d0', 2);
      if (q.kind === 'pass') {
        const by = yF - 23, bx = (xs[1] + xs[2]) / 2;
        xs.forEach((x, j) => { s += person(x, yF, j === 1 ? [[-8, -15], [bx - 7 - x, -23]] : j === 2 ? [[bx + 7 - x, -23], [8, -15]] : null); });
        s += parcel(bx, by);
        [0, 2, 3].forEach(j => { s += arrow(xs[j] + 15, by, xs[j + 1] - 15, by, { w: 2, head: 7.5 }); }); // 상자가 건너가는 방향(사람은 제자리에 있다)
      } else if (q.kind === 'carry') {
        s += person(xs[0], yF, [[13, -22], [13, -24]], true) + parcel(xs[0] + 20, yF - 24, true);
        s += arrow(xs[0] + 36, yF - 24, xs[3] - 22, yF - 24, { w: 2.4, head: 9 });
        s += person(xs[3], yF, [[13, -22], [13, -24]]) + parcel(xs[3] + 20, yF - 24) + person(xs[4], yF, [[-14, -24], [-12, -20]]);
      } else {
        const ax = xs[0] + 16, bx = xs[4] - 18, ay = yF - 42, top = y0 + 27, mx = (ax + bx) / 2;
        s += person(xs[0], yF, [[-8, -15], [12, -40]]) + person(xs[4], yF, [[-13, -38], [-12, -30]]);
        s += `<path d="M${r2(ax + 6)},${r2(ay - 2)} Q${r2(mx)},${r2(2 * top - ay)} ${r2(bx - 10)},${r2(ay - 3)}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>` + head(bx - 6, ay, Math.atan2(ay - top, (bx - ax) / 2) * 0.9, 8);
        s += parcel(mx, top + 1);
      }
    });
    return svg(W, H, s, '상자를 전하는 세 가지 방법');
  };

  // ═════════════════════════ 9. 위에서 본 방의 난로와 세운 판 ═════════════════════════
  // ■ FIG.l3_topview(p) : 방을 위에서 내려다본 그림. 난로, 방 가운데에 세운 판, 난로에서 같은 거리에 있는 두 자리(판 뒤의 자리와 판에 가리지 않은 자리).
  //   두 자리를 지나는 점선은 난로에서 같은 거리임을 나타낸다. 열이 이동하는 길은 그리지 않는다.
  //   behind : 판 뒤에 있는 자리의 기호(기본 'P')      open : 판에 가리지 않은 자리의 기호(기본 'Q')
  //   flip   : true면 판과 두 자리의 위아래를 바꾼다(판 뒤의 자리가 위쪽으로 간다)
  //   예) FIG.l3_topview({})   FIG.l3_topview({behind: 'A', open: 'B', flip: true})
  FIG.l3_topview = p => {
    p = obj(p);
    const W = 300, H = 212, sx = 52, sy = 106, R = 168, ang = 25 * Math.PI / 180, f = p.flip === true ? -1 : 1;
    const at = (r, a) => [sx + r * Math.cos(a), sy + r * Math.sin(a)];
    let s = rect(3, 3, W - 6, H - 6, { r: 4, fill: '#cfd6df' }) + rect(12, 12, W - 24, H - 24, { fill: 'url(#g-l3-air)', sw: 1.8 });
    // 같은 거리 점선
    const a0 = at(R, -ang * 1.26), a1 = at(R, ang * 1.26);
    s += `<path d="M${r2(a0[0])},${r2(a0[1])} A${R},${R} 0 0 1 ${r2(a1[0])},${r2(a1[1])}" fill="none" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="5 5"/>`;
    // 난로(위에서 본 모습): 몸통과 앞면의 열을 내는 곳
    s += rect(sx - 15, sy - 24, 26, 48, { r: 5, fill: 'url(#g-l3-unit)' }) + rect(sx + 9, sy - 19, 6, 38, { r: 2, fill: '#f0a04b', sw: 1.5 });
    s += T(sx - 2, sy - 38, '난로', { size: 14, weight: 700 });
    // 세운 판(위에서 보면 두꺼운 선분): 난로와 판 뒤의 자리 사이
    const b = at(R * 0.52, f * ang), nx = -Math.sin(f * ang), ny = Math.cos(f * ang), hl = 31;
    s += seg(b[0] - nx * hl, b[1] - ny * hl, b[0] + nx * hl, b[1] + ny * hl, INK, 10, 'butt') + seg(b[0] - nx * (hl - 1.8), b[1] - ny * (hl - 1.8), b[0] + nx * (hl - 1.8), b[1] + ny * (hl - 1.8), '#d9bd8c', 6.4, 'butt');
    s += T(b[0] + nx * f * (hl + 14), b[1] + ny * f * (hl + 14), '판', { size: 14, weight: 700 });
    const P = at(R, f * ang), Q = at(R, -f * ang), tb = esc(p.behind === undefined ? 'P' : p.behind), to = esc(p.open === undefined ? 'Q' : p.open);
    if (tb) s += badge(P[0], P[1], tb, { r: 12 });
    if (to) s += badge(Q[0], Q[1], to, { r: 12 });
    return svg(W, H, s, '방을 위에서 본 모습');
  };
})(FIG);

/* ====================== 레슨 4 비열 ====================== */
// 중1 Ⅲ 열 · 레슨 4 비열 · 레슨 전용 그림. FIG.l4_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l4_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l4_probe  가열 장치 위에 놓인 비커를 옆에서 본 모습과 위치 기호(온도 센서의 끝을 둘 자리를 묻는다. 센서는 그리지 않는다)
//   FIG.l4_setup  가열 장치 위에 비커를 놓은 실험 장치(비커마다 놓인 자리, 액체의 양, 센서 끝의 위치를 따로 정한다. 잘못 차린 실험용)
//
// 비커와 가열판은 figs/common.js의 FIG.parts.beaker, FIG.parts.heaterPlate를 쓴다. 액체 색은 모든 비커가 같다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { beaker: o => FIG.parts.beaker(o), heaterPlate: o => FIG.parts.heaterPlate(o), textWidth: (t, z) => FIG.parts.textWidth(t, z) };

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="round"/>`;

  // ═════════════════════════ 1. 비커 속의 위치 기호 ═════════════════════════
  // ■ FIG.l4_probe(p) : 가열 장치 위에 놓인, 액체가 든 비커를 옆에서 본 모습. 비커 안의 다섯 자리에 점을 찍고 기호를 붙인다.
  //   온도 센서의 끝을 어디에 두어야 하는지 묻는 그림이라 센서는 그리지 않는다. 점의 색과 크기는 모두 같다.
  //   marks : [{tag, at}]  at은 'air'(액체 위의 공기 속) | 'surface'(수면 바로 아래) | 'mid'(액체의 중간) | 'bottom'(비커 바닥에 닿은 곳)
  //           | 'wall'(액체의 중간 높이에서 비커 옆 벽에 닿은 곳). 기본은 A~E를 이 차례로.
  //   fill(0.72): 액체의 양,  plate(true): false면 가열판 없이 바닥선 위에 놓는다,  bw(160), bh(150): 비커 크기
  //   예) FIG.l4_probe({})
  //       FIG.l4_probe({marks: [{tag: '(가)', at: 'bottom'}, {tag: '(나)', at: 'mid'}, {tag: '(다)', at: 'air'}]})
  const AT = ['air', 'surface', 'mid', 'bottom', 'wall'];
  FIG.l4_probe = p => {
    p = obj(p);
    let marks = arr(p.marks).filter(q => q && typeof q === 'object' && AT.includes(q.at)).slice(0, 5);
    if (!marks.length) marks = AT.map((at, i) => ({ tag: 'ABCDE'[i], at }));
    const bw = clamp(num(p.bw, 160), 120, 170), bh = clamp(num(p.bh, 150), 120, 170), plate = p.plate !== false;
    const b = P.beaker({ w: bw, h: bh, fill: clamp(num(p.fill, 0.72), 0.45, 0.8) });
    const hp = plate ? P.heaterPlate({ w: bw + 84, h: 40 }) : null;
    const W = bw + 100, top = 8, bx = (W - bw) / 2, base = top + bh;
    const R = 3.6, midY = (b.yL + b.yB) / 2;
    const spot = at => at === 'air' ? [b.cx, Math.max(16, (8 + b.yL) / 2 - 2)] : at === 'surface' ? [b.cx, b.yL + R + 4.5] : at === 'mid' ? [b.cx, midY]
      : at === 'bottom' ? [b.cx, b.yB - R + 0.4] : [b.xL + R - 0.4, midY];
    let s = plate ? move(W / 2 - hp.w / 2, base, hp.body) : seg(4, base + 1, W - 4, base + 1, '#b9c3d0', 2);
    let m = '';
    marks.forEach(q => {
      const [x, y] = spot(q.at), tx = x + 23, ty = q.at === 'bottom' ? y - 9 : y;
      m += seg(x, y, tx - 11, ty, SUB, 1.3) + `<circle cx="${r2(x)}" cy="${r2(y)}" r="${R}" fill="${INK}" stroke="#fff" stroke-width="1"/>` + badge(tx, ty, esc(q.tag));
    });
    s += move(bx, top, b.liquid + b.glass + m);
    return svg(Math.ceil(W), Math.ceil(base + (plate ? hp.h : 4) + 4), s, '가열 장치 위의 비커와 위치 기호');
  };

  // ═════════════════════════ 2. 가열 장치 위에 차린 실험 ═════════════════════════
  // ■ FIG.l4_setup(p) : 가열 장치(전기 가열판) 위에 비커를 놓고 온도 센서를 꽂은 실험 장치. 비커마다 놓인 자리와 액체의 양, 센서 끝의 위치가 다를 수 있다.
  //   (공용 FIG.heatset은 비커 묶음을 통째로만 옮길 수 있어서, 한 비커는 중심에 다른 비커는 가장자리에 놓인 그림을 그릴 수 없다.)
  //   beakers : [{label, fill, sensor, dx}]  (3개까지)
  //     label  : 가열판 아래에 쓰는 글자('물 300 g')        fill(0.6) : 액체의 양 0~1
  //     sensor : 'mid'(액체의 중간, 기본) | 'bottom'(바닥에 닿음) | 'top'(액체 밖) | null(센서 없음)
  //     dx     : 가열판의 중심에서 비커의 가운데까지의 거리(px, 왼쪽이 음수). 기본은 비커들을 중심에서 양쪽으로 같은 거리에 놓는다.
  //   center(true) : 가열판 앞면에 중심을 가리키는 표시와 '가열 장치의 중심' 글자를 넣는다
  //   pw(300) : 가열판 폭,  bw(84), bh(96) : 비커 크기
  //   예) FIG.l4_setup({beakers: [{label: '물 300 g', fill: 0.78, dx: 0}, {label: '식용유 150 g', fill: 0.45, sensor: 'bottom', dx: 104}]})   잘못 차린 실험
  //       FIG.l4_setup({beakers: [{label: '물 150 g'}, {label: '식용유 150 g'}]})                                                         옳게 차린 실험
  FIG.l4_setup = p => {
    p = obj(p);
    let list = arr(p.beakers).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ label: '물 150 g' }, { label: '식용유 150 g' }];
    const n = list.length, bw = clamp(num(p.bw, 84), 60, 100), bh = clamp(num(p.bh, 96), 70, 120);
    const pw = clamp(num(p.pw, 300), 200, 360), W = pw + 16, cx = W / 2, top = 36, base = top + bh;
    const hp = P.heaterPlate({ w: pw, h: 46 }), lim = pw / 2 - 4 - bw / 2;
    let s = move(cx - pw / 2, base, hp.body);
    if (p.center !== false) s += poly([[cx, base + 11.5], [cx - 5.5, base + 20], [cx + 5.5, base + 20]], INK, { sw: 1 }) + T(cx, base + 30, '가열 장치의 중심', { size: 14, halo: false });
    list.forEach((q, i) => {
      const dx = clamp(num(q.dx, (i - (n - 1) / 2) * (bw + 40)), -lim, lim), mx = cx + dx;
      const b = P.beaker({ w: bw, h: bh, fill: q.fill });
      const kind = q.sensor === null || q.sensor === false || q.sensor === 'none' ? null : ['mid', 'bottom', 'top'].includes(q.sensor) ? q.sensor : 'mid';
      let sn = '';
      if (kind) { // 온도 센서: 위에서 내려온 가는 막대. 끝의 위치만 다르다(공용 heatset과 같은 모양).
        const x = b.w * 0.5, ty = kind === 'bottom' ? b.yB - 1.5 : kind === 'top' ? Math.max(9, b.yL - 11) : (b.yL + b.yB) / 2;
        sn = path(`M${r2(x)},-24 C${r2(x)},-36 ${r2(x + 16)},-30 ${r2(x + 22)},-37`, { stroke: SUB, sw: 1.8 }) +
          seg(x, -14, x, ty - 2, '#5d6979', 4.2) + `<circle cx="${r2(x)}" cy="${r2(ty - 2.6)}" r="2.6" fill="${INK}"/>` +
          `<rect x="${r2(x - 4.5)}" y="-26" width="9" height="14" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      }
      s += move(mx - bw / 2, top, b.liquid + sn + b.glass);
      const lab = esc(q.label);
      if (lab) { const hw = P.textWidth(lab, 14) / 2 + 2; s += T(clamp(mx, hw + 2, W - hw - 2), base + hp.h + 13, lab, { size: 14, weight: 700 }); }
    });
    return svg(Math.ceil(W), Math.ceil(base + hp.h + (list.some(q => q.label) ? 26 : 4)), s, '가열 장치 위에 차린 실험');
  };
})(FIG);

/* ====================== 레슨 5 열팽창 ====================== */
// 중1 Ⅲ 열 · 레슨 5 열팽창 · 레슨 전용 그림. FIG.l5_이름 = p => svg문자열 꼴로 붙인다.
// 그림마다 위에 "■ FIG.l5_이름(p) : 무엇을 그리는가, 인자, 예)"를 적는다. 바탕 부품은 figures.js의 FIG.kit, 규칙은 GUIDE.md의 그림 절.
//
//   FIG.l5_strip    가열한 뒤의 두 겹 띠 한 장(그림 보기용 작은 판: 휜 띠, 그대로인 띠, 곧게 길어진 띠, 한 층만 길어진 띠)
//   FIG.l5_circuit  두 겹 띠와 접점, 전지, 전구를 이은 회로(장치 이름은 쓰지 않는다)
//   FIG.l5_rods     길이가 같던 막대 여럿을 가열한 뒤의 모습(처음 길이 점선, 늘어난 정도는 과장)
//   FIG.l5_flask    유리관을 꽂은 삼각 플라스크를 물이 든 그릇에 넣은 모습(유리관 속 액체의 처음 높이와 나중 높이)
//   FIG.l5_wires    전봇대 사이의 전깃줄 두 모습(늘어진 정도가 다르다)
//   FIG.l5_rails    철로 이음 부분 두 모습(틈의 너비가 다르다)
//   FIG.l5_mid      가운데를 받침대에 고정한 두 겹 띠(가열하기 전 모습과 그림 보기용 온도를 높인 뒤 모습)
//   FIG.l5_bar      금속 막대 하나의 입자 모형(처음 끝 위치 점선, 그림 보기용)
//   FIG.l5_barpair  금속 막대 둘의 가열 전과 가열 후 입자 모형(막대마다 처음 끝 위치 점선)
//
// 두 겹 띠의 몸통과 휘는 방향은 figs/common.js의 FIG.parts.strip, FIG.parts.bendDir를 쓴다.
// 휘는 방향은 열팽창 정도(exp)에서 계산한다: exp가 큰 층이 휜 띠의 바깥쪽(볼록한 쪽)이고, 띠는 exp가 작은 층 쪽으로 휜다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge, move } = K;
  // 공용 부품(FIG.parts)은 figs/common.js가 붙인다. 그릴 때 읽는다(이 파일이 먼저 읽혀도 깨지지 않게).
  const P = { strip: o => FIG.parts.strip(o), bendDir: o => FIG.parts.bendDir(o), textWidth: (t, z) => FIG.parts.textWidth(t, z),
    beaker: o => FIG.parts.beaker(o), cluster: o => FIG.parts.particleCluster(o), flame: (x, y) => FIG.parts.flame(x, y) };

  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const tw = P.textWidth;
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${o.r == null ? 0 : o.r}" fill="${o.fill || '#fff'}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  // 두 겹 띠의 층 색(위층은 밝게, 아래층은 짙게. 자리에 따른 색이지 재료와 상관없다). 공용 띠 몸통에서 읽어 와 색을 맞춘다.
  let layerC = null;
  const LAYER = i => { if (!layerC) { const m = [...P.strip({ len: 60 }).body.matchAll(/fill="(#[0-9a-fA-F]{3,8})"/g)].map(x => x[1]); layerC = [m[0] || '#f1f4f8', m[1] || '#8d9cb0']; } return layerC[i]; };
  const HATCH = 'url(#g-c3-hatch)'; // 받침의 빗금 무늬(common.js가 정의해 둔 것)
  // 공용 띠 몸통을 고정된 끝이 (0, 0)에 오게 놓는다. at(s)는 고정된 끝에서 길이 s인 곳의 [x, y, 위쪽 법선 x, 위쪽 법선 y].
  const stripAt0 = o => { const S = P.strip(o); return { body: move(-S.ox, -S.oy, S.body), at: s => { const q = S.at(s); return [q[0] - S.ox, q[1] - S.oy, q[2], q[3]]; } }; };
  // 층 이름표: (lx, ly)에 글자를 쓰고 띠의 그 층 가운데까지 지시선을 잇는다. side 1은 위층, -1은 아래층.
  const layerTag = (txt, lx, ly, q, th, side) => {
    if (!txt) return '';
    const px = q[0] + side * q[2] * th * 0.5, py = q[1] + side * q[3] * th * 0.5;
    return leader(lx, ly + (side > 0 ? 10 : -10), px, py) + `<circle cx="${r2(px)}" cy="${r2(py)}" r="1.9" fill="${side > 0 ? SUB : '#fff'}"/>` + T(lx, ly, txt, { size: 15, weight: 700 });
  };

  // ═════════════════════════ 1. 가열한 뒤의 두 겹 띠(그림 보기용) ═════════════════════════
  // ■ FIG.l5_strip(p) : 한쪽 끝을 받침에 고정한 두 겹 띠의 가열한 뒤 모습 한 장. 그림 보기 다섯 장을 같은 캔버스 크기로 만든다.
  //   받침, 층 이름표(받침 가까이의 같은 자리), 처음 끝 위치 점선은 shape가 달라도 똑같이 그려지고 띠의 모습만 달라진다.
  //   top: {tag('A'), exp(2)}, bottom: {tag('B'), exp(1)}  exp는 열팽창 정도(그림에 쓰지 않고 휘는 방향 계산에만 쓴다)
  //   shape : 'bend'(기본. 휜 띠) | 'same'(처음과 같은 곧은 띠) | 'longer'(휘지 않고 곧게 길어지기만 한 띠, 오답용)
  //           | 'slip'(한 층만 길어져 다른 층보다 삐져나온 띠, 오답용)
  //   bend  : 'auto'(기본. exp가 큰 층이 바깥쪽이 되게 계산: 위층이 크면 끝이 아래로, 아래층이 크면 위로, 같으면 곧다)
  //           | 'up' | 'down'(방향을 강제한다. exp와 어긋날 수 있으므로 오답 그림에만 쓴다)
  //   slip  : 'auto'(기본. exp가 큰 층이 길어진다) | 'top' | 'bottom'   (shape가 'slip'일 때 길어지는 층)
  //   fixed : 'left'(기본) | 'right'   ref(true): 가열하기 전 띠의 끝이 있던 자리에 세로 점선
  //   amount(1, 휘는 정도 0.3~1.4), grow(22, 'longer'와 'slip'에서 길어진 길이 px), th(9, 한 층의 두께), w(168), h(120)
  //   예) FIG.l5_strip({top: {tag: 'A', exp: 2}, bottom: {tag: 'B', exp: 1}})                 정답 그림(끝이 아래로 휜다)
  //       FIG.l5_strip({shape: 'bend', bend: 'up'})   FIG.l5_strip({shape: 'same'})   FIG.l5_strip({shape: 'longer'})   FIG.l5_strip({shape: 'slip'})
  FIG.l5_strip = p => {
    p = obj(p);
    const W = clamp(num(p.w, 168), 120, 300), H = clamp(num(p.h, 120), 96, 200);
    const top = obj(p.top), bottom = obj(p.bottom), fixed = p.fixed === 'right' ? 'right' : 'left', mir = fixed === 'right' ? -1 : 1;
    const tt = top.tag === undefined ? 'A' : esc(top.tag), tb = bottom.tag === undefined ? 'B' : esc(bottom.tag);
    const et = num(top.exp, 2), eb = num(bottom.exp, 1);
    const shape = ['bend', 'same', 'longer', 'slip'].includes(p.shape) ? p.shape : 'bend';
    const th = clamp(num(p.th, 9), 5, 12), grow = clamp(num(p.grow, 22), 6, 40);
    const len = clamp(num(p.len, W - 42 - grow), 50, 250), phi = 0.75 * clamp(num(p.amount, 1), 0.3, 1.4);
    // 휘는 방향: 공용 부품의 계산을 그대로 쓴다(bend를 강제하지 않으면 exp가 큰 층이 바깥쪽)
    const dn = shape === 'bend' ? P.bendDir({ state: 'hot', bend: p.bend, top: { exp: et }, bottom: { exp: eb } }) : 'none';
    const dir = dn === 'down' ? 1 : dn === 'up' ? -1 : 0;
    const ox = fixed === 'left' ? 24 : W - 24, oy = H / 2;
    let s = '';
    if (p.ref !== false) s += seg(ox + mir * len, oy - 24, ox + mir * len, oy + 24, SUB, 1.5, '4 3'); // 휜 띠의 끝과 닿지 않게 짧게 긋는다
    let at;
    if (shape === 'slip') { // 한 층만 길어진 띠: 두 층을 따로 그린다
      const which = p.slip === 'top' || p.slip === 'bottom' ? p.slip : et >= eb ? 'top' : 'bottom';
      const lt = len + (which === 'top' ? grow : 0), lb = len + (which === 'bottom' ? grow : 0);
      s += poly([[ox, oy - th], [ox + mir * lt, oy - th], [ox + mir * lt, oy], [ox, oy]], LAYER(0), { sw: 1.8 }) +
        poly([[ox, oy], [ox + mir * lb, oy], [ox + mir * lb, oy + th], [ox, oy + th]], LAYER(1), { sw: 1.8 });
      at = sv => [mir * sv, 0, 0, -1];
    } else {
      const S = stripAt0({ len: len + (shape === 'longer' ? grow : 0), th, dir, phi, fixed });
      s += move(ox, oy, S.body); at = S.at;
    }
    // 받침(띠의 끝을 물고 있다)
    s += `<rect x="${r2(mir > 0 ? ox - 18 : ox - 3)}" y="${r2(oy - 25)}" width="21" height="50" rx="3" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    // 층 이름표: 받침 가까이(거의 휘지 않는 곳)의 같은 자리에 쓴다
    const q = at(26), anchor = [ox + q[0], oy + q[1], q[2], q[3]], lx = ox + mir * 26;
    s += layerTag(tt, lx, oy - th - 21, anchor, th, 1) + layerTag(tb, lx, oy + th + 21, anchor, th, -1);
    return svg(W, H, s, '한쪽 끝을 고정한 두 겹 띠');
  };

  // ═════════════════════════ 2. 두 겹 띠와 전구 회로 ═════════════════════════
  // ■ FIG.l5_circuit(p) : 두 금속을 붙인 띠의 한쪽 끝을 고정하고, 띠의 다른 쪽 끝 가까이에 접점을 둔 회로(전지와 전구).
  //   띠가 접점에 닿으면 회로가 이어진다. 장치의 이름은 그림에 쓰지 않는다.
  //   top: {tag('(가)'), exp(1)}, bottom: {tag('(나)'), exp(2)}  exp는 열팽창 정도(state가 'hot'일 때 휘는 방향 계산에만 쓴다)
  //   fixed    : 'right'(기본) | 'left'   띠의 고정된 끝
  //   contact  : 'above'(기본) | 'below'  접점이 띠의 움직이는 끝의 위쪽에 있는지 아래쪽에 있는지
  //   touching : false(기본. 가열하기 전에 띠가 접점에서 떨어져 있다) | true(가열하기 전에 닿아 있다)
  //   state    : 'cold'(기본. 가열하기 전의 곧은 띠) | 'hot'(가열한 뒤. 휘는 방향은 exp에서 계산한다)
  //              떨어져 있던 띠가 접점 쪽으로 휘면 접점에 꼭 닿게, 닿아 있던 띠가 반대쪽으로 휘면 떨어지게 그린다.
  //   bend     : 'auto'(기본) | 'up' | 'down' | 'none'  ('hot'에서 방향을 강제한다. 오답 그림용)
  //   lit      : 'auto'(기본. 띠가 접점에 닿아 있으면 전구가 켜진 모습) | true | false
  //   contactLabel('접점 P'), names(true: '전구', '전지' 글자를 쓴다), gap(13: 떨어져 있을 때 띠와 접점 사이)
  //   예) FIG.l5_circuit({})                                     오른쪽 끝 고정, 접점은 위, 떨어져 있고 전구는 꺼져 있다
  //       FIG.l5_circuit({fixed: 'left', contact: 'below', touching: true, top: {tag: 'A'}, bottom: {tag: 'B'}})
  //       FIG.l5_circuit({state: 'hot', top: {tag: 'A', exp: 1}, bottom: {tag: 'B', exp: 2}})   띠가 위로 휘어 접점에 닿고 전구가 켜진다
  //   더 받는 인자(주지 않으면 위 그림 그대로다)
  //   spots : {above: 'P', below: 'Q'}  접점을 그리지 않고, 접점을 놓을 수 있는 자리 둘(띠 끝의 위와 아래, 점선 테두리)과 이름을 그린다.
  //           도선은 띠의 끝 바깥에서 끊겨 있고 두 자리로 가는 점선이 갈라진다. 전구는 꺼진 모습이다(contact, touching, state는 쓰지 않는다).
  //   mini  : true  그림 보기용 작은 판(168 × 128). 띠, 받침, 접점과 캔버스 밖으로 나가는 도선만 그린다(전구와 전지가 없다).
  //           fixed('left'), contact, touching, state, bend, top, bottom, gap(14)을 위와 같은 뜻으로 받는다. 다섯 장의 크기가 같다.
  //           띠가 접점에 닿아 있는지는 그림에서 눈으로 읽게 한다(닿아 있던 띠가 반대쪽으로 휘면 떨어지고, 떨어져 있던 띠가 접점 쪽으로 휘면 꼭 닿는다).
  //   예) FIG.l5_circuit({spots: {above: 'P', below: 'Q'}, top: {tag: 'B'}, bottom: {tag: 'A'}})
  //       FIG.l5_circuit({mini: true, contact: 'above', touching: true, state: 'hot', top: {tag: 'A', exp: 2}, bottom: {tag: 'B', exp: 1}})   아래로 휘어 위쪽 접점에서 떨어진 모습
  // 접점 조각: 끝이 둥근 금속 조각과 그것을 붙든 작은 받침. (xs, yc)는 둥근 끝, above면 띠의 위쪽에 놓인다. ghost면 점선 테두리(놓을 수 있는 자리)
  const contactPiece = (xs, yc, above, ghost) => {
    const e = above ? 1 : -1, ySt = yc - e * 16, yHo = ySt - e * 11, da = ghost ? ' stroke-dasharray="3.5 2.5"' : '', sw = ghost ? 1.5 : 1.8;
    return `<path d="M${r2(xs - 4.5)},${r2(ySt)} L${r2(xs - 4.5)},${r2(yc - e * 4.5)} A4.5,4.5 0 0 ${above ? 0 : 1} ${r2(xs + 4.5)},${r2(yc - e * 4.5)} L${r2(xs + 4.5)},${r2(ySt)} Z" fill="${ghost ? '#fff' : 'url(#g-metal)'}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"${da}/>` +
      `<rect x="${r2(xs - 12)}" y="${r2(Math.min(ySt, yHo))}" width="24" height="11" rx="2.5" fill="${ghost ? '#fff' : '#e3e8ef'}" stroke="${INK}" stroke-width="${sw}"${da}/>`;
  };
  // 접점 자리(고정된 끝에서 sc)의 띠 겉면이 gap0만큼 움직이게 하는 휜 각도
  const bendAngle = (len, th, sc, gap0) => { let lo = 0.01, hi = 1.2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((len / m - th) * (1 - Math.cos(sc * m / len)) < gap0) lo = m; else hi = m; } return (lo + hi) / 2; };
  const circuitMini = p => {
    const top = obj(p.top), bottom = obj(p.bottom);
    const tt = top.tag === undefined ? 'A' : esc(top.tag), tb = bottom.tag === undefined ? 'B' : esc(bottom.tag);
    const fixed = p.fixed === 'right' ? 'right' : 'left', mir = fixed === 'right' ? -1 : 1;
    const above = p.contact !== 'below', touching = !!p.touching, hot = p.state === 'hot';
    const W = clamp(num(p.w, 168), 150, 190), H = clamp(num(p.h, 128), 120, 150), th = 7, len = W - 62;
    const gap0 = clamp(num(p.gap, 14), 8, 18), gap = touching ? 0 : gap0;
    const cy = H / 2, ox = fixed === 'left' ? 36 : W - 36, xs = ox + mir * (len - 12);
    const dn = hot ? P.bendDir({ state: 'hot', bend: p.bend, top: { exp: num(top.exp, 1) }, bottom: { exp: num(bottom.exp, 2) } }) : 'none';
    const dir = dn === 'down' ? 1 : dn === 'up' ? -1 : 0, phi = dir ? bendAngle(len, th, len - 12, gap0) : 0;
    const e = above ? 1 : -1, yc = above ? cy - th - gap : cy + th + gap, yHo = yc - e * 27, xOut = fixed === 'left' ? W - 2 : 2, xIn = fixed === 'left' ? 2 : W - 2;
    let s = '';
    // 도선: 접점에서 캔버스 밖으로, 고정된 끝에서 캔버스 밖으로 나간다
    s += line2([[xs, yHo], [xs, yHo - e * 7], [xOut, yHo - e * 7]], '#3d4858', 2.2) + line2([[ox - mir * 24, cy], [xIn, cy]], '#3d4858', 2.2);
    const xa = Math.min(ox - mir * 18, ox - mir * 25);
    s += rect(xa, cy - th, 7, th, { fill: LAYER(0), sw: 1.8 }) + rect(xa, cy, 7, th, { fill: LAYER(1), sw: 1.8 });
    const S = stripAt0({ len, th, dir, phi, fixed });
    s += move(ox, cy, S.body) + `<rect x="${r2(mir > 0 ? ox - 18 : ox - 3)}" y="${r2(cy - 25)}" width="21" height="50" rx="3" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    s += contactPiece(xs, yc, above, false);
    const q = S.at(26), anchor = [ox + q[0], cy + q[1], q[2], q[3]], lx = ox + mir * 26;
    s += layerTag(tt, lx, cy - th - 21, anchor, th, 1) + layerTag(tb, lx, cy + th + 21, anchor, th, -1);
    return svg(W, H, s, '두 금속을 붙인 띠와 접점');
  };
  FIG.l5_circuit = p => {
    p = obj(p);
    if (p.mini) return circuitMini(p);
    const spots = p.spots && typeof p.spots === 'object' && !Array.isArray(p.spots) ? p.spots : null;
    const top = obj(p.top), bottom = obj(p.bottom);
    const tt = top.tag === undefined ? '(가)' : esc(top.tag), tb = bottom.tag === undefined ? '(나)' : esc(bottom.tag);
    const fixed = p.fixed === 'left' ? 'left' : 'right', mir = fixed === 'right' ? -1 : 1;
    const above = p.contact !== 'below', touching = !spots && !!p.touching, hot = !spots && p.state === 'hot';
    const cl = p.contactLabel === undefined ? '접점 P' : esc(p.contactLabel), names = p.names !== false;
    const W = 340, th = 8, len = 170, gap0 = clamp(num(p.gap, 13), 8, 22), gap = touching || spots ? 0 : gap0;
    const X = x => (fixed === 'right' ? x : W - x); // 왼쪽 고정이면 좌우를 뒤집는다
    const yw = 54, cy = 146, ox = X(262), xs = X(104), xTip = X(92); // 위쪽 도선, 띠의 높이, 고정된 끝, 접점, 띠의 끝
    const H = spots || !above ? 216 : 194;
    // 휘는 방향과 정도
    const dn = hot ? P.bendDir({ state: 'hot', bend: p.bend, top: { exp: num(top.exp, 1) }, bottom: { exp: num(bottom.exp, 2) } }) : 'none';
    const dir = dn === 'down' ? 1 : dn === 'up' ? -1 : 0, toward = dir !== 0 && (dir < 0) === above;
    // 접점 자리(고정된 끝에서 len − 12)의 띠 겉면이 gap0만큼 움직이게 하는 휜 각도
    const sc = len - 12; let lo = 0.01, hi = 1.2;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((len / m - th) * (1 - Math.cos(sc * m / len)) < gap0) lo = m; else hi = m; }
    const phi = dir ? (lo + hi) / 2 : 0;
    const closed = dir === 0 ? touching : toward; // 띠가 접점에 닿아 있는가
    const lit = spots ? false : p.lit === true || p.lit === false ? p.lit : closed;

    let s = '';
    // 도선: 접점 → 전구 → 전지 → 고정된 끝. 접점이 아래에 있으면 띠의 끝 바깥을 돌아 올라간다.
    const xEnd = X(312), xStub = X(288), yc = above ? cy - th - gap : cy + th + gap, ySt = above ? yc - 16 : yc + 16, yHo = above ? ySt - 11 : ySt + 11;
    const xFork = X(60), yFork = cy - th - 46; // spots: 도선이 끊긴 곳(띠의 끝 바깥, 위쪽 자리보다 조금 위)
    const wire = spots ? [[xFork, yFork], [xFork, yw], [xEnd, yw], [xEnd, cy], [xStub, cy]] : above ? [[xs, yHo], [xs, yw], [xEnd, yw], [xEnd, cy], [xStub, cy]] : [[xs, yHo], [xs, yHo + 10], [X(60), yHo + 10], [X(60), yw], [xEnd, yw], [xEnd, cy], [xStub, cy]];
    s += line2(wire, '#3d4858', 2.2);
    // 고정된 끝: 받침을 지나 조금 나온 띠의 끝에 도선이 이어진다
    const xa = Math.min(X(280), xStub), xw = Math.abs(xStub - X(280));
    s += rect(xa, cy - th, xw, th, { fill: LAYER(0), sw: 1.8 }) + rect(xa, cy, xw, th, { fill: LAYER(1), sw: 1.8 }) + `<circle cx="${r2(xStub)}" cy="${cy}" r="3.2" fill="${INK}"/>`;
    // 띠와 받침
    const S = stripAt0({ len, th, dir, phi, fixed });
    s += move(ox, cy, S.body) + `<rect x="${r2(mir > 0 ? ox - 18 : ox - 3)}" y="${cy - 25}" width="21" height="50" rx="3" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    // 접점: 끝이 둥근 금속 조각과 그것을 붙든 작은 받침
    const e = above ? 1 : -1; // 접점의 둥근 끝이 향하는 쪽(1 아래, -1 위)
    if (spots) { // 접점을 놓을 수 있는 자리 둘과, 끊긴 도선에서 두 자리로 갈라지는 점선
      const sg = xFork < xs ? -1 : 1, yP = cy - th - 21.5, yQ = cy + th + 21.5;
      s += line2([[xFork, yFork], [xFork, yQ], [xs + sg * 12, yQ]], '#3d4858', 1.8, { dash: '4 3' }) + line2([[xFork, yP], [xs + sg * 12, yP]], '#3d4858', 1.8, { dash: '4 3' }) +
        `<circle cx="${r2(xFork)}" cy="${r2(yFork)}" r="3.2" fill="${INK}"/>` + contactPiece(xs, cy - th, true, true) + contactPiece(xs, cy + th, false, true);
      const ta = spots.above === undefined ? 'P' : esc(spots.above), tq = spots.below === undefined ? 'Q' : esc(spots.below);
      if (ta) s += T(xs - sg * 20, cy - th - 12, ta, { size: 15, weight: 700 });
      if (tq) s += T(xs - sg * 20, cy + th + 12, tq, { size: 15, weight: 700 });
    } else s += `<path d="M${r2(xs - 4.5)},${r2(ySt)} L${r2(xs - 4.5)},${r2(yc - e * 4.5)} A4.5,4.5 0 0 ${above ? 0 : 1} ${r2(xs + 4.5)},${r2(yc - e * 4.5)} L${r2(xs + 4.5)},${r2(ySt)} Z" fill="url(#g-metal)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      rect(xs - 12, Math.min(ySt, yHo), 24, 11, { fill: '#e3e8ef', sw: 1.8, r: 2.5 });
    if (cl && !spots) {
      const side = above ? -mir : mir, lx = xs - side * 21, ly = (yc + ySt) / 2 - (above ? 1 : -1) * 2; // 위 접점은 띠의 끝 바깥쪽에, 아래 접점은 안쪽에 쓴다
      s += leader(lx + side * 3, ly, xs - side * 5.5, ly) + T(lx, ly, cl, { size: 15, weight: 700, anchor: side > 0 ? 'end' : 'start' });
    }
    // 전구(도선 위의 소켓에 꽂힌 모습)
    const bx = X(162), gy = yw - 27;
    if (lit) for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + (i + 0.5) / 7 * 1) + 0, c = Math.cos(a), sn = Math.sin(a); s += seg(bx + c * 17, gy + sn * 17, bx + c * 23, gy + sn * 23, '#e2a11c', 2); }
    s += `<circle cx="${r2(bx)}" cy="${gy}" r="13" fill="${lit ? '#ffe680' : '#f6f9fc'}" stroke="${INK}" stroke-width="2"/>` +
      `<path d="M${r2(bx - 4)},${yw - 14} L${r2(bx - 4)},${gy + 1} l2,-4 l2,4 l2,-4 l2,4 L${r2(bx + 4)},${yw - 14}" fill="none" stroke="${lit ? '#b9661c' : SUB}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M${r2(bx - 8)},${gy - 5} A9.5,9.5 0 0 1 ${r2(bx - 2)},${gy - 9.5}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` +
      rect(bx - 6, yw - 15, 12, 10, { fill: '#b6c0cd', sw: 1.6, r: 1.5 }) + seg(bx - 6, yw - 10, bx + 6, yw - 10, INK, 1.1) +
      rect(bx - 10, yw - 5.5, 20, 11, { fill: '#e3e8ef', sw: 1.8, r: 2.5 });
    // 전지(옆으로 누운 건전지)
    const ex = X(236), nub = fixed === 'right' ? 1 : -1;
    s += rect(ex + nub * 20 - 2.5, yw - 4.5, 5, 9, { fill: '#c3ccd8', sw: 1.6, r: 1 }) +
      rect(ex - 21, yw - 10, 42, 20, { fill: '#f7cf7a', sw: 2, r: 3 }) +
      `<rect x="${r2(nub > 0 ? ex - 20 : ex + 8)}" y="${yw - 9}" width="12" height="18" rx="2" fill="#5b6675"/>` +
      seg(ex - 6, yw - 5.5, ex + 12, yw - 5.5, '#fff', 1.6);
    if (names) s += T(bx, yw + 19, '전구', { size: 14 }) + T(ex, yw + 23, '전지', { size: 14 });
    // 층 이름표
    const q = S.at(0.46 * len), anchor = [ox + q[0], cy + q[1], q[2], q[3]];
    s += layerTag(tt, anchor[0], anchor[1] - th - 22, anchor, th, 1) + layerTag(tb, anchor[0], anchor[1] + th + 22, anchor, th, -1);
    return svg(W, H, s, '두 금속을 붙인 띠와 접점, 전지, 전구를 이은 회로');
  };

  // ═════════════════════════ 3. 가열한 뒤의 막대들 ═════════════════════════
  // ■ FIG.l5_rods(p) : 길이가 같던 막대 여럿을 왼쪽 끝을 맞춰 위아래로 놓고, 같은 온도만큼 가열한 뒤의 모습.
  //   가열하기 전 막대의 끝 위치를 세로 점선으로 표시한다. 수치는 쓰지 않는다(늘어난 정도는 과장한 것이므로 발문에 밝힌다).
  //   bars : [{name, ext, mat}]  name 막대 이름('콘크리트', '금속 A'), ext 늘어난 정도(0~8, 눈금 칸 수), mat 'metal'(기본) | 'concrete'
  //          금속 막대는 모두 같은 색이다(색이 답을 알려 주지 않는다).
  //   grid(true): 점선 오른쪽에 같은 간격의 옅은 세로 눈금선(끝이 같은 막대를 가려 볼 수 있다)   unit(10): 눈금 한 칸의 폭 px
  //   note('가열하기 전의 길이'): 맨 위 길이 표시의 글자(''면 표시하지 않는다)   len(190): 처음 길이 px, barH(22), space(12)
  //   예) FIG.l5_rods({bars: [{name: '콘크리트', ext: 2, mat: 'concrete'}, {name: '금속 A', ext: 4}, {name: '금속 B', ext: 2}, {name: '금속 C', ext: 1}]})
  //       FIG.l5_rods({grid: false, bars: [{name: 'A', ext: 1}, {name: 'B', ext: 3}]})
  K.addDefs('<linearGradient id="g-l5-rod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".5" stop-color="#d3dae3"/><stop offset="1" stop-color="#a7b2c0"/></linearGradient>');
  K.addDefs('<linearGradient id="g-l5-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e3dc"/><stop offset="1" stop-color="#c9c5bb"/></linearGradient>');
  FIG.l5_rods = p => {
    p = obj(p);
    let bars = (Array.isArray(p.bars) ? p.bars : []).filter(q => q && typeof q === 'object').slice(0, 6);
    if (!bars.length) bars = [{ name: '콘크리트', ext: 2, mat: 'concrete' }, { name: '금속 A', ext: 4 }, { name: '금속 B', ext: 2 }, { name: '금속 C', ext: 1 }];
    const unit = clamp(num(p.unit, 10), 5, 18), bh = clamp(num(p.barH, 22), 14, 34), sp = clamp(num(p.space, 12), 6, 24), grid = p.grid !== false;
    const names = bars.map(q => esc(q.name)), exts = bars.map(q => clamp(num(q.ext, 0), 0, 8));
    const labW = Math.max(0, ...names.map(t => tw(t, 15))), xw = labW ? labW + 9 : 4, x0 = xw + 9;
    const nG = Math.ceil(Math.max(...exts)) + 1;
    const len = clamp(num(p.len, 190), 80, Math.max(80, 380 - 10 - nG * unit - x0)), x1 = x0 + len;
    const W = Math.ceil(x1 + nG * unit + 10);
    const note = p.note === undefined ? '가열하기 전의 길이' : esc(p.note), top = note ? 33 : 10, n = bars.length;
    const H = top + n * bh + (n - 1) * sp + 11;
    let s = '';
    if (grid) for (let k = 1; k <= nG; k++) s += seg(x1 + k * unit, top - 5, x1 + k * unit, H - 5, '#d5dce5', 1);
    // 처음 길이 표시와 처음 끝 위치 점선
    if (note) {
      const mid = (x0 + x1) / 2, hw = tw(note, 14) / 2 + 6, y = 12;
      s += arrow(mid - hw, y, x0 + 1, y, { color: SUB, w: 1.4, head: 7 }) + arrow(mid + hw, y, x1 - 1, y, { color: SUB, w: 1.4, head: 7 }) + T(mid, y, note, { size: 14, fill: '#475467' });
      s += seg(x0, 5, x0, top - 7, SUB, 1.4);
    }
    // 막대
    bars.forEach((b, i) => {
      const y = top + i * (bh + sp), w = len + exts[i] * unit, stone = b.mat === 'concrete';
      s += rect(x0, y, w, bh, { fill: stone ? 'url(#g-l5-stone)' : 'url(#g-l5-rod)', sw: 2, r: 2.5 });
      if (stone) { // 콘크리트의 알갱이 무늬(늘 같은 자리에 찍힌다)
        let a = 12345 + i * 77; const rnd = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
        for (let k = 0; k < Math.round(w / 7); k++) { const cx = x0 + 5 + rnd() * (w - 10), cyy = y + 4 + rnd() * (bh - 8), rr = 0.8 + rnd() * 1.1; s += `<circle cx="${r2(cx)}" cy="${r2(cyy)}" r="${r2(rr)}" fill="${rnd() < 0.5 ? '#9f9a8d' : '#f4f2ed'}"/>`; }
      } else s += seg(x0 + 6, y + 4.5, x0 + w - 6, y + 4.5, '#fff', 1.8);
      if (names[i]) s += T(2, y + bh / 2, names[i], { size: 15, weight: 700, anchor: 'start' });
    });
    s += seg(x1, 5, x1, H - 3, '#56627a', 1.6, '4 3'); // 처음 끝 위치 점선은 막대 위에도 보이게 맨 나중에 긋는다
    // 왼쪽 끝을 맞춘 받침
    s += `<rect x="${r2(xw)}" y="${top - 7}" width="9" height="${n * bh + (n - 1) * sp + 14}" rx="2" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    return svg(W, H, s, '가열한 뒤의 막대들');
  };

  // ═════════════════════════ 4. 유리관을 꽂은 삼각 플라스크 ═════════════════════════
  // ■ FIG.l5_flask(p) : 액체를 가득 채운 삼각 플라스크에 유리관을 꽂아 물이 든 그릇에 넣은 모습.
  //   유리관 속 액체의 높이 두 곳(처음, 나중)에 표시선과 이름을 붙인다. 액체는 나중 높이까지 차 있다.
  //   first(0.25), last(0.7) : 유리관에서 마개 위로 보이는 부분 가운데 처음 높이와 나중 높이(0~1, 클수록 높다)
  //   firstLabel('처음 높이'), lastLabel('나중 높이'), bathLabel('뜨거운 물'), tubeLabel('유리관'), liquidLabel('액체')  ''를 주면 쓰지 않는다
  //   그릇의 물은 공용 그림과 같은 옅은 하늘색이다(온도는 이름표로만 알린다). 플라스크 속 액체는 옅은 살구색이다.
  //   예) FIG.l5_flask({})   FIG.l5_flask({first: 0.3, last: 0.75})
  K.addDefs('<linearGradient id="g-l5-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d3bf"/><stop offset="1" stop-color="#efb499"/></linearGradient>');
  FIG.l5_flask = p => {
    p = obj(p);
    const f1 = clamp(num(p.first, 0.25), 0.04, 0.96), f2 = clamp(num(p.last, 0.7), 0.04, 0.96);
    const lab = (v, d) => (v === undefined ? d : esc(v));
    const l1 = lab(p.firstLabel, '처음 높이'), l2 = lab(p.lastLabel, '나중 높이'), lb = lab(p.bathLabel, '뜨거운 물'), lt = lab(p.tubeLabel, '유리관'), ll = lab(p.liquidLabel, '액체');
    const W = 312, H = 250;
    const bath = P.beaker({ w: 170, h: 122, fill: 0.8, marks: false }), bx = 62, by = H - 6 - bath.h;
    const cx = bx + bath.cx, fb = by + bath.yB - 1.5; // 플라스크의 가운데와 바닥
    const yS = fb - 80, yN = fb - 114, hw = 46, nw = 11; // 목이 시작되는 높이, 목의 끝, 바닥과 목의 반폭
    const yT0 = yN - 10, yTop = 14, yBot = yN + 22;      // 마개 윗면, 유리관의 위 끝과 아래 끝
    const yOf = f => yT0 - 7 - f * (yT0 - 7 - (yTop + 8));
    const body = top => `M${r2(cx - nw)},${r2(top)} L${r2(cx - nw)},${r2(yS)} L${r2(cx - hw)},${r2(fb - 9)} Q${r2(cx - hw - 3)},${r2(fb)} ${r2(cx - hw + 8)},${r2(fb)} L${r2(cx + hw - 8)},${r2(fb)} Q${r2(cx + hw + 3)},${r2(fb)} ${r2(cx + hw)},${r2(fb - 9)} L${r2(cx + nw)},${r2(yS)} L${r2(cx + nw)},${r2(top)}`;
    let s = move(bx, by, bath.liquid);
    // 플라스크 속 액체(마개 아래까지 가득), 플라스크 유리
    s += `<path d="${body(yN + 8)} Z" fill="url(#g-l5-liq)"/>` + `<path d="${body(yN)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += seg(cx - hw + 9, fb - 14, cx - nw - 2, yS + 6, '#fff', 2);
    s += rect(cx - nw - 3, yN - 2.5, 2 * nw + 6, 5, { fill: '#eef6fc', sw: 1.6, r: 2.5 });
    // 마개와 유리관
    s += poly([[cx - nw - 2.5, yT0], [cx + nw + 2.5, yT0], [cx + nw - 1.5, yN + 8], [cx - nw + 1.5, yN + 8]], '#c9a27a', { sw: 1.8 });
    s += rect(cx - 4, yTop, 8, yBot - yTop, { fill: '#f6fbfe', sw: 1.6, r: 1.5 });
    const y1 = yOf(f1), y2 = yOf(f2);
    s += `<rect x="${r2(cx - 2.3)}" y="${r2(y2)}" width="4.6" height="${r2(yBot - 1 - y2)}" fill="#e79f80"/>`;
    // 물에 잠긴 부분에 물빛을 옅게 덧입히고 그릇의 유리를 맨 앞에 그린다
    s += `<g opacity=".28">${move(bx, by, bath.liquid)}</g>` + move(bx, by, bath.glass);
    // 높이 표시선과 이름
    const mark = (y, txt) => seg(cx - 7, y, cx + 7, y, INK, 2) + (txt ? leader(cx + 9, y, cx + 24, y) + T(cx + 27, y, txt, { size: 15, weight: 700, anchor: 'start' }) : '');
    s += mark(y1, l1) + mark(y2, l2);
    if (lt) { const y = Math.min(y1, y2) - 14 < yTop + 10 ? (y1 + y2) / 2 : Math.min(y1, y2) - 14; s += leader(cx - 22, y, cx - 5, y) + T(cx - 25, y, lt, { size: 14, anchor: 'end' }); }
    if (ll) s += T(cx, fb - 26, ll, { size: 14 });
    if (lb) { const y = by + 82; s += leader(bx + bath.w + 5, y, bx + bath.w - 18, y) + `<circle cx="${r2(bx + bath.w - 18)}" cy="${r2(y)}" r="1.9" fill="${SUB}"/>` + T(bx + bath.w + 8, y, lb, { size: 14, anchor: 'start' }); }
    return svg(W, H, s, '유리관을 꽂은 삼각 플라스크');
  };

  // ═════════════════════════ 5. 전봇대 사이의 전깃줄 ═════════════════════════
  // ■ FIG.l5_wires(p) : 전봇대 둘 사이에 걸린 전깃줄. 판 둘을 옆으로 놓는다. 판끼리는 전깃줄이 늘어진 정도만 다르다(계절을 알려 주는 것은 그리지 않는다).
  //   panels : [{tag, sag}]  sag는 전깃줄 가운데가 아래로 처진 정도(0~30 px)
  //   예) FIG.l5_wires({panels: [{tag: '(가)', sag: 3}, {tag: '(나)', sag: 19}]})
  FIG.l5_wires = p => {
    p = obj(p);
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 2);
    if (!list.length) list = [{ tag: '(가)', sag: 3 }, { tag: '(나)', sag: 19 }];
    const pw = 172, ph = 124, gx = 12, n = list.length, W = n * pw + (n - 1) * gx, anyTag = list.some(q => q.tag), H = ph + (anyTag ? 25 : 2);
    let s = '';
    list.forEach((q, i) => {
      const x0 = i * (pw + gx), sag = clamp(num(q.sag, 10), 0, 30), gy = 112, xa = 36, xb = pw - 36, yTop = 14, span = xb - xa;
      let g = `<rect x="0" y="${gy}" width="${pw}" height="${ph - gy}" fill="#e7ecdf"/>` + seg(0, gy, pw, gy, '#8a96a6', 1.6);
      [0, 17].forEach(dy => { // 전깃줄 두 줄(전봇대 바깥으로도 이어진다)
        const y0 = yTop + 8 + dy, pts = [];
        for (let k = -16; k <= 56; k++) { const t = k / 40, x = xa + span * t; if (x < -2 || x > pw + 2) continue; const u = t - Math.floor(t); pts.push([x, y0 + 4 * sag * u * (1 - u)]); }
        g += line2(pts, INK, 1.9);
      });
      [xa, xb].forEach(x => { // 전봇대: 기둥, 가로대 둘, 애자
        g += rect(x - 4.5, yTop, 9, gy - yTop + 2, { fill: 'url(#g-l5-stone)', sw: 1.8, r: 1.5 });
        [0, 17].forEach(dy => { g += rect(x - 12, yTop + 6 + dy, 24, 5, { fill: '#7d8794', sw: 1.5, r: 1 }) + rect(x - 2.5, yTop + 3.5 + dy, 5, 3.5, { fill: '#fff', sw: 1.3, r: 1 }); });
        g += seg(x - 9, gy + 1, x + 9, gy + 1, '#8a96a6', 3);
      });
      s += `<svg x="${x0}" y="0" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}">${g}</svg>`;
      if (q.tag) s += caption(x0 + pw / 2, ph + 13, esc(q.tag));
    });
    return svg(W, H, s, '전봇대 사이의 전깃줄');
  };

  // ═════════════════════════ 6. 철로 이음 부분 ═════════════════════════
  // ■ FIG.l5_rails(p) : 철로와 철로가 이어지는 부분을 옆에서 본 모습. 판을 위아래로 쌓는다. 판끼리는 틈의 너비만 다르다.
  //   panels : [{tag, gap}]  gap은 틈의 너비(2~24 px. 차이는 과장한 것이므로 발문에 밝힌다)
  //   names(true) : 첫 판에 '철로', '틈' 이름을 쓴다
  //   예) FIG.l5_rails({panels: [{tag: '(가)', gap: 4}, {tag: '(나)', gap: 14}]})
  FIG.l5_rails = p => {
    p = obj(p);
    let list = (Array.isArray(p.panels) ? p.panels : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!list.length) list = [{ tag: '(가)', gap: 4 }, { tag: '(나)', gap: 14 }];
    const pw = 286, ph = 90, sp = 14, n = list.length, names = p.names !== false;
    const tags = list.map(q => esc(q.tag)), colW = Math.max(0, ...tags.map(t => tw(t, 15))), xo = colW ? colW + 8 : 2;
    const W = Math.ceil(xo + pw + 2), top = names ? 24 : 4, H = top + n * ph + (n - 1) * sp + 4;
    let s = '';
    list.forEach((q, i) => {
      const y0 = top + i * (ph + sp), gap = clamp(num(q.gap, 6), 2, 24), mid = pw / 2, ry = 10, rh = 32, yb = ry + rh;
      let g = `<rect x="0" y="${yb + 9}" width="${pw}" height="${ph - yb - 9}" fill="#ddd8cc"/>`;
      let a = 4321; const rnd = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
      for (let k = 0; k < 70; k++) { const x = 3 + rnd() * (pw - 6), y = yb + 13 + rnd() * (ph - yb - 17), rr = 1.2 + rnd() * 1.6; g += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rr)}" fill="${rnd() < 0.5 ? '#b7b1a3' : '#f1eee7'}"/>`; }
      g += seg(0, yb + 9, pw, yb + 9, '#9a9484', 1.4);
      [36, 106, pw - 106, pw - 36].forEach(x => { g += rect(x - 15, yb, 30, 15, { fill: '#b89b78', sw: 1.8, r: 1.5 }) + seg(x - 10, yb + 5, x + 10, yb + 5, '#96795a', 1.1) + seg(x - 10, yb + 10, x + 10, yb + 10, '#96795a', 1.1); });
      const rail = (xa, xb) => rect(xa, ry, xb - xa, rh, { fill: 'url(#g-l5-rod)', sw: 2, r: 1 }) +
        `<rect x="${r2(xa + 1)}" y="${ry + 9}" width="${r2(xb - xa - 2)}" height="${rh - 17}" fill="#93a0b0" opacity=".55"/>` +
        seg(xa + 1, ry + 9, xb - 1, ry + 9, INK, 1.2) + seg(xa + 1, yb - 8, xb - 1, yb - 8, INK, 1.2);
      g += rail(-6, mid - gap / 2) + rail(mid + gap / 2, pw + 6);
      s += `<svg x="${r2(xo)}" y="${y0}" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}">${g}</svg>`;
      if (tags[i]) s += T(2, y0 + ry + rh / 2, tags[i], { size: 15, weight: 700, anchor: 'start' });
      if (names && i === 0) {
        s += leader(xo + mid, 17, xo + mid, y0 + ry + 3) + T(xo + mid, 9, '틈', { size: 14 });
        s += leader(xo + 64, 17, xo + 64, y0 + ry - 1) + T(xo + 64, 9, '철로', { size: 14 }) + leader(xo + pw - 64, 17, xo + pw - 64, y0 + ry - 1) + T(xo + pw - 64, 9, '철로', { size: 14 });
      }
    });
    return svg(W, H, s, '철로 이음 부분');
  };

  // ═════════════════════════ 7. 가운데를 받침대에 고정한 두 겹 띠 ═════════════════════════
  // ■ FIG.l5_mid(p) : 두 금속을 붙인 곧은 띠의 가운데를 받침대에 고정하고 양쪽 끝은 자유롭게 둔 모습. 발문 그림(가열하기 전)과 그림 보기(온도를 높인 뒤)에 쓴다.
  //   띠의 몸통은 공용 부품(FIG.parts.strip) 둘을 가운데에서 이어 그린다. 층의 색은 자리(위는 밝게, 아래는 짙게)에 따른 것이고 모든 판에서 같다.
  //   top: {tag('A'), exp(2)}, bottom: {tag('B'), exp(1)}  exp는 열팽창 정도(휘는 방향 계산에만 쓴다)
  //   state : 'cold'(기본. 곧은 띠) | 'hot'(온도를 높인 뒤)
  //   ends  : 'auto'(기본. exp가 큰 층이 띠 전체에서 볼록한 쪽이 되게 계산: 위층이 크면 양 끝이 아래로, 아래층이 크면 양 끝이 위로, 같으면 곧다)
  //           | [왼쪽, 오른쪽]  끝마다 'down' | 'up' | 'none'을 강제한다(오답 그림용)
  //   shape : 'bend'(기본) | 'longer'(휘지 않고 곧은 채 양쪽으로 길어지기만 한 띠, 오답용)
  //   labels(false) : 층 이름과 '받침대'를 쓴다   ref(true) : 'hot'일 때 온도를 높이기 전 띠의 자리를 점선으로 그린다
  //   scale(1), w, h : 크기(그림 보기는 기본 162 × 94)   amount(1, 휘는 정도 0.5~1.3), grow(9, 'longer'에서 한쪽으로 길어진 길이)
  //   예) FIG.l5_mid({labels: true, scale: 1.5})                 발문 그림(가열하기 전)
  //       FIG.l5_mid({state: 'hot'})                              정답 그림(양 끝이 아래로 내려가 가운데가 높다)
  //       FIG.l5_mid({state: 'hot', ends: ['up', 'down']})   FIG.l5_mid({state: 'hot', ends: ['none', 'down']})   FIG.l5_mid({state: 'hot', shape: 'longer'})
  FIG.l5_mid = p => {
    p = obj(p);
    const top = obj(p.top), bottom = obj(p.bottom), hot = p.state === 'hot', labels = !!p.labels, longer = hot && p.shape === 'longer';
    const tt = top.tag === undefined ? 'A' : esc(top.tag), tb = bottom.tag === undefined ? 'B' : esc(bottom.tag);
    const dn = P.bendDir({ state: 'hot', top: { exp: num(top.exp, 2) }, bottom: { exp: num(bottom.exp, 1) } }), auto = dn === 'down' ? 1 : dn === 'up' ? -1 : 0;
    const en = Array.isArray(p.ends) ? p.ends : [];
    const dOf = v => (!hot || longer ? 0 : v === 'down' ? 1 : v === 'up' ? -1 : v === 'none' ? 0 : auto), dL = dOf(en[0]), dR = dOf(en[1]);
    const k = clamp(num(p.scale, 1), 0.8, 1.7), th = 6.5 * k, len = 66 * k, grow = clamp(num(p.grow, 9), 4, 14) * k, phi = 0.85 * clamp(num(p.amount, 1), 0.5, 1.3);
    const W = clamp(num(p.w, Math.ceil(2 * (len + 15 * k))), 120, 320), cx = W / 2;
    const rise = len / phi * (1 - Math.cos(phi)) + th, oy = Math.max(th + (labels ? 34 : 6), (hot ? rise : th) + 5);
    const postH = Math.max(rise + 10 * k, 44 * k), baseY = oy + postH, H = clamp(num(p.h, Math.ceil(baseY + 8 * k + 4)), 80, 250);
    let s = '';
    // 온도를 높이기 전 띠의 자리(점선 테두리). 띠 뒤에 그린다.
    if (hot && p.ref !== false) s += `<rect x="${r2(cx - len)}" y="${r2(oy - th)}" width="${r2(2 * len)}" height="${r2(2 * th)}" fill="none" stroke="#56627a" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    // 받침대: 기둥과 밑판(띠 뒤), 띠의 가운데를 문 받침(띠 앞)
    s += rect(cx - 3.5 * k, oy, 7 * k, postH, { fill: '#cfd6df', sw: 1.8 }) + rect(cx - 26 * k, baseY, 52 * k, 8 * k, { fill: '#e3e8ef', r: 2, sw: 1.8 });
    const L = len + (longer ? grow : 0);
    const SR = stripAt0({ len: L, th, dir: dR, phi, fixed: 'left' }), SL = stripAt0({ len: L, th, dir: dL, phi, fixed: 'right' });
    s += move(cx, oy, SL.body) + move(cx, oy, SR.body);
    // 'longer'에서는 처음 끝이 있던 자리를 띠 위에 짧은 점선으로 한 번 더 긋는다(곧은 띠에 가려지므로)
    if (longer && p.ref !== false) [-1, 1].forEach(sg => { s += seg(cx + sg * len, oy - th - 6 * k, cx + sg * len, oy + th + 6 * k, '#56627a', 1.5, '4 3'); });
    s += `<rect x="${r2(cx - 9 * k)}" y="${r2(oy - th - 7 * k)}" width="${r2(18 * k)}" height="${r2(2 * th + 14 * k)}" rx="3" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    if (labels) {
      const q = SR.at(0.52 * len), anchor = [cx + q[0], oy + q[1], q[2], q[3]], lx = cx + 0.52 * len;
      s += layerTag(tt, lx, oy - th - 21, anchor, th, 1) + layerTag(tb, lx, oy + th + 21, anchor, th, -1);
      const py = oy + postH * 0.62;
      s += leader(cx - 26 * k, py, cx - 3.5 * k, py) + T(cx - 29 * k, py, '받침대', { size: 14, anchor: 'end' });
    }
    return svg(W, H, s, '가운데를 받침대에 고정한 두 겹 띠');
  };

  // ═════════════════════════ 8. 금속 막대의 입자 모형(처음 끝 위치 점선) ═════════════════════════
  // ■ FIG.l5_bar(p) : 왼쪽 끝을 받침에 맞춘 금속 막대 하나의 입자 모형. 가열하기 전 막대의 오른쪽 끝이 있던 자리에 세로 점선을 긋는다.
  //   입자 판은 공용 부품(FIG.parts.particleCluster)이다. 그림 보기 다섯 장을 같은 캔버스 크기로 만든다.
  //   cols(4), rows(2), r(5), gap, level(1), seed(7) : 입자 판의 인자(공용 particles의 판 하나와 같다. 틀은 늘 금속 막대)
  //   ref : 처음 막대의 길이(px. cols × gap). 그 자리에 점선을 긋는다. 0이면 긋지 않는다(기본: 이 막대의 길이)
  //   w(170), h(92)
  //   예) FIG.l5_bar({gap: 30, level: 1})                    가열하기 전
  //       FIG.l5_bar({gap: 36, level: 3, ref: 120})          가열한 뒤(입자 사이의 거리가 멀어지고 막대가 길어졌다)
  FIG.l5_bar = p => {
    p = obj(p);
    const W = clamp(num(p.w, 170), 110, 380), H = clamp(num(p.h, 92), 56, 180); // w를 넓게 주고 center를 켜면 발문 그림의 화면 배율이 보기 그림과 비슷해진다
    const c = P.cluster({ frame: 'bar', cols: num(p.cols, 4), rows: num(p.rows, 2), r: num(p.r, 5), gap: num(p.gap, 30), level: num(p.level, 1), seed: num(p.seed, 7) });
    const x0 = p.center ? Math.max(13, Math.round((W - c.w) / 2)) : 13, y0 = (H - c.h) / 2, ref = p.ref === undefined ? c.w : num(p.ref, 0);
    let s = move(x0, y0, c.body);
    if (ref > 0) s += seg(x0 + ref - 1, 3, x0 + ref - 1, H - 3, '#56627a', 1.6, '4 3');
    s += `<rect x="${x0 - 9}" y="7" width="9" height="${H - 14}" rx="2" fill="${HATCH}" stroke="${INK}" stroke-width="2"/>`;
    return svg(W, H, s, '금속 막대의 입자 모형');
  };

  // ═════════════════════════ 9. 금속 막대 둘의 가열 전후 입자 모형 ═════════════════════════
  // ■ FIG.l5_barpair(p) : 금속 막대를 옆으로 둘(셋까지) 놓고, 막대마다 위에는 가열하기 전, 아래에는 가열한 후의 입자 모형을 그린다.
  //   막대마다 가열하기 전 오른쪽 끝의 자리에 세로 점선을 긋는다. 입자의 수와 크기는 모두 같다. 입자 색은 한 가지다.
  //   items : [{name, before: {gap, level}, after: {gap, level}}]   cols(4), rows(2), r(4.5)
  //   rowTags(['가열 전', '가열 후'])
  //   예) FIG.l5_barpair({items: [{name: '금속 A', before: {gap: 26, level: 1}, after: {gap: 35, level: 3}}, {name: '금속 B', before: {gap: 26, level: 1}, after: {gap: 31, level: 3}}]})
  FIG.l5_barpair = p => {
    p = obj(p);
    let items = (Array.isArray(p.items) ? p.items : []).filter(q => q && typeof q === 'object').slice(0, 3);
    if (!items.length) items = [{ name: '금속 A', before: { gap: 26, level: 1 }, after: { gap: 35, level: 3 } }, { name: '금속 B', before: { gap: 26, level: 1 }, after: { gap: 31, level: 3 } }];
    const cols = clamp(Math.round(num(p.cols, 4)), 2, 8), rows = clamp(Math.round(num(p.rows, 2)), 1, 4), r = clamp(num(p.r, 4.5), 3, 8);
    const rt = Array.isArray(p.rowTags) ? p.rowTags.map(esc) : ['가열 전', '가열 후'];
    const mk = (o, seed) => P.cluster({ frame: 'bar', cols, rows, r, gap: num(obj(o).gap, 26), level: num(obj(o).level, 1), seed });
    const cl = items.map((it, i) => [mk(it.before, 7 + i * 2), mk(it.after, 8 + i * 2)]);
    const labW = Math.max(0, ...rt.map(t => tw(t, 14))), x0 = labW ? labW + 9 : 4, gx = 14;
    const colW = Math.max(...cl.map(c => Math.max(c[0].w, c[1].w))) + 4;
    const h1 = Math.max(...cl.map(c => c[0].h)), h2 = Math.max(...cl.map(c => c[1].h)), y1 = 8, y2 = y1 + h1 + 12, anyName = items.some(it => it.name);
    const W = Math.ceil(x0 + items.length * colW + (items.length - 1) * gx + 2), H = Math.ceil(y2 + h2 + (anyName ? 28 : 8));
    let s = '';
    if (rt[0]) s += T(2, y1 + h1 / 2, rt[0], { size: 14, weight: 700, anchor: 'start' });
    if (rt[1]) s += T(2, y2 + h2 / 2, rt[1], { size: 14, weight: 700, anchor: 'start' });
    cl.forEach((c, i) => {
      const xc = x0 + i * (colW + gx);
      s += move(xc, y1 + (h1 - c[0].h) / 2, c[0].body) + move(xc, y2 + (h2 - c[1].h) / 2, c[1].body);
      s += seg(xc + c[0].w - 1, y1 - 5, xc + c[0].w - 1, y2 + h2 + 4, '#56627a', 1.6, '4 3');
      if (items[i].name) s += caption(xc + c[0].w / 2, y2 + h2 + 17, esc(items[i].name));
    });
    return svg(W, H, s, '금속 막대 둘의 입자 모형');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u3Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u3OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u3Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
