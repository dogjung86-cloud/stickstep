// @ts-nocheck
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 단원 종합 평가(v3, 2026-12) 그림. 전부 코드로 그린 SVG이고, 칸의 글, 기호, 막대와 눈금, 빈칸은 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.flow, setup, linegraph, chain, cards, grid, town 등. 묶음 a와 b),
// 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l5_…)이다.
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u1(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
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
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 여러 레슨이 함께 쓰는 그림, 묶음 a. FIG.이름 = p => svg문자열 꼴이다.
// 쓰는 법과 조심할 것은 figs/COMMON-a.md, 견본 인자는 tools/common-samples-a.json.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 잘못된 값은 기본값으로 바꿔 그린다. 난수는 쓰지 않는다.
//
//   FIG.flow      탐구 단계 흐름도   steps, blanks [{i, mark}], loop {from, to, label}, hi, marks [{i, mark}], small
//   FIG.setup     나란히 놓은 컵     cups [{label, material, tone, level, lid, place, thermo, size, tag}], base, ground, small
//   FIG.linegraph 꺾은선 그래프      xLabel, yLabel, xMin, xMax, xStep, yMin, yMax, yStep, ySub, series [{name, pts, dash, shape}], nameAt, grid, small
//   FIG.bargraph  막대그래프         cats, values, xLabel, yLabel, yMax, yStep, ySub, small
//
// 색의 약속: 흐름도의 칸, 물, 막대는 모두 한 가지 색이다. 색으로 조건이나 답을 알려 주지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  K.addDefs('<linearGradient id="g-u1-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9edf9"/><stop offset="1" stop-color="#b3d7ee"/></linearGradient>');
  K.addDefs('<linearGradient id="g-u1-paper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe6d3"/><stop offset=".5" stop-color="#fbf7ee"/><stop offset="1" stop-color="#e9dfc9"/></linearGradient>');
  K.addDefs('<linearGradient id="g-u1-plastic" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe6ee"/><stop offset=".5" stop-color="#f4f7fa"/><stop offset="1" stop-color="#d6dee8"/></linearGradient>');
  K.addDefs('<linearGradient id="g-u1-bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c6d6"/><stop offset="1" stop-color="#93a4b9"/></linearGradient>');

  // ───────── 작은 도구 ─────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const fmt = v => String(+(+v).toFixed(4));
  const tw = (s, size) => { let w = 0; for (const ch of String(s == null ? '' : s)) { const c = ch.codePointAt(0); w += c > 0x2E7F || ch === '℃' ? 1 : ch === ' ' ? 0.3 : /[()\[\].,:;'|il1]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.7 : 0.58; } return w * (size || 14); };
  const seg = (x1, y1, x2, y2, c, w, dash) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const rect = (x, y, w, h, fill, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}" rx="${o.r || 0}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"/>`;
  const ticksOf = (a, b, s) => { const out = []; for (let i = 0; a + i * s <= b + 1e-9 && i < 60; i++) out.push(+(a + i * s).toFixed(6)); return out; };
  const stepOf = (v, range) => { const s = num(v, 0); return s > 0 && range / s <= 40 ? s : range / 5; };
  const split2 = t => { let b = -1; for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (b < 0 || Math.abs(i - t.length / 2) < Math.abs(b - t.length / 2))) b = i; if (b > 0) return [t.slice(0, b), t.slice(b + 1)]; const h = Math.ceil(t.length / 2); return t.length > 1 ? [t.slice(0, h), t.slice(h)] : [t]; };
  // 작은 판에서 숫자를 적을 눈금(처음, 가운데, 끝)
  const showTick = (i, last, small) => !small || i === 0 || i === last || (last % 2 === 0 && i === last / 2);

  // ═════════ 1. 탐구 단계 흐름도 ═════════
  const FLOW_DEF = ['문제 인식', '가설 설정', '탐구 설계', '탐구 수행', '자료 해석', '결론 도출'];
  FIG.flow = p => {
    p = obj(p);
    const small = !!p.small;
    let steps = arr(p.steps).map(esc).filter(t => t);
    if (steps.length < 3) steps = FLOW_DEF.slice();
    steps = steps.slice(0, small ? 5 : 7);
    const n = steps.length, idx = v => { const i = Math.round(num(v, -1)); return i >= 0 && i < n ? i : -1; };
    const blank = {}, mk = {};
    arr(p.blanks).forEach(b => { const i = idx(obj(b).i), m = esc(obj(b).mark); if (i >= 0 && m) blank[i] = m; });
    arr(p.marks).forEach(b => { const i = idx(obj(b).i), m = esc(obj(b).mark); if (i >= 0 && m) mk[i] = m; });
    const hi = p.hi == null ? -1 : idx(p.hi), L = obj(p.loop);
    const lf = p.loop ? idx(L.from) : -1, lt = p.loop ? idx(L.to) : -1, hasLoop = lf >= 0 && lt >= 0 && lf !== lt, ll = esc(L.label);
    const cell = (x, y, w, h, i) => {
      let s = box(x, y, w, h, { fill: 'url(#g-paper)', sw: i === hi ? 3.6 : 2, r: 6 });
      if (blank[i]) return s + T(x + w / 2, y + h / 2, blank[i], { size: 16, weight: 700, halo: false });
      const lines = tw(steps[i], 14) <= w - 6 || h < 30 ? [steps[i]] : split2(steps[i]);
      lines.forEach((t, k) => { s += T(x + w / 2, y + h / 2 + (k - (lines.length - 1) / 2) * 15, t, { size: 14, halo: false }); });
      return s;
    };
    const dashed = pts => line2(pts.slice(0, -1), INK, 2, { dash: '5 4' }) + arrow(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], { w: 2, head: 9, dash: '5 4' });
    let s = '';
    if (small) {
      const W = 170, H = 200, bw = 96, bh = 22, x = 8, pitch = 38, y0 = (H - (n * pitch - 16)) / 2;
      const cy = i => y0 + i * pitch + bh / 2;
      for (let i = 0; i < n - 1; i++) s += arrow(x + bw / 2, cy(i) + bh / 2 + 1, x + bw / 2, cy(i + 1) - bh / 2 - 2, { w: 2, head: 7 });
      for (let i = 0; i < n; i++) s += cell(x, cy(i) - bh / 2, bw, bh, i);
      if (hasLoop) {
        const lx = 120;
        s += dashed([[x + bw + 1, cy(lf)], [lx, cy(lf)], [lx, cy(lt)], [x + bw + 3, cy(lt)]]);
        if (ll) { const ls = tw(ll, 14) <= 42 ? [ll] : split2(ll), my = (cy(lf) + cy(lt)) / 2; ls.forEach((t, k) => { s += T(lx + 7, my + (k - (ls.length - 1) / 2) * 16, t, { size: 14, anchor: 'start' }); }); }
      }
      return svg(W, H, s, '탐구 흐름 그림');
    }
    const W = 380, bw = 77, bh = 34, gap = 14, mx = 17, top = Math.min(n, 4), two = n > 4;
    const y1 = 44, y2 = 128, yA = 12, yB = (two ? y2 : y1) + bh + 16, H = two ? yB + 14 : y1 + bh + 12;
    const row = i => (i < top ? 0 : 1), bx = i => mx + (row(i) ? i - top : i) * (bw + gap), by = i => (row(i) ? y2 : y1), cx = i => bx(i) + bw / 2;
    for (let i = 0; i < n - 1; i++) {
      if (row(i) === row(i + 1)) s += arrow(bx(i) + bw + 1, by(i) + bh / 2, bx(i + 1) - 2, by(i) + bh / 2, { w: 2, head: 7 });
      else s += line2([[cx(i), y1 + bh + 1], [cx(i), 100], [cx(i + 1), 100]], INK, 2.4) + arrow(cx(i + 1), 100, cx(i + 1), y2 - 2, { w: 2.4, head: 9 });
    }
    for (let i = 0; i < n; i++) { s += cell(bx(i), by(i), bw, bh, i); if (mk[i]) s += badge(bx(i) + 12, by(i) - 13, mk[i], { r: 10 }); }
    if (hasLoop) {
      const edge = i => (row(i) ? y2 + bh : y1), lane = i => (row(i) ? yB : yA), off = i => (row(i) ? 3 : -3);
      const fx = cx(lf), tx = cx(lt), pts = [[fx, edge(lf) + off(lf) / 3], [fx, lane(lf)]];
      if (lane(lf) !== lane(lt)) { const sx = (fx + tx) / 2 < W / 2 ? 7 : W - 7; pts.push([sx, lane(lf)], [sx, lane(lt)]); }
      pts.push([tx, lane(lt)], [tx, edge(lt) + off(lt)]);
      s += dashed(pts);
      if (ll) {
        let best = null;
        for (let i = 0; i < pts.length - 1; i++) if (pts[i][1] === pts[i + 1][1]) { const d = Math.abs(pts[i][0] - pts[i + 1][0]); if (!best || d > best.d) best = { d, x: (pts[i][0] + pts[i + 1][0]) / 2, y: pts[i][1] }; }
        const lw = tw(ll, 14);
        if (best) s += T(clamp(best.x, lw / 2 + 4, W - lw / 2 - 4), best.y, ll, { size: 14, haloW: 7 });
      }
    }
    return svg(W, H, s, '탐구 흐름 그림');
  };

  // ═════════ 2. 나란히 놓은 컵 실험 장면 ═════════
  const MATS = ['glass', 'paper', 'metal', 'plastic'], TONES = { white: '#ffffff', gray: '#aeb6c1', black: '#3a4250' }, PLACES = ['plain', 'sun', 'shade'];
  // 컵 하나. cx: 가운데 x, gy: 바닥 y, k: 배율. 인자가 같으면 좌표가 같다.
  function cupPart(c, cx, gy, k) {
    const big = c.size === 'l', wt = (big ? 70 : 56) * k, wb = (big ? 56 : 44) * k, h = (big ? 96 : 78) * k, yt = gy - h;
    const half = y => wb / 2 + (wt - wb) / 2 * (gy - y) / h;
    const trap = (ya, yb2, fill, sw) => poly([[cx - half(ya), ya], [cx + half(ya), ya], [cx + half(yb2), yb2], [cx - half(yb2), yb2]], fill, { sw: sw == null ? 2 : sw });
    const yb = gy - 4, yw = yb - c.level * (h - 8), glass = c.material === 'glass', tone = TONES[c.tone], open = glass && !tone;
    let s = `<ellipse cx="${r2(cx)}" cy="${r2(gy + 3)}" rx="${r2(wb / 2 + 9)}" ry="4" fill="#d5dbe3"/>`;
    const water = (xa, xb) => (c.level > 0.01 ? poly([[xa(yw), yw], [xb(yw), yw], [xb(yb), yb], [xa(yb), yb]], 'url(#g-u1-water)', { stroke: '#6f9fc0', sw: 1.2 }) + seg(xa(yw), yw, xb(yw), yw, '#4f86ad', 1.8) : '');
    if (open) s += water(y => cx - half(y) + 3, y => cx + half(y) - 3);
    if (c.thermo) {
      const x1 = cx - 5 * k, yq = yb - 9 * k, x2 = cx + 17 * k, y2 = yt - 28 * k, ux = (x2 - x1), uy = (y2 - yq), len = Math.hypot(ux, uy), nx = -uy / len, ny = ux / len;
      s += seg(x1, yq, x2, y2, INK, 7) + seg(x1, yq, x2, y2, '#ffffff', 3.8) + seg(x1, yq, x1 + ux * 0.55, yq + uy * 0.55, '#8a4a4a', 1.8);
      s += `<circle cx="${r2(x1)}" cy="${r2(yq)}" r="4" fill="#8a4a4a" stroke="${INK}" stroke-width="1.5"/>`;
      for (let i = 0; i < 5; i++) { const f = 0.62 + i * 0.075, px = x1 + ux * f, py = yq + uy * f; s += seg(px, py, px + nx * 2.6, py + ny * 2.6, INK, 1); }
    }
    if (glass) s += trap(yt, gy, 'url(#g-glass)') + seg(cx - half(yt + 10) + 6, yt + 10, cx - half(gy - 14) + 5, gy - 14, '#ffffff', 2.2);
    else if (c.material === 'metal') s += trap(yt, gy, 'url(#g-metal)') + seg(cx - half(yt + 9) + 1, yt + 9, cx + half(yt + 9) - 1, yt + 9, '#7d8896', 1.2);
    else if (c.material === 'plastic') s += trap(yt, gy, 'url(#g-u1-plastic)') + seg(cx - half(yt + 9) + 1, yt + 9, cx + half(yt + 9) - 1, yt + 9, '#9fb0c2', 1.2); // 덮개처럼 보이던 윗 띠 대신 가는 테두리 선(2026-12-11)
    else { s += trap(yt, gy, 'url(#g-u1-paper)'); for (let i = -2; i <= 2; i++) if (i) s += seg(cx + i * wt / 5.6, yt + 6, cx + i * wb / 5.6, gy - 3, '#c9bb9c', 1); s += rect(cx - wt / 2 - 3, yt - 3, wt + 6, 7, '#f6f0e2', { r: 3.5 }); }
    if (tone) s += trap(gy - h * 0.74, gy - h * 0.14, tone, 1.6);
    if (!open) { const ww = 8 * k; s += rect(cx - ww, yt + 12 * k, ww * 2, yb - yt - 12 * k + 1, '#ffffff', { sw: 1.4, r: 2 }) + water(() => cx - ww + 1, () => cx + ww - 1); }
    if (c.lid) s += rect(cx - wt / 2 - 5, yt - 7, wt + 10, 7, '#cfd6df', { r: 2.5 }) + rect(cx - wt / 2 - 2, yt - 10, wt * 0.3, 4, '#aab4c0', { sw: 1.4, r: 2 });
    return s;
  }
  FIG.setup = p => {
    p = obj(p);
    const small = !!p.small, base = obj(p.base), k = small ? 0.85 : 1;
    let list = arr(p.cups).filter(c => c && typeof c === 'object').slice(0, small ? 2 : 3);
    if (list.length < 2) list = [list[0] || {}, {}];
    const n = list.length, W = small ? 170 : 360, H = small ? 190 : 230, pw = W / n, gy = small ? 150 : 186;
    const cups = list.map((c, i) => {
      const q = Object.assign({}, base, c);
      return { label: q.label == null ? ['(가)', '(나)', '(다)'][i] : esc(q.label), material: MATS.includes(q.material) ? q.material : 'glass', tone: TONES[q.tone] ? q.tone : 'none',
        level: clamp(num(q.level, 0.6), 0, 0.9), lid: !!q.lid, place: PLACES.includes(q.place) ? q.place : 'plain', thermo: q.thermo !== false, size: q.size === 'l' ? 'l' : 'm',
        tag: (typeof q.tag === 'string' ? [q.tag] : arr(q.tag)).map(esc).filter(t => t).slice(0, 2) };
    });
    let s = '';
    if (p.ground !== false) s += seg(4, gy, W - 4, gy, INK, 2);
    cups.forEach((c, i) => {
      const cx = pw * (i + 0.5), by = small ? 40 : 46, hw = small ? 38 : 44;
      if (c.place === 'shade') {
        s += `<ellipse cx="${r2(cx)}" cy="${r2(gy + 4)}" rx="${hw}" ry="7" fill="#c3cad4"/>` + seg(cx - hw + 2, by + 7, cx - hw + 2, gy, INK, 2) + seg(cx + hw - 2, by + 7, cx + hw - 2, gy, INK, 2);
        s += rect(cx - hw, by, hw * 2, 7, '#e3e7ec', { r: 2 });
        for (let x = cx - hw + 6; x < cx + hw - 2; x += 7) s += seg(x, by + 6, x + 4, by + 1, SUB, 1.1);
      }
      if (c.place === 'sun') {
        const sx = cx + (small ? 28 : 38), sy = small ? 52 : 60, r = small ? 7 : 9;
        for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; s += seg(sx + Math.cos(t) * (r + 3), sy + Math.sin(t) * (r + 3), sx + Math.cos(t) * (r + 8), sy + Math.sin(t) * (r + 8), INK, 1.6); }
        s += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="#fff4cf" stroke="${INK}" stroke-width="2"/>`;
      }
      s += cupPart(c, cx, gy, k);
      c.tag.forEach((t, j) => { s += T(cx, (small ? 10 : 13) + j * (small ? 16 : 18), t, { size: 14 }); });
      if (c.label) s += caption(cx, gy + 22, c.label);
    });
    return svg(W, H, s, '실험 장면');
  };

  // ═════════ 3. 꺾은선 그래프 ═════════
  const LCOL = [INK, '#1f5fae', '#7a4f1e'], LDASH = ['', '6 4', '2 4'], LSHAPE = ['circle', 'triangle', 'square'];
  const dot = (x, y, shape, c) => shape === 'triangle' ? poly([[x, y - 5.5], [x + 5.2, y + 4], [x - 5.2, y + 4]], c, { stroke: c, sw: 1 })
    : shape === 'square' ? `<rect x="${r2(x - 4)}" y="${r2(y - 4)}" width="8" height="8" fill="${c}"/>` : `<circle cx="${r2(x)}" cy="${r2(y)}" r="4.2" fill="${c}"/>`;
  FIG.linegraph = p => {
    p = obj(p);
    const small = !!p.small, W = small ? 170 : 360, H = small ? 170 : 250;
    const xMin = num(p.xMin, 0); let xMax = num(p.xMax, 30); if (!(xMax > xMin)) xMax = xMin + 30;
    const yMin = Math.max(0, num(p.yMin, 20)); let yMax = num(p.yMax, 60); if (!(yMax > yMin)) yMax = yMin + 40;
    const xStep = stepOf(p.xStep == null ? 10 : p.xStep, xMax - xMin), yStep = stepOf(p.yStep == null ? 10 : p.yStep, yMax - yMin), ySub = num(p.ySub, 0);
    const xl = p.xLabel == null ? '시간(분)' : esc(p.xLabel), yl = p.yLabel == null ? '온도(℃)' : esc(p.yLabel);
    const nameAt = ['end', 'legend', 'none'].includes(p.nameAt) ? p.nameAt : 'end';
    let series = arr(p.series).filter(q => q && Array.isArray(q.pts)).slice(0, 3);
    if (!series.length) series = [{ name: '', pts: [[0, 60], [10, 50], [20, 44], [30, 40]] }];
    const anyName = series.some(q => esc(q.name));
    const x0 = small ? 30 : 52, xR = W - (small ? 12 : nameAt === 'end' && anyName ? 44 : 16), yT = small ? 26 : 30, y0 = H - (small ? 38 : 44), brk = yMin > 0 ? 16 : 0;
    const sx = v => x0 + (v - xMin) / (xMax - xMin) * (xR - x0), sy = v => y0 - brk - (v - yMin) / (yMax - yMin) * (y0 - brk - yT);
    const xt = ticksOf(xMin, xMax, xStep), yt = ticksOf(yMin, yMax, yStep);
    let s = '';
    if (p.grid !== false) {
      if (ySub > 0 && (yMax - yMin) / ySub <= 80) ticksOf(yMin, yMax, ySub).forEach(v => { s += seg(x0, sy(v), xR, sy(v), '#e4e8ee', 1); });
      xt.forEach(v => { s += seg(sx(v), y0, sx(v), yT, '#c5ccd6', 1); });
      yt.forEach(v => { s += seg(x0, sy(v), xR, sy(v), '#c5ccd6', 1); });
    }
    s += seg(x0, y0, xR + 4, y0, INK, 2) + seg(x0, y0, x0, yT - 4, INK, 2);
    if (brk) s += rect(x0 - 5, y0 - 12, 10, 8, '#ffffff', { stroke: 'none', sw: 0 }) + line2([[x0, y0 - 2.5], [x0 - 4, y0 - 5.5], [x0 + 4, y0 - 9.5], [x0, y0 - 12.5]], INK, 1.8);
    const corner = xMin === 0;
    if (corner) s += T(x0 - 7, y0 + 9, '0', { size: 14, anchor: 'end' });
    xt.forEach((v, i) => { if (!(corner && i === 0) && showTick(i, xt.length - 1, small)) s += T(sx(v), y0 + 12, fmt(v), { size: 14 }); });
    yt.forEach((v, i) => { if (v === 0 && corner) return; if (showTick(i, yt.length - 1, small)) s += T(x0 - 7, sy(v), fmt(v), { size: 14, anchor: 'end' }); });
    if (!corner && brk) s += T(x0 - 7, y0, '0', { size: 14, anchor: 'end' });
    s += T(4, 11, yl, { size: 14, anchor: 'start' }) + T((x0 + xR) / 2, H - 10, xl, { size: 14 });
    const ends = [];
    series.forEach((q, i) => {
      const c = LCOL[i], dash = typeof q.dash === 'string' ? q.dash : LDASH[i], shape = LSHAPE.includes(q.shape) ? q.shape : LSHAPE[i];
      const pts = q.pts.filter(a => Array.isArray(a) && isFinite(num(a[0], NaN)) && isFinite(num(a[1], NaN))).map(a => [+a[0], +a[1]]).filter(a => a[0] >= xMin && a[0] <= xMax && a[1] >= yMin && a[1] <= yMax).map(a => [sx(a[0]), sy(a[1])]);
      if (!pts.length) return;
      if (pts.length > 1) s += line2(pts, c, 2.2, dash ? { dash } : {});
      pts.forEach(a => { s += dot(a[0], a[1], shape, c); });
      ends.push({ name: esc(q.name), x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], ty: pts[pts.length - 1][1], c, dash, shape });
    });
    if (nameAt === 'end') {
      const es = ends.filter(e => e.name).sort((a, b) => a.y - b.y);
      for (let t = 0; t < 4; t++) { for (let i = 1; i < es.length; i++) if (es[i].ty - es[i - 1].ty < 16) es[i].ty = es[i - 1].ty + 16; for (let i = es.length - 1; i >= 0; i--) { es[i].ty = clamp(es[i].ty, yT, y0 - 8 - (es.length - 1 - i) * 16); } }
      es.forEach(e => { if (Math.abs(e.ty - e.y) > 2) s += leader(e.x + 5, e.y, e.x + 10, e.ty); s += T(Math.min(e.x + 11, W - tw(e.name, 14) - 1), e.ty, e.name, { size: 14, weight: 700, anchor: 'start' }); });
    } else if (nameAt === 'legend') {
      let x = W - 4;
      ends.filter(e => e.name).reverse().forEach(e => { x -= tw(e.name, 14); s += T(x, 11, e.name, { size: 14, weight: 700, anchor: 'start' }); x -= 28; s += seg(x, 11, x + 24, 11, e.c, 2.2, e.dash) + dot(x + 12, 11, e.shape, e.c); x -= 8; });
    }
    return svg(W, H, s, '그래프');
  };

  // ═════════ 4. 막대그래프 ═════════
  FIG.bargraph = p => {
    p = obj(p);
    const small = !!p.small, W = small ? 170 : 340, H = small ? 170 : 240;
    let cats = arr(p.cats).slice(0, small ? 3 : 5).map(c => (Array.isArray(c) ? c : [c]).map(esc).filter(t => t).slice(0, 2));
    let values = arr(p.values).map(v => Math.max(0, num(v, 0)));
    if (cats.length < 2) { cats = [['(가)'], ['(나)'], ['(다)']]; if (values.length !== 3) values = [30, 20, 10]; }
    values = cats.map((_, i) => num(values[i], 0));
    let yMax = num(p.yMax, 40); if (!(yMax > 0)) yMax = 40;
    const yStep = stepOf(p.yStep == null ? 10 : p.yStep, yMax), ySub = num(p.ySub, 0), vm = Math.max(...values);
    if (vm > yMax) yMax = Math.ceil(vm / yStep - 1e-9) * yStep;
    const xl = esc(p.xLabel), yl = p.yLabel == null ? '온도 변화(℃)' : esc(p.yLabel), two = cats.some(c => c.length > 1);
    const x0 = small ? 30 : 52, xR = W - 12, yT = small ? 26 : 30, y0 = H - 14 - (two ? 34 : 18) - (xl ? 18 : 0);
    const sy = v => y0 - v / yMax * (y0 - yT), yt = ticksOf(0, yMax, yStep), slot = (xR - x0) / cats.length;
    let s = '';
    if (ySub > 0 && yMax / ySub <= 80) ticksOf(0, yMax, ySub).forEach(v => { s += seg(x0, sy(v), xR, sy(v), '#e4e8ee', 1); });
    yt.forEach((v, i) => { s += seg(x0, sy(v), xR, sy(v), '#c5ccd6', 1); if (showTick(i, yt.length - 1, small)) s += T(x0 - 7, sy(v), fmt(v), { size: 14, anchor: 'end' }); });
    cats.forEach((c, i) => {
      const cx = x0 + slot * (i + 0.5), v = Math.min(values[i], yMax);
      if (v > 0) s += rect(cx - slot / 4, sy(v), slot / 2, y0 - sy(v), 'url(#g-u1-bar)');
      c.forEach((t, j) => { s += T(cx, y0 + 12 + j * 16, t, { size: 14 }); });
    });
    s += seg(x0, y0, xR + 4, y0, INK, 2) + seg(x0, y0, x0, yT - 4, INK, 2);
    s += T(4, 11, yl, { size: 14, anchor: 'start' });
    if (xl) s += T((x0 + xR) / 2, H - 10, xl, { size: 14 });
    return svg(W, H, s, '그래프');
  };
})(FIG);

// ===== 묶음 b (figs/common-b.js) =====
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 공용 그림 묶음 b. FIG.이름 = p => svg문자열 꼴이다.
// 쓰는 법은 figs/COMMON-b.md, 견본 인자는 tools/common-samples-b.json.
//   FIG.chain  boxes [{title, lines, icon, blank}] 3~4칸, titles(참), small
//   FIG.cards  items [{mark, icon, lines, name}] 2~5장, cols(2|3), small(카드 한 장)
//   FIG.grid   rows, cols, cells(줄 배열 또는 {blank}), title, hi [줄, 칸], small
//   FIG.town   show [요소 이름], marks {요소: 기호}, names [요소], sea(참), small
// 색의 약속: 칸과 카드의 채움은 모두 같다. 마을의 요소는 모두 같은 회청색 계열이다(색에 뜻이 없다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, leader, box, badge } = K;
  const F1 = '#eef2f7', F2 = '#d3dbe6', WH = '#fff';
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const obj = v => (isObj(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
  const tw = (s, size) => { let w = 0; for (const ch of String(s == null ? '' : s)) w += ch.codePointAt(0) > 0x2E7F || ch === '℃' ? 1 : ch === ' ' ? 0.3 : /[()\[\].,:;'|il1]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.7 : 0.58; return w * (size || 14); };
  // 폭에 맞게 글을 자른다(넘친 부분은 그리지 않는다)
  const fitT = (s, size, maxW) => { let a = [...String(s)]; while (a.length && tw(a.join(''), size) > maxW) a.pop(); return esc(a.join('')); };
  const strs = v => (typeof v === 'string' || typeof v === 'number' ? [v] : arr(v)).filter(t => (typeof t === 'string' && t !== '') || (typeof t === 'number' && isFinite(t))).map(String);
  const lines = (v, max, size, maxW) => strs(v).slice(0, max).map(t => fitT(t, size, maxW));
  // 빈칸에서 나눠 폭에 맞는 줄로 만든다
  const wrapW = (v, size, maxW, maxL) => {
    const out = []; let cur = '';
    for (const w of strs(v).join(' ').split(' ').filter(Boolean)) { if (cur && tw(cur + ' ' + w, size) > maxW) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
    if (cur) out.push(cur);
    return out.slice(0, maxL).map(t => fitT(t, size, maxW));
  };
  const SW = 1.8;
  const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f || 'none'}" stroke="${INK}" stroke-width="${SW}"/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || 'none'}" stroke="${INK}" stroke-width="${SW}"/>`;
  const P = (d, f, dash) => `<path d="${d}" fill="${f || 'none'}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const L = (a, b, c, d) => P(`M${a},${b}L${c},${d}`);
  const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
  const ringed = t => /^[①-⑳㉠-㉻]$/.test(t);
  const mk = (x, y, t) => { t = esc(t); return !t ? '' : ringed(t) ? T(x, y, t, { size: 18, weight: 700 }) : [...t].length === 1 ? badge(x, y, t) : T(x, y, t, { size: 15, weight: 700 }); };
  const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // ───────── 아이콘(40 × 40 칸, 글자 없음) ─────────
  const carB = P('M4,28V22l5,-1l4,-8H26l5,8l5,1v6Z', F1) + C(12, 29, 4, WH) + C(28, 29, 4, WH) + P('M14,21l3,-6h8l3,6Z', WH);
  const person = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, P('M-8,14q0,-14 8,-14t8,14Z', F1) + C(0, -6, 4.5, F2));
  const IC = {
    train: R(6, 16, 20, 12, F2, 2) + R(26, 10, 9, 18, F1, 2) + R(9, 9, 5, 7, F2) + C(12, 31, 4, F1) + C(22, 31, 4, F1) + C(31, 31, 3, F1) + C(13, 5, 2, WH) + C(19, 4, 3, WH),
    ship: P('M4,24H36L31,33H9Z', F2) + R(12, 16, 16, 8, F1) + R(18, 8, 5, 8, F2) + C(25, 4, 2.5, WH) + P('M2,37q4,-3 8,0t8,0t8,0t8,0t4,0'),
    factory: R(27, 7, 5, 14, F2) + P('M4,34V20l9,-5v5l9,-5v5H34V34Z', F1) + C(32, 3, 2.5, WH) + R(9, 25, 5, 5, WH) + R(19, 25, 5, 5, WH),
    satellite: R(15, 14, 10, 10, F2, 2) + R(2, 15, 11, 8, F1) + R(27, 15, 11, 8, F1) + L(13, 19, 15, 19) + L(25, 19, 27, 19) + L(20, 24, 20, 30) + P('M14,35q6,-7 12,0'),
    globe: C(20, 20, 14, F1) + P('M6,20H34M20,6V34M20,6q-11,14 0,28M20,6q11,14 0,28'),
    screenart: R(4, 6, 32, 23, F1, 2) + P('M8,25l8,-9l6,6l4,-4l6,7Z', F2) + C(28, 13, 3, WH) + L(20, 29, 20, 34) + L(13, 35, 27, 35),
    syringe: G('rotate(-45 20 20)', R(9, 16, 18, 8, F1, 1) + L(27, 20, 37, 20) + L(3, 20, 9, 20) + L(3, 15, 3, 25) + L(14, 16, 14, 19) + L(19, 16, 19, 19)),
    pill: G('rotate(-35 20 20)', R(6, 14, 28, 12, F1, 6) + P('M20,14h8a6,6 0 0 1 0,12h-8Z', F2)),
    microscope: R(9, 33, 22, 3, F2, 1) + P('M14,33V28H24') + P('M18,7l6,2l-5,15l-6,-2Z', F1) + P('M26,14q8,9 -2,19'),
    lens: C(17, 17, 11, F1) + P('M25,25L35,35') + P('M24.5,25.5L34,35') + P('M11,15q3,-5 8,-5'),
    robot: L(20, 12, 20, 7) + C(20, 5, 2, F2) + R(10, 12, 20, 16, F1, 4) + C(16, 19, 2.5, WH) + C(24, 19, 2.5, WH) + L(16, 24, 24, 24) + R(13, 30, 14, 6, F2, 2),
    chat: P('M31,18h5v13h-3v4l-5,-4H19v-5', F2) + P('M4,6H28V22H14l-6,5v-5H4Z', F1) + C(10, 14, 1.2, INK) + C(16, 14, 1.2, INK) + C(22, 14, 1.2, INK),
    car: carB,
    phone: R(11, 3, 18, 34, F1, 4) + R(14, 8, 12, 20, WH, 1) + C(20, 32, 1.3, INK),
    home: R(9, 20, 22, 15, F1) + P('M5,21L20,7L35,21') + R(17, 26, 6, 9, F2),
    wifi: C(20, 31, 2.2, INK) + P('M13,25q7,-7 14,0M8,19q12,-12 24,0M3,13q17,-17 34,0'),
    arview: R(4, 6, 32, 28, F1, 3) + P('M4,28H36M9,28V17h8V28') + P('M24,25v-9h-3l6,-6l6,6h-3v9Z', 'none', '3 2.5'),
    dna: P('M12,4q16,8 0,16t0,16M28,4q-16,8 0,16t0,16') + L(16, 9, 24, 9) + L(16, 15, 24, 15) + L(16, 25, 24, 25) + L(16, 31, 24, 31),
    drone: L(8, 14, 15, 19) + L(32, 14, 25, 19) + L(3, 13, 13, 13) + L(27, 13, 37, 13) + R(14, 17, 12, 7, F1, 3) + P('M16,24l-2,6M24,24l2,6'),
    sprout: P('M20,34V18') + P('M20,23q-10,0 -11,-9q10,0 11,9Z', F1) + P('M20,18q1,-10 11,-10q0,10 -11,10Z', F1) + P('M8,35H32'),
    solar: P('M6,28L12,12H34L28,28Z', F2) + P('M17,12l-6,16M28,12l-6,16M9,20H31') + L(17, 28, 17, 35) + L(12, 35, 22, 35),
    hydrogen: L(12, 32, 12, 35) + C(12, 24, 8, F1) + L(20, 24, 22, 24) + P('M26,18V12h5v6', F2) + R(22, 18, 13, 17, F2, 1) + L(3, 35, 37, 35),
    capture: R(13, 9, 18, 26, F1, 3) + C(22, 19, 5.5, WH) + P('M22,13.5V24.5M16.5,19H27.5') + P('M2,14h8l-3,-2m3,2l-3,2M2,24h8l-3,-2m3,2l-3,2') + L(9, 35, 35, 35),
    evcar: P('M2,30V25l4,-1l3,-6H19l4,6l4,1v5Z', F1) + C(8, 31, 3, WH) + C(21, 31, 3, WH) + R(31, 12, 6, 22, F2, 1) + P('M31,17q-6,1 -5,8'),
    searobot: P('M11,28L14,19H29l4,9Z', F1) + R(16, 13, 9, 6, F2, 2) + L(20, 13, 20, 8) + C(20, 7, 1.3, INK) + R(4, 23, 3, 3, WH) + P('M2,29q4,-3 8,0t8,0t8,0t8,0t4,0'),
    plug: L(17, 14, 17, 6) + L(23, 14, 23, 6) + R(13, 14, 14, 12, F1, 3) + P('M20,26v3q0,6 8,6h8'),
    bin: P('M9,13H31L29,35H11Z', F1) + R(7, 9, 26, 4, F2, 1) + L(16, 18, 16, 30) + L(20, 18, 20, 30) + L(24, 18, 24, 30) + P('M16,9V6h8v3'),
    bag: P('M14,14q0,-9 6,-9t6,9') + R(7, 14, 26, 21, F1, 3) + L(7, 22, 33, 22),
    megaphone: P('M10,24l2,9h4l-2,-9', F2) + P('M6,16H13L28,8V32L13,24H6Z', F1) + P('M32,15q4,5 0,10'),
    people: person(8, 21, 0.8) + person(32, 21, 0.8) + person(20, 20, 1),
    nocup: P('M5,13H19L17,34H7Z', F1) + R(4, 9, 16, 4, F2, 1) + L(27, 17, 27, 10) + L(30.5, 17, 30.5, 8) + L(34, 17, 34, 10) + R(25, 16, 11, 15, F1, 4),
  };
  const ico = (name, cx, cy, k) => (has(IC, name) ? G(`translate(${r2(cx - 20 * k)} ${r2(cy - 20 * k)}) scale(${k})`, IC[name]) : '');

  // ═════════ 5. chain ═════════
  const DEF_T = ['과학적 원리의 발견', '기술의 발달', '기기의 발명'];
  FIG.chain = p => {
    p = obj(p);
    const small = !!p.small, showT = p.titles !== false;
    let bs = arr(p.boxes).filter(isObj).slice(0, small ? 3 : 4);
    if (!bs.length) bs = DEF_T.map(t => ({ title: t }));
    const n = bs.length; let s = '';
    if (small) {
      const bw = 150, bh = 54, gap = n > 1 ? Math.min(17, (196 - n * bh) / (n - 1)) : 0, y0 = (200 - (n * bh + (n - 1) * gap)) / 2;
      bs.forEach((b, i) => {
        const y = y0 + i * (bh + gap), tt = showT ? fitT(strs(b.title).join(' '), 14, bw - 8) : '', th = tt ? 22 : 0, cy = y + th + (bh - th) / 2;
        s += box(10, y, bw, bh, { fill: 'url(#g-paper)' });
        if (tt) s += `<rect x="11" y="${r2(y + 1)}" width="${bw - 2}" height="${th - 1}" rx="7" fill="#e6ebf2"/>` + T(85, y + 11.5, tt, { size: 14, halo: false }) + `<line x1="10" y1="${r2(y + th)}" x2="${10 + bw}" y2="${r2(y + th)}" stroke="${INK}" stroke-width="1.3"/>`;
        const ls = lines(b.lines, 1, 14, bw - 10);
        if (esc(b.blank)) s += mk(85, cy, b.blank); else if (ls.length) s += T(85, cy, ls[0], { size: 14 }); else s += ico(b.icon, 85, cy, th ? 0.7 : 1);
        if (i < n - 1) s += arrow(85, y + bh + 2, 85, y + bh + gap - 2, { head: 8 });
      });
      return svg(170, 200, s, '칸 흐름 그림');
    }
    const bw = n >= 4 ? 80 : n === 3 ? 108 : 150, gap = n > 1 ? Math.min(24, (372 - n * bw) / (n - 1)) : 0, x0 = (372 - (n * bw + (n - 1) * gap)) / 2;
    const tl = bs.map(b => (showT ? wrapW(b.title, 14, bw - 8, 3) : [])), m = Math.max(...tl.map(t => t.length)), th = m ? m * 17 + 8 : 0, BH = 100, y0 = 3, H = th + BH + 6;
    bs.forEach((b, i) => {
      const x = x0 + i * (bw + gap), cx = x + bw / 2;
      s += box(x, y0, bw, th + BH, { fill: 'url(#g-paper)' });
      if (th) {
        s += `<rect x="${r2(x + 1)}" y="${y0 + 1}" width="${bw - 2}" height="${th - 1}" rx="7" fill="#e6ebf2"/><line x1="${r2(x)}" y1="${y0 + th}" x2="${r2(x + bw)}" y2="${y0 + th}" stroke="${INK}" stroke-width="1.3"/>`;
        tl[i].forEach((t, j) => { s += T(cx, y0 + th / 2 + (j - (tl[i].length - 1) / 2) * 17, t, { size: 14, halo: false }); });
      }
      if (esc(b.blank)) s += mk(cx, y0 + th + BH / 2, b.blank);
      else {
        const ic = has(IC, b.icon), ls = lines(b.lines, 3, 14, bw - 8), tot = (ic ? 42 : 0) + ls.length * 18, yy = y0 + th + (BH - tot) / 2;
        if (ic) s += ico(b.icon, cx, yy + 20, 1);
        ls.forEach((t, j) => { s += T(cx, yy + (ic ? 42 : 0) + 9 + j * 18, t, { size: 14 }); });
      }
      if (i < n - 1) s += arrow(x + bw + 3, y0 + (th + BH) / 2, x + bw + gap - 3, y0 + (th + BH) / 2, { head: 8 });
    });
    return svg(372, H, s, '칸 흐름 그림');
  };

  // ═════════ 6. cards ═════════
  // 카드 한 장. wide면 아이콘 왼쪽과 글 오른쪽, 아니면 아이콘 위와 글 아래. 글(lines, name)이 없으면 아이콘을 가운데에 크게 그린다.
  function card(x, y, w, h, it, wide) {
    let s = box(x, y, w, h, { fill: 'url(#g-paper)' });
    const nm = fitT(strs(it.name).join(' '), 14, w - (wide ? 50 : 10)), ls = lines(it.lines, nm ? 2 : 3, 14, w - (wide ? 48 : 8));
    const ic = has(IC, it.icon) && !(it.icon === 'capture' && !ls.length && !nm) ? it.icon : '';
    s += T(x + 7, y + 13, esc(it.mark), { size: 15, weight: 700, anchor: 'start' });
    const all = ls.map(t => [t, 600]).concat(nm ? [[nm, 800]] : []);
    if (!all.length) s += ico(ic, x + w / 2, y + h / 2 + 3, 1.1);
    else if (wide) {
      s += ico(ic, x + 22, y + h / 2 + 10, 0.75);
      all.forEach((a, j) => { s += T(x + 42, y + h / 2 + (j - (all.length - 1) / 2) * 18, a[0], { size: 14, weight: a[1], anchor: 'start' }); });
    } else {
      s += ico(ic, x + w / 2, y + 30, 0.9);
      all.forEach((a, j) => { s += T(x + w / 2, y + 59 + j * 16.5, a[0], { size: 14, weight: a[1] }); });
    }
    return s;
  }
  FIG.cards = p => {
    p = obj(p);
    let its = arr(p.items).filter(isObj).slice(0, 5);
    if (!its.length) its = ['(가)', '(나)', '(다)'].map(mark => ({ mark }));
    if (p.small) return svg(170, 110, card(2, 2, 166, 106, its[0], false), '카드 그림');
    const n = its.length, cols = p.cols === 2 || p.cols === 3 ? p.cols : n <= 4 ? 2 : 3;
    const cw = cols === 2 ? 180 : 118, ch = cols === 2 ? 76 : 104, gx = cols === 2 ? 12 : 9, gy = 8, rows = Math.ceil(n / cols);
    let s = '';
    for (let r = 0; r < rows; r++) {
      const k = Math.min(cols, n - r * cols), xs = (372 - (k * cw + (k - 1) * gx)) / 2;
      for (let c = 0; c < k; c++) s += card(xs + c * (cw + gx), 2 + r * (ch + gy), cw, ch, its[r * cols + c], cols === 2);
    }
    return svg(372, rows * ch + (rows - 1) * gy + 4, s, '카드 묶음 그림');
  };

  // ═════════ 7. grid ═════════
  FIG.grid = p => {
    p = obj(p);
    const small = !!p.small;
    let rows = strs(p.rows).slice(0, small ? 4 : 6); if (rows.length < 1) rows = ['줄이기', '재사용하기', '거절하기', '재활용하기'].slice(0, small ? 4 : 6);
    let cols = Array.isArray(p.cols) ? strs(p.cols).slice(0, small ? 1 : 2) : ['개인 차원', '사회 차원'].slice(0, small ? 1 : 2); if (!cols.length) cols = [''];
    const nc = cols.length, W = small ? 170 : 376, hw = small ? 74 : 88, cw = (W - hw - 2) / nc, cells = arr(p.cells), title = small ? '' : fitT(strs(p.title).join(' '), 15, W - 8);
    const cell = (r, c) => { const v = arr(cells[r])[c]; return isObj(v) ? (esc(v.blank) ? { blank: v.blank } : { ls: [] }) : { ls: lines(v, 2, 14, cw - 6) }; };
    const data = rows.map((_, r) => cols.map((_, c) => cell(r, c)));
    const rh = data.map(d => (d.some(q => q.ls && q.ls.length > 1) ? 50 : 34)), hh = cols.some(c => c) ? 30 : 0, y0 = title ? 24 : 1;
    const H = y0 + hh + rh.reduce((a, v) => a + v, 0) + 1;
    let s = title ? T(W / 2, 12, title, { size: 15, weight: 700 }) : '';
    s += `<rect x="1" y="${y0}" width="${W - 2}" height="${H - y0 - 1}" fill="#fff"/><rect x="1" y="${y0}" width="${hw}" height="${H - y0 - 1}" fill="#e9eef4"/>`;
    if (hh) s += `<rect x="1" y="${y0}" width="${W - 2}" height="${hh}" fill="#e9eef4"/>`;
    const ln = (a, b, c, d) => `<line x1="${r2(a)}" y1="${r2(b)}" x2="${r2(c)}" y2="${r2(d)}" stroke="${INK}" stroke-width="1.4"/>`;
    for (let c = 0; c < nc; c++) { const x = 1 + hw + c * cw; s += ln(x, y0, x, H - 1); if (hh) s += T(x + cw / 2, y0 + hh / 2, fitT(cols[c], 14, cw - 6), { size: 14, weight: 700, halo: false }); }
    let y = y0 + hh, hi = '';
    rows.forEach((rn, r) => {
      if (hh || r) s += ln(1, y, W - 1, y);
      s += T(1 + hw / 2, y + rh[r] / 2, fitT(rn, 14, hw - 4), { size: 14, weight: 700, halo: false });
      data[r].forEach((q, c) => {
        const cx = 1 + hw + c * cw + cw / 2, cy = y + rh[r] / 2;
        if (q.blank) s += mk(cx, cy, q.blank); else q.ls.forEach((t, j) => { s += T(cx, cy + (j - (q.ls.length - 1) / 2) * 17, t, { size: 14, halo: false }); });
        if (Array.isArray(p.hi) && p.hi[0] === r && p.hi[1] === c) hi = `<rect x="${r2(cx - cw / 2 + 1)}" y="${y + 1}" width="${r2(cw - 2)}" height="${rh[r] - 2}" fill="none" stroke="${INK}" stroke-width="4"/>`;
      });
      y += rh[r];
    });
    s += `<rect x="1" y="${y0}" width="${W - 2}" height="${H - y0 - 1}" fill="none" stroke="${INK}" stroke-width="2"/>` + hi;
    return svg(W, Math.min(280, H + 1), s, small ? '표' : '표 양식');
  };

  // ═════════ 8. town ═════════
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfd4db" stroke="${SUB}" stroke-width="1.2"/>`;
  const tree = (x, h) => R(x - 2, -12, 4, 12, '#c9b79c') + C(x, -h, 10, '#d5e3cf');
  const carL = P('M0,0V-8l5,-1l4,-7H27l6,7l7,1V0Z', F1) + P('M11,-9l3,-5h11l4,5Z', WH) + C(10, 0, 4, WH) + C(31, 0, 4, WH);
  // 요소: 원점은 왼쪽 아래(바닥). w, h는 그림 상자(연기와 해 포함), row는 b(뒤쪽 땅), r(도로), s(바다), c는 기호를 올릴 가운데 x(없으면 w/2)
  const EL = {
    forest: { w: 42, h: 40, row: 'b', nm: '숲', d: tree(10, 24) + tree(32, 24) + tree(21, 30) },
    factory: { w: 56, h: 85, row: 'b', nm: '공장', d: R(38, -56, 10, 56, F2) + P('M0,0V-30l14,-9v9l14,-9v9H54V0Z', F1) + R(8, -18, 8, 8, WH) + R(24, -18, 8, 8, WH) + puff(44, -62, 5) + puff(49, -70, 6) + puff(45, -79, 6) },
    capture: { w: 26, h: 46, row: 'b', nm: '탄소 포집 장치', d: R(2, -46, 22, 46, F1, 3) + C(13, -32, 7, WH) + P('M13,-39V-25M6,-32H20') + P('M6,-14H20M6,-9H20') + R(0, -4, 26, 4, F2) },
    solar: { w: 52, h: 86, row: 'b', nm: '태양광 발전', mk: [8, -58], d: R(2, -34, 40, 34, F1) + R(8, -24, 9, 9, WH) + R(26, -18, 9, 18, F2) + P('M12,-34V-46M34,-34V-40') + P('M6,-58L42,-40L40,-36L4,-54Z', '#7c8aa0') + C(40, -74, 6, '#fbe9b8') + P('M40,-85v3M40,-63v-3M29,-74h3M51,-74h-3M32,-82l2,2M48,-66l-2,-2M32,-66l2,-2M48,-82l-2,2') },
    hydrogen: { w: 60, h: 36, row: 'b', nm: '수소 연료 전지 발전', d: P('M8,-8L6,0M24,-8L26,0') + C(16, -20, 14, F1) + P('M3,-20q13,6 26,0') + L(30, -22, 38, -22) + R(44, -36, 8, 6, F2) + R(38, -30, 22, 30, F2) + R(45, -14, 8, 14, WH) },
    car: { w: 54, h: 17, c: 34, row: 'r', nm: '자동차', d: puff(9, -3, 3) + puff(3, -8, 4) + G('translate(14 0)', carL) },
    evcar: { w: 56, h: 22, c: 20, row: 'r', nm: '전기 자동차', d: carL + R(47, -21, 8, 21, F2, 2) + P('M47,-15q-7,1 -7,8') },
    seatrash: { w: 75, h: 13, row: 's', nm: '바다 쓰레기', d: R(0, -8, 13, 7, WH, 3) + R(13, -6, 4, 3, F2) + P('M20,1l2,-12l5,3l5,-4l4,13Z', F1) + R(40, -8, 15, 9, F2, 2) + L(44, -8, 44, 1) + P('M59,-11h16l-3,12h-10Z', WH) + L(60, -6, 74, -6) },
    searobot: { w: 62, h: 31, c: 41, row: 's', nm: '해양 쓰레기 수거 로봇', d: P('M24,-5H1V-14') + R(3, -13, 9, 7, WH, 2) + C(17, -10, 4, F2) + P('M22,1L26,-12H56L60,1Z', F1) + R(34, -21, 14, 9, F2, 3) + L(41, -21, 41, -28) + C(41, -29, 1.5, INK) },
  };
  FIG.town = p => {
    p = obj(p);
    const small = !!p.small, sea = p.sea !== false, order = Object.keys(EL);
    let show = Array.isArray(p.show) ? order.filter(k => p.show.includes(k)) : ['factory', 'car', 'seatrash'];
    if (!sea) show = show.filter(k => EL[k].row !== 's');
    if (small) show = show.slice(0, 3);
    const marks = obj(p.marks), names = show.filter(k => arr(p.names).includes(k)), W = small ? 170 : 376, H = small ? 150 : 230;
    const gy = small ? 106 : 168, ry = small ? gy : 196, wy = small ? 112 : 202, xs = small ? 85 : 236, landR = sea ? xs : W;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#f7fafd"/>`;
    if (sea) s += `<rect x="${xs - 6}" y="${wy}" width="${W - xs + 6}" height="${H - wy}" fill="#dcecf7"/>`;
    s += `<path d="M0,${gy}H${landR - 8}L${landR + 4},${H}H0Z" fill="#ebe6dc"/>` + (small ? '' : `<rect x="0" y="${gy}" width="${landR - 8}" height="${ry - gy + 24}" fill="#dfe3e8"/>`) + `<path d="M0,${gy}H${landR - 8}${sea ? `L${landR + 4},${H}` : ''}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    if (sea) s += `<path d="M${xs - 4},${wy}q5,-4 10,0${'t10,0'.repeat(Math.ceil((W - xs) / 10))}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
    // 자리 정하기: 줄(뒤쪽 땅, 도로, 바다)마다 켜진 요소만 고르게 나눈다. 작은 판은 뒤쪽 땅과 도로를 한 줄로 본다.
    const isS = k => EL[k].row === 's', lb = [4, landR - 12], sb = [xs + 8, W - 4];
    const rowsDef = small ? [[k => !isS(k), lb, gy], [isS, sb, wy + 1]] : [[k => EL[k].row === 'b', lb, gy], [k => EL[k].row === 'r', lb, ry], [isS, sb, wy + 1]];
    const place = kmax => {
      const pos = {};
      rowsDef.forEach(([f, [a, b], y]) => {
        const g = show.filter(f); if (!g.length) return;
        const sw = g.reduce((t, k) => t + EL[k].w, 0), k = Math.max(0.3, Math.min(kmax, (b - a - g.length * 10) / sw)), pad = (b - a - sw * k) / g.length;
        let x = a;
        g.forEach(n => { const e = EL[n]; pos[n] = { x: x + pad / 2, y, k, cx: x + pad / 2 + (e.c || e.w / 2) * k, top: y - e.h * k }; x += e.w * k + pad; });
      });
      return pos;
    };
    // 이름표 자리(큰 판): 폭을 재서 네 줄까지 나눈다(2026-12-11, 아홉 개를 모두 켜면 세 줄로는 겹쳤다). 줄 0이 요소에 가장 가깝다. 지시선(세로)이 다른 이름표를 지나지 않는 자리만 고른다.
    const tagsOf = (pos, list) => {
      const out = [];
      list.slice().sort((a, b) => pos[a].cx - pos[b].cx).forEach(n => {
        const w = tw(EL[n].nm, 14), ax = pos[n].cx; let best = null;
        for (let r = 0; r < 4 && !best; r++) for (const d of [0, w / 2 - 8, 8 - w / 2]) {
          const tx = clamp(ax + d, w / 2 + 3, W - w / 2 - 3), l = tx - w / 2 - 4, rr = tx + w / 2 + 4;
          if (ax < l + 6 || ax > rr - 6) continue;
          if (!out.some(q => (q.r === r && l < q.rr && q.l < rr) || (q.r > r && q.ax > l && q.ax < rr) || (q.r < r && ax > q.l && ax < q.rr))) { best = { n, ax, tx, l, rr, r }; break; }
        }
        if (!best) { const tx = clamp(ax, w / 2 + 3, W - w / 2 - 3); best = { n, ax, tx, l: tx - w / 2 - 4, rr: tx + w / 2 + 4, r: 3 }; }
        out.push(best);
      });
      return out;
    };
    // 도로 요소의 기호가 자동차 아래로 내려가는지(위 자리가 다른 요소 그림과 겹치면 내려간다)
    const downOf = (n, pos) => { const q = pos[n], my = q.top - 13; return EL[n].row === 'r' && show.some(o => o !== n && pos[o].x < q.cx + 16 && pos[o].x + EL[o].w * pos[o].k > q.cx - 16 && pos[o].top < my + 12 && pos[o].y > my - 12); };
    // 도로 요소의 이름표(큰 판, 2026-12-11): 자동차 바로 아래 도로 띠에 지시선 없이 단다. 자동차 바로 뒤에 뒤쪽 땅 요소가 있으면
    // 위쪽 줄의 지시선이 서로 막혀 겹치기 때문이다. 기호도 아래로 내려가는 요소는 기호와 이름표를 나란히 둔다(기호가 왼쪽). 자리가 없는 것은 위쪽 줄로 보낸다.
    const lowOf = pos => {
      const out = [], busy = show.filter(o => esc(marks[o]) && downOf(o, pos) && !names.includes(o)).map(o => ({ l: pos[o].cx - 13, rr: pos[o].cx + 13 }));
      names.filter(n => EL[n].row === 'r').sort((a, b) => pos[a].cx - pos[b].cx).forEach(n => {
        const w = tw(EL[n].nm, 14), ax = pos[n].cx, dm = !!esc(marks[n]) && downOf(n, pos), gw = dm ? w + 28 : w;
        for (const d of [0, gw / 2 - 8, 8 - gw / 2]) {
          const gx = clamp(ax + d, gw / 2 + 3, landR - 12 - gw / 2), l = gx - gw / 2 - 4, rr = gx + gw / 2 + 4;
          if (ax < l + 6 || ax > rr - 6) continue;
          if (!out.concat(busy).some(q => l < q.rr && q.l < rr)) { out.push({ n, tx: dm ? gx + 14 : gx, mx: dm ? gx - gw / 2 + 12 : null, l, rr }); break; }
        }
      });
      return out;
    };
    // 바다 요소의 이름표(큰 판, 2026-12-11): 바다 위 하늘에 따로 줄을 짜서 단다(뒤쪽 땅 이름표의 긴 줄과 부딪치지 않게). 자리가 없으면 위쪽 줄로 보낸다.
    const skyOf = pos => {
      const list = sea ? names.filter(n => EL[n].row === 's') : [];
      if (!list.length) return [];
      const ayOf = n => (esc(marks[n]) ? pos[n].top - 26 : pos[n].top - 3), base = Math.min(...list.map(ayOf)) - 12, out = [];
      list.slice().sort((a, b) => pos[a].cx - pos[b].cx).forEach(n => {
        const w = tw(EL[n].nm, 14), ax = pos[n].cx; let best = null;
        for (let r = 0; r < 3 && !best; r++) for (const d of [0, w / 2 - 8, 8 - w / 2]) {
          const tx = clamp(ax + d, xs - 6 + w / 2, W - w / 2 - 3), l = tx - w / 2 - 4, rr = tx + w / 2 + 4;
          if (ax < l + 6 || ax > rr - 6) continue;
          if (!out.some(q => (q.r === r && l < q.rr && q.l < rr) || (q.r > r && q.ax > l && q.ax < rr) || (q.r < r && ax > q.l && ax < q.rr))) { best = { n, ax, tx, l, rr, r, ty: base - r * 17, ay: ayOf(n) }; break; }
        }
        if (best) out.push(best);
      });
      return out;
    };
    const KM = small ? 0.95 : 1.25, nrOf = t => t.reduce((m, q) => Math.max(m, q.r + 1), 0);
    const upList = (lo, sk) => names.filter(n => !lo.some(t => t.n === n) && !sk.some(t => t.n === n));
    let pos = place(KM), lo = small ? [] : lowOf(pos), sk = small ? [] : skyOf(pos), tg = small ? [] : tagsOf(pos, upList(lo, sk));
    if (!small) { const km = Math.min(KM, (gy - (tg.length ? nrOf(tg) * 17 + 4 : 0) - 24) / 86); if (km < KM) { pos = place(km); lo = lowOf(pos); sk = skyOf(pos); tg = tagsOf(pos, upList(lo, sk)); } }
    const nr = nrOf(tg);
    let top = '';
    show.forEach(n => {
      const e = EL[n], q = pos[n], mt = esc(marks[n]), b = lo.find(t => t.n === n);
      s += G(`translate(${r2(q.x)} ${r2(q.y)}) scale(${r2(q.k)})`, e.d);
      let my = q.top - 13, ay = q.top - 3;
      if (mt && e.mk) {
        // 기호 자리를 따로 정한 요소(태양광 발전): 해가 아니라 판을 가리키게, 정한 점(판의 높은 끝) 바로 위에 단다.
        my = q.y + e.mk[1] * q.k - 12; ay = my - 13;
        top += mk(q.x + e.mk[0] * q.k, my, mt);
      } else if (mt) {
        // 기호는 요소 가운데 바로 위. 도로 요소는 위 자리가 다른 요소 그림과 겹치면 자동차 바로 아래 도로 띠 안에 둔다.
        if (b && b.mx != null) my = null; else if (downOf(n, pos)) my = q.y + 14; else ay = my - 13;
        top += my == null ? mk(b.mx, ry + 16, mt) : mk(q.cx, my, mt);
      }
      const g = tg.find(t => t.n === n), u = sk.find(t => t.n === n);
      if (g) { const ty = 10 + (nr - 1 - g.r) * 17; s += leader(clamp(g.ax, g.l + 6, g.rr - 6), ty + 9, g.ax, ay); top += T(g.tx, ty, e.nm, { size: 14 }); }
      else if (b) top += T(b.tx, ry + 16, e.nm, { size: 14 });
      else if (u) { if (u.ay - u.ty > 15) s += leader(clamp(u.ax, u.l + 6, u.rr - 6), u.ty + 9, u.ax, u.ay); top += T(u.tx, u.ty, e.nm, { size: 14 }); }
      else if (small && names.includes(n)) {
        // 작은 판: 땅 아래에 두 줄까지, 캔버스 안으로 당겨 적는다
        const ls = wrapW(e.nm, 14, Math.min(W - 8, W / names.length - 6), 2), w = Math.max(...ls.map(t => tw(t, 14))), tx = clamp(q.x + e.w * q.k / 2, w / 2 + 4, W - w / 2 - 4);
        ls.forEach((t, j) => { top += T(tx, (ls.length > 1 ? 123 : 130) + j * 16, t, { size: 14 }); });
      }
    });
    return svg(W, H, s + top, '마을 그림');
  };
})(FIG);

/* ====================== 레슨 1 과학적 탐구 방법 ====================== */
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 1 과학적 탐구 방법 · 레슨 전용 그림
// 레슨 1의 시범 6문항은 공용 그림 flow(figs/common.js)와 문항의 table 칸만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림 없음(FIG.l1_이름으로 보탤 자리)
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 1(번호 7~13)은 새 그림이 없다. 9번은 공용 그림 flow만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 14~20)는 새 그림이 없다. 14번과 18번은 공용 그림 flow만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 3(번호 21~26)은 새 그림이 없다. 25번은 공용 그림 flow(작은 판, hi)만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 4(번호 27~32)는 새 그림이 없다. 29번은 공용 그림 flow(큰 판, loop의 label을 ㉠으로 가림)만 쓴다.
})(FIG);

/* ====================== 레슨 2 직접 탐구하기 ====================== */
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 레슨 전용 그림
// 이 레슨의 시범 6문항은 공용 그림(setup, linegraph, bargraph)과 문항의 table 칸만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 여기에 FIG.l2_이름 = p => svg(...) 꼴로 더한다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/11-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 묶음 1(번호 7~12)
// 이 묶음은 공용 그림(grid, setup, bargraph)과 문항의 table 칸만 쓴다. 새 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/12-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 묶음 2(번호 13~18)
// 이 묶음은 공용 그림(setup)과 문항의 table 칸만 쓴다. 새 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/13-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 묶음 3(번호 19~24)
// 새 그림은 l2_bars3 하나다(번호 19의 그림 보기). 나머지는 공용 그림(linegraph)과 문항의 table 칸을 쓴다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  K.addDefs('<linearGradient id="g-l2-bar3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c6d6"/><stop offset="1" stop-color="#93a4b9"/></linearGradient>');

  // FIG.l2_bars3: 그림 보기용 작은 막대그래프(170 × 170).
  // 공용 bargraph의 작은 판은 세 자리 눈금 숫자가 왼쪽으로 넘쳐서, 왼쪽 여백을 넓히고 눈금마다 숫자를 적게 따로 그렸다.
  // 인자
  //   cats   항목 이름 2~3개(4자 이하). 기본 '(가)', '(나)', '(다)'
  //   values 항목의 값(0 이상). 막대의 높이는 값에 비례한다
  //   yLabel 세로축 이름과 단위(10자 이하). 기본 '값'
  //   yMax   세로축의 끝 값. 기본 40
  //   yStep  눈금 간격(눈금은 6칸 이하, 눈금선마다 숫자를 적는다). 기본 10
  // 세로축은 0에서 시작한다. 막대 위에 값을 적지 않고 막대의 색은 모두 같다.
  FIG.l2_bars3 = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const esc = t => String(t).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
    const W = 170, H = 170, x0 = 38, xR = 160, yT = 30, y0 = 138;
    let cats = (Array.isArray(p.cats) ? p.cats : []).filter(c => typeof c === 'string' && c).slice(0, 3).map(esc);
    if (cats.length < 2) cats = ['(가)', '(나)', '(다)'];
    const vals = Array.isArray(p.values) ? p.values : [];
    const values = cats.map((_, i) => Math.max(0, num(vals[i], 0)));
    let yMax = num(p.yMax, 40); if (!(yMax > 0)) yMax = 40;
    let yStep = num(p.yStep, 10); if (!(yStep > 0) || yMax / yStep > 6) yStep = yMax / 4;
    const vm = Math.max(...values); if (vm > yMax) yMax = Math.ceil(vm / yStep - 1e-9) * yStep;
    const yl = typeof p.yLabel === 'string' && p.yLabel ? esc(p.yLabel) : '값';
    const sy = v => y0 - v / yMax * (y0 - yT), slot = (xR - x0) / cats.length;
    const ln = (x1, y1, x2, y2, c, w) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    let s = '';
    // 눈금선과 눈금 숫자
    for (let i = 0; i * yStep <= yMax + 1e-9 && i < 8; i++) {
      const v = i * yStep, y = sy(v);
      if (i) s += ln(x0, y, xR, y, '#c5ccd6', 1);
      s += T(x0 - 6, y, String(+v.toFixed(4)), { size: 14, anchor: 'end' });
    }
    // 막대와 항목 이름
    cats.forEach((c, i) => {
      const cx = x0 + slot * (i + 0.5), v = Math.min(values[i], yMax), bw = slot / 2;
      if (v > 0) s += `<rect x="${r2(cx - bw / 2)}" y="${r2(sy(v))}" width="${r2(bw)}" height="${r2(y0 - sy(v))}" fill="url(#g-l2-bar3)" stroke="${INK}" stroke-width="2"/>`;
      s += T(cx, y0 + 13, c, { size: 14 });
    });
    // 축과 축 이름
    s += ln(x0, y0, xR + 4, y0, INK, 2) + ln(x0, y0, x0, yT - 4, INK, 2);
    s += T(4, 11, yl, { size: 14, anchor: 'start' });
    return svg(W, H, s, '그래프');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/14-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 묶음 4(번호 25~30)
// 이 묶음은 공용 그림(linegraph)과 문항의 table 칸만 쓴다. 새 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/15-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 2 직접 탐구하기 · 묶음 5(번호 31~36)
// 이 묶음은 묶음 3에서 만든 그림(l2_bars3, 번호 32의 그림 보기)과 문항의 table 칸만 쓴다. 새 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

/* ====================== 레슨 3 과학과 인류 문명 ====================== */
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 3 과학과 인류 문명 · 레슨 전용 그림
// 이 레슨의 시범 6문항은 공용 그림(chain, cards)과 문항의 table 칸만 쓴다. 레슨 전용 그림은 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 여기에 FIG.l3_이름 = p => svg(...) 꼴로 보탠다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/11-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 3 과학과 인류 문명 · 묶음 1(번호 7~12)의 레슨 전용 그림
// 이 묶음은 공용 그림(cards, chain의 작은 판)과 문항의 table 칸만 쓴다. 새 그림이 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/12-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 3 과학과 인류 문명 · 묶음 2(번호 13~18)의 레슨 전용 그림
// 이 묶음은 문항의 table 칸만 쓴다. 새 그림이 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/13-write.js ═════
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 3 과학과 인류 문명 · 묶음 3(번호 19~24)의 레슨 전용 그림
// 이 묶음은 문항의 table 칸만 쓴다. 새 그림이 없어서 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

/* ====================== 레슨 4 첨단 과학기술 ====================== */
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 4 전용 그림
//   FIG.l4_arview  스마트폰 화면 한 장(160 × 200). virtual('arrow' 또는 없음), real('sign' | 'car' 또는 없음), split(참이면 위 칸에 길, 아래 칸에 가상의 이미지를 따로 둔다)
// 약속: 실선은 실제로 있는 것, 점선은 가상의 이미지다. 글자는 넣지 않는다. 색은 모든 장이 같다(색에 뜻이 없다).
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  const seg = (x1, y1, x2, y2, w, c) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 1.8}" stroke-linecap="round"/>`;
  const rc = (x, y, w, h, fill, sw, r) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r || 0}" fill="${fill}" stroke="${INK}" stroke-width="${sw == null ? 1.6 : sw}"/>`;
  // 길가의 건물(창 넷)
  const bld = (x, y, w, h) => {
    let s = rc(x, y, w, h, '#eef2f7');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) s += rc(x + w * (0.17 + c * 0.42), y + h * (0.16 + r * 0.42), w * 0.24, h * 0.24, '#ffffff', 1.1);
    return s;
  };
  // 카메라에 찍힌 실제 길(칸 x, y, w, h 안에 맞춰 그린다). 지평선은 칸 높이의 0.38, 길은 가운데로 좁아진다.
  function scene(x, y, w, h) {
    const X = u => x + u * w, Y = v => y + v * h, hz = 0.38;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7fafd"/>`;
    s += `<rect x="${x}" y="${r2(Y(hz))}" width="${w}" height="${r2(h * (1 - hz))}" fill="#ece8df"/>`;
    s += bld(X(0.05), Y(0.1), w * 0.25, h * (hz - 0.1)) + bld(X(0.7), Y(0.18), w * 0.25, h * (hz - 0.18));
    s += seg(X(0), Y(hz), X(1), Y(hz), 1.8);
    s += poly([[X(0.08), Y(1)], [X(0.43), Y(hz)], [X(0.57), Y(hz)], [X(0.92), Y(1)]], '#dfe3e8', { sw: 1.8 });
    return s;
  }
  // 실제 자동차(뒤에서 본 모습). 원점은 바닥 가운데.
  const carPart = (cx, by, k) => `<g transform="translate(${r2(cx)} ${r2(by)}) scale(${r2(k)})">` +
    poly([[-12, -24], [-8, -36], [8, -36], [12, -24]], '#ffffff', { sw: 1.6 }) + rc(-17, -24, 34, 20, '#eef2f7', 1.6, 4) +
    rc(-14, -19, 6, 4, '#d3dbe6', 1.1, 1) + rc(8, -19, 6, 4, '#d3dbe6', 1.1, 1) + rc(-15, -5, 7, 6, INK, 1, 1.5) + rc(8, -5, 7, 6, INK, 1, 1.5) + '</g>';
  // 실제 표지판(화살표가 그려진 판). 원점은 기둥의 바닥.
  const signPart = (px, by, k) => `<g transform="translate(${r2(px)} ${r2(by)}) scale(${r2(k)})">` +
    seg(0, 0, 0, -30, 2.4) + rc(-13, -48, 26, 18, '#ffffff', 1.6, 3) + arrow(0, -33.5, 0, -45, { w: 2, head: 6 }) + '</g>';
  // 가상의 화살표(점선, 채움 없음). cx: 가운데 x, ty: 촉 끝의 y. 높이 62.
  const vArrow = (cx, ty) => {
    const pts = [[0, 0], [14, 22], [6, 22], [8, 62], [-8, 62], [-6, 22], [-14, 22]].map(q => r2(cx + q[0]) + ',' + r2(ty + q[1])).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-dasharray="5 3.5" stroke-linejoin="round"/>`;
  };
  FIG.l4_arview = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const virtual = p.virtual === 'arrow', real = p.real === 'sign' || p.real === 'car' ? p.real : '', split = !!p.split;
    const W = 160, H = 200, sx = 30, sy = 18, sw = 100, sh = 160;
    let s = box(22, 4, 116, 192, { fill: '#dfe5ec', r: 14 }) + seg(68, 11, 92, 11, 2.4, SUB) + `<circle cx="80" cy="187" r="3.5" fill="#ffffff" stroke="${INK}" stroke-width="1.4"/>`;
    const h1 = split ? sh / 2 : sh, k = Math.min(sw / 100, h1 / 130, 1);
    s += scene(sx, sy, sw, h1);
    if (real === 'car') s += carPart(sx + sw * 0.5, sy + h1 * 0.87, k);
    if (real === 'sign') s += signPart(sx + sw * 0.84, sy + h1 * 0.72, k);
    if (split) {
      s += `<rect x="${sx}" y="${sy + h1}" width="${sw}" height="${sh - h1}" fill="#ffffff"/>`;
      if (virtual) s += vArrow(sx + sw / 2, sy + h1 + (sh - h1 - 62) / 2);
      s += seg(sx, sy + h1, sx + sw, sy + h1, 2);
    } else if (virtual) s += vArrow(sx + sw / 2, sy + sh * 0.51);
    s += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    return svg(W, H, s, '스마트폰 화면 그림');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // FIG.l4_link  스마트폰과 두 장치의 연결 그림 한 장(170 × 170). 위에 스마트폰, 아래 왼쪽에 전등, 아래 오른쪽에 화분 물 주는 장치를 둔다.
  //   wl    무선 통신으로 연결된 짝의 배열(점선 호로 그린다). 짝 이름은 'phone-lamp', 'phone-water', 'lamp-water'
  //   wire  전선으로 이어진 짝의 배열(실선 호로 그린다). 짝 이름은 같다. 같은 짝이 wl에도 있으면 점선만 그린다.
  //   names 거짓이면 이름표(스마트폰, 전등, 물 주는 장치)를 그리지 않는다(기본 참)
  // 약속: 세 기기의 자리, 크기, 색은 인자와 상관없이 같다. 연결은 선의 모양(점선, 실선)으로만 가른다. 색에 뜻이 없다.
  FIG.l4_link = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    // 호의 시작점, 조절점, 끝점
    const CURVE = {
      'phone-lamp': [[79, 49], [42, 52], [38, 83]],
      'phone-water': [[91, 49], [118, 52], [119, 89]],
      'lamp-water': [[56, 101], [75, 80], [94, 112]],
    };
    const list = v => (Array.isArray(v) ? v : []).filter(k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(CURVE, k));
    const wl = list(p.wl), wire = list(p.wire).filter(k => !wl.includes(k));
    const rc = (x, y, w, h, fill, sw, r) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r || 0}" fill="${fill}" stroke="${INK}" stroke-width="${sw == null ? 1.8 : sw}"/>`;
    const seg = (x1, y1, x2, y2, w, c) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"/>`;
    const pth = (d, fill, sw) => `<path d="${d}" fill="${fill || 'none'}" stroke="${INK}" stroke-width="${sw || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const dot = q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="${INK}"/>`;
    const link = (k, dashed) => {
      const c = CURVE[k];
      return `<path d="M${c[0][0]},${c[0][1]} Q${c[1][0]},${c[1][1]} ${c[2][0]},${c[2][1]}" fill="none" stroke="${INK}" stroke-width="${dashed ? 2.2 : 2.6}"${dashed ? ' stroke-dasharray="6 5"' : ''}/>` + dot(c[0]) + dot(c[2]);
    };
    let s = '';
    // 바닥 선
    s += seg(8, 141, 162, 141, 2);
    // 스마트폰
    s += box(72, 6, 26, 42, { fill: '#dfe5ec', r: 5 }) + rc(76, 11, 18, 26, '#ffffff', 1.4, 1.5) + `<circle cx="85" cy="43" r="1.8" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>`;
    // 전등(받침대 위의 전구)
    s += rc(26, 134, 24, 7, 'url(#g-metal)', 1.8, 2) + seg(38, 124, 38, 134, 2.4);
    s += `<circle cx="38" cy="103" r="14" fill="#fbfcfe" stroke="${INK}" stroke-width="2"/>`;
    s += rc(32, 115, 12, 9, '#d3dbe6', 1.8, 2) + pth('M33,107 l3,-8 l2,6 l2,-6 l3,8', 'none', 1.4);
    // 화분 물 주는 장치(물통, 관, 화분)
    s += rc(98, 108, 20, 33, '#f7fafd', 2, 3) + `<rect x="99.5" y="122" width="17" height="17.5" rx="2" fill="#cfe3f1"/>` + seg(99.5, 122, 116.5, 122, 1.4, SUB);
    s += pth('M108,108 V99 Q108,95 112,95 H126 Q130,95 130,99 V102', 'none', 2);
    s += `<circle cx="130" cy="107" r="1.6" fill="${SUB}"/><circle cx="130" cy="112" r="1.6" fill="${SUB}"/>`;
    s += seg(142, 116, 142, 100, 1.8) + pth('M142,108 q9,-1 10,-10 q-9,1 -10,10Z', '#eef2f7', 1.6) + pth('M142,104 q-6,-1 -7,-7 q6,0 7,7Z', '#eef2f7', 1.6);
    s += rc(122, 116, 34, 5, '#d3dbe6', 1.8, 2) + poly([[125, 121], [153, 121], [149, 141], [129, 141]], '#eef2f7', { sw: 1.8 });
    // 연결(전선은 실선, 무선 통신은 점선)
    wire.forEach(k => { s += link(k, false); });
    wl.forEach(k => { s += link(k, true); });
    // 이름표
    if (p.names !== false) {
      s += T(103, 22, '스마트폰', { size: 14, anchor: 'start' });
      s += T(38, 157, '전등', { size: 14 });
      s += T(126, 157, '물 주는 장치', { size: 14 });
    }
    return svg(170, 170, s, '기기 연결 그림');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
})(FIG);

/* ====================== 레슨 5 지속가능한 삶 ====================== */
// 중1 Ⅰ 과학과 인류의 지속가능한 삶 · 레슨 5 지속가능한 삶 · 레슨 전용 그림
// 시범 6문항은 공용 그림(town)과 문항의 table 칸만 쓴다. 레슨 전용 그림은 없어 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 레슨 전용 그림이 필요해지면 FIG.l5_이름 = p => { ...; return svg(W, H, s, '그림 설명'); }; 꼴로 여기에 더한다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 1(번호 7~12)은 공용 그림(cards)만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 13~18)는 공용 그림(chain, town, cards)만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 3(번호 19~24)은 공용 그림(cards, town)만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 4(번호 25~30)는 공용 그림(chain, town, grid)만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/15-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 5(번호 31~36)는 공용 그림(town)과 문항의 table 칸만 쓴다. 새 레슨 전용 그림은 없다.
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u1Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u1OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u1Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
