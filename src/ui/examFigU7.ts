// @ts-nocheck
// 중1 Ⅶ 태양계 단원 종합 평가(v3, 2026-12) 그림. 사진 열두 문항을 빼면 전부 코드로 그린 SVG이고, 기호, 궤도 위의 자리, 별의 자취, 위상, 그림자는 인자로 받는다.
// 캔버스는 폭 380 이하로 잡아, 폰의 그림 칸(.q-figure-art, 높이 220 제한)과 넓은 화면의 왼쪽 칸에 한 벌로 쓴다.
// 앞부분은 바탕 부품(FIG.kit), 그다음 여러 레슨이 함께 쓰는 그림(FIG.orbit, zodiac, sun, eclipse, phase, polar, sky, disc 등),
// NASA 사진 틀(FIG.photo: 사진을 SVG <image>로 넣고 기호를 얹는다), 뒷부분은 레슨별 그림(FIG.l1_… ~ FIG.l6_…)이다.
// 사진은 public/exam/u7/nasa/에 있고 출처는 public/photos/CREDITS.md의 「시험 u7 v3」 절이다(문항 안에는 출처 글자를 넣지 않는다).
// 타입 검사를 끈 까닭: 판정용 페이지에서 쓰던 자바스크립트 그림 코드를 그대로 옮겨 왔다. 바깥에 내놓는 함수 셋만 타입을 단다.
// 출처: 리포 밖 output/exam-pilot/g1u7(출제 지침과 판정 페이지). 옮긴 뒤에는 이 파일이 정본이다.
const PHOTO_BASE = ((import.meta as unknown as { env: { BASE_URL: string } }).env?.BASE_URL || "/") + "exam/u7/nasa/";
// 문항이 쓰는 사진(이름: 가로, 세로, 화면 낭독용 설명, 주소). 설명은 답이 드러나지 않게 쓴다.
const PHOTO_DATA = {
  ecl_full: { w: 400, h: 400, alt: "달 사진", uri: PHOTO_BASE + "ecl_full.jpg" },
  ecl_partial: { w: 400, h: 400, alt: "달 사진", uri: PHOTO_BASE + "ecl_partial.jpg" },
  ecl_total: { w: 400, h: 400, alt: "달 사진", uri: PHOTO_BASE + "ecl_total.jpg" },
  moon_crescentL: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_crescentL.jpg" },
  moon_crescentR: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_crescentR.jpg" },
  moon_full: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_full.jpg" },
  moon_gibbousL: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_gibbousL.jpg" },
  moon_halfL: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_halfL.jpg" },
  moon_halfR: { w: 400, h: 400, alt: "달의 모습", uri: PHOTO_BASE + "moon_halfR.jpg" },
  saturn: { w: 480, h: 251, alt: "행성 사진", uri: PHOTO_BASE + "saturn.jpg" },
  sun_partial: { w: 400, h: 400, alt: "태양 사진", uri: PHOTO_BASE + "sun_partial.jpg" },
  sun_total: { w: 400, h: 400, alt: "태양 사진", uri: PHOTO_BASE + "sun_total.jpg" },
};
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
// 중1 Ⅶ 태양계 · 여러 레슨이 함께 쓰는 그림. FIG.이름 = p => svg문자열 꼴이다(이름에 lN_를 붙이지 않는다).
// 쓰는 법과 조심할 것은 figs/COMMON.md, 견본 인자는 tools/common-samples.json, 모음판은 node tools/commonsheet.cjs.
// 모든 인자에는 기본값이 있다(FIG.이름({})도 그려진다). 인자가 이상하면 기본값이나 가장 가까운 값으로 그린다.
//
//   FIG.orbit    달의 공전 궤도(위에서 본 그림)     FIG.phase   지구에서 본 달의 모양        FIG.disc    일식과 월식 때 보이는 모습
//   FIG.eclipse  태양, 지구, 달과 그림자의 배치     FIG.zodiac  지구의 공전 궤도와 황도 12궁  FIG.sky     별이 움직인 자취
//   FIG.polar    북쪽 하늘에서 도는 별              FIG.sun     태양의 표면과 대기           FIG.parts   조립용 부품
//
// 각도의 약속: 모두 "기준 방향에서 시계 반대 방향으로 잰 도"다. 화면에서는 x = cx + r·cos θ, y = cy − r·sin θ.
// 그림의 약속: 위에서 내려다본 평면 도해나 정면 도해만 그린다. 그림 속 글자는 인자로 준 글만 찍힌다(답이 되는 이름을 기본값으로 적지 않는다).
// 밤하늘이 바탕인 그림(phase, disc, sky, polar, sun)은 짙은 남색 둥근 네모를 깔고 흰 글자(짙은 테두리)를 쓴다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, caption, badge } = K;

  K.addDefs('<radialGradient id="g-c7-sun" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#fff4b8"/><stop offset=".55" stop-color="#ffc93c"/><stop offset="1" stop-color="#f6941c"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c7-sunbig" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#ffe680"/><stop offset=".84" stop-color="#ffc533"/><stop offset="1" stop-color="#f6941c"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c7-earth" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#9ad7ff"/><stop offset=".6" stop-color="#3b8de6"/><stop offset="1" stop-color="#1f62bd"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c7-moon" cx=".4" cy=".36" r=".8"><stop offset="0" stop-color="#f6f7f9"/><stop offset="1" stop-color="#aeb6c4"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c7-redmoon" cx=".42" cy=".38" r=".8"><stop offset="0" stop-color="#c65a3c"/><stop offset="1" stop-color="#7a2414"/></radialGradient>');
  K.addDefs('<linearGradient id="g-c7-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1736"/><stop offset="1" stop-color="#1c2d60"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c7-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1431"/><stop offset=".7" stop-color="#1b2c5e"/><stop offset="1" stop-color="#31508f"/></linearGradient>');
  K.addDefs('<linearGradient id="g-c7-photo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbb034"/><stop offset="1" stop-color="#ffd65e"/></linearGradient>');
  K.addDefs('<radialGradient id="g-c7-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".45" stop-color="#fff3b0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>');
  // 검은 원이나 광구 바깥으로 퍼지는 흰빛. 숫자는 빛이 시작하는 자리(원 반지름에 대한 비)다.
  K.addDefs('<radialGradient id="g-c7-cor75" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#fff" stop-opacity=".7"/><stop offset=".82" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');
  K.addDefs('<radialGradient id="g-c7-cor50" cx=".5" cy=".5" r=".5"><stop offset=".46" stop-color="#fff" stop-opacity=".75"/><stop offset=".64" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');

  // ───────────────────────── 작은 도구 ─────────────────────────
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const obj = v => (isObj(v) ? v : {});
  const arr = v => (Array.isArray(v) ? v : []);
  const pick = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);
  // 그림에 쓸 글자: 글자열과 유한한 수만 받는다(그 밖의 값은 빈 글자)
  const esc = s => (typeof s === 'string' ? s : typeof s === 'number' && isFinite(s) ? String(s) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim();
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
  const D2R = Math.PI / 180;
  const pol = (cx, cy, r, deg) => [cx + r * Math.cos(deg * D2R), cy - r * Math.sin(deg * D2R)];
  const mod360 = a => ((a % 360) + 360) % 360;
  const angDist = (a, b) => { const d = Math.abs(mod360(a) - mod360(b)); return d > 180 ? 360 - d : d; };
  const pp = pts => pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' ');
  const circ = (x, y, r, o = {}) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(Math.max(0, r))}" fill="${o.fill || 'none'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"`}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(Math.max(0, w))}" height="${r2(Math.max(0, h))}"${o.r ? ` rx="${r2(o.r)}"` : ''} fill="${o.fill || 'none'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}"`}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const seg = (x1, y1, x2, y2, c, w, dash, op) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${op != null ? ` opacity="${op}"` : ''}/>`;
  const path = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}"${o.stroke === 'none' ? '' : ` stroke="${o.stroke || INK}" stroke-width="${o.sw == null ? 2 : o.sw}" stroke-linejoin="round" stroke-linecap="${o.cap || 'round'}"`}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const pg = (pts, fill, o = {}) => `<polygon points="${pp(pts)}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1.5}" stroke-linejoin="round"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  const pl = (pts, c, w, o = {}) => `<polyline points="${pp(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
  // 점들을 부드럽게 도는 닫힌 곡선
  const blob = pts => {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m = mid(pts[n - 1], pts[0]);
    let d = `M${r2(m[0])},${r2(m[1])}`;
    for (let i = 0; i < n; i++) { const c = pts[i], e = mid(c, pts[(i + 1) % n]); d += ` Q${r2(c[0])},${r2(c[1])} ${r2(e[0])},${r2(e[1])}`; }
    return d + 'Z';
  };
  // 어두운 바탕 위의 글자(흰 글자에 짙은 테두리)
  const TD = (x, y, s, o = {}) => `<text x="${r2(x)}" y="${r2(y)}" font-size="${o.size || 15}" font-weight="${o.weight || 700}" fill="${o.fill || '#fff'}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" stroke="${o.halo || '#0c1533'}" stroke-width="${o.haloW || 3.5}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
  // 기호: 한 글자는 동그란 딱지, 이미 동그라미 안에 든 글자(㉠, ①)와 긴 글은 글자 그대로
  const ringed = t => /^[①-⑳㉠-㉻]$/.test(t);
  const single = t => [...t].length === 1 && !ringed(t);
  const mark = (x, y, t) => (ringed(t) ? T(x, y, t, { size: 18, weight: 700 }) : single(t) ? badge(x, y, t, { r: 10 }) : T(x, y, t, { size: 14, weight: 700 }));
  const markW = t => (single(t) || ringed(t) ? 20 : tw(t, 14));
  const markExt = (t, dx, dy) => (single(t) || ringed(t) ? 10 : Math.abs(dx) * tw(t, 14) / 2 + Math.abs(dy) * 8);
  // 점 (px, py)에서 (dx, dy) 방향으로 gap만큼 띄워 기호를 놓는다
  const markOut = (px, py, dx, dy, gap, t) => { const e = gap + markExt(t, dx, dy); return mark(px + dx * e, py + dy * e, t); };
  // 어두운 바탕용 기호: 한 글자는 딱지, 긴 글은 흰 알약 꼴 이름표
  const pillW = t => tw(t, 14) + 14;
  const pill = (x, y, t) => rect(x - pillW(t) / 2, y - 10, pillW(t), 20, { r: 10, fill: '#fff', sw: 1.6 }) + T(x, y + 0.5, t, { size: 14, weight: 700, halo: false });
  const markD = (x, y, t, light) => (single(t) ? badge(x, y, t, { r: 10 }) : ringed(t) ? circ(x, y, 9.6, { fill: '#fff', stroke: 'none' }) + T(x, y, t, { size: 18, weight: 700, halo: false }) : pill(x, y, t));
  const markDW = t => (single(t) || ringed(t) ? 20 : pillW(t));
  // 점들을 잇는 선 끝에 화살촉을 단다(굽은 화살표). o: color, w, head, op
  function polyArrow(pts, o = {}) {
    const c = o.color || INK, w = o.w || 2.2, h = o.head || (w * 3 + 3.5), n = pts.length;
    if (n < 2) return '';
    const tip = pts[n - 1];
    let i = n - 1, acc = 0, base = pts[0];
    while (i > 0) {
      const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + L >= h) { const t = (h - acc) / (L || 1); base = [pts[i][0] + (pts[i - 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i - 1][1] - pts[i][1]) * t]; break; }
      acc += L; i--;
    }
    const body = pts.slice(0, i).concat([base]);
    let ux = tip[0] - base[0], uy = tip[1] - base[1]; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    const nx = -uy * h * 0.5, ny = ux * h * 0.5, op = o.op != null ? ` opacity="${o.op}"` : '';
    return (body.length >= 2 ? pl(body.concat([[base[0] + ux, base[1] + uy]]), c, w, { op: o.op }) : '') +
      `<polygon points="${pp([tip, [base[0] + nx, base[1] + ny], [base[0] - nx, base[1] - ny]])}" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"${op}/>`;
  }
  const arcPts = (cx, cy, r, a0, a1, step) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (step || 3))), out = []; for (let i = 0; i <= n; i++) out.push(pol(cx, cy, r, a0 + (a1 - a0) * i / n)); return out; };
  // 원을 따라 a0에서 a1까지 굽은 화살표(a1이 크면 시계 반대 방향)
  const arcArrow = (cx, cy, r, a0, a1, o) => polyArrow(arcPts(cx, cy, r, a0, a1), o);
  // (ux, uy) 쪽 절반의 반원(화면 좌표의 단위 벡터)
  const halfDisc = (x, y, r, ux, uy, fill, op) => {
    const nx = -uy, ny = ux;
    return `<path d="M${r2(x + r * nx)},${r2(y + r * ny)} A${r2(r)},${r2(r)} 0 0 0 ${r2(x + r * ux)},${r2(y + r * uy)} A${r2(r)},${r2(r)} 0 0 0 ${r2(x - r * nx)},${r2(y - r * ny)} Z" fill="${fill}"${op != null ? ` opacity="${op}"` : ''}/>`;
  };
  // 중심 O, 반지름 r인 원 위에서 P2까지 가는 호(Q를 지나는 쪽). path의 A 명령 조각을 돌려준다.
  const arcTo = (O, r, P1, P2, Q) => {
    const cross = (P1[0] - O[0]) * (Q[1] - O[1]) - (P1[1] - O[1]) * (Q[0] - O[0]);
    const M = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], large = (Q[0] - M[0]) * (O[0] - M[0]) + (Q[1] - M[1]) * (O[1] - M[1]) > 0 ? 1 : 0;
    return `A${r2(r)},${r2(r)} 0 ${large} ${cross > 0 ? 1 : 0} ${r2(P2[0])},${r2(P2[1])}`;
  };
  // 두 원(A: 중심 Oa 반지름 ra, B: 중심 Ob 반지름 rb)이 겹친 곳의 윤곽. 겹치지 않으면 빈 글자.
  const lens = (Oa, ra, Ob, rb) => {
    const dx = Ob[0] - Oa[0], dy = Ob[1] - Oa[1], d = Math.hypot(dx, dy);
    if (!(d > Math.abs(ra - rb) + 1e-6 && d < ra + rb - 1e-6)) return '';
    const ux = dx / d, uy = dy / d, a = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - a * a));
    const P1 = [Oa[0] + a * ux - h * uy, Oa[1] + a * uy + h * ux], P2 = [Oa[0] + a * ux + h * uy, Oa[1] + a * uy - h * ux];
    return `M${r2(P1[0])},${r2(P1[1])} ${arcTo(Oa, ra, P1, P2, [Oa[0] + ra * ux, Oa[1] + ra * uy])} ${arcTo(Ob, rb, P2, P1, [Ob[0] - rb * ux, Ob[1] - rb * uy])} Z`;
  };

  // ═════════════════════════ 천체 부품 ═════════════════════════
  const REV = '#2f6fd0', SUNRAY = '#f08c00'; // 공전 방향 화살표, 햇빛 화살표
  const MOON_LIT = '#f7f2dc', MOON_DARK = '#3a4050';
  const LAND = [
    [[-0.62, -0.38], [-0.30, -0.66], [0.02, -0.50], [-0.05, -0.22], [-0.22, -0.02], [-0.48, 0.02], [-0.70, -0.15]],
    [[0.30, -0.30], [0.62, -0.22], [0.70, 0.10], [0.50, 0.38], [0.28, 0.22], [0.36, -0.02]],
    [[-0.30, 0.30], [-0.02, 0.24], [0.10, 0.50], [-0.10, 0.72], [-0.38, 0.58]],
  ];
  // 지구: 파란 바탕에 초록 땅 조각. o.night: [ux, uy] 쪽 절반(밤인 쪽)을 어둡게 칠한다
  function earthBall(x, y, r, o = {}) {
    let s = circ(x, y, r, { fill: 'url(#g-c7-earth)', stroke: 'none' });
    for (const L of LAND) s += `<path d="${blob(L.map(q => [x + q[0] * r, y + q[1] * r]))}" fill="#5bb86f"/>`;
    if (o.night) s += halfDisc(x, y, r, o.night[0], o.night[1], '#0b1330', 0.58);
    return s + circ(x, y, r, { sw: o.sw || (r < 12 ? 1.6 : 2) });
  }
  // 태양: 노란 주황 원
  const sunBall = (x, y, r, o = {}) => (o.glow ? circ(x, y, r * 1.45, { fill: 'url(#g-c7-glow)', stroke: 'none' }) : '') + circ(x, y, r, { fill: 'url(#g-c7-sun)', sw: o.sw == null ? 2 : o.sw, stroke: o.stroke });
  // 궤도 그림의 달: (ux, uy)가 태양 쪽. lit이 false면 고른 회색 원
  function orbitMoon(x, y, r, ux, uy, lit) {
    if (lit === false) return circ(x, y, r, { fill: 'url(#g-c7-moon)', sw: 1.8 });
    return circ(x, y, r, { fill: '#4a5368', stroke: 'none' }) + halfDisc(x, y, r, ux, uy, '#fff3c4') + circ(x, y, r, { sw: 1.8 });
  }
  // 달 표면의 얼룩(모든 달에 같은 자리)
  const MARIA = [[-0.30, -0.30, 0.24, 0.17, -20], [0.20, -0.02, 0.17, 0.14, 15], [-0.12, 0.36, 0.20, 0.13, 8]];
  const maria = (x, y, R, op) => MARIA.map(m => `<ellipse cx="${r2(x + m[0] * R)}" cy="${r2(y + m[1] * R)}" rx="${r2(m[2] * R)}" ry="${r2(m[3] * R)}" transform="rotate(${m[4]} ${r2(x + m[0] * R)} ${r2(y + m[1] * R)})" fill="#1d2540" opacity="${op || 0.13}"/>`).join('');
  // 지구에서 본 달: lit(밝은 부분의 비율 0~1), side(밝은 쪽). 밝은 부분의 경계는 가로 반지름 R·|1 − 2·lit|인 반타원이다.
  function moonDisc(x, y, R, lit, side) {
    lit = clamp(num(lit, 0.5), 0, 1);
    let s = circ(x, y, R, { fill: MOON_DARK, stroke: 'none' });
    const k = 1 - 2 * lit, rx = Math.abs(k) * R, right = side !== 'left';
    if (lit >= 0.999) s += circ(x, y, R, { fill: MOON_LIT, stroke: 'none' });
    else if (lit > 0.001) {
      let d = `M${r2(x)},${r2(y - R)} A${r2(R)},${r2(R)} 0 0 ${right ? 1 : 0} ${r2(x)},${r2(y + R)} `;
      if (rx < 0.3) d += 'Z';
      else d += `A${r2(rx)},${r2(R)} 0 0 ${(k > 0) === right ? 0 : 1} ${r2(x)},${r2(y - R)} Z`;
      s += `<path d="${d}" fill="${MOON_LIT}"/>`;
    }
    s += maria(x, y, R);
    return s + (lit <= 0.001 ? circ(x, y, R, { stroke: '#b4bdd6', sw: 1.3, dash: '3 3.5' }) : circ(x, y, R, { stroke: '#7f8aa8', sw: 1 }));
  }
  const PHASES = { new: [0, 'right'], crescentR: [0.22, 'right'], halfR: [0.5, 'right'], gibbousR: [0.8, 'right'], full: [1, 'right'], gibbousL: [0.8, 'left'], halfL: [0.5, 'left'], crescentL: [0.22, 'left'] };
  const phaseOf = q => {
    q = obj(q);
    if (typeof q.kind === 'string' && PHASES.hasOwnProperty(q.kind)) return { lit: PHASES[q.kind][0], side: PHASES[q.kind][1] };
    return { lit: clamp(num(q.lit, 0.5), 0, 1), side: pick(q.side, ['right', 'left'], 'right') };
  };
  // 다섯 갈래 별
  const star5 = (x, y, R, o = {}) => {
    const pts = []; for (let i = 0; i < 10; i++) pts.push(pol(x, y, i % 2 ? R * 0.46 : R, 90 + i * 36));
    return `<polygon points="${pp(pts)}" fill="${o.fill || '#ffe58a'}" stroke="${o.stroke || '#ffe58a'}" stroke-width="${o.sw || 1.2}" stroke-linejoin="round"/>`;
  };
  // 밤하늘 바탕(짙은 남색 둥근 네모)
  const night = (x, y, w, h, o = {}) => rect(x, y, w, h, { r: o.r == null ? 12 : o.r, fill: o.sky ? 'url(#g-c7-sky)' : 'url(#g-c7-night)', stroke: 'none' });
  // 바탕의 작은 별(씨앗 고정). avoid: [{x, y, r}] 자리를 피한다
  function tinyStars(x, y, w, h, n, seed, avoid) {
    const rnd = rng(seed); let s = '', placed = 0;
    for (let t = 0; t < n * 12 && placed < n; t++) {
      const sx = x + 6 + (w - 12) * rnd(), sy = y + 6 + (h - 12) * rnd(), rr = 0.7 + 0.7 * rnd();
      if (arr(avoid).some(a => Math.hypot(sx - a.x, sy - a.y) < a.r)) continue;
      s += `<circle cx="${r2(sx)}" cy="${r2(sy)}" r="${r2(rr)}" fill="#dfe6ff" opacity="${r2(0.35 + 0.4 * rnd())}"/>`; placed++;
    }
    return s;
  }
  // 판 아래쪽의 땅(낮은 언덕과 나무의 검은 윤곽). 아래 모서리는 판과 같이 둥글다. gh: 땅의 높이
  function groundShape(x, y, w, h, gh, o = {}) {
    const yb = y + h, rr = o.r == null ? 12 : o.r, col = '#060a16';
    const hill = t => yb - gh * (0.76 + 0.16 * Math.sin(6.2832 * (t * 0.85 + 0.08)) + 0.07 * Math.sin(6.2832 * (2.1 * t + 0.3)));
    const pts = []; for (let i = 0; i <= 36; i++) pts.push([x + w * i / 36, hill(i / 36)]);
    let d = 'M' + pts.map(q => r2(q[0]) + ',' + r2(q[1])).join(' L');
    d += ` L${r2(x + w)},${r2(yb - rr)} A${rr},${rr} 0 0 1 ${r2(x + w - rr)},${r2(yb)} L${r2(x + rr)},${r2(yb)} A${rr},${rr} 0 0 1 ${r2(x)},${r2(yb - rr)} Z`;
    let s = `<path d="${d}" fill="${col}"/>`;
    if (o.trees !== false) {
      const k = clamp(gh / 22, 0.6, 1.1);
      const t1 = 0.13, x1 = x + w * t1, y1 = hill(t1) + 2; // 뾰족한 나무
      s += pg([[x1 - 6.5 * k, y1], [x1, y1 - 20 * k], [x1 + 6.5 * k, y1]], col) + pg([[x1 - 5 * k, y1 - 8 * k], [x1, y1 - 25 * k], [x1 + 5 * k, y1 - 8 * k]], col);
      const t2 = 0.88, x2 = x + w * t2, y2 = hill(t2) + 2; // 둥근 나무
      s += rect(x2 - 1.3 * k, y2 - 11 * k, 2.6 * k, 12 * k, { fill: col, stroke: 'none' }) + circ(x2, y2 - 15 * k, 7.5 * k, { fill: col, stroke: 'none' }) + circ(x2 - 5 * k, y2 - 11 * k, 4.5 * k, { fill: col, stroke: 'none' });
    }
    return s;
  }
  // 바깥으로 뻗는 빛줄기 한 갈래(꽃잎 꼴). 중심 (cx, cy), 밑동 반지름 R, 방향 deg, 길이 len, 밑동의 반폭(도)
  const petal = (cx, cy, R, deg, len, half, op) => {
    const b1 = pol(cx, cy, R - 1, deg - half), b2 = pol(cx, cy, R - 1, deg + half), tip = pol(cx, cy, R + len, deg);
    const c1 = pol(cx, cy, R + len * 0.5, deg - half * 0.7), c2 = pol(cx, cy, R + len * 0.5, deg + half * 0.7);
    return `<path d="M${r2(b1[0])},${r2(b1[1])} Q${r2(c1[0])},${r2(c1[1])} ${r2(tip[0])},${r2(tip[1])} Q${r2(c2[0])},${r2(c2[1])} ${r2(b2[0])},${r2(b2[1])} Z" fill="#fff" opacity="${op}"/>`;
  };
  // 가장자리에서 솟은 고리(홍염). 밑동 반지름 R, 가운데 방향 deg, 두 발 사이의 반각 half(도), 높이 hgt, 굵기 w
  const promLoop = (cx, cy, R, deg, half, hgt, w) => {
    const f1 = pol(cx, cy, R - 2, deg - half), f2 = pol(cx, cy, R - 2, deg + half), c1 = pol(cx, cy, R + hgt / 0.75, deg - half * 1.15), c2 = pol(cx, cy, R + hgt / 0.75, deg + half * 1.15);
    const d = `M${r2(f1[0])},${r2(f1[1])} C${r2(c1[0])},${r2(c1[1])} ${r2(c2[0])},${r2(c2[1])} ${r2(f2[0])},${r2(f2[1])}`;
    return path(d, { stroke: '#e23b2e', sw: w }) + path(d, { stroke: '#ff9a7a', sw: Math.max(1, w * 0.3) });
  };

  // ═════════════════════════ 1. 달의 공전 궤도 ═════════════════════════
  // ■ FIG.orbit(p) : 위에서 내려다본 달의 공전 궤도. 가운데 지구, 둥근 궤도, 궤도 위의 달, 한쪽에서 오는 햇빛.
  //   sun('right'|'left'|'top'|'bottom'), moons([{at, label}] at은 태양 쪽이 0, 시계 반대 방향), dir(true), lit(true),
  //   earthLabel('지구'), sunLabel('햇빛'), orbitLabel, w, h
  FIG.orbit = p => {
    p = obj(p);
    const sun = pick(p.sun, ['right', 'left', 'top', 'bottom'], 'right'), vert = sun === 'top' || sun === 'bottom';
    const W = Math.round(clamp(num(p.w, vert ? 300 : 340), 240, 380)), H = Math.round(clamp(num(p.h, vert ? 270 : 250), 200, 280));
    const phi0 = { right: 0, top: 90, left: 180, bottom: 270 }[sun], ux = Math.cos(phi0 * D2R), uy = -Math.sin(phi0 * D2R);
    const lit = p.lit !== false, dir = p.dir !== false;
    const src = Array.isArray(p.moons) ? p.moons.filter(isObj) : [{ at: 0, label: 'A' }, { at: 90, label: 'B' }, { at: 180, label: 'C' }, { at: 270, label: 'D' }];
    const moons = [];
    for (const m of src) {
      const at = num(m.at, NaN);
      if (!isFinite(at) || moons.length >= 8) continue;
      const a = mod360(at);
      if (moons.some(q => angDist(q.at, a) < 24)) continue; // 겹칠 만큼 가까운 달은 그리지 않는다
      moons.push({ at: a, label: esc(m.label) });
    }
    const rm = 12.5, rE = 19;
    const labW = Math.max(0, ...moons.map(m => (m.label ? markW(m.label) : 0)));
    const ext = rm + (labW ? labW + 3 : 2), AZ = vert ? 42 : 48; // ext: 궤도 바깥으로 필요한 여백, AZ: 햇빛 화살표의 자리
    const along = vert ? H : W, across = vert ? W : H;
    const R = clamp(Math.min((along - AZ - 2 * ext - 2) / 2, (across - 2 * ext - 2) / 2), 44, 85);
    const E = R + ext, pad = Math.max(1, (along - 2 * E - AZ) / 2), sgn = sun === 'right' || sun === 'bottom' ? 1 : -1;
    const cA = sgn > 0 ? pad + E : along - pad - E, cx = vert ? W / 2 : cA, cy = vert ? cA : H / 2;
    let s = circ(cx, cy, R, { stroke: '#8b95a7', sw: 1.4 });
    // 공전 방향 화살표: 달 사이가 가장 넓은 구간의 가운데, 궤도 바로 안쪽
    if (dir) {
      const as = moons.map(m => m.at).sort((a, b) => a - b);
      let g0 = 0, gap = 360;
      if (as.length) { gap = -1; as.forEach((a, i) => { const b = i + 1 < as.length ? as[i + 1] : as[0] + 360; if (b - a > gap + 1e-6) { gap = b - a; g0 = a; } }); }
      const mid = as.length ? g0 + gap / 2 : 45, span = clamp(gap - 18, 0, 44);
      if (span >= 16) s += arcArrow(cx, cy, R - rm - 6, phi0 + mid - span / 2, phi0 + mid + span / 2, { color: REV, w: 2.4 });
    }
    s += earthBall(cx, cy, rE);
    const el = p.earthLabel == null ? '지구' : esc(p.earthLabel);
    if (el) s += T(cx, cy + rE + 12, el, { size: 14 });
    // 달과 기호(기호는 지구에서 달을 지나 바깥으로 나간 자리)
    for (const m of moons) {
      const [x, y] = pol(cx, cy, R, phi0 + m.at), dx = (x - cx) / R, dy = (y - cy) / R;
      s += orbitMoon(x, y, rm, ux, uy, lit);
      if (m.label) s += markOut(x, y, dx, dy, rm + 1.5, m.label);
    }
    // 햇빛: 평행한 화살표 셋
    const a1 = cA + sgn * (E + AZ - 3), a2 = cA + sgn * (E + 8);
    for (const k of [-1, 0, 1]) s += vert ? arrow(cx + k * 26, a1, cx + k * 26, a2, { color: SUNRAY, w: 2.6, head: 10 }) : arrow(a1, cy + k * 26, a2, cy + k * 26, { color: SUNRAY, w: 2.6, head: 10 });
    const sl = p.sunLabel == null ? '햇빛' : esc(p.sunLabel);
    if (sl) s += vert ? T(cx + 26 + 11, (a1 + a2) / 2, sl, { size: 14, anchor: 'start' }) : T(clamp((a1 + a2) / 2, tw(sl, 14) / 2 + 2, W - tw(sl, 14) / 2 - 2), cy - 26 - 16, sl, { size: 14 });
    // 궤도 이름: 태양 반대쪽 구석에 적고 지시선으로 궤도에 잇는다
    const ol = esc(p.orbitLabel);
    if (ol) {
      const left = sun !== 'left', top = sun === 'bottom', wT = tw(ol, 14), base = left ? (top ? 135 : 225) : (top ? 45 : 315);
      let ang = base, bestGap = -1;
      for (const d of [0, 11, -11, 22, -22, 33, -33]) { // 달과 달의 기호를 피해 궤도에 닿을 자리를 고른다
        const g = Math.min(99, ...moons.map(m => angDist(phi0 + m.at, base + d)));
        if (g >= 21) { ang = base + d; break; }
        if (g > bestGap) { bestGap = g; ang = base + d; }
      }
      const [ox, oy] = pol(cx, cy, R, ang), tx = left ? 5 : W - 5, ty = top ? 11 : H - 11, ly = top ? ty + 9 : ty - 9;
      const sn = -Math.sin(ang * D2R), tt = Math.abs(sn) > 0.05 ? (ly - oy) / sn : 0, x0 = left ? tx : tx - wT;
      const lx = clamp(ox + tt * Math.cos(ang * D2R), x0 + 5, x0 + wT - 5);
      s += seg(lx, ly, ox, oy, SUB, 1.3) + circ(ox, oy, 2, { fill: SUB, stroke: 'none' }) + T(tx, ty, ol, { size: 14, anchor: left ? 'start' : 'end', weight: 500, fill: '#475467' });
    }
    return svg(W, H, s, '달의 궤도');
  };

  // ═════════════════════════ 2. 지구에서 본 달의 모양, 3. 일식과 월식 때 보이는 모습 ═════════════════════════
  // 밤하늘 판에 둥근 천체를 하나 또는 여럿 놓는다. phase와 disc가 함께 쓴다(크기가 서로 같다).
  function discSheet(list, small, draw, label, starsOn) {
    const n = list.length;
    if (n === 1) {
      const W = small ? 150 : 200, H = small ? 130 : 170, R = small ? 40 : 52, tag = esc(list[0].tag), ph = tag ? H - 24 : H;
      let s = night(0, 0, W, ph);
      if (starsOn) s += tinyStars(0, 0, W, ph, small ? 5 : 8, 11, [{ x: W / 2, y: ph / 2, r: R * 1.45 }]);
      s += draw(W / 2, ph / 2, R, list[0]);
      if (tag) s += caption(W / 2, H - 11, tag);
      return svg(W, H, s, label);
    }
    const R = n <= 3 ? 34 : n === 4 ? 32 : 28, cell = 2 * R + (n <= 3 ? 24 : n === 4 ? 20 : 16), W = n * cell + 8, ph = 2 * R + 26;
    const anyTag = list.some(q => esc(q.tag)), H = ph + (anyTag ? 24 : 0);
    let s = night(0, 0, W, ph);
    if (starsOn) s += tinyStars(0, 0, W, ph, 4 + 3 * n, 11, list.map((q, i) => ({ x: 4 + cell * (i + 0.5), y: ph / 2, r: R * 1.45 })));
    list.forEach((q, i) => {
      const x = 4 + cell * (i + 0.5), tag = esc(q.tag);
      s += draw(x, ph / 2, R, q);
      if (tag) s += caption(x, ph + 13, tag);
    });
    return svg(W, H, s, label);
  }
  // ■ FIG.phase(p) : 지구에서 본 달의 모양.
  //   lit(0~1, 0.5가 반달), side('right'|'left'), kind('new'|'crescentR'|'halfR'|'gibbousR'|'full'|'gibbousL'|'halfL'|'crescentL'), tag, small, panels(5개까지)
  FIG.phase = p => {
    p = obj(p);
    let list = arr(p.panels).filter(isObj).slice(0, 5);
    if (!list.length) list = [p];
    return discSheet(list, !!p.small && list.length === 1, (x, y, R, q) => { const f = phaseOf(q); return moonDisc(x, y, R, f.lit, f.side); }, '달의 모양', true);
  };
  const DISC_KINDS = ['sun', 'sunPartial', 'sunTotal', 'moon', 'moonPartial', 'moonTotal'];
  const DIRS = { right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1] };
  // 일식과 월식 때 보이는 천체 하나. q: {kind, cover, from}
  function eclipseDisc(x, y, R, q) {
    q = obj(q);
    const kind = pick(q.kind, DISC_KINDS, 'sunPartial'), cover = clamp(num(q.cover, 0.4), 0.08, 0.92), u = DIRS[pick(q.from, ['right', 'left', 'top', 'bottom'], 'right')];
    if (kind === 'sun') return circ(x, y, R, { fill: 'url(#g-c7-sun)', stroke: '#e0861a', sw: 1.2 });
    if (kind === 'sunPartial') { // 같은 크기의 검은 원이 비켜 가린 모양
      const d = 2 * R * (1 - cover), L = lens([x, y], R, [x + d * u[0], y + d * u[1]], R);
      return circ(x, y, R, { fill: 'url(#g-c7-sun)', stroke: '#e0861a', sw: 1.2 }) + (L ? `<path d="${L}" fill="#070b1a" stroke="#070b1a" stroke-width="1.6" stroke-linejoin="round"/>` : '');
    }
    if (kind === 'sunTotal') { // 검은 원, 가장자리의 얇은 붉은 띠, 바깥으로 퍼지는 흰 빛
      const r = R * 0.6; let s = circ(x, y, r * 2, { fill: 'url(#g-c7-cor50)', stroke: 'none' });
      [0.82, 0.42, 0.66, 0.5, 0.86, 0.4, 0.7, 0.55, 0.8, 0.44, 0.62, 0.5, 0.84, 0.46].forEach((f, i) => { s += petal(x, y, r, 7 + i * 25.7 + (i % 3) * 3, r * f, i % 2 ? 6 : 9, 0.17); });
      return s + circ(x, y, r + 1.2, { stroke: '#ff5a4d', sw: 2.4 }) + circ(x, y, r, { fill: '#05070f', stroke: 'none' });
    }
    if (kind === 'moonTotal') return circ(x, y, R, { fill: 'url(#g-c7-redmoon)', stroke: 'none' }) + maria(x, y, R, 0.2) + circ(x, y, R, { stroke: '#a8573f', sw: 1 });
    let s = circ(x, y, R, { fill: MOON_LIT, stroke: 'none' });
    if (kind === 'moonPartial') { // 달의 약 2.6배 반지름인 원(지구 그림자)에 가려진 부분
      const rb = 2.6 * R, d = 3.6 * R - 2 * R * cover, L = lens([x, y], R, [x + d * u[0], y + d * u[1]], rb);
      if (L) s += `<path d="${L}" fill="#3a1811"/>`;
    }
    return s + maria(x, y, R) + circ(x, y, R, { stroke: '#7f8aa8', sw: 1 });
  }
  // ■ FIG.disc(p) : 일식과 월식 때 보이는 태양과 달.
  //   kind('sun'|'sunPartial'|'sunTotal'|'moon'|'moonPartial'|'moonTotal'), cover(0~1), from('right'|'left'|'top'|'bottom'), tag, small, panels(4개까지)
  FIG.disc = p => {
    p = obj(p);
    let list = arr(p.panels).filter(isObj).slice(0, 4);
    if (!list.length) list = [p];
    const bright = list.every(q => ['sun', 'sunPartial'].indexOf(pick(q.kind, DISC_KINDS, 'sunPartial')) >= 0);
    return discSheet(list, !!p.small && list.length === 1, eclipseDisc, '천체의 모습', !bright);
  };

  // ═════════════════════════ 4. 태양, 지구, 달과 그림자의 배치 ═════════════════════════
  // ■ FIG.eclipse(p) : 옆으로 놓인 배치도. 한쪽 가장자리에 태양의 일부.
  //   mode('solar'|'lunar'), flip, names({sun, moon, earth}), shadow(true), marks([{at: 'dark'|'light'|'out'|'night', label}], solar),
  //   moons([{at: 'before'|'entering'|'inside'|'leaving'|'after', label}], lunar), dir(false, lunar), w, h
  FIG.eclipse = p => {
    p = obj(p);
    const lunar = p.mode === 'lunar', flip = p.flip === true;
    const W = Math.round(clamp(num(p.w, 370), 320, 380)), H = Math.round(clamp(num(p.h, 210), 190, 260)), cy = H / 2 - 5;
    const nm = obj(p.names), nameOf = (k, d) => (typeof nm[k] === 'string' ? esc(nm[k]) : d);
    const nSun = nameOf('sun', '태양'), nMoon = nameOf('moon', '달'), nEarth = nameOf('earth', '지구'), shadow = p.shadow !== false;
    // 뒤집기: 일식 그림은 좌우만 바꾸고, 월식 그림은 반 바퀴 돌린다(달이 도는 방향이 시계 반대 방향으로 남는다)
    const PT = q => (flip ? [W - q[0], lunar ? 2 * cy - q[1] : q[1]] : q), fx = flip ? -1 : 1;
    const map = pts => pts.map(PT);
    const sc = PT([-85, cy]);
    let s = circ(sc[0], sc[1], 143, { fill: '#ffe08a', stroke: 'none', op: 0.4 }) + circ(sc[0], sc[1], 135, { fill: 'url(#g-c7-sunbig)' });
    const texts = [];
    if (nSun) texts.push(T(PT([26, cy])[0], cy, nSun, { size: 15, weight: 700 }));
    if (!lunar) {
      const xm = 150 * W / 370, rm = 11, xe = W - 80, re = 45, TP = 40; // TP: 옅은 그림자가 닿는 구역의 반각
      if (shadow) {
        const L1 = pol(xe, cy, re, 180 - TP), L2 = pol(xe, cy, re, 180 + TP);
        s += pg(map([[xm, cy - rm], L1, L2, [xm, cy + rm]]), '#aeb6c6', { op: 0.6 });
        s += pg(map([[xm, cy - rm], [xe - re + 2, cy], [xm, cy + rm]]), '#3b4354', { op: 0.92 });
      }
      const M = PT([xm, cy]), Ec = PT([xe, cy]);
      s += orbitMoon(M[0], M[1], rm, -fx, 0, true) + earthBall(Ec[0], Ec[1], re, { night: [fx, 0] });
      if (shadow) { // 지구 표면에 닿은 그림자: 넓고 옅은 구역과 가운데의 작고 짙은 점
        const cap = (half, depth) => { // 가장자리에 붙은 볼록한 조각(가운데가 가장 깊다)
          const out = [], inn = [];
          for (let i = 0; i <= 20; i++) { const a = -half + 2 * half * i / 20; out.push(pol(xe, cy, re - 0.8, 180 + a)); inn.push(pol(xe, cy, re - 0.8 - depth * Math.sqrt(Math.max(0, 1 - (a / half) * (a / half))), 180 + a)); }
          return map(out.concat(inn.reverse()));
        };
        s += pg(cap(TP, 10), '#10162b', { op: 0.45 }) + pg(cap(7.5, 8.5), '#04060d', { op: 0.96 }) + circ(Ec[0], Ec[1], re, { sw: 2 });
      }
      if (nMoon) texts.push(T(M[0], cy - rm - 13, nMoon, { size: 15, weight: 700 }));
      if (nEarth) texts.push(T(Ec[0], cy + re + 13, nEarth, { size: 15, weight: 700 }));
      // 지구 표면의 지점. ang: 태양 쪽을 0으로 하고 위쪽으로 잰 각
      const slots = { dark: [0], light: [-22, 22], out: [64, -58, 86], night: [140, -140, 180] }, used = { dark: 0, light: 0, out: 0, night: 0 }, ms = [];
      for (const m of arr(p.marks).filter(isObj)) {
        const at = pick(m.at, ['dark', 'light', 'out', 'night'], '');
        if (!at || used[at] >= slots[at].length) continue;
        ms.push({ at, ang: slots[at][used[at]++], label: esc(m.label) });
      }
      const twoLight = used.light > 1;
      for (const m of ms) {
        const P = PT(pol(xe, cy, re, 180 - m.ang));
        let line = '', lab = '';
        if (m.label) {
          if (m.at === 'dark' || m.at === 'light') { // 그림자 속의 지점은 그림자 바깥에 기호를 두고 선으로 잇는다
            const B = PT(m.at === 'dark' ? (twoLight ? [xe - re - 42, cy - 38] : [xe - re - 16, cy - 44]) : [xe - re - 12, cy - Math.sign(m.ang) * 45]);
            const dx = P[0] - B[0], dy = P[1] - B[1], L = Math.hypot(dx, dy) || 1, e = markExt(m.label, dx / L, dy / L) + 0.5;
            line = seg(B[0] + dx / L * e, B[1] + dy / L * e, P[0], P[1], INK, 1.3); lab = mark(B[0], B[1], m.label);
          } else lab = markOut(P[0], P[1], (P[0] - Ec[0]) / re, (P[1] - Ec[1]) / re, 4, m.label);
        }
        s += line + circ(P[0], P[1], 3, { fill: '#fff', sw: 1.5 }) + lab;
      }
    } else {
      const xe = 118 * W / 370, re = 30, Ro = Math.min(160 * W / 370, (H / 2 - 7) / Math.sin(38 * D2R)), rm = 11;
      const hs = x => re - (x - xe) * 2.5 / Ro; // 그림자의 반폭(달이 지나는 곳에서 달 지름의 2.5배 폭)
      if (shadow) s += pg(map([[xe, cy - re], [W + 4, cy - hs(W + 4)], [W + 4, cy + hs(W + 4)], [xe, cy + re]]), '#3b4354', { op: 0.82 });
      s += pl(map(arcPts(xe, cy, Ro, -38, 38)), '#8b95a7', 1.4);
      const Ec = PT([xe, cy]);
      s += earthBall(Ec[0], Ec[1], re, { night: [fx, 0] });
      if (nEarth) texts.push(T(Ec[0], Ec[1] + re + 13, nEarth, { size: 15, weight: 700 }));
      const ae = Math.asin(hs(xe + Ro) / Ro) / D2R, slot = { before: -26, entering: -ae, inside: 0, leaving: ae, after: 26 };
      const src = Array.isArray(p.moons) ? p.moons.filter(isObj) : [{ at: 'inside', label: '' }], seen = {};
      let named = false;
      for (const m of src) {
        const at = pick(m.at, ['before', 'entering', 'inside', 'leaving', 'after'], 'inside');
        if (seen[at]) continue; seen[at] = true;
        const a = slot[at], q0 = pol(xe, cy, Ro, a), Q = PT(q0), label = esc(m.label), ox = (Q[0] - Ec[0]) / Ro, oy = (Q[1] - Ec[1]) / Ro;
        s += circ(Q[0], Q[1], rm, { fill: 'url(#g-c7-moon)', sw: 1.8 });
        if (shadow && (at === 'entering' || at === 'leaving')) { // 걸친 달: 그림자 경계선이 달 위를 지난다
          const sg = at === 'leaving' ? -1 : 1, e1 = PT([q0[0] - rm + 1.2, cy + sg * hs(q0[0] - rm)]), e2 = PT([q0[0] + rm - 1.2, cy + sg * hs(q0[0] + rm)]);
          const cid = 'c7-ecl-' + Math.round(Q[0]) + '-' + Math.round(Q[1]) + '-' + W + (p.flip ? 'f' : '');
          s += `<clipPath id="${cid}"><circle cx="${r2(Q[0])}" cy="${r2(Q[1])}" r="${rm - 0.9}"/></clipPath>` + `<g clip-path="url(#${cid})">` + pg(map([[xe, cy - re], [W + 4, cy - hs(W + 4)], [W + 4, cy + hs(W + 4)], [xe, cy + re]]), '#3b4354', { op: 0.7 }) + '</g>';
          s += seg(e1[0], e1[1], e2[0], e2[1], '#3b4354', 1.5);
        }
        if (label) s += markOut(Q[0], Q[1], ox, oy, rm + 3, label);
        else if (nMoon && !named) { named = true; texts.push(T(Q[0] + ox * (rm + 6), Q[1] + oy * (rm + 6), nMoon, { size: 15, weight: 700, anchor: ox > 0 ? 'start' : 'end' })); }
      }
      if (p.dir === true) s += polyArrow(map(arcPts(xe, cy, Ro - rm - 7, 15, 31)), { color: REV, w: 2.4 });
    }
    return svg(W, H, s + texts.join(''), '천체의 배치');
  };

  // ═════════════════════════ 5. 지구의 공전 궤도와 황도 12궁 ═════════════════════════
  const ZODIAC = ['양', '황소', '쌍둥이', '게', '사자', '처녀', '천칭', '전갈', '궁수', '염소', '물병', '물고기'];
  // ■ FIG.zodiac(p) : 위에서 내려다본 그림. 가운데 태양, 지구의 공전 궤도, 바깥 고리에 별자리 이름(시계 반대 방향 차례).
  //   names(12개), rot(0), suffix(''), earths([{at, label}]), dir(true), sight([기호…]), sunLabel('태양'), w, h
  FIG.zodiac = p => {
    p = obj(p);
    const W = Math.round(clamp(num(p.w, 340), 290, 380)), H = Math.round(clamp(num(p.h, 270), 240, 280)), cx = W / 2, cy = H / 2;
    const rot = num(p.rot, 0), suffix = esc(p.suffix), nmIn = arr(p.names);
    const names = ZODIAC.map((d, i) => (typeof nmIn[i] === 'string' ? esc(nmIn[i]) : d));
    const Ro = Math.min(H / 2 - 2, W / 2 - 4), Ri = Ro - 40, rN = (Ro + Ri) / 2, rO = Math.round(Ri * 0.62), rS = 19, rE = 9;
    let s = circ(cx, cy, Ro, { fill: '#eef1fb', stroke: '#9aa5c7', sw: 1.6 }) + circ(cx, cy, Ri, { fill: '#fff', stroke: '#9aa5c7', sw: 1.6 });
    for (let i = 0; i < 12; i++) { const a = rot + 15 + 30 * i, q1 = pol(cx, cy, Ri, a), q2 = pol(cx, cy, Ro, a); s += seg(q1[0], q1[1], q2[0], q2[1], '#bfc7df', 1.2); }
    names.forEach((t, i) => {
      if (!t) return;
      const [x, y] = pol(cx, cy, rN, rot + 30 * i);
      if (suffix) s += T(x, y - 8, t, { size: 14, weight: 700, haloW: 3 }) + T(x, y + 8.5, suffix, { size: 14, weight: 700, haloW: 3 });
      else s += T(x, y, t, tw(t, 14) > 44 ? { size: 14, weight: 700, haloW: 3 } : { size: 14, weight: 700, halo: false });
    });
    s += circ(cx, cy, rO, { stroke: '#8b95a7', sw: 1.4 });
    const src = Array.isArray(p.earths) ? p.earths.filter(isObj) : [{ at: 0, label: 'A' }], earths = [];
    for (const e of src) {
      const at = num(e.at, NaN);
      if (!isFinite(at) || earths.length >= 6) continue;
      const a = mod360(at);
      if (earths.some(q => angDist(q.at, a) < 28)) continue;
      earths.push({ at: a, label: esc(e.label) });
    }
    // 지구에서 태양을 지나 반대쪽 고리까지 가는 점선(태양 뒤로 지난다)
    const want = p.sight === true ? null : arr(p.sight).map(v => esc(v)), lines = [];
    for (const e of earths) {
      if (!(p.sight === true || (e.label && want.indexOf(e.label) >= 0))) continue;
      const q1 = pol(cx, cy, rO - rE - 3, e.at), q2 = pol(cx, cy, Ri - 3, e.at + 180);
      s += seg(q1[0], q1[1], q2[0], q2[1], '#475467', 1.6, '2.5 4.5'); lines.push(e.at + 180);
    }
    // 공전 방향 화살표: 지구와 점선을 피해 궤도 바로 안쪽에
    if (p.dir !== false) {
      const as = earths.map(e => e.at).sort((a, b) => a - b);
      let g0 = 0, gap = 360;
      if (as.length) { gap = -1; as.forEach((a, i) => { const b = i + 1 < as.length ? as[i + 1] : as[0] + 360; if (b - a > gap + 1e-6) { gap = b - a; g0 = a; } }); }
      const mid = as.length ? g0 + gap / 2 : 135;
      for (const span of [40, 26]) {
        let best = null;
        for (let k = 0; k < 72; k++) {
          const c = mid + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 5;
          let sc = 99;
          for (const e of earths) sc = Math.min(sc, angDist(c, e.at) - (span / 2 + 13));
          for (const l of lines) sc = Math.min(sc, angDist(c, l) - (span / 2 + 6));
          if (!best || sc > best.sc + 1e-6) best = { sc, c };
          if (sc >= 4) { best = { sc, c }; break; }
        }
        if (best && best.sc >= 0) { s += arcArrow(cx, cy, rO - 13, best.c - span / 2, best.c + span / 2, { color: REV, w: 2.4 }); break; }
      }
    }
    s += sunBall(cx, cy, rS);
    const sl = p.sunLabel == null ? '태양' : esc(p.sunLabel);
    if (sl) s += tw(sl, 14) <= 2 * rS - 8 ? T(cx, cy + 0.5, sl, { size: 14, weight: 800, halo: false, fill: '#4a2f00' }) : T(cx, cy + rS + 11, sl, { size: 14, weight: 700 });
    for (const e of earths) {
      const [x, y] = pol(cx, cy, rO, e.at), dx = (x - cx) / rO, dy = (y - cy) / rO;
      s += earthBall(x, y, rE);
      if (e.label) s += markOut(x, y, dx, dy, rE + 1.5, e.label);
    }
    return svg(W, H, s, '태양, 지구와 별자리');
  };

  // ═════════════════════════ 6. 별이 움직인 자취 ═════════════════════════
  const TRAIL_COL = ['#fff4c2', '#dfe9ff', '#ffe2b8', '#ffffff', '#cfe0ff', '#fff0a8'];
  const SKY_KINDS = ['riseR', 'flat', 'setR', 'circle', 'riseL', 'setL', 'up', 'flatL'];
  const C50 = Math.cos(50 * D2R), S50 = Math.sin(50 * D2R);
  const SKY_DIR = { riseR: [C50, -S50], setR: [C50, S50], riseL: [-C50, -S50], setL: [-C50, S50], up: [0, -1] };
  // 하늘 한 판. (x, y, w, h) 칸에 그린다. q: {kind, turn, pole}, o: {arrow, n, small}
  function skyPanel(x, y, w, h, q, o) {
    q = obj(q);
    const kind = pick(q.kind, SKY_KINDS, 'riseR'), cw = q.turn === 'cw', n = o.n, small = w < 180;
    const gh = Math.max(14, h * 0.13), lw = small ? 1.8 : 2.1, head = small ? 7.5 : 9;
    const bx0 = x + 12, bx1 = x + w - 12, by0 = y + 10, by1 = y + h - gh - (small ? 9 : 12), bw = bx1 - bx0, bh = by1 - by0, C = [(bx0 + bx1) / 2, (by0 + by1) / 2];
    const rnd = rng(31 + SKY_KINDS.indexOf(kind) * 7);
    let s = night(x, y, w, h, { sky: true });
    const trail = (pts, i) => (o.arrow ? polyArrow(pts, { color: TRAIL_COL[i % TRAIL_COL.length], w: lw, head }) : pl(pts, TRAIL_COL[i % TRAIL_COL.length], lw));
    if (SKY_DIR[kind]) { // 비스듬한(또는 곧게 선) 평행한 자취
      const [dx, dy] = SKY_DIR[kind], qx = -dy, qy = dx, extQ = bw * Math.abs(qx) + bh * Math.abs(qy);
      const sp = n > 1 ? Math.min(small ? 22 : 34, extQ * 0.7 / (n - 1)) : 0;
      const Lcap = (dx === 0 ? bh : Math.min(bw, bh / S50)) * 0.62;
      for (let i = 0; i < n; i++) {
        const t = (i - (n - 1) / 2) * sp, c0 = C[0] + t * qx, c1 = C[1] + t * qy;
        let a = -1e9, b = 1e9;
        if (Math.abs(dx) > 1e-9) { const t1 = (bx0 - c0) / dx, t2 = (bx1 - c0) / dx; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); }
        if (Math.abs(dy) > 1e-9) { const t1 = (by0 - c1) / dy, t2 = (by1 - c1) / dy; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); }
        const avail = b - a, L = Math.min(Lcap, avail - 4), st = a + 2 + (avail - 4 - L) * (0.15 + 0.7 * rnd());
        if (L < 12) continue;
        s += trail([[c0 + st * dx, c1 + st * dy], [c0 + (st + L) * dx, c1 + (st + L) * dy]], i);
      }
    } else if (kind === 'flat' || kind === 'flatL') { // 지평선과 나란한 자취(아주 완만하게 위로 볼록한 호)
      const sag = small ? 3 : 4.5;
      for (let i = 0; i < n; i++) {
        const y0 = by0 + sag + 3 + (bh - sag - 8) * (n === 1 ? 0.5 : i / (n - 1)), len = bw * (0.6 + 0.3 * rnd()), xa = bx0 + (bw - len) * rnd(), pts = [];
        for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push([xa + len * u, y0 - sag * (1 - (2 * u - 1) * (2 * u - 1))]); }
        if (kind === 'flatL') pts.reverse();
        s += trail(pts, i);
      }
    } else { // 한 점을 중심으로 도는 자취: 중심각이 같은 호 여럿
      const pole = esc(q.pole), short = pole && (single(pole) || ringed(pole));
      let rmax = Math.min(bw, bh) / 2 - 1, r0 = Math.max(small ? 14 : 18, rmax * 0.3), corner = false;
      if (short) r0 = Math.max(r0, 25);
      else if (pole) { const need = Math.hypot(tw(pole, 14) / 2, 23) + 3; if (rmax - need >= 16) r0 = Math.max(r0, need); else corner = true; }
      const lw2 = corner ? tw(pole, 14) : 0, lx = bx0 - 2, ly = by0 + 6; // 자리가 모자라면 긴 이름은 왼쪽 위 구석에 적고 선으로 잇는다
      if (corner) rmax = Math.min(rmax, Math.hypot(C[0] - (lx + lw2), C[1] - (ly + 9)) - 5);
      r0 = Math.min(r0, rmax * 0.7);
      for (let i = 0; i < n; i++) {
        const r = n === 1 ? (r0 + rmax) / 2 : r0 + (rmax - r0) * i / (n - 1), a0 = 20 + i * 137.5, pts = arcPts(C[0], C[1], r, a0, a0 + 60, 4);
        if (cw) pts.reverse();
        s += trail(pts, i);
      }
      if (corner) s += seg(lx + lw2 * 0.7, ly + 9, C[0] - 4, C[1] - 4, '#e8ecf7', 1.2, null, 0.85);
      s += star5(C[0], C[1], small ? 4.5 : 5.5);
      if (corner) s += TD(lx, ly, pole, { size: 14, anchor: 'start' });
      else if (pole) s += TD(C[0], C[1] + 15, pole, { size: ringed(pole) ? 16 : 14 });
    }
    return s + groundShape(x, y, w, h, gh);
  }
  // ■ FIG.sky(p) : 정면에서 본 하늘과 별이 움직인 자취.
  //   kind('riseR'|'flat'|'setR'|'circle'|'riseL'|'setL'|'up'|'flatL'), turn('ccw'|'cw'), arrow(true), n(5), pole, tag, small, panels(3개까지)
  FIG.sky = p => {
    p = obj(p);
    const o = { arrow: p.arrow !== false, n: clamp(Math.round(num(p.n, 5)), 1, 8) };
    const list = arr(p.panels).filter(isObj).slice(0, 3);
    if (list.length < 2) {
      const q = list[0] || p, small = !!p.small, W = small ? 150 : 230, H = small ? 124 : 180, tag = esc(q.tag == null ? p.tag : q.tag), ph = tag ? H - 24 : H;
      return svg(W, H, skyPanel(0, 0, W, ph, { kind: q.kind, turn: q.turn, pole: q.pole == null ? p.pole : q.pole }, o) + (tag ? caption(W / 2, H - 11, tag) : ''), '하늘의 별');
    }
    const n = list.length, pw = n === 2 ? 170 : 120, gap = 5, ph = n === 2 ? 132 : 112, W = n * pw + (n - 1) * gap, anyTag = list.some(q => esc(q.tag));
    let s = '';
    list.forEach((q, i) => {
      const x = i * (pw + gap), tag = esc(q.tag);
      s += skyPanel(x, 0, pw, ph, q, o);
      if (tag) s += caption(x + pw / 2, ph + 13, tag);
    });
    return svg(W, ph + (anyTag ? 24 : 0), s, '하늘의 별');
  };

  // ═════════════════════════ 7. 북쪽 하늘에서 도는 별 ═════════════════════════
  // 국자 모양 일곱 별: [국자 끝 별에서 잰 각도(도), 북극성까지 거리의 비]. 앞의 두 별(국자의 끝)을 이은 선이 북극성을 향한다.
  const DIPPER = [[0, 1], [0, 1.19], [-12.6, 1.285], [-18, 1.167], [-27.6, 1.205], [-35.1, 1.241], [-41, 1.44]];
  const DIPPER_LINKS = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]];
  // ■ FIG.polar(p) : 북쪽 하늘. 가운데 조금 위의 북극성과 그 둘레를 도는 별의 처음 위치(테두리만), 나중 위치(속이 찬 별).
  //   moves([{from, to, r, a, b, shape: 'star'|'dipper', same}]), same(false), arc(true), spokes(30), ring(true), poleLabel('북극성'), ground(true), w, h
  //   same: 처음 위치도 나중 위치처럼 속이 찬 별로 그린다(어느 쪽이 먼저인지 묻는 문항에서 모양이 답을 알려 주지 않게)
  FIG.polar = p => {
    p = obj(p);
    const W = Math.round(clamp(num(p.w, 300), 230, 380)), H = Math.round(clamp(num(p.h, 250), 200, 280));
    const ground = p.ground !== false, gh = ground ? 22 : 0, px = W / 2, py = Math.round((H - gh) * 0.47);
    const Rmax = Math.min(W / 2 - 36, py - 22, H - gh - py - 24);
    const src = Array.isArray(p.moves) ? p.moves.filter(isObj).slice(0, 4) : [{ from: 30, to: 90, r: 0.8, a: 'P', b: 'Q', shape: 'star' }];
    const moves = src.map(m => {
      const dip = m.shape === 'dipper', from = num(m.from, 30);
      let to = num(m.to, from + 60); if (Math.abs(to - from) > 330) to = from + Math.sign(to - from) * 330;
      return { dip, from, to, rr: clamp(num(m.r, dip ? 0.7 : 0.8), 0.3, dip ? 0.72 : 1) * Rmax, a: esc(m.a), b: esc(m.b), same: m.same === true || p.same === true };
    });
    const sp = num(p.spokes, 30) <= 0 ? 0 : clamp(num(p.spokes, 30), 10, 180);
    let s = night(0, 0, W, H, { sky: true });
    if (sp) for (let a = 0; a < 359.9; a += sp) { const q1 = pol(px, py, 13, a), q2 = pol(px, py, Rmax + 9, a); s += seg(q1[0], q1[1], q2[0], q2[1], '#a9b8e6', 1.1, '3 4', 0.75); }
    if (p.ring !== false) { const seen = []; for (const m of moves) { if (seen.some(v => Math.abs(v - m.rr) < 1)) continue; seen.push(m.rr); s += circ(px, py, m.rr, { stroke: '#c9d4f5', sw: 1.1, dash: '1.5 4', op: 0.8 }); } }
    const SC = '#ffe58a', BG = '#15234e';
    let top = '';
    for (const m of moves) {
      const sg = m.to >= m.from ? 1 : -1;
      // 처음에서 나중까지 굽은 화살표(별이 도는 원의 안쪽, 원이 작으면 바깥쪽)
      let outArrow = false;
      if (p.arc !== false) {
        const inside = m.rr >= 46, ra = inside ? m.rr - 13 : m.rr + 13, g = 13 / ra / D2R, a0 = m.from + sg * g, a1 = m.to - sg * g;
        if (sg * (a1 - a0) >= 8) { s += arcArrow(px, py, ra, a0, a1, { color: '#ffb84d', w: 2.2 }); outArrow = !inside; }
      }
      for (const [ang, t, filled] of [[m.from, m.a, m.same], [m.to, m.b, true]]) {
        if (m.dip) {
          const P = DIPPER.map(d => pol(px, py, m.rr * d[1], ang + d[0]));
          for (const [i, j] of DIPPER_LINKS) s += seg(P[i][0], P[i][1], P[j][0], P[j][1], filled ? '#f3f6ff' : '#b9c4e6', filled ? 1.5 : 1.2, filled ? null : '3 2.5');
          for (const q of P) top += circ(q[0], q[1], 3, { fill: filled ? SC : BG, stroke: SC, sw: 1.4 });
          if (t) { const L = pol(px, py, m.rr * 1.1, ang + 16); top += TD(clamp(L[0], 10, W - 10), clamp(L[1], 11, H - gh - 9), t, { size: 15 }); }
        } else {
          const q = pol(px, py, m.rr, ang);
          top += star5(q[0], q[1], 8, { fill: filled ? SC : BG, stroke: SC, sw: 1.7 });
          if (t) {
            const out = outArrow ? 28 : 16, e = out + (single(t) ? 0 : Math.abs(Math.cos(ang * D2R)) * tw(t, 15) / 2), L = pol(px, py, m.rr + e, ang);
            top += TD(clamp(L[0], 10, W - 10), clamp(L[1], 11, H - gh - 9), t, { size: 15 });
          }
        }
      }
    }
    s += top;
    // 북극성과 이름표(별이 지나지 않는 쪽에 둔다)
    s += circ(px, py, 10, { fill: 'url(#g-c7-glow)', stroke: 'none' }) + star5(px, py, 6.5, { fill: '#fff8d6', stroke: '#fff8d6' });
    const plab = p.poleLabel == null ? '북극성' : esc(p.poleLabel);
    if (plab) {
      const busy = dirA => moves.some(m => { const lo = Math.min(m.from, m.to), hi = Math.max(m.from, m.to); let inArc = false; for (let a = lo; a <= hi; a += 5) if (angDist(a, dirA) < 42) inArc = true; return inArc && m.rr < 52; });
      const up = busy(270) && !busy(90), ly = py + (up ? -21 : 21), w = tw(plab, 14) + 12;
      s += rect(px - w / 2, ly - 10, w, 20, { r: 6, fill: '#0f1a3d', stroke: 'none', op: 0.92 }) + TD(px, ly + 0.5, plab, { size: 14, haloW: 2 });
    }
    if (ground) s += groundShape(0, 0, W, H, gh);
    return svg(W, H, s, '밤하늘의 별');
  };

  // ═════════════════════════ 8. 태양의 표면과 대기 ═════════════════════════
  // 기호와 지시선. 어두운 바탕에서는 흰 선, 광구 위에서는 먹색 선
  // stop을 주면 목표의 그만큼 앞에서 선을 멈추고 끝점을 찍지 않는다(흑점처럼 목표가 작은 것일 때)
  const leadD = (bx, by, t, tx, ty, dark, stop) => {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, hw = markDW(t) / 2;
    const e = Math.min(hw / Math.max(1e-6, Math.abs(dx / L)), 10 / Math.max(1e-6, Math.abs(dy / L))), c = dark ? '#eef1fb' : INK, e2 = L - (stop || 0);
    return (e2 > e + 2 ? seg(bx + dx / L * e, by + dy / L * e, bx + dx / L * e2, by + dy / L * e2, c, 1.3) : '') + (stop ? '' : circ(tx, ty, 2.2, { fill: c, stroke: 'none' })) + markD(bx, by, t, !dark);
  };
  const labelsOf = p => { const L = obj(p.labels), out = {}; for (const k of ['spot', 'granule', 'chromo', 'corona', 'prom', 'flare', 'photo']) out[k] = esc(L[k]); return out; };
  // 흑점 하나: 가운데가 더 어두운 얼룩
  const sunspot = (x, y, r, rot) => `<g transform="rotate(${rot || 0} ${r2(x)} ${r2(y)})"><ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(r * 1.12)}" ry="${r2(r * 0.9)}" fill="#9a5a17"/><ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(r * 0.62)}" ry="${r2(r * 0.5)}" fill="#2c1606"/></g>`;
  // 태양의 한쪽을 크게 그린 도해(W × ph 칸)
  function sunCut(W, ph, p) {
    const show = Array.isArray(p.show) ? p.show : null, on = k => !show || show.indexOf(k) >= 0, lab = labelsOf(p);
    const Rp = 330, sx = W / 2, yTop = ph - 122, sy = yTop + Rp, LP = (deg, r) => pol(sx, sy, r, deg), limbY = x => sy - Math.sqrt(Rp * Rp - (x - sx) * (x - sx));
    let s = night(0, 0, W, ph);
    s += tinyStars(0, 0, W, Math.max(20, yTop - 60), 9, 5);
    if (on('corona')) {
      s += circ(sx, sy, Rp + 118, { fill: 'url(#g-c7-cor75)', stroke: 'none' });
      [[118, 62, 2.6], [108, 92, 3], [98, 70, 2.8], [89, 100, 3.2], [79, 74, 2.8], [70, 96, 3], [61, 64, 2.6]].forEach(q => { s += petal(sx, sy, Rp, q[0], q[1], q[2], 0.15); });
    }
    if (on('chromo')) s += circ(sx, sy, Rp + 2.5, { stroke: '#ef4136', sw: 5 });
    const promA = 109;
    if (on('prom')) s += promLoop(sx, sy, Rp, promA, 3.7, 44, 7);
    // 광구(아래 모서리는 판과 같이 둥글다)
    const yL = limbY(0);
    s += `<path d="M0,${r2(yL)} A${Rp},${Rp} 0 0 1 ${W},${r2(yL)} L${W},${ph - 12} A12,12 0 0 1 ${W - 12},${ph} L12,${ph} A12,12 0 0 1 0,${ph - 12} Z" fill="url(#g-c7-photo)" stroke="#c96a10" stroke-width="1.4"/>`;
    const rnd = rng(23);
    for (let i = 0; i < 44; i++) { const x = 8 + (W - 16) * rnd(), y0 = limbY(x) + 9, y = y0 + (ph - 7 - y0) * rnd(); s += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(2.4 + 1.6 * rnd())}" ry="1.5" fill="#ee8f1c" opacity=".3"/>`; }
    const G = LP(81.5, Rp - 62), F = [G[0] + 39, G[1] - 11];
    if (on('flare')) { // 흑점 바로 옆의 밝은 섬광
      s += circ(F[0], F[1], 25, { fill: 'url(#g-c7-glow)', stroke: 'none' });
      const pts = []; for (let i = 0; i < 20; i++) pts.push(pol(F[0], F[1], i % 2 ? 5.5 : (i % 4 ? 12 : 18), 9 + i * 18));
      s += pg(pts, '#fffdf0', { stroke: '#ffc531', sw: 1.2 });
    }
    if (on('spot')) [[0, 0, 9.5, -12], [-17, 6, 6, 10], [14, -8, 5, -20], [-4, -15, 3.8, 0], [9, 10, 3.2, 15]].forEach(q => { s += sunspot(G[0] + q[0], G[1] + q[1], q[2], q[3]); });
    // 쌀알 무늬를 확대한 둥근 창
    const Sg = [sx - 58, limbY(sx - 58) + 44], Wc = [sx - 118, ph - 46], wr = 29;
    if (on('granule')) {
      const be = Math.atan2(Sg[1] - Wc[1], Sg[0] - Wc[0]), d = Math.hypot(Sg[0] - Wc[0], Sg[1] - Wc[1]), al = Math.acos(clamp((wr - 6.5) / d, -1, 1));
      for (const sg of [-1, 1]) { const a = be + sg * al; s += seg(Wc[0] + wr * Math.cos(a), Wc[1] + wr * Math.sin(a), Sg[0] + 6.5 * Math.cos(a), Sg[1] + 6.5 * Math.sin(a), '#fff', 1.2, null, 0.9); }
      s += circ(Sg[0], Sg[1], 6.5, { fill: '#fff', stroke: 'none', op: 0.25 }) + circ(Sg[0], Sg[1], 6.5, { stroke: '#fff', sw: 1.4 });
      s += circ(Wc[0], Wc[1], wr, { fill: '#b9560c', stroke: 'none' });
      const gr = rng(41), cells = [[0, 0, 6.3]];
      for (let i = 0; i < 6; i++) cells.push([13.4 * Math.cos((i * 60 + 12) * D2R), 13.4 * Math.sin((i * 60 + 12) * D2R), 6.1]);
      for (let i = 0; i < 6; i++) cells.push([23 * Math.cos((i * 60 + 42) * D2R), 23 * Math.sin((i * 60 + 42) * D2R), 4.7]);
      for (let i = 0; i < 6; i++) cells.push([25.4 * Math.cos((i * 60 + 12) * D2R), 25.4 * Math.sin((i * 60 + 12) * D2R), 2.5]);
      for (const c of cells) { const pts = []; for (let i = 0; i < 6; i++) pts.push(pol(Wc[0] + c[0], Wc[1] + c[1], c[2] * (0.86 + 0.2 * gr()), i * 60 + 40 * gr())); s += pg(pts, '#ffe394', { stroke: '#ffe394', sw: 1.6 }); }
      s += circ(Wc[0], Wc[1], wr, { stroke: '#fff', sw: 2.2 });
    }
    // 기호: 대기 쪽 셋은 위쪽 어두운 하늘에, 광구 쪽 넷은 아래 줄에 놓고 지시선으로 잇는다
    if (lab.prom && on('prom')) { const t = LP(promA, Rp + 44); s += leadD(Math.max(markDW(lab.prom) / 2 + 6, t[0] - 22), 30, lab.prom, t[0], t[1] - 3, true); }
    if (lab.corona && on('corona')) { const t = LP(97.5, Rp + 58); s += leadD(t[0] + 8, 19, lab.corona, t[0], t[1], true); }
    if (lab.chromo && on('chromo')) { const t = LP(66.5, Rp + 2.5); s += leadD(Math.min(W - markDW(lab.chromo) / 2 - 6, t[0] + 26), t[1] - 58, lab.chromo, t[0], t[1], true); }
    const row = [];
    if (lab.granule && on('granule')) row.push({ t: lab.granule, x: sx - 62, min: Wc[0] + wr + 7, tgt: bx => { const a = Math.atan2(ph - 18 - Wc[1], bx - Wc[0]); return [Wc[0] + wr * Math.cos(a), Wc[1] + wr * Math.sin(a)]; }, stop: 1 });
    if (lab.photo) row.push({ t: lab.photo, x: sx - 12, tgt: () => [sx - 6, ph - 62] });
    if (lab.spot && on('spot')) row.push({ t: lab.spot, x: G[0] - 2, tgt: () => [G[0], G[1]], stop: 11.5 });
    if (lab.flare && on('flare')) row.push({ t: lab.flare, x: W - 40, tgt: () => [F[0], F[1]], stop: 12 });
    let edge = 6;
    for (const it of row) { const hw = markDW(it.t) / 2; it.x = Math.max(it.x, edge + hw, (it.min || 0) + hw); edge = it.x + hw + 6; }
    edge = W - 6;
    for (let i = row.length - 1; i >= 0; i--) { const it = row[i], hw = markDW(it.t) / 2; it.x = Math.min(it.x, edge - hw); edge = it.x - hw - 6; }
    for (const it of row) { const t = it.tgt(it.x); s += leadD(it.x, ph - 18, it.t, t[0], t[1], false, it.stop); }
    return s;
  }
  // 광구가 검은 원에 완전히 가려졌을 때의 모습. (cx, cy)가 중심, 검은 원의 반지름 R
  function sunHidden(cx, cy, R, q) {
    const large = q.corona === 'large';
    let s = '';
    if (large) {
      s += circ(cx, cy, R * 2, { fill: 'url(#g-c7-cor50)', stroke: 'none' });
      [0.96, 0.5, 0.8, 0.58, 0.92, 0.46, 0.86, 0.6, 0.78, 0.5, 0.94, 0.56, 0.82, 0.48].forEach((f, i) => { s += petal(cx, cy, R, 7 + i * 25.7 + (i % 3) * 3, R * f, i % 2 ? 6 : 9, 0.17); });
    } else {
      s += circ(cx, cy, R * 1.33, { fill: 'url(#g-c7-cor75)', stroke: 'none' });
      [0.28, 0.15, 0.22, 0.17, 0.29, 0.14, 0.24, 0.18, 0.27, 0.15, 0.21, 0.17, 0.28, 0.16].forEach((f, i) => { s += petal(cx, cy, R, 7 + i * 25.7 + (i % 3) * 3, R * f, i % 2 ? 7 : 10, 0.18); });
    }
    s += circ(cx, cy, R + 1.2, { stroke: '#ff5a4d', sw: 2.4 });
    if (q.prom === true) s += promLoop(cx, cy, R, 38, 8, 8, 2.6) + promLoop(cx, cy, R, 205, 6, 6, 2.2);
    return s + circ(cx, cy, R, { fill: '#05070f', stroke: 'none' });
  }
  // 광구 전체(흑점이 찍힌 원반). 흑점의 자리와 크기를 돌려준다
  function sunFace(cx, cy, R, q) {
    const n = clamp(Math.round(num(q.spots, 6)), 0, 24), rnd = rng(Math.round(num(q.seed, 7)) * 97 + 3), pts = [];
    for (let i = 0; i < n; i++) {
      let done = false, r = 3.4 + 2.8 * rnd();
      for (let t = 0; t < 600 && !done; t++) {
        if (t === 200) r = Math.min(r, 3.6);
        const lat = (rnd() < 0.5 ? -1 : 1) * (0.1 + 0.42 * rnd()) * R, half = Math.sqrt(R * R - lat * lat) - 10, x = cx + (2 * rnd() - 1) * (t < 400 ? half : R * 0.8), y = cy + (t < 400 ? lat : (2 * rnd() - 1) * R * 0.8);
        if (Math.hypot(x - cx, y - cy) > R - r - 5) continue;
        if (pts.some(q2 => Math.hypot(q2.x - x, q2.y - y) < q2.r + r + 4)) continue;
        pts.push({ x, y, r, rot: Math.round(60 * rnd() - 30) }); done = true;
      }
      if (!done) { // 빈자리를 찾지 못하면 나선을 따라 찾는다(수는 꼭 맞춘다)
        for (let k = 0; k < 400 && !done; k++) { const rr = 4 + k * 0.16, a = k * 137.5, x = cx + rr * Math.cos(a * D2R), y = cy + rr * Math.sin(a * D2R); if (rr < R - 8 && !pts.some(q2 => Math.hypot(q2.x - x, q2.y - y) < q2.r + 6.5)) { pts.push({ x, y, r: 3, rot: 0 }); done = true; } }
      }
    }
    let s = circ(cx, cy, R, { fill: 'url(#g-c7-sun)', stroke: '#e0861a', sw: 1.3 });
    for (const q2 of pts) s += sunspot(q2.x, q2.y, q2.r, q2.rot);
    return { body: s, pts };
  }
  // ■ FIG.sun(p) : 태양의 표면과 대기.
  //   mode('cut'|'hidden'|'disc'), labels({spot, granule, chromo, corona, prom, flare, photo}), show(cut), corona('small'|'large', hidden), prom(hidden),
  //   spots(0~24, disc), seed(disc), tag, panels(hidden, disc: 두 장), w, h
  FIG.sun = p => {
    p = obj(p);
    const mode = pick(p.mode, ['cut', 'hidden', 'disc'], 'cut');
    if (mode === 'cut') {
      const W = Math.round(clamp(num(p.w, 360), 320, 380)), H = Math.round(clamp(num(p.h, 250), 230, 270)), tag = esc(p.tag), ph = tag ? H - 24 : H;
      return svg(W, H, sunCut(W, ph, p) + (tag ? caption(W / 2, H - 11, tag) : ''), '태양의 모습');
    }
    let list = arr(p.panels).filter(isObj).slice(0, 2);
    if (!list.length) list = [p];
    const n = list.length, pw = n === 2 ? 176 : clamp(num(p.w, 200), 180, 240), gap = 8, W = Math.round(n * pw + (n - 1) * gap), H = Math.round(clamp(num(p.h, 190), 170, 220));
    const anyTag = list.some(q => esc(q.tag)), ph = anyTag ? H - 24 : H, lab = labelsOf(p);
    let s = '';
    list.forEach((q, i) => {
      const x0 = i * (pw + gap), cx = x0 + pw / 2, cy = ph / 2, tag = esc(q.tag), L = i === 0; // 기호는 첫 장에만 붙인다
      s += night(x0, 0, pw, ph);
      if (mode === 'hidden') {
        const R = Math.min(40, (ph - 6) / 4, (pw - 8) / 4), large = q.corona === 'large';
        s += tinyStars(x0, 0, pw, ph, 7, 3 + i, [{ x: cx, y: cy, r: R * (large ? 2 : 1.4) }]) + sunHidden(cx, cy, R, q);
        if (L && lab.corona) { const t = pol(cx, cy, R * (large ? 1.5 : 1.27), 140); s += leadD(x0 + 20, 20, lab.corona, t[0], t[1], true); }
        if (L && lab.chromo) { const t = pol(cx, cy, R + 1.2, 248); s += leadD(x0 + 20, ph - 20, lab.chromo, t[0], t[1], true); }
        if (L && lab.prom && q.prom === true) { const t = pol(cx, cy, R + 7, 38); s += leadD(x0 + pw - 20, 20, lab.prom, t[0], t[1], true); }
      } else {
        const R = Math.min(72, (ph - 20) / 2, (pw - 30) / 2), f = sunFace(cx, cy, R, q);
        s += f.body;
        if (L && lab.spot && f.pts.length) {
          const bx = x0 + 18, by = 18; let best = f.pts[0];
          for (const q2 of f.pts) if (Math.hypot(q2.x - bx, q2.y - by) < Math.hypot(best.x - bx, best.y - by)) best = q2;
          s += leadD(bx, by, lab.spot, best.x, best.y, true, best.r * 1.12 + 2);
        }
        if (L && lab.photo) {
          const bx = x0 + pw - 18, by = ph - 18; let t = pol(cx, cy, R * 0.62, 315);
          for (const a of [315, 300, 330, 285, 345, 270]) { const c = pol(cx, cy, R * 0.62, a); if (!f.pts.some(q2 => Math.hypot(q2.x - c[0], q2.y - c[1]) < q2.r + 8)) { t = c; break; } }
          s += leadD(bx, by, lab.photo, t[0], t[1], true);
        }
      }
      if (tag) s += caption(cx, H - 11, tag);
    });
    return svg(W, H, s, '태양의 모습');
  };

  // ═════════════════════════ 조립용 부품 ═════════════════════════
  // 레슨 전용 그림(figs/lN.js)에서 다시 쓰는 속 부품. 모두 준 좌표에 그린 SVG 조각(글자열)을 돌려준다. 쓰는 법은 figs/COMMON.md의 끝 절.
  FIG.parts = {
    rng, textWidth: tw, polarPoint: (cx, cy, r, deg) => pol(num(cx, 0), num(cy, 0), num(r, 0), num(deg, 0)),
    // 밤하늘 바탕. o: {x, y, w, h, r(12), sky(true면 지평선 쪽이 밝은 하늘)}
    night: o => { o = obj(o); return night(num(o.x, 0), num(o.y, 0), Math.max(1, num(o.w, 200)), Math.max(1, num(o.h, 170)), { r: clamp(num(o.r, 12), 0, 40), sky: !!o.sky }); },
    // 바탕의 작은 별. o: {x, y, w, h, n(8), seed(11), avoid: [{x, y, r}]}
    stars: o => { o = obj(o); return tinyStars(num(o.x, 0), num(o.y, 0), Math.max(13, num(o.w, 200)), Math.max(13, num(o.h, 170)), clamp(Math.round(num(o.n, 8)), 0, 60), num(o.seed, 11), arr(o.avoid).filter(isObj).map(a => ({ x: num(a.x, 0), y: num(a.y, 0), r: Math.max(0, num(a.r, 0)) }))); },
    // 판 아래쪽의 땅 윤곽. o: {x, y, w, h(판의 크기), gh(땅의 높이 22), trees(true)}
    ground: o => { o = obj(o); return groundShape(num(o.x, 0), num(o.y, 0), Math.max(30, num(o.w, 230)), Math.max(30, num(o.h, 180)), clamp(num(o.gh, 22), 8, 60), { trees: o.trees !== false }); },
    // 지구. o: {x, y, r(19), night(밤인 쪽의 방향, 도. 주면 그쪽 절반을 어둡게)}
    earth: o => { o = obj(o); const a = num(o.night, NaN); return earthBall(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 19), 4, 120), isFinite(a) ? { night: [Math.cos(a * D2R), -Math.sin(a * D2R)] } : {}); },
    // 태양. o: {x, y, r(19), glow}
    sun: o => { o = obj(o); return sunBall(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 19), 4, 200), { glow: !!o.glow }); },
    // 궤도 그림의 달(태양 쪽 절반이 밝다). o: {x, y, r(12.5), sun(태양이 있는 방향, 도), lit(false면 고른 회색)}
    moon: o => { o = obj(o); const a = num(o.sun, 0); return orbitMoon(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 12.5), 3, 80), Math.cos(a * D2R), -Math.sin(a * D2R), o.lit !== false); },
    // 지구에서 본 달(어두운 바탕용). o: {x, y, r(40), lit, side 또는 kind}
    phase: o => { o = obj(o); const f = phaseOf(o); return moonDisc(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 40), 5, 120), f.lit, f.side); },
    // 일식과 월식 때 보이는 천체(어두운 바탕용). o: {x, y, r(40), kind, cover, from}
    disc: o => { o = obj(o); return eclipseDisc(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 40), 5, 120), o); },
    // 다섯 갈래 별. o: {x, y, r(8), fill, hollow(true면 테두리만)}
    star: o => { o = obj(o); return star5(num(o.x, 0), num(o.y, 0), clamp(num(o.r, 8), 2, 40), o.hollow ? { fill: '#15234e', stroke: '#ffe58a', sw: 1.7 } : {}); },
    // 원을 따라 굽은 화살표. o: {x, y, r, from, to(도, to가 크면 시계 반대 방향), color, w}
    arcArrow: o => { o = obj(o); return arcArrow(num(o.x, 0), num(o.y, 0), Math.max(4, num(o.r, 40)), num(o.from, 0), num(o.to, 60), { color: typeof o.color === 'string' ? o.color : REV, w: clamp(num(o.w, 2.4), 1, 5) }); },
    // 어두운 바탕 위의 글자(흰 글자에 짙은 테두리). o: {x, y, text, size(15), anchor}
    textOnDark: o => { o = obj(o); return TD(num(o.x, 0), num(o.y, 0), esc(o.text), { size: Math.max(14, num(o.size, 15)), anchor: pick(o.anchor, ['start', 'middle', 'end'], 'middle') }); },
    // 기호(한 글자는 딱지, 긴 글은 글자). o: {x, y, text, dark(true면 어두운 바탕용: 긴 글은 흰 이름표)}
    mark: o => { o = obj(o); const t = esc(o.text); return t ? (o.dark ? markD(num(o.x, 0), num(o.y, 0), t) : mark(num(o.x, 0), num(o.y, 0), t)) : ''; },
    colors: { revolve: REV, sunlight: SUNRAY, moonLit: MOON_LIT, moonDark: MOON_DARK, starlight: '#ffe58a' },
  };
})(FIG);

/* ====================== NASA 사진 틀 ====================== */
// 중1 Ⅶ 태양계 · NASA 공개 사진을 문항 그림으로 넣는 틀
//   FIG.photo(p)
// 사진 이름과 출처는 photos/credits.json, 사진 자료는 photos/data.js(node tools/photos.cjs 가 만든다).
//
// 한 장:   { name: 'sun_total', w: 240, marks: [{ x: .86, y: .2, label: 'A', tx: .93, ty: .08 }] }
//   name   사진 이름
//   w      그림 폭(기본 240, 가로로 긴 사진은 300). 높이는 사진 비율대로
//   marks  사진 위의 기호. x, y는 가리키는 곳, tx, ty는 글자 자리(사진 안에서 0~1 비율). tx, ty가 없으면 (x, y)에 글자만 놓는다
//   small  true면 그림 보기용 150 × 150(marks 없이 쓴다)
// 여러 장: { panels: [{ name: 'neptune', tag: '(가)' }, { name: 'saturn', tag: '(나)' }], size: 120 }
//   panels 왼쪽부터 늘어놓는다. tag는 사진 아래의 이름표(없으면 이름표 줄이 없다)
//   size   한 칸의 크기(기본: 폭 380에 맞춘 값, 170 이하). 칸은 정사각형이고 가로로 긴 사진은 검은 바탕 가운데에 놓인다
// 사진에는 답이 되는 글자를 넣지 않는다. 출처 글자도 그림 안에 넣지 않는다(판정 페이지 끝에 한 번에 적는다).
(function (FIG, root) {
  const K = FIG.kit;
  const { r2, svg, T } = K;
  const data = () => PHOTO_DATA;
  const info = name => { const d = data()[name]; if (!d) throw new Error('사진 없음: ' + name + ' (photos/credits.json과 node tools/photos.cjs 확인)'); return d; };

  // 칸 하나: 검은 바탕의 둥근 사각형 안에 사진을 비율대로 넣는다
  function cell(name, x, y, w, h) {
    const d = info(name), id = 'ph-' + name + '-' + Math.round(x) + '-' + Math.round(y) + '-' + Math.round(w);
    return `<clipPath id="${id}"><rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="8"/></clipPath>` +
      `<g clip-path="url(#${id})"><rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="#000"/>` +
      `<image href="${d.uri}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet"/></g>` +
      `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="8" fill="none" stroke="#2b3545" stroke-width="1.5"/>`;
  }
  // 사진 위의 기호: 흰 글자에 어두운 테두리, 가는 지시선
  function mark(m, x0, y0, w, h) {
    const px = x0 + m.x * w, py = y0 + m.y * h;
    const has = m.tx != null && m.ty != null, tx = has ? x0 + m.tx * w : px, ty = has ? y0 + m.ty * h : py;
    let s = '';
    if (has) {
      const a = Math.atan2(py - ty, px - tx), gap = 12;
      const sx = tx + Math.cos(a) * gap, sy = ty + Math.sin(a) * gap;
      s += `<line x1="${r2(sx)}" y1="${r2(sy)}" x2="${r2(px)}" y2="${r2(py)}" stroke="#000" stroke-width="3.6" stroke-linecap="round" opacity=".55"/>` +
        `<line x1="${r2(sx)}" y1="${r2(sy)}" x2="${r2(px)}" y2="${r2(py)}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>` +
        `<circle cx="${r2(px)}" cy="${r2(py)}" r="2.6" fill="#fff" stroke="#000" stroke-width="1"/>`;
    }
    s += `<text x="${r2(tx)}" y="${r2(ty)}" font-size="${m.size || 18}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central" stroke="#111" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${m.label}</text>`;
    return s;
  }

  FIG.photo = (p = {}) => {
    if (Array.isArray(p.panels) && p.panels.length) {
      const n = p.panels.length, gap = 8;
      const size = Math.min(p.size || 170, Math.floor((380 - gap * (n - 1)) / n));
      const tagged = p.panels.some(q => q.tag), W = size * n + gap * (n - 1), H = size + (tagged ? 28 : 0);
      let s = '';
      p.panels.forEach((q, i) => {
        const x = i * (size + gap);
        s += cell(q.name, x + 1, 1, size - 2, size - 2);
        if (q.marks) q.marks.forEach(m => { s += mark(m, x + 1, 1, size - 2, size - 2); });
        if (q.tag) s += T(x + size / 2, size + 15, q.tag, { size: 15, halo: false });
      });
      return svg(W, H, s, p.alt || '사진 ' + n + '장');
    }
    const d = info(p.name);
    const w = p.small ? 150 : (p.w || (d.w > d.h * 1.3 ? 300 : 240)), h = p.small ? 150 : Math.round(w * d.h / d.w);
    let s = cell(p.name, 1, 1, w - 2, h - 2);
    if (p.marks && !p.small) p.marks.forEach(m => { s += mark(m, 1, 1, w - 2, h - 2); });
    return svg(w, h, s, p.alt || d.alt || '사진');
  };
  // 쓸 수 있는 사진 이름(검사와 모음판용)
  FIG.photo.names = () => Object.keys(data());
})(FIG, globalThis);

/* ====================== 레슨 1 태양계 구성 천체 ====================== */
// 중1 Ⅶ 태양계 · 레슨 1 태양계 구성 천체 · 레슨 전용 그림(FIG.l1_이름). 공용 그림(figs/common.js)은 쓰지 않는다.
//
//   FIG.l1_comet  tail('away' | 'sun' | 'behind' | 'ahead' | 'none')
// 태양 가까이에 온 혜성 하나를 위에서 내려다본 작은 판이다(01번 그림 보기 다섯 장, 166 × 150).
// 다섯 장은 태양, 공전 궤도의 일부(가는 곡선), 혜성의 머리, 혜성이 움직이는 방향의 화살표(위쪽)가 모두 같은 자리에 있고 꼬리만 다르다.
//   'away'   꼬리가 태양의 반대쪽(그림에서 오른쪽)으로 뻗는다
//   'sun'    꼬리가 태양 쪽(왼쪽)으로 뻗는다
//   'behind' 꼬리가 움직이는 방향의 뒤쪽(아래쪽)으로 뻗는다
//   'ahead'  꼬리가 움직이는 방향의 앞쪽(위쪽)으로 뻗는다
//   'none'   꼬리가 없다
// 꼬리의 길이, 폭, 색은 네 장이 같다(같은 모양을 머리를 중심으로 돌려 놓는다). 그림 속 글자는 '태양'뿐이다.
// 궤도는 태양을 초점으로 하는 타원(긴반지름 150, 태양에 가장 가까운 점이 혜성의 자리)의 일부다.
//
//   FIG.l1_system  (인자 없음)
// 태양계 천체의 일부를 위에서 내려다본 그림이다(04번, 360 × 250). 크기와 거리는 실제 비율과 다르다.
//   가운데 태양, 지구와 화성과 목성의 공전 궤도(둥근 선)와 행성(이름을 적는다. 지구와 화성의 이름은 궤도 선을 끊고 그 자리에 적는다)
//   A  화성과 목성의 공전 궤도 사이에 띠처럼 흩어진 작은 점들(점의 모양은 그리지 않는다. 모양이 불규칙하다는 것이 그림에서 읽히지 않게 둥근 점으로만 찍는다)
//   B  태양 가까이까지 들어왔다가 멀리 나가는 길쭉한 타원 궤도 위의 천체(목성의 궤도보다 먼 자리, 꼬리 없음)
//   C  지구 둘레의 작은 궤도를 도는 천체
// 길쭉한 궤도는 태양을 초점으로 하는 타원이다(태양에서 가장 가까운 거리 16, 가장 먼 거리 224, 오른쪽 위로 20도 기울임).
// 천체의 종류를 알려 주는 이름(소행성, 혜성, 위성)은 그림과 설명글 어디에도 적지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, leader, badge } = K;
  K.addDefs('<radialGradient id="g-u7l1-sun" cx=".42" cy=".4" r=".68"><stop offset="0" stop-color="#fff4b8"/><stop offset=".6" stop-color="#ffc93f"/><stop offset="1" stop-color="#f39a1d"/></radialGradient>');
  K.addDefs('<linearGradient id="g-u7l1-tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86b3e8"/><stop offset="1" stop-color="#e4eefb"/></linearGradient>');
  K.addDefs('<radialGradient id="g-u7l1-ice" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d9ec"/></radialGradient>');
  const SUNLINE = '#c2670c';
  const sun = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="url(#g-u7l1-sun)" stroke="${SUNLINE}" stroke-width="1.8"/>`;

  // ───────── FIG.l1_comet ─────────
  const TAIL_DEG = { away: 0, behind: 90, sun: 180, ahead: -90 }; // 머리를 중심으로 돌리는 각(화면에서 시계 방향이 +)
  FIG.l1_comet = p => {
    p = p && typeof p === 'object' ? p : {};
    const mode = ['away', 'sun', 'behind', 'ahead', 'none'].includes(p.tail) ? p.tail : 'away';
    const W = 166, H = 150, SX = 38, SY = 76, HX = 102, HY = 76, A = 150;
    const c = A - (HX - SX), B = Math.sqrt(A * A - c * c); // 초점(태양)에서 가장 가까운 점이 (HX, HY)
    let s = `<ellipse cx="${r2(HX - A)}" cy="${HY}" rx="${A}" ry="${r2(B)}" fill="none" stroke="${SUB}" stroke-width="1.3"/>`;
    s += sun(SX, SY, 16) + T(SX, SY + 29, '태양', { size: 14 });
    // 혜성이 움직이는 방향(위쪽). 머리의 오른쪽 위에 궤도와 나란히 놓는다
    s += arrow(HX + 26, HY - 14, HX + 26, HY - 50, { w: 2.2, head: 9 });
    if (mode !== 'none') {
      s += `<g transform="translate(${HX} ${HY}) rotate(${TAIL_DEG[mode]})">` +
        `<path d="M0,-4.5 L40,-10 Q47,0 40,10 L0,4.5 Z" fill="url(#g-u7l1-tail)" stroke="#5f7fa6" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<path d="M9,0 L37,0 M10,-2.6 L35,-5.6 M10,2.6 L35,5.6" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".75"/></g>`;
    }
    s += `<circle cx="${HX}" cy="${HY}" r="6.5" fill="url(#g-u7l1-ice)" stroke="${INK}" stroke-width="1.8"/>`;
    return svg(W, H, s, '태양과 혜성');
  };

  // ───────── FIG.l1_system ─────────
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  FIG.l1_system = () => {
    const W = 360, H = 250, SX = 128, SY = 128, RE = 50, RM = 76, RJ = 117, B0 = 92, B1 = 102;
    const at = (r, deg) => [SX + r * Math.cos(deg * Math.PI / 180), SY - r * Math.sin(deg * Math.PI / 180)]; // 각도는 오른쪽이 0, 시계 반대 방향
    const ring = r => `<circle cx="${SX}" cy="${SY}" r="${r}" fill="none" stroke="${SUB}" stroke-width="1.2"/>`;
    const gap = (x, y) => `<rect x="${r2(x - 16)}" y="${r2(y - 9.5)}" width="32" height="19" fill="#fff"/>`; // 이름을 적을 자리의 궤도 선을 지운다
    let s = ring(RE) + ring(RM) + ring(RJ);
    // 길쭉한 타원 궤도(태양이 초점)
    const q = 16, Q = 224, a = (q + Q) / 2, c = a - q, b = Math.sqrt(q * Q), TILT = 20;
    const [ex, ey] = at(c, TILT);
    s += `<ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="${a}" ry="${r2(b)}" fill="none" stroke="${SUB}" stroke-width="1.2" transform="rotate(${-TILT} ${r2(ex)} ${r2(ey)})"/>`;
    // A: 화성과 목성의 궤도 사이의 작은 점들
    const rnd = rng(7);
    for (let i = 0; i < 96; i++) {
      const [x, y] = at(B0 + rnd() * (B1 - B0), (i + rnd() * 0.9) * 360 / 96);
      s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(1 + rnd() * 0.9)}" fill="#8d8577"/>`;
    }
    // 태양
    s += sun(SX, SY, 10) + T(SX + 27.5, SY - 10, '태양', { size: 14 });
    // 지구와 C
    const [gx, gy] = at(RE, 180);
    s += `<circle cx="${r2(gx)}" cy="${r2(gy)}" r="13" fill="none" stroke="${SUB}" stroke-width="1.2"/>`;
    s += `<circle cx="${r2(gx)}" cy="${r2(gy)}" r="6" fill="#4a93e6" stroke="${INK}" stroke-width="1.5"/><path d="M${r2(gx - 3.2)},${r2(gy - 1.5)} q2,-2.6 4,-0.8 q1.6,1.8 -0.6,3.4 q-2.4,0.6 -3.4,-2.6 Z" fill="#57b36a"/>`;
    const cx = gx + 13 * Math.cos(40 * Math.PI / 180), cy = gy - 13 * Math.sin(40 * Math.PI / 180);
    s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="3.6" fill="#c9ced6" stroke="${INK}" stroke-width="1.3"/>`;
    s += leader(95, 111.7, cx + 2.8, cy - 3.1) + badge(101, 105, 'C', { r: 9 });
    const [glx, gly] = at(RE, 217);
    s += gap(glx, gly) + T(glx, gly, '지구', { size: 14 });
    // 화성
    const [mx, my] = at(RM, 118), [mlx, mly] = at(RM, 97);
    s += `<circle cx="${r2(mx)}" cy="${r2(my)}" r="4.5" fill="#dc6a40" stroke="${INK}" stroke-width="1.4"/>`;
    s += gap(mlx, mly) + T(mlx, mly, '화성', { size: 14 });
    // 목성
    const [jx, jy] = at(RJ, 315);
    s += `<circle cx="${r2(jx)}" cy="${r2(jy)}" r="8.5" fill="#ecd0a2"/>` +
      `<path d="M${r2(jx - 7.6)},${r2(jy - 3)} h15.2 M${r2(jx - 8)},${r2(jy + 1.6)} h16 M${r2(jx - 6.2)},${r2(jy + 5.2)} h12.4" stroke="#b98350" stroke-width="1.6" fill="none"/>` +
      `<circle cx="${r2(jx)}" cy="${r2(jy)}" r="8.5" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
    s += T(jx + 28, jy + 20, '목성', { size: 14 });
    // A의 기호(띠의 한 곳을 가리킨다)
    const [ax, ay] = at((B0 + B1) / 2, 138);
    s += leader(29.5, 29.5, ax, ay) + badge(22, 22, 'A', { r: 10 });
    // B: 길쭉한 궤도 위, 목성의 궤도보다 먼 자리
    const e = c / a, nu = 166 * Math.PI / 180, rb = q * (1 + e) / (1 + e * Math.cos(nu));
    const [bx, by] = at(rb, 200 + 166);
    s += `<circle cx="${r2(bx)}" cy="${r2(by)}" r="4.5" fill="url(#g-u7l1-ice)" stroke="${INK}" stroke-width="1.5"/>`;
    s += leader(bx + 3.4, by + 3.6, bx + 11.5, by + 12) + badge(bx + 18.5, by + 19.5, 'B', { r: 10 });
    return svg(W, H, s, '태양계 천체의 배치');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/11-write.js ═════
// 중1 Ⅶ 태양계 · 레슨 1 태양계 구성 천체 · 레슨 전용 그림(묶음 1에서 더한 것)
//
//   FIG.l1_zone(p)
// 태양과 행성의 공전 궤도를 위에서 내려다본 그림이다(290 × 250). 가운데 태양, 둥근 선은 행성의 공전 궤도이고 선의 맨 위를 끊어 그 자리에 행성 이름을 적는다.
// 행성 자체는 그리지 않는다. 천체의 종류를 알려 주는 이름(소행성 등)은 그림과 설명글 어디에도 적지 않는다. 크기와 거리는 실제 비율과 다르다.
//   orbits  그릴 궤도의 이름 목록. '지구', '화성', '목성', '토성' 가운데 고른다(기본: 넷 모두). 가장 바깥 궤도가 캔버스에 꽉 차게 크기를 맞춘다
//   zones   궤도로 나뉜 구역의 기호 목록(안쪽부터. 기본 ['A', 'B', 'C', 'D', 'E']). 태양의 오른쪽으로 한 줄에 놓인다. 빈 글자는 건너뛴다. false면 기호를 붙이지 않는다
//   dots    작은 점(천체의 위치) { belt, inner, outer, seed }
//             belt   화성과 목성의 궤도 사이에 띠처럼 찍는 점의 수(0~120. 이름과 기호의 자리는 비워 두므로 실제 수는 조금 적다)
//             inner  화성의 궤도 안쪽에 찍는 점의 수(0~3)
//             outer  목성의 궤도 바깥에 찍는 점의 수(0~4. 주면 그림 전체가 조금 작아진다)
//             seed   점 자리의 씨앗(기본 7). 점은 모두 둥글고 크기만 조금씩 다르다(모양을 읽을 수 없다)
//   body    화성과 목성의 궤도 사이에서 태양 둘레의 둥근 궤도를 도는 천체 하나의 기호(예: 'X'). 작은 점보다 크게 그리고 왼쪽 아래 바깥에 기호를 두어 선으로 잇는다
// 호출 예
//   { kind: 'l1_zone', p: { zones: ['A', 'B', 'C', 'D', 'E'] } }
//   { kind: 'l1_zone', p: { orbits: ['화성', '목성'], zones: false, dots: { belt: 70, inner: 2, outer: 3 } } }
//   { kind: 'l1_zone', p: { orbits: ['화성', '목성'], zones: false, dots: { belt: 60 }, body: 'X' } }
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<radialGradient id="g-u7l1z-sun" cx=".42" cy=".4" r=".68"><stop offset="0" stop-color="#fff4b8"/><stop offset=".6" stop-color="#ffc93f"/><stop offset="1" stop-color="#f39a1d"/></radialGradient>');
  const ORDER = ['지구', '화성', '목성', '토성'], BASE = { '지구': 36, '화성': 62, '목성': 89, '토성': 116 };
  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const clampInt = (v, a, b) => { const n = Math.round(+v); return isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
  const clean = v => (typeof v === 'string' ? v.replace(/[<&]/g, '').trim() : '');

  FIG.l1_zone = p => {
    p = p && typeof p === 'object' ? p : {};
    let names = Array.isArray(p.orbits) ? ORDER.filter(n => p.orbits.indexOf(n) >= 0) : ORDER.slice();
    if (!names.length) names = ORDER.slice();
    const zonesOn = p.zones !== false, zl = Array.isArray(p.zones) ? p.zones : ['A', 'B', 'C', 'D', 'E'];
    const dots = p.dots && typeof p.dots === 'object' ? p.dots : null;
    const nBelt = dots ? clampInt(dots.belt, 0, 120) : 0, nIn = dots ? clampInt(dots.inner, 0, 3) : 0, nOut = dots ? clampInt(dots.outer, 0, 4) : 0;
    const W = 290, H = 250, cx = zonesOn ? 132 : 145, cy = 128, RS = 8;
    const k = (nOut ? 104 : 116) / BASE[names[names.length - 1]]; // 가장 바깥 궤도의 반지름을 116(바깥 점이 있으면 104)에 맞춘다
    const R = names.map(n => BASE[n] * k), Rlast = R[R.length - 1];
    const iE = names.indexOf('지구'), iM = names.indexOf('화성'), iJ = names.indexOf('목성'), belt = iM >= 0 && iJ >= 0;
    const bodyLabel = clean(p.body), bodyOn = !!bodyLabel && belt, rb = belt ? (R[iM] + R[iJ]) / 2 : 0, BODY_DEG = 215;
    const at = (r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)]; // 각도는 오른쪽이 0, 시계 반대 방향
    const gapTo = (deg, a) => { const d = Math.abs((((deg - a) % 360) + 360) % 360); return d > 180 ? 360 - d : d; };
    // 점을 찍지 않는 방향: 궤도 이름(위), 구역 기호(오른쪽), 큰 천체와 그 기호(왼쪽 아래)
    const blocked = deg => gapTo(deg, 90) < 15 || (zonesOn && gapTo(deg, 0) < 15) || (bodyOn && gapTo(deg, BODY_DEG) < 11);
    const dot = (r, deg, size) => { const q = at(r, deg); return `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${r2(size)}" fill="#8d8577"/>`; };
    let s = '';
    // 공전 궤도
    for (const r of R) s += `<circle cx="${cx}" cy="${cy}" r="${r2(r)}" fill="none" stroke="${SUB}" stroke-width="1.3"/>`;
    if (bodyOn) s += `<circle cx="${cx}" cy="${cy}" r="${r2(rb)}" fill="none" stroke="${SUB}" stroke-width="1.1"/>`;
    // 궤도 이름: 선의 맨 위를 끊고 그 자리에 적는다
    R.forEach((r, i) => {
      const drop = r - Math.sqrt(Math.max(0, r * r - 256)), ty = cy - r + drop / 2;
      s += `<rect x="${r2(cx - 16)}" y="${r2(ty - 9.5)}" width="32" height="19" fill="#fff"/>` + T(cx, ty, names[i], { size: 14 });
    });
    // 작은 점
    if (dots) {
      const rnd = rng(clampInt(dots.seed == null ? 7 : dots.seed, 1, 9999));
      if (belt && nBelt) {
        const lo = R[iM] + 5, hi = R[iJ] - 5;
        for (let i = 0; i < nBelt; i++) {
          const deg = (i + rnd() * 0.9) * 360 / nBelt, rr = lo + rnd() * (hi - lo), size = 1.1 + rnd() * 0.9;
          if (blocked(deg)) continue;
          s += dot(rr, deg, size);
        }
      }
      if (iM >= 0 && nIn) {
        const lo = Math.max(RS + 34, iE >= 0 ? R[iE] + 6 : 0), hi = Math.max(lo, R[iM] - 7), DEG = [150, 300, 40], F = [0.7, 0.4, 0.85];
        for (let i = 0; i < nIn; i++) s += dot(lo + F[i] * (hi - lo), DEG[i], 1.7);
      }
      if (iJ >= 0 && nOut) {
        const DEG = [140, 255, 320, 50], F = [0.5, 0.2, 0.9, 0.6];
        for (let i = 0; i < nOut; i++) s += dot(R[iJ] + 6 + F[i] * 8, DEG[i], 1.7);
      }
    }
    // 태양
    s += `<circle cx="${cx}" cy="${cy}" r="${RS}" fill="url(#g-u7l1z-sun)" stroke="#c2670c" stroke-width="1.8"/>` + T(cx, cy + RS + 12, '태양', { size: 14 });
    // 구역 기호: 태양의 오른쪽으로 한 줄(구역의 가운데, 맨 바깥 구역은 가장 바깥 궤도의 바로 밖)
    if (zonesOn) {
      const b = [RS].concat(R);
      for (let i = 0; i <= R.length; i++) {
        const t = clean(zl[i]);
        if (!t) continue;
        const rc = i < R.length ? (b[i] + b[i + 1]) / 2 : Rlast + 16;
        s += badge(cx + rc, cy, t, { r: 10 });
      }
    }
    // 큰 천체 하나와 기호
    if (bodyOn) {
      const B = at(rb, BODY_DEG), G = at(Rlast + 17, BODY_DEG), L = Math.hypot(B[0] - G[0], B[1] - G[1]) || 1, ux = (B[0] - G[0]) / L, uy = (B[1] - G[1]) / L;
      s += leader(G[0] + ux * 10.5, G[1] + uy * 10.5, B[0] - ux * 6, B[1] - uy * 6);
      s += `<circle cx="${r2(B[0])}" cy="${r2(B[1])}" r="5" fill="#c9ced6" stroke="${INK}" stroke-width="1.5"/>`;
      s += badge(G[0], G[1], bodyLabel, { r: 10 });
    }
    return svg(W, H, s, '태양과 행성의 공전 궤도');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/12-write.js ═════
// 중1 Ⅶ 태양계 · 레슨 1 태양계 구성 천체 · 레슨 전용 그림(묶음 2에서 더한 것)
//
//   FIG.l1_cometpath(p)
// 길쭉한 타원 궤도를 따라 태양 주위를 도는 혜성을 위에서 내려다본 그림이다(280 × 174, 그림 보기로는 한 줄에 하나).
// 왼쪽에 태양(타원의 초점), 타원 궤도 전체(가는 선), 궤도 위 세 자리의 혜성과 기호 P, Q, R, 궤도 위의 화살표 둘(혜성이 움직이는 방향).
//   P  태양에서 가장 먼 자리(그림의 오른쪽 끝)
//   Q  태양 가까이, 태양으로 다가오는 자리(그림의 왼쪽 위)
//   R  태양 가까이, 태양에서 멀어지는 자리(그림의 왼쪽 아래)
// 혜성은 P에서 위쪽 궤도를 따라 Q로, 태양을 돌아 R로, 아래쪽 궤도를 따라 다시 P로 움직인다.
//   tails  자리마다 꼬리의 모양 { P, Q, R }. 값은 아래 넷 가운데 하나(기본 'none')
//     'away'    꼬리가 태양의 반대쪽으로 뻗는다
//     'sun'     꼬리가 태양 쪽으로 뻗는다
//     'behind'  꼬리가 움직이는 방향의 뒤쪽으로 뻗는다
//     'none'    꼬리가 없다
// 꼬리의 길이, 폭, 색은 어느 자리 어느 방향이나 같다(같은 모양을 머리를 중심으로 돌려 놓는다). 그림 속 글자는 '태양'과 기호뿐이다.
// 호출 예
//   { kind: 'l1_cometpath', p: { tails: { P: 'none', Q: 'away', R: 'away' } } }
//   { kind: 'l1_cometpath', p: { tails: { P: 'behind', Q: 'behind', R: 'behind' } } }
//
//   FIG.l1_planet(p)
// 행성 하나의 겉모습을 단순하게 나타낸 작은 판이다(150 × 130, 그림 보기로는 두 칸). 짙은 남색 바탕에 둥근 행성 하나, 글자는 없다.
//   color    표면의 색 'red'(붉은색), 'gray'(회색), 'teal'(청록색). 기본 'red'
//   caps     true면 위쪽 끝과 아래쪽 끝에 흰 부분을 그린다
//   bands    true면 적도와 나란한(가로) 줄무늬 넷을 그린다
//   craters  true면 둥근 구덩이 일곱 개를 그린다
// 행성의 크기, 자리, 바탕의 작은 별은 인자와 관계없이 같다.
// 호출 예
//   { kind: 'l1_planet', p: { color: 'red', caps: true } }
//   { kind: 'l1_planet', p: { color: 'gray', craters: true, caps: true } }
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<radialGradient id="g-u7l1b-sun" cx=".42" cy=".4" r=".68"><stop offset="0" stop-color="#fff4b8"/><stop offset=".6" stop-color="#ffc93f"/><stop offset="1" stop-color="#f39a1d"/></radialGradient>');
  K.addDefs('<linearGradient id="g-u7l1b-tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86b3e8"/><stop offset="1" stop-color="#e4eefb"/></linearGradient>');
  K.addDefs('<radialGradient id="g-u7l1b-ice" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d9ec"/></radialGradient>');
  K.addDefs('<linearGradient id="g-u7l1b-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1736"/><stop offset="1" stop-color="#1c2d60"/></linearGradient>');
  K.addDefs('<radialGradient id="g-u7l1b-red" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#f6a077"/><stop offset=".6" stop-color="#d9603a"/><stop offset="1" stop-color="#b03f24"/></radialGradient>');
  K.addDefs('<radialGradient id="g-u7l1b-gray" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#e3e6ea"/><stop offset=".6" stop-color="#b3b9c2"/><stop offset="1" stop-color="#868d98"/></radialGradient>');
  K.addDefs('<radialGradient id="g-u7l1b-teal" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#b4eee8"/><stop offset=".6" stop-color="#55c2b9"/><stop offset="1" stop-color="#2a9289"/></radialGradient>');

  // ───────── FIG.l1_cometpath ─────────
  const TAILS = ['away', 'sun', 'behind', 'none'];
  FIG.l1_cometpath = p => {
    p = p && typeof p === 'object' ? p : {};
    const tails = p.tails && typeof p.tails === 'object' ? p.tails : {};
    const W = 280, H = 174, FX = 56, FY = 87, A = 104, E = 0.75, D = Math.PI / 180;
    const B = A * Math.sqrt(1 - E * E), L = A * (1 - E * E), CX = FX + A * E; // 태양이 왼쪽 초점, 태양에 가장 가까운 점은 타원의 왼쪽 끝
    const onOrbit = deg => [CX + A * Math.cos(deg * D), FY - B * Math.sin(deg * D)];
    let s = `<ellipse cx="${r2(CX)}" cy="${FY}" rx="${A}" ry="${r2(B)}" fill="none" stroke="${SUB}" stroke-width="1.3"/>`;
    // 혜성이 움직이는 방향: 위쪽 궤도에서는 왼쪽으로, 아래쪽 궤도에서는 오른쪽으로
    for (const pair of [[62, 76], [284, 298]]) {
      const a = onOrbit(pair[0]), b = onOrbit(pair[1]);
      s += arrow(a[0], a[1], b[0], b[1], { w: 2.2, head: 9 });
    }
    s += `<circle cx="${FX}" cy="${FY}" r="11" fill="url(#g-u7l1b-sun)" stroke="#c2670c" stroke-width="1.8"/>` + T(FX + 16, FY, '태양', { size: 14, anchor: 'start' });
    // nu: 태양에 가장 가까운 점에서 잰 각(움직이는 방향이 +). lx, ly: 기호의 자리(꼬리가 놓일 수 있는 방향을 피한 곳)
    const SPOTS = [{ key: 'P', nu: 180, lx: 254, ly: 65 }, { key: 'Q', nu: -100, lx: 48, ly: 18 }, { key: 'R', nu: 100, lx: 48, ly: 156 }];
    let tailsSvg = '', heads = '', marks = '';
    for (const q of SPOTS) {
      const c = Math.cos(q.nu * D), sn = Math.sin(q.nu * D), r = L / (1 + E * c);
      const x = FX - r * c, y = FY + r * sn; // 화면 좌표
      const mode = TAILS.indexOf(tails[q.key]) >= 0 ? tails[q.key] : 'none';
      let deg = null; // 꼬리가 뻗는 방향(화면에서 오른쪽이 0, 시계 방향이 +)
      if (mode === 'away') deg = Math.atan2(y - FY, x - FX) / D;
      else if (mode === 'sun') deg = Math.atan2(FY - y, FX - x) / D;
      else if (mode === 'behind') deg = Math.atan2(-(E + c), -sn) / D; // 화면에서의 속도는 (sin nu, E + cos nu)에 비례한다
      if (deg !== null) {
        tailsSvg += `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(deg)})">` +
          `<path d="M0,-3.5 L23,-6.5 Q29.5,0 23,6.5 L0,3.5 Z" fill="url(#g-u7l1b-tail)" stroke="#5f7fa6" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M7,0 L21,0 M8,-2 L20,-3.8 M8,2 L20,3.8" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".75"/></g>`;
      }
      heads += `<circle cx="${r2(x)}" cy="${r2(y)}" r="6" fill="url(#g-u7l1b-ice)" stroke="${INK}" stroke-width="1.8"/>`;
      marks += badge(q.lx, q.ly, q.key, { r: 10 });
    }
    return svg(W, H, s + tailsSvg + heads + marks, '태양과 혜성의 궤도');
  };

  // ───────── FIG.l1_planet ─────────
  FIG.l1_planet = p => {
    p = p && typeof p === 'object' ? p : {};
    const color = ['red', 'gray', 'teal'].indexOf(p.color) >= 0 ? p.color : 'red';
    const W = 150, H = 130, cx = 75, cy = 65, R = 44;
    const BAND = { red: '#8f3520', gray: '#6f7580', teal: '#1d7f78' }[color];
    const half = y => Math.sqrt(Math.max(0, R * R - (y - cy) * (y - cy))); // 높이 y에서 원의 반폭
    let s = `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="url(#g-u7l1b-night)"/>`;
    for (const q of [[14, 18, 1.2], [132, 24, 1], [22, 104, 1], [128, 100, 1.3], [138, 62, 0.9], [10, 64, 0.9]]) s += `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#dfe6ff" opacity=".6"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g-u7l1b-${color})"/>`;
    // 적도와 나란한 줄무늬(원 안쪽만 채운 가로 띠)
    if (p.bands === true) {
      for (const f of [[-0.6, -0.42], [-0.22, -0.04], [0.16, 0.34], [0.54, 0.7]]) {
        const y1 = cy + f[0] * R, y2 = cy + f[1] * R, a = half(y1), b = half(y2);
        s += `<path d="M${r2(cx - a)},${r2(y1)} L${r2(cx + a)},${r2(y1)} A${R},${R} 0 0 1 ${r2(cx + b)},${r2(y2)} L${r2(cx - b)},${r2(y2)} A${R},${R} 0 0 1 ${r2(cx - a)},${r2(y1)} Z" fill="${BAND}" opacity=".5"/>`;
      }
    }
    // 둥근 구덩이
    if (p.craters === true) {
      for (const q of [[-0.42, -0.28, 0.15], [0.3, -0.4, 0.11], [0.02, 0.02, 0.18], [0.5, 0.12, 0.12], [-0.5, 0.3, 0.13], [0.1, 0.45, 0.1], [-0.12, -0.5, 0.08]]) {
        const x = cx + q[0] * R, y = cy + q[1] * R, rr = q[2] * R;
        s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rr)}" fill="#1d2330" opacity=".2"/>` +
          `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rr)}" fill="none" stroke="#1d2330" stroke-width="1" opacity=".45"/>` +
          `<path d="M${r2(x - rr * 0.7)},${r2(y + rr * 0.7)} A${r2(rr)},${r2(rr)} 0 0 0 ${r2(x + rr * 0.7)},${r2(y + rr * 0.7)}" fill="none" stroke="#ffffff" stroke-width="1" opacity=".5"/>`;
      }
    }
    // 위쪽 끝과 아래쪽 끝의 흰 부분(가장자리는 원의 호, 안쪽 경계는 완만한 물결)
    if (p.caps === true) {
      const h = 0.74 * R, a = half(cy - h), yt = cy - h, yb = cy + h;
      s += `<path d="M${r2(cx - a)},${r2(yt)} A${R},${R} 0 0 1 ${r2(cx + a)},${r2(yt)} Q${r2(cx + a / 2)},${r2(yt + 4.5)} ${cx},${r2(yt + 1.5)} Q${r2(cx - a / 2)},${r2(yt - 1.5)} ${r2(cx - a)},${r2(yt)} Z" fill="#ffffff" stroke="#b9c7d8" stroke-width="1" stroke-linejoin="round"/>`;
      s += `<path d="M${r2(cx - a)},${r2(yb)} A${R},${R} 0 0 0 ${r2(cx + a)},${r2(yb)} Q${r2(cx + a / 2)},${r2(yb - 4.5)} ${cx},${r2(yb - 1.5)} Q${r2(cx - a / 2)},${r2(yb + 1.5)} ${r2(cx - a)},${r2(yb)} Z" fill="#ffffff" stroke="#b9c7d8" stroke-width="1" stroke-linejoin="round"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    return svg(W, H, s, '행성의 모습');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/13-write.js ═════
// 중1 Ⅶ 태양계 · 레슨 1 태양계 구성 천체 · 레슨 전용 그림(묶음 3에서 더한 것)
//
//   FIG.l1_axis(p)
// 행성 하나의 색과 자전축이 기울어진 정도를 옆에서 본 모습으로 나타낸 작은 판이다(150 × 130, 그림 보기로는 두 칸).
// 짙은 남색 바탕, 가로로 그은 점선(공전 궤도면), 가운데 행성, 행성을 꿰뚫는 노란 실선(자전축). 글자는 '공전 궤도면'과 '자전축'뿐이다(행성 이름은 적지 않는다).
//   color  행성의 겉모습. 'teal'(청록색, 무늬 없음), 'orange'(주황색 바탕에 줄무늬 넷). 기본 'teal'
//   axis   자전축의 기울기. 'flat'(공전 궤도면과 거의 나란), 'tilt'(비스듬), 'up'(공전 궤도면에 수직). 기본 'flat'
// 줄무늬는 늘 자전축에 수직으로(적도와 나란하게) 그린다. 자전축과 함께 돌려 놓으므로 축이 누우면 줄무늬는 선다.
// 행성의 크기와 자리, 점선, '공전 궤도면' 글자와 지시선, 바탕의 작은 별은 인자와 관계없이 같다.
// '자전축' 글자는 자전축의 위쪽 끝 가까이에 놓는다(축의 기울기에 따라 자리가 다르다). 각도 값은 그림에 적지 않는다.
// 호출 예
//   { kind: 'l1_axis', p: { color: 'teal', axis: 'flat' } }
//   { kind: 'l1_axis', p: { color: 'orange', axis: 'up' } }
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<linearGradient id="g-u7l1c-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1736"/><stop offset="1" stop-color="#1c2d60"/></linearGradient>');
  K.addDefs('<radialGradient id="g-u7l1c-teal" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#b4eee8"/><stop offset=".6" stop-color="#55c2b9"/><stop offset="1" stop-color="#2a9289"/></radialGradient>');
  K.addDefs('<radialGradient id="g-u7l1c-orange" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#ffe0ad"/><stop offset=".6" stop-color="#f0a850"/><stop offset="1" stop-color="#c9792a"/></radialGradient>');

  // 자전축이 공전 궤도면(가로 점선)과 이루는 기울기(도). 그림에는 적지 않는다
  const AXIS_DEG = { flat: 12, tilt: 50, up: 90 };
  // '자전축' 글자의 자리 [x, y, 맞춤]. 자전축의 위쪽 끝 가까이, 행성과 선을 피한 곳
  const AXIS_LABEL = { flat: [122, 37, 'middle'], tilt: [103, 17, 'middle'], up: [83, 22, 'start'] };
  // 어두운 바탕 위의 글자(흰 글자에 짙은 테두리)
  const onDark = (x, y, t, anchor) => `<text x="${r2(x)}" y="${r2(y)}" font-size="14" font-weight="700" fill="#ffffff" text-anchor="${anchor}" dominant-baseline="central" stroke="#0c1533" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${t}</text>`;

  FIG.l1_axis = p => {
    p = p && typeof p === 'object' ? p : {};
    const color = p.color === 'orange' ? 'orange' : 'teal';
    const axis = Object.prototype.hasOwnProperty.call(AXIS_DEG, p.axis) ? p.axis : 'flat';
    const W = 150, H = 130, cx = 75, cy = 62, R = 27, HALF = 41;
    const turn = 90 - AXIS_DEG[axis]; // 곧게 선 축을 화면에서 시계 방향으로 돌리는 각
    const half = y => Math.sqrt(Math.max(0, R * R - (y - cy) * (y - cy))); // 높이 y에서 원의 반폭
    let s = `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="url(#g-u7l1c-night)"/>`;
    // 바탕의 작은 별(글자와 선이 놓이지 않는 자리)
    for (const q of [[14, 16, 1.1], [40, 26, 0.9], [16, 104, 1], [52, 118, 0.9], [141, 14, 1]]) s += `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#dfe6ff" opacity=".6"/>`;
    // 공전 궤도면: 가로 점선(행성 뒤로 지난다)
    s += `<line x1="5" y1="${cy}" x2="145" y2="${cy}" stroke="#c9d4f5" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    // '공전 궤도면' 글자와 지시선(오른쪽 아래 구석에서 점선의 오른쪽 끝 가까이로)
    s += `<line x1="134" y1="109" x2="134" y2="65" stroke="#e8ecf7" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`;
    s += onDark(145, 118, '공전 궤도면', 'end');
    // 행성
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g-u7l1c-${color})"/>`;
    let turned = '';
    if (color === 'orange') { // 자전축에 수직인 줄무늬(원 안쪽만 채운 띠)
      for (const f of [[-0.6, -0.42], [-0.22, -0.04], [0.16, 0.34], [0.54, 0.7]]) {
        const y1 = cy + f[0] * R, y2 = cy + f[1] * R, a = half(y1), b = half(y2);
        turned += `<path d="M${r2(cx - a)},${r2(y1)} L${r2(cx + a)},${r2(y1)} A${R},${R} 0 0 1 ${r2(cx + b)},${r2(y2)} L${r2(cx - b)},${r2(y2)} A${R},${R} 0 0 1 ${r2(cx - a)},${r2(y1)} Z" fill="#9c4f14" opacity=".5"/>`;
      }
    }
    // 자전축: 행성 안쪽은 가는 점선, 바깥쪽은 노란 실선
    turned += `<line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".6"/>`;
    const outer = `<line x1="${cx}" y1="${cy - HALF}" x2="${cx}" y2="${cy - R}" stroke="#ffd866" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="${cx}" y1="${cy + R}" x2="${cx}" y2="${cy + HALF}" stroke="#ffd866" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<g transform="rotate(${turn} ${cx} ${cy})">${turned}</g>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    s += `<g transform="rotate(${turn} ${cx} ${cy})">${outer}</g>`;
    // '자전축' 글자
    const L = AXIS_LABEL[axis];
    s += onDark(L[0], L[1], '자전축', L[2]);
    return svg(W, H, s, '행성과 자전축');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l1/51-fixt1.js ═════
// 중1 Ⅶ 태양계 · 레슨 1 태양계 구성 천체 · 레슨 전용 그림 고침(15번 검수 반영)
//
//   FIG.l1_cometpath(p)   같은 이름으로 다시 정의한다(이 그림은 15번만 쓴다)
// 길쭉한 타원 궤도를 따라 태양 주위를 도는 혜성을 위에서 내려다본 그림이다(290 × 202, 그림 보기로는 한 줄에 하나).
// 왼쪽에 태양(타원의 초점), 타원 궤도 전체(가는 선), 궤도 위 세 자리의 혜성과 기호 P, Q, R, 궤도 위의 화살표 둘(혜성이 움직이는 방향).
//   P  태양에서 가장 먼 자리(그림의 오른쪽 끝)
//   Q  태양 가까이, 태양으로 다가오는 자리(태양의 바로 위)
//   R  태양 가까이, 태양에서 멀어지는 자리(태양의 바로 아래)
// 혜성은 P에서 위쪽 궤도를 따라 Q로, 태양을 돌아 R로, 아래쪽 궤도를 따라 다시 P로 움직인다.
//   tails  자리마다 꼬리의 모양 { P, Q, R }. 값은 아래 넷 가운데 하나(기본 'none')
//     'away'    꼬리가 태양의 반대쪽으로 뻗는다
//     'sun'     꼬리가 태양 쪽으로 뻗는다
//     'behind'  꼬리가 움직이는 방향의 뒤쪽으로 뻗는다(궤도의 접선을 따라 뒤로)
//     'none'    꼬리가 없다
// 고친 곳
//   - Q와 R를 태양의 바로 위와 바로 아래(태양에 가장 가까운 점에서 궤도를 4분의 1쯤 돈 자리)에 놓았다.
//     Q에서 태양 반대쪽 꼬리는 곧게 위로, 뒤쪽 꼬리는 궤도를 따라 오른쪽 위로 누워 두 방향이 크게 벌어진다. R에서는 아래와 왼쪽 위로 갈린다.
//   - 꼬리를 길게(40), 끝을 넓게(16) 그렸다. 길이, 폭, 색은 어느 자리 어느 방향이나 같다(같은 모양을 머리를 중심으로 돌려 놓는다).
//   - 기호는 꼬리가 놓일 수 있는 방향(태양 쪽, 태양 반대쪽, 뒤쪽)을 모두 피한 자리에 머리에서 떼어 놓았다(Q는 왼쪽 위, R는 왼쪽 아래, P는 오른쪽 위).
// 그림 속 글자는 '태양'과 기호뿐이다. 천체의 종류를 알려 주는 이름은 그림과 설명글 어디에도 적지 않는다.
// 호출 예
//   { kind: 'l1_cometpath', p: { tails: { P: 'none', Q: 'away', R: 'away' } } }
//   { kind: 'l1_cometpath', p: { tails: { P: 'behind', Q: 'behind', R: 'behind' } } }
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  K.addDefs('<radialGradient id="g-u7l1d-sun" cx=".42" cy=".4" r=".68"><stop offset="0" stop-color="#fff4b8"/><stop offset=".6" stop-color="#ffc93f"/><stop offset="1" stop-color="#f39a1d"/></radialGradient>');
  K.addDefs('<linearGradient id="g-u7l1d-tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#86b3e8"/><stop offset="1" stop-color="#e4eefb"/></linearGradient>');
  K.addDefs('<radialGradient id="g-u7l1d-ice" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d9ec"/></radialGradient>');

  const TAILS = ['away', 'sun', 'behind', 'none'];
  FIG.l1_cometpath = p => {
    p = p && typeof p === 'object' ? p : {};
    const tails = p.tails && typeof p.tails === 'object' ? p.tails : {};
    const W = 290, H = 202, FX = 52, FY = 101, A = 108, E = 0.7, D = Math.PI / 180;
    const B = A * Math.sqrt(1 - E * E), L = A * (1 - E * E), CX = FX + A * E; // 태양이 왼쪽 초점, 태양에 가장 가까운 점은 타원의 왼쪽 끝
    const onOrbit = deg => [CX + A * Math.cos(deg * D), FY - B * Math.sin(deg * D)];
    let s = `<ellipse cx="${r2(CX)}" cy="${FY}" rx="${A}" ry="${r2(B)}" fill="none" stroke="${SUB}" stroke-width="1.3"/>`;
    // 혜성이 움직이는 방향: 위쪽 궤도에서는 왼쪽으로, 아래쪽 궤도에서는 오른쪽으로
    for (const pair of [[60, 74], [286, 300]]) {
      const a = onOrbit(pair[0]), b = onOrbit(pair[1]);
      s += arrow(a[0], a[1], b[0], b[1], { w: 2.2, head: 9 });
    }
    s += `<circle cx="${FX}" cy="${FY}" r="10" fill="url(#g-u7l1d-sun)" stroke="#c2670c" stroke-width="1.8"/>` + T(FX + 15, FY, '태양', { size: 14, anchor: 'start' });
    // nu: 태양에 가장 가까운 점에서 잰 각(움직이는 방향이 +). dx, dy: 머리에서 기호까지(꼬리가 놓일 수 있는 방향을 모두 피한 쪽)
    const SPOTS = [{ key: 'P', nu: 180, dx: 16, dy: -24 }, { key: 'Q', nu: -90, dx: -23, dy: -13 }, { key: 'R', nu: 90, dx: -23, dy: 13 }];
    let tailsSvg = '', heads = '', marks = '';
    for (const q of SPOTS) {
      const c = Math.cos(q.nu * D), sn = Math.sin(q.nu * D), r = L / (1 + E * c);
      const x = FX - r * c, y = FY + r * sn; // 화면 좌표
      const mode = TAILS.indexOf(tails[q.key]) >= 0 ? tails[q.key] : 'none';
      let deg = null; // 꼬리가 뻗는 방향(화면에서 오른쪽이 0, 시계 방향이 +)
      if (mode === 'away') deg = Math.atan2(y - FY, x - FX) / D;
      else if (mode === 'sun') deg = Math.atan2(FY - y, FX - x) / D;
      else if (mode === 'behind') deg = Math.atan2(-(E + c), -sn) / D; // 화면에서의 속도는 (sin nu, E + cos nu)에 비례한다
      if (deg !== null) {
        tailsSvg += `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${r2(deg)})">` +
          `<path d="M0,-4 L35,-8 Q45,0 35,8 L0,4 Z" fill="url(#g-u7l1d-tail)" stroke="#5f7fa6" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="M9,0 L36,0 M10,-2.4 L34,-5.2 M10,2.4 L34,5.2" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".75"/></g>`;
      }
      heads += `<circle cx="${r2(x)}" cy="${r2(y)}" r="6" fill="url(#g-u7l1d-ice)" stroke="${INK}" stroke-width="1.8"/>`;
      marks += badge(x + q.dx, y + q.dy, q.key, { r: 10 });
    }
    return svg(W, H, s + tailsSvg + heads + marks, '태양과 혜성의 궤도');
  };
})(FIG);

/* ====================== 레슨 2 행성 분류 ====================== */
// 중1 Ⅶ 태양계 · 레슨 2 행성 분류 · 레슨 전용 그림(FIG.l2_이름). 공용 그림(figs/common.js)은 쓰지 않는다.
//
//   FIG.l2_bars  values([4.0, 0.4, 9.4, 0.9, 0.5]), labels(['(가)', …]), yMax(10), yStep(2), yLabel('반지름(지구 = 1)'), ref(1), refLabel('지구의 반지름')
// 이름을 가린 행성의 반지름 막대그래프다(03번, 330 × 232). 세로축은 0부터 yMax까지 yStep 간격의 눈금선, 가로축은 행성의 기호다.
// 막대의 높이는 값에 비례한다. 막대 위에 값을 적지 않는다. ref의 높이에 가로 점선을 긋고 오른쪽 끝 위에 refLabel을 적는다(ref를 0 이하로 주면 긋지 않는다).
// 기본값의 차례는 천왕성 4.0, 수성 0.4, 토성 9.4, 금성 0.9, 화성 0.5다(GUIDE.md 8절의 값). 행성의 이름은 그림에 적지 않는다.
// refLabel은 오른쪽 두 막대의 위에 놓이므로, 오른쪽 두 막대의 값이 ref보다 작을 때만 겹치지 않는다.
//
//   FIG.l2_venn  left('지구형 행성'), right('목성형 행성'), marks(['A', 'B', 'C'])
// 겹친 원 둘이다(04번, 340 × 200). 왼쪽 원 위에 left, 오른쪽 원 위에 right를 적고, 왼쪽만의 부분, 겹친 부분, 오른쪽만의 부분에 marks를 차례로 적는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, line2 } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const txt = (v, d) => (typeof v === 'string' && v ? v.replace(/[<>&]/g, '') : d);

  FIG.l2_bars = p => {
    p = p && typeof p === 'object' ? p : {};
    const DEF = [4.0, 0.4, 9.4, 0.9, 0.5], NAMES = ['(가)', '(나)', '(다)', '(라)', '(마)'];
    const vals = (Array.isArray(p.values) && p.values.length >= 2 && p.values.length <= 6 ? p.values : DEF).map((v, i) => Math.max(0, fin(v, DEF[i] || 1)));
    const names = vals.map((_, i) => txt(Array.isArray(p.labels) ? p.labels[i] : null, NAMES[i] || ''));
    const yStep = Math.max(0.001, fin(p.yStep, 2)), yMax = Math.max(yStep, fin(p.yMax, 10)), ref = fin(p.ref, 1);
    const W = 330, H = 232, x0 = 58, x1 = 318, yT = 18, y0 = 196, sy = v => y0 - (y0 - yT) * Math.min(v, yMax) / yMax;
    let s = '';
    for (let v = 0; v <= yMax + 1e-9; v += yStep) {
      const y = sy(v);
      if (v > 0) s += `<line x1="${x0}" y1="${r2(y)}" x2="${x1}" y2="${r2(y)}" stroke="#d5dbe4" stroke-width="1"/>`;
      s += T(x0 - 8, y, String(Math.round(v * 100) / 100), { size: 14, anchor: 'end', halo: false });
    }
    const slot = (x1 - x0) / vals.length, bw = Math.min(28, slot * 0.56);
    vals.forEach((v, i) => {
      const cx = x0 + slot * (i + 0.5), y = sy(v);
      s += `<rect x="${r2(cx - bw / 2)}" y="${r2(y)}" width="${r2(bw)}" height="${r2(y0 - y)}" fill="#8fbbe9" stroke="${INK}" stroke-width="1.6"/>`;
      s += T(cx, y0 + 17, names[i], { size: 14, weight: 700, halo: false });
    });
    if (ref > 0 && ref <= yMax) {
      const y = sy(ref);
      s += `<line x1="${x0}" y1="${r2(y)}" x2="${x1}" y2="${r2(y)}" stroke="${K.RED}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
      s += T(x1 - 3, y - 11, txt(p.refLabel, '지구의 반지름'), { size: 14, anchor: 'end', fill: K.RED });
    }
    s += line2([[x0, yT - 6], [x0, y0], [x1 + 4, y0]], INK, 2);
    const yl = txt(p.yLabel, '반지름(지구 = 1)'), my = (yT + y0) / 2;
    s += `<g transform="rotate(-90 15 ${my})">${T(15, my, yl, { size: 14, halo: false })}</g>`;
    return svg(W, H, s, '막대그래프');
  };

  FIG.l2_venn = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 340, H = 200, R = 76, cy = 118, xL = 128, xR = 212;
    const m = Array.isArray(p.marks) ? p.marks : [];
    const mark = i => txt(m[i], ['A', 'B', 'C'][i]);
    let s = `<circle cx="${xL}" cy="${cy}" r="${R}" fill="#4a93e6" fill-opacity=".16" stroke="none"/><circle cx="${xR}" cy="${cy}" r="${R}" fill="#f0a23c" fill-opacity=".2" stroke="none"/>`;
    s += `<circle cx="${xL}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="${xR}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    s += T(xL - 24, 22, txt(p.left, '지구형 행성'), { size: 15 }) + T(xR + 24, 22, txt(p.right, '목성형 행성'), { size: 15 });
    s += T(xL - 42, cy, mark(0), { size: 19, weight: 800 }) + T((xL + xR) / 2, cy, mark(1), { size: 19, weight: 800 }) + T(xR + 42, cy, mark(2), { size: 19, weight: 800 });
    return svg(W, H, s, '겹친 두 원');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  K.addDefs('<radialGradient id="g-l2m-planet" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#f3f5f9"/><stop offset="1" stop-color="#b7c1d1"/></radialGradient>');

  // FIG.l2_model  big(true), ring(true), moons(5)
  // 행성 하나를 지구와 비교해 단순하게 나타낸 작은 판이다(08번의 그림 보기, 166 × 126. 다섯 장의 크기가 같다).
  // 왼쪽의 점선 원이 지구(아래에 "지구"), 오른쪽의 실선 원이 행성이다. 행성의 색은 다섯 장이 같다(표면이 무엇인지 알려 주지 않는 옅은 회색).
  //   big    true면 행성이 지구보다 크다(반지름 30, 지구는 10). false면 지구보다 작다(반지름 6)
  //   ring   true면 행성 둘레에 가는 타원(고리)을 그린다. 선은 가늘게만 그린다(뚜렷한 고리와 희미한 고리를 가르지 않는다)
  //   moons  위성을 나타내는 작은 점의 수(0~5). 자리는 정해져 있고, 작은 행성에서는 행성 쪽으로 절반만큼 당겨 놓는다(지구의 위성으로 읽히지 않게)
  // 크기는 큰지 작은지만 나타낸다(실제 비율이 아니다). 위성의 수와 자리도 실제와 다르다. 발문에 이 약속을 적는다.
  FIG.l2_model = p => {
    p = p && typeof p === 'object' ? p : {};
    const big = p.big !== false, ring = p.ring !== false;
    const nm = typeof p.moons === 'number' && isFinite(p.moons) ? Math.max(0, Math.min(5, Math.round(p.moons))) : 5;
    const W = 166, H = 126, ex = 24, cx = 102, cy = 62, rE = 10, R = big ? 30 : 6;
    let s = '';
    // 지구(점선 원)와 이름
    s += `<circle cx="${ex}" cy="${cy}" r="${rE}" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    s += T(ex, cy + rE + 16, '지구', { size: 14, halo: false });
    // 고리: 뒤쪽 타원 → 행성 → 앞쪽 반타원 차례로 그려 행성을 감싼 것처럼 보이게 한다
    const rx = r2(R * 1.72 + 2), ry = r2((R * 1.72 + 2) * 0.24), rot = `rotate(-10 ${cx} ${cy})`;
    if (ring) s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="1.4" transform="${rot}"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g-l2m-planet)" stroke="${INK}" stroke-width="2"/>`;
    if (ring) s += `<path d="M${r2(cx - rx)},${cy} A${rx},${ry} 0 0 0 ${r2(cx + rx)},${cy}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" transform="${rot}"/>`;
    // 위성(작은 점). 큰 행성에서는 고리 바깥, 작은 행성에서는 절반 거리
    const OFF = [[-38, -32], [30, -42], [50, 34], [10, 50], [-32, 40]], k = big ? 1 : 0.5;
    for (let i = 0; i < nm; i++) {
      const x = cx + OFF[i][0] * k, y = cy + OFF[i][1] * k;
      s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.8" fill="#7d8798" stroke="${INK}" stroke-width="1"/>`;
    }
    return svg(W, H, s, '행성의 모습');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l2_scatter  points([{ x, y, label }]), w(320), h(240), xLabel('반지름'), yLabel('질량'), big('크다'), earthLabel('지구')
  // 행성의 반지름(가로)과 질량(세로)을 지구와 비교해 나타낸 점 그림이다(17번. 22번의 그림 보기로도 쓸 수 있다).
  // 눈금 숫자는 없다. 두 축은 화살표이고 화살표 끝 쪽에 big('크다')을 적는다. 지구의 자리(파란 점과 '지구')를 지나는 가로, 세로 점선을 긋는다.
  //   points  행성의 목록(6개까지). 기호가 든 동그라미가 그 행성의 자리다.
  //           x는 반지름, y는 질량이고 값은 -1~1이다. 음수면 지구보다 작은 쪽(왼쪽, 아래쪽), 양수면 지구보다 큰 쪽(오른쪽, 위쪽)이며
  //           절댓값이 클수록 지구의 점선에서 멀다. 0은 쓰지 않는다(어느 쪽인지 알 수 없다). 값이 0에 가까워도 동그라미는 점선에 닿지 않는다.
  //           label은 한 글자(P)면 동그란 딱지, ㉠ 같은 글자면 그 글자 그대로, 두 글자 이상이면 둥근 이름표로 찍힌다.
  //   w, h    캔버스 크기(200~340, 170~250). 그림 보기로 쓸 때는 다섯 장에 같은 값을 준다(예: 230, 190).
  // 무리를 묶는 테두리, 행성의 이름, 무리의 이름은 그리지 않는다. 점의 자리는 지구보다 큰지 작은지만 나타낸다고 발문에 적는다.
  // 조심: '지구' 글자가 지구 점의 왼쪽 위에 놓이므로, 반지름은 작고 질량은 큰 쪽(왼쪽 위)에 0에 가까운 값으로 점을 두면 글자와 겹친다.
  //       같은 쪽에 두 점을 둘 때는 x나 y의 차를 0.4 이상으로 준다(동그라미끼리 겹치지 않게).
  FIG.l2_scatter = p => {
    p = p && typeof p === 'object' ? p : {};
    const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const txt = (v, d) => (typeof v === 'string' ? v.replace(/[<>&]/g, '').trim() : d);
    const W = Math.round(Math.max(200, Math.min(340, fin(p.w, 320)))), H = Math.round(Math.max(170, Math.min(250, fin(p.h, 240))));
    const x0 = 34, x1 = W - 12, yT = 14, y0 = H - 36;
    const ex = x0 + 0.42 * (x1 - x0), ey = y0 - 0.42 * (y0 - yT);
    const xLabel = txt(p.xLabel, '반지름'), yLabel = txt(p.yLabel, '질량'), big = txt(p.big, '크다'), eLabel = txt(p.earthLabel, '지구');
    let s = '';
    // 지구의 반지름과 질량을 나타내는 점선
    s += `<line x1="${r2(ex)}" y1="${y0}" x2="${r2(ex)}" y2="${yT + 12}" stroke="${SUB}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    s += `<line x1="${x0}" y1="${r2(ey)}" x2="${x1 - 12}" y2="${r2(ey)}" stroke="${SUB}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    // 두 축(화살표)
    s += arrow(x0, y0, x1, y0, { color: INK, w: 2 }) + arrow(x0, y0, x0, yT, { color: INK, w: 2 });
    // 축의 이름과 '크다'
    if (xLabel) s += T((x0 + x1) / 2, y0 + 18, xLabel, { size: 14, weight: 700, halo: false });
    if (big) s += T(x1, y0 + 18, big, { size: 14, weight: 500, anchor: 'end', halo: false, fill: '#475467' });
    const my = (yT + y0) / 2;
    if (yLabel) s += `<g transform="rotate(-90 13 ${r2(my)})">${T(13, my, yLabel, { size: 14, weight: 700, halo: false })}</g>`;
    if (big) s += `<g transform="rotate(-90 13 ${yT + 16})">${T(13, yT + 16, big, { size: 14, weight: 500, halo: false, fill: '#475467' })}</g>`;
    // 지구의 자리
    s += `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="6" fill="#3b8de6" stroke="${INK}" stroke-width="1.6"/>`;
    if (eLabel) s += T(ex - 10, ey - 13, eLabel, { size: 14, weight: 700, anchor: 'end' });
    // 행성의 자리(기호가 든 동그라미)
    const cl = v => Math.max(-1, Math.min(1, fin(v, 0.5)));
    const fx = v => (v < 0 ? (ex - 15) + v * ((ex - 15) - (x0 + 15)) : (ex + 15) + v * ((x1 - 24) - (ex + 15)));
    const fy = v => (v < 0 ? (ey + 15) - v * ((y0 - 15) - (ey + 15)) : (ey - 15) - v * ((ey - 15) - (yT + 24)));
    const ringed = t => /^[①-⑳㉠-㉻]$/.test(t);
    const FILL = '#fff1bf';
    const pts = (Array.isArray(p.points) ? p.points : []).filter(q => q && typeof q === 'object').slice(0, 6);
    for (const q of pts) {
      const x = fx(cl(q.x)), y = fy(cl(q.y)), t = txt(q.label, '');
      if (!t) s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="5" fill="${INK}"/>`;
      else if (ringed(t)) s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="10.5" fill="${FILL}"/>` + T(x, y, t, { size: 18, weight: 700, halo: false });
      else if ([...t].length === 1) s += badge(x, y, t, { r: 11, fill: FILL });
      else {
        const w = [...t].reduce((a, c) => a + (c.codePointAt(0) > 0x2E7F ? 14 : 8.5), 0) + 12;
        s += `<rect x="${r2(x - w / 2)}" y="${r2(y - 11)}" width="${r2(w)}" height="22" rx="11" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>` + T(x, y + 0.5, t, { size: 14, weight: 800, halo: false });
      }
    }
    return svg(W, H, s, '행성의 반지름과 질량');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 3(18~22번)은 새 그림을 만들지 않았다. 19번은 l2_bars, 21번은 l2_venn, 22번은 l2_scatter를 인자만 바꿔 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l2/51-fixt1.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // FIG.l2_scatter  points([{ x, y, label }]), w(320), h(240), xLabel('반지름'), yLabel('질량'), big('크다'), earthLabel('지구')
  // 행성의 반지름(가로)과 질량(세로)을 지구와 비교해 나타낸 점 그림이다(17번, 22번의 그림 보기).
  // 눈금 숫자는 없다. 두 축은 화살표다. 지구의 자리(파란 점과 '지구')를 지나는 가로, 세로 점선을 긋는다.
  // 글자는 모두 바로 선 가로 글자다. 가로축의 이름은 축 아래 가운데에, big('크다')은 가로축 화살표 끝 아래에 적는다.
  // 세로축의 이름은 축 왼쪽 가운데 높이에, big('크다')은 세로축 화살표 끝의 왼쪽 옆에 적는다(글자를 눕히지 않는다).
  // 세로축 왼쪽에 글자가 들어가도록 그림 영역의 왼쪽 끝을 글자 폭에 맞춰 잡는다(두 글자 이름이면 44).
  //   points  행성의 목록(6개까지). 기호가 든 동그라미가 그 행성의 자리다.
  //           x는 반지름, y는 질량이고 값은 -1~1이다. 음수면 지구보다 작은 쪽(왼쪽, 아래쪽), 양수면 지구보다 큰 쪽(오른쪽, 위쪽)이며
  //           절댓값이 클수록 지구의 점선에서 멀다. 0은 쓰지 않는다(어느 쪽인지 알 수 없다). 값이 0에 가까워도 동그라미는 점선에 닿지 않는다.
  //           label은 한 글자(P)면 동그란 딱지, ㉠ 같은 글자면 그 글자 그대로, 두 글자 이상이면 둥근 이름표로 찍힌다.
  //   w, h    캔버스 크기(200~340, 170~250). 그림 보기로 쓸 때는 다섯 장에 같은 값을 준다(예: 230, 190).
  // 무리를 묶는 테두리, 행성의 이름, 무리의 이름은 그리지 않는다. 점의 자리는 지구보다 큰지 작은지만 나타낸다고 발문에 적는다.
  // 조심: '지구' 글자가 지구 점의 왼쪽 위에 놓이므로, 반지름은 작고 질량은 큰 쪽(왼쪽 위)에 0에 가까운 값으로 점을 두면 글자와 겹친다.
  //       같은 쪽에 두 점을 둘 때는 x나 y의 차를 0.4 이상으로 준다(동그라미끼리 겹치지 않게).
  //       세로축의 이름은 두세 글자까지가 알맞다(길면 그림 영역이 그만큼 좁아진다).
  FIG.l2_scatter = p => {
    p = p && typeof p === 'object' ? p : {};
    const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const txt = (v, d) => (typeof v === 'string' ? v.replace(/[<>&]/g, '').trim() : d);
    const tw = t => [...t].reduce((a, c) => a + (c.codePointAt(0) > 0x2E7F ? 14 : 8.5), 0);
    const W = Math.round(Math.max(200, Math.min(340, fin(p.w, 320)))), H = Math.round(Math.max(170, Math.min(250, fin(p.h, 240))));
    const xLabel = txt(p.xLabel, '반지름'), yLabel = txt(p.yLabel, '질량'), big = txt(p.big, '크다'), eLabel = txt(p.earthLabel, '지구');
    // 세로축 왼쪽의 글자 자리: 왼쪽 여백 6, 글자, 축과의 틈 10
    const x0 = Math.min(80, Math.max(44, Math.round(16 + Math.max(tw(yLabel), tw(big))))), x1 = W - 12, yT = 14, y0 = H - 36;
    const ex = x0 + 0.42 * (x1 - x0), ey = y0 - 0.42 * (y0 - yT);
    let s = '';
    // 지구의 반지름과 질량을 나타내는 점선
    s += `<line x1="${r2(ex)}" y1="${y0}" x2="${r2(ex)}" y2="${yT + 12}" stroke="${SUB}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    s += `<line x1="${x0}" y1="${r2(ey)}" x2="${x1 - 12}" y2="${r2(ey)}" stroke="${SUB}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    // 두 축(화살표)
    s += arrow(x0, y0, x1, y0, { color: INK, w: 2 }) + arrow(x0, y0, x0, yT, { color: INK, w: 2 });
    // 가로축의 이름과 '크다'(축 아래)
    if (xLabel) s += T((x0 + x1) / 2, y0 + 18, xLabel, { size: 14, weight: 700, halo: false });
    if (big) s += T(x1, y0 + 18, big, { size: 14, weight: 500, anchor: 'end', halo: false, fill: '#475467' });
    // 세로축의 이름과 '크다'(축 왼쪽, 바로 선 가로 글자)
    const my = (yT + y0) / 2;
    if (yLabel) s += T(x0 - 10, my, yLabel, { size: 14, weight: 700, anchor: 'end', halo: false });
    if (big) s += T(x0 - 10, yT + 9, big, { size: 14, weight: 500, anchor: 'end', halo: false, fill: '#475467' });
    // 지구의 자리
    s += `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="6" fill="#3b8de6" stroke="${INK}" stroke-width="1.6"/>`;
    if (eLabel) s += T(ex - 10, ey - 13, eLabel, { size: 14, weight: 700, anchor: 'end' });
    // 행성의 자리(기호가 든 동그라미)
    const cl = v => Math.max(-1, Math.min(1, fin(v, 0.5)));
    const fx = v => (v < 0 ? (ex - 15) + v * ((ex - 15) - (x0 + 15)) : (ex + 15) + v * ((x1 - 24) - (ex + 15)));
    const fy = v => (v < 0 ? (ey + 15) - v * ((y0 - 15) - (ey + 15)) : (ey - 15) - v * ((ey - 15) - (yT + 24)));
    const ringed = t => /^[①-⑳㉠-㉻]$/.test(t);
    const FILL = '#fff1bf';
    const pts = (Array.isArray(p.points) ? p.points : []).filter(q => q && typeof q === 'object').slice(0, 6);
    for (const q of pts) {
      const x = fx(cl(q.x)), y = fy(cl(q.y)), t = txt(q.label, '');
      if (!t) s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="5" fill="${INK}"/>`;
      else if (ringed(t)) s += `<circle cx="${r2(x)}" cy="${r2(y)}" r="10.5" fill="${FILL}"/>` + T(x, y, t, { size: 18, weight: 700, halo: false });
      else if ([...t].length === 1) s += badge(x, y, t, { r: 11, fill: FILL });
      else {
        const w = tw(t) + 12;
        s += `<rect x="${r2(x - w / 2)}" y="${r2(y - 11)}" width="${r2(w)}" height="22" rx="11" fill="${FILL}" stroke="${INK}" stroke-width="1.6"/>` + T(x, y + 0.5, t, { size: 14, weight: 800, halo: false });
      }
    }
    return svg(W, H, s, '행성의 반지름과 질량');
  };
})(FIG);

/* ====================== 레슨 3 태양의 활동 ====================== */
// 중1 Ⅶ 태양계 · 레슨 3 태양의 활동 · 레슨 전용 그림(FIG.l3_이름). 공용 그림(sun)은 figs/common.js, 사진은 figs/photo.js.
//
//   FIG.l3_spots  peak(4), period(11), rise(5), hi(125), lo(10), xMax(22), xStep(2), yMax(150), yStep(50), xLabel('관측 햇수(년째)'), yLabel('흑점 수(개)')
// 흑점 수가 오르내리는 모습을 단순하게 나타낸 매끈한 곡선이다(03번, 340 × 232).
// 가로축은 관측을 시작한 뒤의 햇수(0부터 xMax까지, 세로 눈금선은 1년 간격, 숫자는 xStep 간격), 세로축은 흑점 수(0부터 yMax까지 yStep 간격)다.
// 곡선은 peak년째에 처음으로 가장 높고, 그 뒤로 period년마다 똑같은 높이의 봉우리가 되풀이된다(기본값이면 4년째와 15년째, 둘 다 세로 눈금선 위).
// 가장 낮은 때는 봉우리보다 rise년 앞이다(기본값이면 10년째와 21년째. 오르는 데 5년, 내리는 데 6년).
// 봉우리에서 가로축까지 점선을 내린다(guide: false면 긋지 않는다). 값과 이름은 적지 않는다(학생이 눈금에서 읽는다). 실제 연도를 쓰지 않는다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, r2, svg, T, line2 } = K;
  const fin = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const txt = (v, d) => (typeof v === 'string' && v ? v.replace(/[<>&]/g, '') : d);

  FIG.l3_spots = p => {
    p = p && typeof p === 'object' ? p : {};
    const period = Math.max(4, fin(p.period, 11)), rise = Math.min(period - 1, Math.max(1, fin(p.rise, 5))), peak = fin(p.peak, 4);
    const xMax = Math.max(period, Math.round(fin(p.xMax, 22))), xStep = Math.max(1, Math.round(fin(p.xStep, 2)));
    const yStep = Math.max(1, fin(p.yStep, 50)), yMax = Math.max(yStep, fin(p.yMax, 150));
    const hi = Math.min(yMax, Math.max(1, fin(p.hi, 125))), lo = Math.min(hi, Math.max(0, fin(p.lo, 10)));
    const W = 340, H = 232, x0 = 62, x1 = 326, yT = 14, y0 = 184;
    const sx = t => x0 + (x1 - x0) * t / xMax, sy = v => y0 - (y0 - yT) * v / yMax;
    // t년째의 흑점 수: 골에서 봉우리까지 rise년, 봉우리에서 다음 골까지 (period − rise)년
    const val = t => {
      const ph = (((t - (peak - rise)) % period) + period) % period;
      const u = ph <= rise ? ph / rise : 1 - (ph - rise) / (period - rise), c = (1 - Math.cos(Math.PI * u)) / 2;
      return lo + (hi - lo) * c * c;
    };
    let s = '';
    // 눈금선: 세로는 1년 간격, 가로는 yStep 간격
    for (let t = 1; t <= xMax; t++) s += `<line x1="${r2(sx(t))}" y1="${yT}" x2="${r2(sx(t))}" y2="${y0}" stroke="#d5dbe4" stroke-width="1"/>`;
    for (let v = 0; v <= yMax + 1e-9; v += yStep) {
      const y = sy(v);
      if (v > 0) s += `<line x1="${x0}" y1="${r2(y)}" x2="${x1}" y2="${r2(y)}" stroke="#d5dbe4" stroke-width="1"/>`;
      s += T(x0 - 8, y, String(Math.round(v * 100) / 100), { size: 14, anchor: 'end', halo: false });
    }
    for (let t = xStep; t <= xMax; t += xStep) {
      s += `<line x1="${r2(sx(t))}" y1="${y0}" x2="${r2(sx(t))}" y2="${y0 + 4}" stroke="${INK}" stroke-width="1.6"/>`;
      s += T(sx(t), y0 + 15, String(t), { size: 14, halo: false });
    }
    // 봉우리에서 가로축까지 내린 점선(값은 적지 않는다. 숫자가 없는 눈금선 위의 봉우리를 옆 눈금으로 잘못 읽지 않게 한다)
    if (p.guide !== false) for (let t = peak; t <= xMax; t += period) s += `<line x1="${r2(sx(t))}" y1="${r2(sy(hi))}" x2="${r2(sx(t))}" y2="${y0}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    // 곡선
    const pts = [];
    for (let i = 0; i <= xMax * 10; i++) { const t = i / 10; pts.push([sx(t), sy(val(t))]); }
    s += line2(pts, K.ORANGE, 2.6);
    // 축과 축 이름
    s += line2([[x0, yT - 6], [x0, y0], [x1 + 6, y0]], INK, 2);
    s += T((x0 + x1) / 2, H - 13, txt(p.xLabel, '관측 햇수(년째)'), { size: 14, halo: false });
    const my = (yT + y0) / 2;
    s += `<g transform="rotate(-90 12 ${my})">${T(12, my, txt(p.yLabel, '흑점 수(개)'), { size: 14, halo: false })}</g>`;
    return svg(W, H, s, '흑점 수의 변화');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 1(번호 6~11)에는 새 그림이 없다. 7, 8, 10은 공용 그림 sun(cut, disc, hidden)을 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 2(번호 12~17)에는 새 그림이 없다. 12는 공용 그림 sun(hidden, disc)의 보기 다섯 장, 14와 16은 sun(cut)을 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 3(번호 18~23)에는 새 그림이 없다. 19는 공용 그림 sun(disc 두 장), 20은 sun(hidden, disc)의 보기 다섯 장, 23은 시범 그림 l3_spots를 인자만 바꿔 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l3/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  // 묶음 4(번호 24~28)에는 새 그림이 없다. 24와 25는 시범 그림 l3_spots를 인자만 바꿔 쓰고, 26은 표를 쓴다.
})(FIG);

/* ====================== 레슨 4 지구의 자전과 공전 ====================== */
// 중1 Ⅶ 태양계 · 레슨 4 지구의 자전과 공전 · 레슨 전용 그림(FIG.l4_이름).
// 시범 5문항은 공용 그림(figs/common.js의 sky, polar, zodiac)만 써서 레슨 전용 그림이 없다. index.html이 이 파일을 읽으므로 빈 틀만 둔다.
(function (FIG) {
  const K = FIG.kit; // 레슨 전용 그림을 더할 때 쓴다: FIG.l4_이름 = p => K.svg(W, H, body, '그림 설명');
  void K;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  const P = FIG.parts;

  // ■ FIG.l4_topview(p) : 지구의 북극 위에서 내려다본 지구와 천구(평면 도해, 340 × 250).
  //   가운데 지구, 바깥의 큰 원(천구), 천구의 맨 위에 별 하나. 동서 글자와 시계 방향 같은 말은 찍히지 않는다.
  //   spin        'ccw'(기본: 지구 아래쪽에 자전 방향 화살표 하나, 시계 반대 방향), 'ask'(지구 양옆에 서로 반대 방향인 후보 화살표 둘과 기호), 'none'
  //   spinLabel   자전 화살표의 이름(기본 '지구의 자전 방향', ''이면 쓰지 않는다. spin이 'ccw'일 때만 찍힌다)
  //   spinMarks   spin이 'ask'일 때 [시계 반대 방향 화살표의 기호, 시계 방향 화살표의 기호](기본 ['㉠', '㉡'])
  //   star        'ask'(기본: 별 양옆에 천구를 따라 서로 반대 방향인 화살표 둘과 기호), 'cw'(시계 방향 화살표 하나), 'ccw'(시계 반대 방향 화살표 하나, 틀린 그림용), 'none'
  //   starMarks   star가 'ask'일 때 [시계 반대 방향 화살표의 기호, 시계 방향 화살표의 기호](기본 ['㉠', '㉡'])
  //   starLabel   별의 기호(기본 'S'), sphereLabel 큰 원의 이름(기본 '천구'), earthLabel 지구의 이름(기본 '지구'). ''이면 쓰지 않는다
  //   지구가 시계 반대 방향으로 자전하면 지구에서 본 별은 시계 방향으로 움직이는 것처럼 보인다(정답을 정할 때 보는 규칙이고 그림에는 찍히지 않는다).
  FIG.l4_topview = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const str = (v, d) => (typeof v === 'string' ? v.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim() : d);
    const two = (v, d) => (Array.isArray(v) && v.length >= 2 ? [str(v[0], d[0]), str(v[1], d[1])] : d);
    const W = 340, H = 250, cx = 170, cy = 130, R = 96, rE = 20, rs = 35, ra = R - 15, rm = R - 34;
    const spin = ['ccw', 'ask', 'none'].indexOf(p.spin) >= 0 ? p.spin : 'ccw';
    const star = ['ask', 'cw', 'ccw', 'none'].indexOf(p.star) >= 0 ? p.star : 'ask';
    const sm = two(p.spinMarks, ['㉠', '㉡']), tm = two(p.starMarks, ['㉠', '㉡']);
    const starLabel = str(p.starLabel, 'S'), sphereLabel = str(p.sphereLabel, '천구'), earthLabel = str(p.earthLabel, '지구'), spinLabel = str(p.spinLabel, '지구의 자전 방향');
    const SPIN = K.PURPLE, MOVE = K.ORANGE;

    // 천구(큰 원)와 그 이름(오른쪽 아래 구석에 적고 지시선으로 잇는다)
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f5f7fd" stroke="#8b95a7" stroke-width="1.8"/>`;
    if (sphereLabel) {
      const q = P.polarPoint(cx, cy, R, 315), wT = P.textWidth(sphereLabel, 14);
      s += leader(W - 6 - wT - 4, 232, q[0] + 1.5, q[1] + 1.5) + T(W - 6, 238, sphereLabel, { size: 14, anchor: 'end' });
    }

    // 별 옆의 화살표: 천구 바로 안쪽을 따라 그린다(왼쪽이 시계 반대 방향, 오른쪽이 시계 방향)
    if (star === 'ask' || star === 'ccw') s += P.arcArrow({ x: cx, y: cy, r: ra, from: 102, to: 132, color: MOVE, w: 2.6 });
    if (star === 'ask' || star === 'cw') s += P.arcArrow({ x: cx, y: cy, r: ra, from: 78, to: 48, color: MOVE, w: 2.6 });
    if (star === 'ask') {
      const a = P.polarPoint(cx, cy, rm, 117), b = P.polarPoint(cx, cy, rm, 63);
      if (tm[0]) s += P.mark({ x: a[0], y: a[1], text: tm[0] });
      if (tm[1]) s += P.mark({ x: b[0], y: b[1], text: tm[1] });
    }

    // 천구 맨 위의 별과 기호
    const sp = P.polarPoint(cx, cy, R, 90), pts = [];
    for (let i = 0; i < 10; i++) pts.push(P.polarPoint(sp[0], sp[1], i % 2 ? 4.2 : 9, 90 + i * 36));
    s += poly(pts, '#ffd43b', { sw: 1.6 });
    if (starLabel) s += P.mark({ x: sp[0], y: sp[1] - 22, text: starLabel });

    // 지구 둘레의 자전 화살표
    if (spin === 'ccw') {
      s += P.arcArrow({ x: cx, y: cy, r: rs, from: 205, to: 335, color: SPIN, w: 2.6 });
      if (spinLabel) s += T(cx, cy + rs + 16, spinLabel, { size: 14 });
    } else if (spin === 'ask') {
      s += P.arcArrow({ x: cx, y: cy, r: rs, from: 135, to: 225, color: SPIN, w: 2.6 });
      s += P.arcArrow({ x: cx, y: cy, r: rs, from: 45, to: -45, color: SPIN, w: 2.6 });
      if (sm[0]) s += P.mark({ x: cx - rs - 14, y: cy, text: sm[0] });
      if (sm[1]) s += P.mark({ x: cx + rs + 14, y: cy, text: sm[1] });
    }

    // 지구와 이름
    s += P.earth({ x: cx, y: cy, r: rE });
    if (earthLabel) s += T(cx, cy - rE - 11, earthLabel, { size: 14 });

    return svg(W, H, s, '지구와 천구');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // ■ FIG.l4_turn(p) : 북쪽 하늘에서 북극성 둘레를 돈 북두칠성의 처음과 나중(그림 보기용 작은 판, 150 × 130).
  //   짙은 남색 바탕의 위쪽 가운데에 북극성(큰 별), 처음의 북두칠성(흐린 테두리 별과 점선), 나중의 북두칠성(밝게 칠한 별과 실선), 아래에 땅의 윤곽.
  //   화살표, 점선 칸, 글자는 그리지 않는다. 다섯 장의 캔버스 크기와 북극성, 처음 북두칠성의 자리는 같다.
  //   turn    나중 위치까지 돈 양(도). 양수면 시계 반대 방향(옳은 방향), 음수면 시계 방향(틀린 보기용). 기본 90, -170~170
  //   spin    true(기본)면 국자 모양이 통째로 함께 돈다. false면 국자 모양이 처음과 같은 쪽을 향한 채 자리만 옮긴다(틀린 보기용)
  //   dist    나중 위치의 북극성까지 거리를 처음의 몇 배로 그릴지. 기본 1(거리를 지킨다). 1보다 작으면 국자의 크기는 그대로 두고 북극성 쪽으로 당긴다(틀린 보기용). 0.4~1.2
  //   from    처음 북두칠성(일곱 별의 가운데)이 놓인 방향(도, 오른쪽 0, 시계 반대 방향). 기본 270(북극성의 아래쪽)
  //   r       국자의 끝 별에서 북극성까지의 거리(px). 기본 40, 26~44
  //   cx, cy  북극성의 자리. 기본 77, 44(기본 인자에서 다섯 가지 보기가 모두 캔버스 안에 들어오는 자리다)
  //   ground  아래에 땅의 윤곽을 그리는지. 기본 true
  //   국자 모양은 공용 그림 polar의 국자와 같다(국자의 끝 두 별을 이은 선이 북극성을 향하고, 자루는 시계 방향 쪽으로 뻗는다).
  const DIP = [[0, 1], [0, 1.19], [-12.6, 1.285], [-18, 1.167], [-27.6, 1.205], [-35.1, 1.241], [-41, 1.44]];
  const LINKS = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]];
  FIG.l4_turn = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const W = 150, H = 130;
    const px = clamp(num(p.cx, 77), 30, 120), py = clamp(num(p.cy, 44), 30, 100);
    const rr = clamp(num(p.r, 40), 26, 44);
    const from = num(p.from, 270), turn = clamp(num(p.turn, 90), -170, 170);
    const spin = p.spin !== false, dist = clamp(num(p.dist, 1), 0.4, 1.2);

    // 국자 일곱 별의 가운데가 놓인 방향(국자의 끝 별 방향을 0으로 했을 때)
    const base = DIP.map(d => P.polarPoint(0, 0, d[1], d[0]));
    const bx = base.reduce((a, q) => a + q[0], 0) / 7, by = base.reduce((a, q) => a + q[1], 0) / 7;
    const c0 = Math.atan2(-by, bx) * 180 / Math.PI;
    const A = from - c0; // 처음 위치에서 국자의 끝 별이 놓인 방향

    // 처음 위치
    const S = DIP.map(d => P.polarPoint(px, py, rr * d[1], A + d[0]));
    const Cx = S.reduce((a, q) => a + q[0], 0) / 7, Cy = S.reduce((a, q) => a + q[1], 0) / 7;
    const rC = Math.hypot(Cx - px, Cy - py);
    const C2 = P.polarPoint(px, py, rC, from + turn); // 나중 위치의 가운데

    // 나중 위치: 통째로 돌리거나(spin), 모양은 그대로 두고 가운데만 옮긴다
    let F = spin ? DIP.map(d => P.polarPoint(px, py, rr * d[1], A + d[0] + turn)) : S.map(q => [C2[0] + q[0] - Cx, C2[1] + q[1] - Cy]);
    const sx = (dist - 1) * (C2[0] - px), sy = (dist - 1) * (C2[1] - py);
    F = F.map(q => [q[0] + sx, q[1] + sy]);

    const seg = (a, b, c, w, dash) => `<line x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const dot = (q, r, fill, stroke, sw) => `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

    let s = P.night({ x: 0, y: 0, w: W, h: H, sky: true });
    // 처음의 북두칠성(흐린 테두리 별)
    for (const [i, j] of LINKS) s += seg(S[i], S[j], '#b9c4e6', 1.2, '3 2.5');
    for (const q of S) s += dot(q, 2.7, '#15234e', '#b9c4e6', 1.3);
    // 나중의 북두칠성(밝은 별)
    for (const [i, j] of LINKS) s += seg(F[i], F[j], '#f3f6ff', 1.5, null);
    for (const q of F) s += dot(q, 2.9, '#ffe58a', '#ffe58a', 1);
    // 북극성
    s += `<circle cx="${r2(px)}" cy="${r2(py)}" r="10" fill="url(#g-c7-glow)"/>`;
    s += P.star({ x: px, y: py, r: 6 });
    if (p.ground !== false) s += P.ground({ x: 0, y: 0, w: W, h: H, gh: 14 });
    return svg(W, H, s, '밤하늘의 별');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/13-write.js ═════
// 중1 Ⅶ 태양계 · 레슨 4 지구의 자전과 공전 · 묶음 3(번호 20~26)
// 이 묶음은 공용 그림 zodiac만 써서 새 레슨 전용 그림이 없다. 틀만 둔다.
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;
  void INK; void SUB; void r2; void svg; void T; void arrow; void poly; void line2; void leader; void caption; void box; void badge;
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l4/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  K.addDefs('<radialGradient id="g-l4-lamp" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffd43b"/><stop offset="1" stop-color="#f59f00"/></radialGradient>');
  K.addDefs('<radialGradient id="g-l4-ball" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6e2"/></radialGradient>');

  // ■ FIG.l4_model(p) : 계절별 별자리 모형실험을 위에서 내려다본 평면 도해(340 × 250).
  //   가운데에 켜 둔 전등, 전등 둘레의 둥근 길, 길 위의 공, 바깥 네 방향의 별자리 이름 카드, 공을 옮기는 방향의 굽은 화살표(시계 반대 방향).
  //   공에서 전등으로 가는 선, 천체 이름(태양, 지구)은 그리지 않는다. 그림 속 글자는 인자로 준 글만 찍힌다.
  //   cards      카드 넷의 이름. 첫 카드가 rot 방향에 놓이고 시계 반대 방향으로 직각씩 돌아가며 놓인다(기본 ['황소자리', '사자자리', '전갈자리', '물병자리'])
  //   rot        첫 카드가 놓이는 방향(도, 오른쪽 0, 시계 반대 방향). 기본 45(오른쪽 위). 기본값이면 황소자리 45, 사자자리 135, 전갈자리 225, 물병자리 315
  //   balls      공의 목록 [{ at, label, ghost }](4개까지). at은 전등에서 본 공의 방향(도, 오른쪽 0, 시계 반대 방향). 카드와 같은 각도를 주면 그 카드 쪽 자리다.
  //              label은 공 바깥에 적는 기호(없으면 적지 않는다). ghost: true면 공을 옮겨 놓을 자리(점선 원)로 그린다. 기본 [{ at: 135, label: 'Y' }]
  //   lampLabel  전등 옆에 적는 기호나 이름(기본 'X', ''이면 쓰지 않는다). 전등 아래에 놓이고, 화살표가 아래쪽에 있으면 위에 놓인다
  //   dir        공을 옮기는 방향 화살표를 그리는지(기본 true). 공 사이가 가장 넓은 구간의 길 안쪽에 그린다
  //   읽는 법(정답을 정할 때 보는 규칙이고 그림에는 찍히지 않는다): at이 θ인 공에서 전등의 반대쪽에 보이는 카드는 θ 방향의 카드, 전등 쪽에 보이는 카드는 θ + 180 방향의 카드다.
  FIG.l4_model = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const str = (v, d) => (typeof v === 'string' ? v.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim() : d);
    const mod = a => ((a % 360) + 360) % 360;
    const angDist = (a, b) => { const d = Math.abs(mod(a) - mod(b)); return d > 180 ? 360 - d : d; };
    const W = 340, H = 250, cx = 170, cy = 125, R = 62, rb = 10, rl = 12;
    const rot = num(p.rot, 45);
    const DEF = ['황소자리', '사자자리', '전갈자리', '물병자리'];
    const cards = DEF.map((d, i) => (Array.isArray(p.cards) ? str(p.cards[i], d) : d));
    const src = Array.isArray(p.balls) ? p.balls.filter(b => b && typeof b === 'object' && !Array.isArray(b)) : [{ at: 135, label: 'Y' }];
    const balls = [];
    for (const b of src) {
      const at = num(b.at, NaN);
      if (!isFinite(at) || balls.length >= 4) continue;
      const a = mod(at);
      if (balls.some(q => angDist(q.at, a) < 40)) continue; // 겹칠 만큼 가까운 공은 그리지 않는다
      balls.push({ at: a, label: str(b.label, ''), ghost: b.ghost === true });
    }
    const lampLabel = str(p.lampLabel, 'X');
    const dir = p.dir !== false;

    // 전등 둘레의 둥근 길
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4"/>`;

    // 공을 옮기는 방향 화살표: 공 사이가 가장 넓은 구간의 가운데, 길 바로 안쪽
    const as = balls.map(b => b.at).sort((a, b) => a - b);
    let g0 = 0, gap = 360;
    if (as.length) { gap = -1; as.forEach((a, i) => { const b = i + 1 < as.length ? as[i + 1] : as[0] + 360; if (b - a > gap + 1e-6) { gap = b - a; g0 = a; } }); }
    const mid = as.length ? g0 + gap / 2 : 0, span = Math.max(0, Math.min(44, gap - 30));
    const hasArrow = dir && span >= 16;
    if (hasArrow) s += P.arcArrow({ x: cx, y: cy, r: R - 15, from: mid - span / 2, to: mid + span / 2, w: 2.4 });

    // 바깥 네 방향의 별자리 이름 카드
    cards.forEach((t, i) => {
      if (!t) return;
      const w = Math.max(56, P.textWidth(t, 14) + 14), h = 26, q = P.polarPoint(cx, cy, 141.4, rot + 90 * i);
      const x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, q[0])), y = Math.max(h / 2 + 3, Math.min(H - h / 2 - 3, q[1]));
      s += box(x - w / 2, y - h / 2, w, h, { fill: '#eef3ff', r: 6 }) + T(x, y + 0.5, t, { size: 14, weight: 700, halo: false });
    });

    // 가운데의 전등(빛이 퍼지는 둥근 전구)
    s += `<circle cx="${cx}" cy="${cy}" r="25" fill="#ffe58a" opacity=".38"/>`;
    for (let i = 0; i < 8; i++) {
      const a = P.polarPoint(cx, cy, 15.5, 22.5 + i * 45), b = P.polarPoint(cx, cy, 21, 22.5 + i * 45);
      s += line2([a, b], K.ORANGE, 2);
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${rl}" fill="url(#g-l4-lamp)" stroke="${INK}" stroke-width="2"/>`;
    if (lampLabel) {
      const up = hasArrow && angDist(mid, 270) < 60; // 화살표가 아래쪽에 있으면 이름은 위에 둔다
      s += P.mark({ x: cx, y: cy + (up ? -34 : 34), text: lampLabel });
    }

    // 길 위의 공과 기호(기호는 전등에서 공을 지나 바깥으로 나간 자리)
    for (const b of balls) {
      const q = P.polarPoint(cx, cy, R, b.at), dx = (q[0] - cx) / R, dy = (q[1] - cy) / R;
      s += b.ghost
        ? `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${rb}" fill="#fff" stroke="${SUB}" stroke-width="1.8" stroke-dasharray="3.5 3"/>`
        : `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${rb}" fill="url(#g-l4-ball)" stroke="${INK}" stroke-width="2"/>`;
      if (b.label) {
        const one = [...b.label].length === 1;
        const e = rb + 3 + (one ? 10 : Math.abs(dx) * P.textWidth(b.label, 14) / 2 + Math.abs(dy) * 8);
        s += P.mark({ x: q[0] + dx * e, y: q[1] + dy * e, text: b.label });
      }
    }
    return svg(W, H, s, '모형실험');
  };
})(FIG);

/* ====================== 레슨 5 달의 위상 변화 ====================== */
// 중1 Ⅶ 태양계 · 레슨 5 달의 위상 변화 · 레슨 전용 그림(FIG.l5_이름)
// 레슨 전용 그림은 없다. 레슨 5의 문항은 공용 그림 orbit(figs/common.js)과 사진 틀 photo(figs/photo.js)만 쓴다.
// index.html과 questions.js가 이 파일을 읽으므로 빈 틀을 둔다. 그림을 더하면 FIG.l5_이름 = p => svg문자열 꼴로 아래에 적는다.
(function (FIG) {
  const K = FIG.kit; // eslint-disable-line no-unused-vars
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars
  // 묶음 1(번호 6~11)에는 새 그림이 없다. 07은 공용 그림 phase(small), 09는 공용 그림 orbit, 11은 사진 틀 photo(moon_crescentL)만 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars

  // ■ FIG.l5_model(p) : 달의 위상 변화 모형실험을 위에서 내려다본 그림.
  //   한쪽에 전등(빛을 나타내는 곧은 화살표 셋), 가운데에 공을 바라보는 자리(둥근 표시), 둥근 길 위에 스타이로폼 공.
  //   공은 어느 자리에서나 전등 쪽 절반이 밝다(밝고 어두운 경계가 빛의 방향에 수직이다). 가운데에서 본 모양은 그리지 않는다.
  //   lamp    전등이 있는 쪽: 'right'(기본), 'left', 'top', 'bottom'
  //   balls   공의 목록 [{ at, label }](8개까지). at은 전등 쪽을 0으로 하고 시계 반대 방향으로 잰 각도, label은 공 바깥에 적는 기호(없으면 적지 않는다). 기본 [{ at: 135 }]
  //           서로 24도 안쪽으로 가까운 공은 뒤의 것을 그리지 않는다
  //   labels  { lamp, center, ghost } 전등, 가운데 자리, 점선 전등에 붙이는 기호(준 것만 찍는다. 이름을 주면 그대로 찍히니 답이 되는 말은 넣지 않는다)
  //   dir     공을 옮기는 방향 화살표(파란 굽은 화살표, 시계 반대 방향, 공 사이가 가장 넓은 구간의 길 안쪽)를 그리는지. 기본 true
  //   lit     공의 전등 쪽 절반을 밝게 칠하는지. false면 고른 회색 공. 기본 true
  //   ghost   true면 가운데 자리의 맞은편에 전등을 옮길 자리를 점선 전등으로 그린다. 기본 false
  //   w, h    캔버스의 한계(가로형 360 × 250, 세로형 300 × 270. 240~380, 200~280). 주지 않으면 내용에 맞춰 이 한계 안에서 줄인다
  //   둥근 길의 반지름은 캔버스에 들어가는 가장 큰 값(48~84)으로 스스로 정한다. 사람, 색칠한 공, 촬영 장치는 그리지 않는다.
  FIG.l5_model = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts, pol = P.polarPoint;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim();
    const mod = a => ((a % 360) + 360) % 360;
    const gapOf = (a, b) => { const d = Math.abs(mod(a) - mod(b)); return d > 180 ? 360 - d : d; };
    const DIRS = { right: 0, top: 90, left: 180, bottom: 270 };
    const phi0 = Object.prototype.hasOwnProperty.call(DIRS, p.lamp) ? DIRS[p.lamp] : 0, opp = (phi0 + 180) % 360, vert = phi0 === 90 || phi0 === 270;
    const L = p.labels && typeof p.labels === 'object' ? p.labels : {};
    const lampLab = txt(L.lamp), cenLab = txt(L.center), ghostLab = txt(L.ghost);
    const ghost = p.ghost === true, lit = p.lit !== false, dir = p.dir !== false;
    const src = Array.isArray(p.balls) ? p.balls : [{ at: 135 }], balls = [];
    for (const b of src) {
      if (!b || typeof b !== 'object' || balls.length >= 8) continue;
      const at = num(b.at, NaN);
      if (!isFinite(at) || balls.some(q => gapOf(q.at, at) < 24)) continue;
      balls.push({ at: mod(at), label: txt(b.label) });
    }
    const hw = t => ([...t].length === 1 ? 10 : P.textWidth(t, 14) / 2); // 기호의 반폭
    const rb = 13, LZ = 70, GZ = 48; // 공의 반지름, 전등과 빛 화살표의 자리, 점선 전등의 자리
    // 가운데를 원점으로 한, 길과 공과 공의 기호가 차지하는 네모
    const bounds = R => {
      const e = { x0: -R - 2, x1: R + 2, y0: -R - 2, y1: R + 2 };
      for (const b of balls) {
        const c = pol(0, 0, R, phi0 + b.at);
        e.x0 = Math.min(e.x0, c[0] - rb - 1); e.x1 = Math.max(e.x1, c[0] + rb + 1); e.y0 = Math.min(e.y0, c[1] - rb - 1); e.y1 = Math.max(e.y1, c[1] + rb + 1);
        if (b.label) {
          const q = pol(0, 0, R + rb + 13, phi0 + b.at), h = hw(b.label);
          e.x0 = Math.min(e.x0, q[0] - h - 1); e.x1 = Math.max(e.x1, q[0] + h + 1); e.y0 = Math.min(e.y0, q[1] - 11); e.y1 = Math.max(e.y1, q[1] + 11);
        }
      }
      return e;
    };
    const edge = (e, deg) => (deg === 0 ? e.x1 : deg === 180 ? -e.x0 : deg === 90 ? -e.y0 : e.y1);
    const grow = (e, deg, d) => { if (deg === 0) e.x1 += d; else if (deg === 180) e.x0 -= d; else if (deg === 90) e.y0 -= d; else e.y1 += d; };
    const maxW = Math.round(clamp(num(p.w, vert ? 300 : 360), 240, 380)), maxH = Math.round(clamp(num(p.h, vert ? 270 : 250), 200, 280));
    let R = 84, e0 = null, e = null;
    for (;;) {
      e0 = bounds(R); e = { x0: e0.x0, x1: e0.x1, y0: e0.y0, y1: e0.y1 };
      grow(e, phi0, LZ); if (ghost) grow(e, opp, GZ);
      if (vert) { // 세로형에서는 전등의 기호가 전등의 오른쪽에 놓인다
        if (lampLab) e.x1 = Math.max(e.x1, 27 + 2 * hw(lampLab));
        if (ghost && ghostLab) e.x1 = Math.max(e.x1, 27 + 2 * hw(ghostLab));
      }
      if ((e.x1 - e.x0 <= maxW - 12 && e.y1 - e.y0 <= maxH - 12) || R <= 48) break;
      R -= 2;
    }
    const W = typeof p.w === 'number' ? maxW : Math.min(maxW, Math.ceil(e.x1 - e.x0 + 16));
    const H = typeof p.h === 'number' ? maxH : Math.min(maxH, Math.ceil(e.y1 - e.y0 + 16));
    const cx = (W - (e.x1 - e.x0)) / 2 - e.x0, cy = (H - (e.y1 - e.y0)) / 2 - e.y0;
    const pts = q => q.map(c => r2(c[0]) + ',' + r2(c[1])).join(' ');

    // 둥근 길
    let s = `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4"/>`;
    // 공을 옮기는 방향 화살표(공 사이가 가장 넓은 구간의 가운데, 길 바로 안쪽)
    if (dir) {
      const as = balls.map(b => b.at).sort((a, b) => a - b);
      let g0 = 0, gap = 360;
      if (as.length) { gap = -1; as.forEach((a, i) => { const nx = i + 1 < as.length ? as[i + 1] : as[0] + 360; if (nx - a > gap + 1e-6) { gap = nx - a; g0 = a; } }); }
      const mid = as.length ? g0 + gap / 2 : 45, span = clamp(gap - 18, 0, 44);
      if (span >= 16) s += P.arcArrow({ x: cx, y: cy, r: R - rb - 6, from: phi0 + mid - span / 2, to: phi0 + mid + span / 2, color: P.colors.revolve, w: 2.4 });
    }
    // 가운데 자리(공을 바라보는 자리)
    s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="${r2(cx)}" cy="${r2(cy)}" r="3.4" fill="${INK}"/>`;
    if (cenLab) { // 공에서 가장 먼 쪽에 기호를 둔다(아래, 위, 오른쪽, 왼쪽 차례로 따진다)
      let best = 270, bestSc = -1;
      for (const c of [270, 90, 0, 180]) {
        let sc = 999;
        for (const b of balls) sc = Math.min(sc, gapOf(phi0 + b.at, c));
        if (sc > bestSc + 1e-6) { bestSc = sc; best = c; }
      }
      const q = pol(cx, cy, 12 + (best === 0 || best === 180 ? hw(cenLab) : 10), best);
      s += P.mark({ x: q[0], y: q[1], text: cenLab });
    }
    // 공과 기호(기호는 가운데에서 공을 지나 바깥으로 나간 자리)
    for (const b of balls) {
      const c = pol(cx, cy, R, phi0 + b.at);
      s += P.moon({ x: c[0], y: c[1], r: rb, sun: phi0, lit: lit });
      if (b.label) { const q = pol(cx, cy, R + rb + 13, phi0 + b.at); s += P.mark({ x: q[0], y: q[1], text: b.label }); }
    }
    // 전등: 가운데를 향한 전구와 갓, 손잡이. dist는 가운데에서 전등 앞면까지의 거리, deg는 전등이 있는 방향
    const lampShape = (dist, deg, dashed) => {
      const F = pol(cx, cy, dist, deg), ux = Math.cos(deg * Math.PI / 180), uy = -Math.sin(deg * Math.PI / 180), vx = -uy, vy = ux;
      const at = (a, b) => [F[0] + a * ux + b * vx, F[1] + a * uy + b * vy]; // a: 가운데에서 멀어지는 쪽, b: 옆
      const st = dashed ? `stroke="${SUB}" stroke-width="1.6" stroke-dasharray="4 3"` : `stroke="${INK}" stroke-width="2"`;
      const bulb = at(-3, 0);
      let g = `<circle cx="${r2(bulb[0])}" cy="${r2(bulb[1])}" r="7" fill="${dashed ? '#fff' : '#ffe27a'}" ${st}/>`;
      g += `<polygon points="${pts([at(20, -7), at(28, -7), at(28, 7), at(20, 7)])}" fill="${dashed ? '#fff' : '#667085'}" ${st} stroke-linejoin="round"/>`;
      g += `<polygon points="${pts([at(0, -19), at(0, 19), at(20, 11), at(20, -11)])}" fill="${dashed ? '#fff' : 'url(#g-metal)'}" ${st} stroke-linejoin="round"/>`;
      return { g, at };
    };
    const lampMark = (C, t) => { // 가로형은 전등의 위, 세로형은 전등의 오른쪽
      const h = hw(t);
      return vert ? P.mark({ x: C[0] + 25 + h, y: C[1], text: t }) : P.mark({ x: clamp(C[0], h + 3, W - h - 3), y: C[1] - 33, text: t });
    };
    const lampFig = lampShape(edge(e0, phi0) + 40, phi0, false);
    s += lampFig.g;
    for (const b of [-20, 0, 20]) { // 전등 빛: 평행한 화살표 셋
      const a1 = lampFig.at(-14, b), a2 = lampFig.at(-36, b);
      s += arrow(a1[0], a1[1], a2[0], a2[1], { color: P.colors.sunlight, w: 2.6, head: 9 });
    }
    if (lampLab) s += lampMark(lampFig.at(10, 0), lampLab);
    if (ghost) { // 전등을 옮길 자리(점선)
      const gh = lampShape(edge(e0, opp) + 18, opp, true);
      s += gh.g;
      if (ghostLab) s += lampMark(gh.at(10, 0), ghostLab);
    }
    return svg(W, H, s, '모형실험');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars

  // ■ FIG.l5_lit(p) : 위에서 내려다본 지구와 달 하나, 오른쪽에서 오는 햇빛. 달에서 밝게 칠한 부분만 바꿔 그리는 그림 보기용 작은 판(170 × 150 고정).
  //   가운데 왼쪽에 지구, 지구 둘레의 둥근 선(달의 공전 궤도), 궤도 위의 달 하나, 오른쪽 가장자리에 평행한 햇빛 화살표 셋.
  //   lit    달에서 밝게 칠할 부분
  //          'sun'   태양 쪽 절반(밝고 어두운 경계가 햇빛 방향에 수직. 옳은 그림)
  //          'earth' 지구 쪽 절반      'away' 태양 반대쪽 절반      'far' 지구 반대쪽 절반      'all' 달 전체
  //          기본 'sun'. 모르는 값이면 'sun'으로 그린다
  //   at     달의 자리. 햇빛이 오는 쪽(오른쪽)을 0으로 하고 시계 반대 방향으로 잰 각도. 기본 135(지구의 왼쪽 위). 110~225로 잘린다(햇빛 화살표와 캔버스 가장자리를 피한다)
  //   names  false면 글자(햇빛, 지구, 달)를 적지 않는다. 기본 true
  //   다섯 장을 보기로 쓸 때는 at과 names를 똑같이 주고 lit만 바꾼다. 지구에서 본 달의 모양은 그리지 않는다.
  FIG.l5_lit = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mode = ['sun', 'earth', 'away', 'far', 'all'].indexOf(p.lit) >= 0 ? p.lit : 'sun';
    const at = clamp(num(p.at, 135), 110, 225), names = p.names !== false;
    const W = 170, H = 150, cx = 78, cy = 86, R = 50, rm = 17, rE = 15;
    const M = P.polarPoint(cx, cy, R, at);

    // 달의 공전 궤도
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4"/>`;
    // 햇빛: 오른쪽에서 오는 평행한 화살표 셋
    for (const dy of [-30, 0, 30]) s += arrow(W - 4, cy + dy, W - 34, cy + dy, { color: P.colors.sunlight, w: 2.6, head: 9 });
    // 지구(밤인 쪽을 어둡게 칠하지 않는다. 칠하면 달의 어느 쪽이 어두운지 알려 주게 된다)
    s += P.earth({ x: cx, y: cy, r: rE });
    // 달: 밝게 칠할 절반의 방향만 다르다
    if (mode === 'all') {
      s += `<circle cx="${r2(M[0])}" cy="${r2(M[1])}" r="${rm}" fill="#fff3c4" stroke="${INK}" stroke-width="1.8"/>`;
    } else {
      const toward = mode === 'sun' ? 0 : mode === 'away' ? 180 : mode === 'earth' ? at + 180 : at;
      s += P.moon({ x: M[0], y: M[1], r: rm, sun: toward });
    }
    if (names) {
      s += T(W - 19, cy - 30 - 17, '햇빛', { size: 14 });
      s += T(cx, cy + rE + 12, '지구', { size: 14 });
      // 달의 이름: 지구에서 달을 지나 바깥으로 나간 자리. 캔버스를 벗어나면 달의 위나 아래에 둔다
      const fits = q => q[0] >= 9 && q[0] <= W - 9 && q[1] >= 9 && q[1] <= H - 9;
      const cands = [P.polarPoint(cx, cy, R + rm + 14, at), [M[0], M[1] - rm - 11], [M[0], M[1] + rm + 11]];
      const L = cands.find(fits) || cands[1];
      s += T(L[0], L[1], '달', { size: 14 });
    }
    return svg(W, H, s, '햇빛과 지구, 달');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/14-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars

  // ■ FIG.l5_nosun(p) : 햇빛을 그리지 않은 달의 공전 궤도(위에서 내려다본 그림, 270 × 250 고정).
  //   가운데 지구, 둥근 궤도, 궤도 위의 달(모두 같은 회색 원. 밝은 쪽을 칠하지 않는다), 달의 공전 방향 화살표.
  //   햇빛 화살표가 없고 지구의 밤인 쪽도 칠하지 않으므로, 그림만으로는 햇빛이 오는 방향을 알 수 없다.
  //   moons     달의 목록 [{ at, label }](8개까지). at은 화면의 오른쪽을 0으로 하고 시계 반대 방향으로 잰 각도다
  //             (공용 그림 orbit의 at과 달리 태양 쪽이 기준이 아니다). label은 달 바깥에 적는 기호(없으면 적지 않는다).
  //             서로 24도 안쪽으로 가까운 달은 뒤의 것을 그리지 않는다.
  //             기본값: X 180, A 225, B 270, C 0, D 45, E 135(X에서 공전 방향으로 8분의 1, 4분의 1, 반, 8분의 5, 8분의 7바퀴)
  //   dir       달의 공전 방향 화살표(파란 굽은 화살표, 시계 반대 방향, 궤도 바로 안쪽)를 그리는지. 기본 true
  //   arrowAt   화살표의 가운데가 놓일 각도(화면의 오른쪽 0, 시계 반대 방향). 주지 않으면 달 사이가 가장 넓은 구간의 가운데
  //   earthLabel 지구 아래 글자. ''이면 쓰지 않는다. 기본 '지구'
  //   그림 속 글자는 인자로 준 글만 찍힌다. 위상 이름이나 햇빛의 방향을 알려 주는 말을 label에 넣지 않는다.
  FIG.l5_nosun = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts, pol = P.polarPoint;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim();
    const mod = a => ((a % 360) + 360) % 360;
    const gapOf = (a, b) => { const d = Math.abs(mod(a) - mod(b)); return d > 180 ? 360 - d : d; };
    const W = 270, H = 250, cx = 135, cy = 125, R = 80, rm = 12.5, rE = 19;
    const src = Array.isArray(p.moons) ? p.moons : [{ at: 180, label: 'X' }, { at: 225, label: 'A' }, { at: 270, label: 'B' }, { at: 0, label: 'C' }, { at: 45, label: 'D' }, { at: 135, label: 'E' }];
    const moons = [];
    for (const m of src) {
      if (!m || typeof m !== 'object' || moons.length >= 8) continue;
      const at = num(m.at, NaN);
      if (!isFinite(at) || moons.some(q => gapOf(q.at, at) < 24)) continue;
      moons.push({ at: mod(at), label: txt(m.label) });
    }

    // 달의 공전 궤도
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4"/>`;
    // 공전 방향 화살표(달과 겹치지 않게 길이를 줄인다)
    if (p.dir !== false) {
      let mid = num(p.arrowAt, NaN);
      if (!isFinite(mid)) {
        const as = moons.map(m => m.at).sort((a, b) => a - b);
        let g0 = 0, gap = 360;
        if (as.length) { gap = -1; as.forEach((a, i) => { const nx = i + 1 < as.length ? as[i + 1] : as[0] + 360; if (nx - a > gap + 1e-6) { gap = nx - a; g0 = a; } }); }
        mid = as.length ? g0 + gap / 2 : 45;
      }
      let near = 999;
      for (const m of moons) near = Math.min(near, gapOf(m.at, mid));
      const span = clamp(2 * (near - 9), 0, 44);
      if (span >= 16) s += P.arcArrow({ x: cx, y: cy, r: R - rm - 6, from: mid - span / 2, to: mid + span / 2, color: P.colors.revolve, w: 2.4 });
    }
    // 지구(밤인 쪽을 칠하지 않는다. 칠하면 햇빛의 방향을 알려 주게 된다)
    s += P.earth({ x: cx, y: cy, r: rE });
    const el = p.earthLabel == null ? '지구' : txt(p.earthLabel);
    if (el) s += T(cx, cy + rE + 12, el, { size: 14 });
    // 달(고른 회색)과 기호(지구에서 달을 지나 바깥으로 나간 자리)
    for (const m of moons) {
      const c = pol(cx, cy, R, m.at);
      s += P.moon({ x: c[0], y: c[1], r: rm, lit: false });
      if (m.label) {
        const a = m.at * Math.PI / 180;
        const ext = [...m.label].length === 1 ? 10 : Math.abs(Math.cos(a)) * P.textWidth(m.label, 14) / 2 + Math.abs(Math.sin(a)) * 8;
        const q = pol(cx, cy, R + rm + 2 + ext, m.at);
        s += P.mark({ x: clamp(q[0], 11, W - 11), y: clamp(q[1], 11, H - 11), text: m.label });
      }
    }
    return svg(W, H, s, '달의 궤도');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l5/51-fixt1.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars

  // ■ FIG.l5_lit(p) : 위에서 내려다본 지구와 달 하나, 오른쪽에서 오는 햇빛. 달에서 밝게 칠한 부분만 바꿔 그리는 그림 보기용 작은 판(170 × 150 고정).
  //   (5-22만 쓴다. 달을 크게 그려 폰에서도 밝고 어두운 경계의 방향이 보이게 다시 그렸다.)
  //   오른쪽 아래에 작은 지구, 왼쪽 위에 큰 달 하나(반지름 27), 달을 지나는 가는 곡선(달의 공전 궤도의 일부), 오른쪽 가장자리에 평행한 햇빛 화살표 셋.
  //   lit    달에서 밝게 칠할 부분
  //          'sun'   태양 쪽 절반(밝고 어두운 경계가 햇빛 방향에 수직. 옳은 그림)
  //          'earth' 지구 쪽 절반      'away' 태양 반대쪽 절반      'far' 지구 반대쪽 절반      'all' 달 전체
  //          기본 'sun'. 모르는 값이면 'sun'으로 그린다
  //   at     달의 자리. 지구에서 볼 때 햇빛이 오는 쪽(오른쪽)을 0으로 하고 시계 반대 방향으로 잰 각도. 기본 135(지구의 왼쪽 위). 128~145로 잘린다(큰 달이 캔버스 안에 들어오는 범위)
  //   names  false면 글자(햇빛, 지구, 달)를 적지 않는다. 기본 true
  //   다섯 장을 보기로 쓸 때는 at과 names를 똑같이 주고 lit만 바꾼다. 지구에서 본 달의 모양은 그리지 않는다.
  //   달이 지구보다 크게 그려지므로 발문에 "달은 칠한 부분이 잘 보이도록 크게 그렸다"를 적는다.
  FIG.l5_lit = p => {
    p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
    const P = FIG.parts, pol = P.polarPoint;
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mode = ['sun', 'earth', 'away', 'far', 'all'].indexOf(p.lit) >= 0 ? p.lit : 'sun';
    const at = clamp(num(p.at, 135), 128, 145), names = p.names !== false;
    const W = 170, H = 150, ex = 95, ey = 103, R = 64, rm = 27, rE = 13;
    const M = pol(ex, ey, R, at);

    // 달의 공전 궤도의 일부(달을 지나는 호. 햇빛 화살표와 캔버스 아래 가장자리에 닿지 않는 범위만 그린다)
    const arc = [];
    for (let a = at - 75; a <= at + 80 + 1e-6; a += 5) arc.push(pol(ex, ey, R, a));
    let s = line2(arc, '#8b95a7', 1.4);
    // 햇빛: 오른쪽에서 오는 평행한 화살표 셋
    for (const y of [45, 75, 105]) s += arrow(W - 4, y, W - 30, y, { color: P.colors.sunlight, w: 2.6, head: 9 });
    // 지구(밤인 쪽을 어둡게 칠하지 않는다. 칠하면 달의 어느 쪽이 어두운지 알려 주게 된다)
    s += P.earth({ x: ex, y: ey, r: rE });
    // 달: 밝게 칠할 절반의 방향만 다르다
    if (mode === 'all') {
      s += `<circle cx="${r2(M[0])}" cy="${r2(M[1])}" r="${rm}" fill="#fff3c4" stroke="${INK}" stroke-width="1.8"/>`;
    } else {
      const toward = mode === 'sun' ? 0 : mode === 'away' ? 180 : mode === 'earth' ? at + 180 : at;
      s += P.moon({ x: M[0], y: M[1], r: rm, sun: toward });
    }
    if (names) {
      s += T(W - 17, 27, '햇빛', { size: 14 });
      s += T(ex, ey + rE + 12, '지구', { size: 14 });
      s += T(clamp(M[0], 10, W - 10), Math.max(10, M[1] - rm - 11), '달', { size: 14 });
    }
    return svg(W, H, s, '햇빛과 지구, 달');
  };
})(FIG);

/* ====================== 레슨 6 일식과 월식 ====================== */
// 중1 Ⅶ 태양계 · 레슨 6 일식과 월식 · 레슨 전용 그림(FIG.l6_이름)
// 레슨 전용 그림은 없다. 레슨 6의 문항은 공용 그림 eclipse(figs/common.js)와 사진 틀 photo(figs/photo.js)만 쓴다.
// index.html과 questions.js가 이 파일을 읽으므로 빈 틀을 둔다. 그림을 더하면 FIG.l6_이름 = p => svg문자열 꼴로 아래에 적는다.
(function (FIG) {
  const K = FIG.kit; // eslint-disable-line no-unused-vars
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/11-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  // ■ FIG.l6_row(p) : 태양, 지구, 달의 배치를 위에서 내려다본 작은 그림(그림 보기용, 280 × 110). 그림자는 그리지 않는다.
  //   태양(왼쪽)과 지구(오른쪽)의 자리와 크기는 늘 같고 달의 자리만 바뀐다. 지구는 태양 반대쪽 절반이 어둡고, 달은 고른 회색 원이다.
  //   moon   달의 자리. 'between' 태양과 지구 사이, 'behind' 지구를 사이에 두고 태양의 맞은편, 'up' 지구에서 직각 방향 위쪽,
  //          'down' 지구에서 직각 방향 아래쪽, 'far' 태양을 사이에 두고 지구의 맞은편. 기본값 'between'
  //   names  false면 이름표(태양, 지구, 달)를 적지 않는다. 기본값 true
  //   달과 지구 사이의 거리는 'between', 'behind', 'up', 'down'에서 모두 같다(40).
  FIG.l6_row = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    const W = 280, H = 110, cy = 55, sx = 80, ex = 186, rS = 20, rE = 13, rM = 8, R = 40;
    const SPOT = {
      between: [ex - R, cy, 'top'],
      behind: [ex + R, cy, 'top'],
      up: [ex, cy - R, 'left'],
      down: [ex, cy + R, 'left'],
      far: [28, cy, 'top'],
    };
    const key = Object.prototype.hasOwnProperty.call(SPOT, p.moon) ? p.moon : 'between';
    const mx = SPOT[key][0], my = SPOT[key][1], side = SPOT[key][2];
    let s = '';
    // 태양
    s += P ? P.sun({ x: sx, y: cy, r: rS })
      : `<circle cx="${sx}" cy="${cy}" r="${rS}" fill="#ffc93c" stroke="${INK}" stroke-width="2"/>`;
    // 지구(태양이 왼쪽에 있으므로 오른쪽 절반이 밤)
    s += P ? P.earth({ x: ex, y: cy, r: rE, night: 0 })
      : `<circle cx="${ex}" cy="${cy}" r="${rE}" fill="#3b8de6" stroke="${INK}" stroke-width="2"/>`;
    // 달(고른 회색 원)
    s += P ? P.moon({ x: mx, y: my, r: rM, lit: false })
      : `<circle cx="${r2(mx)}" cy="${r2(my)}" r="${rM}" fill="#cfd5df" stroke="${INK}" stroke-width="1.8"/>`;
    if (p.names !== false) {
      // 태양 이름은 태양 아래, 지구 이름은 지구의 오른쪽 아래(달의 어느 자리와도 겹치지 않는 곳)
      s += T(sx, cy + rS + 12, '태양', { size: 14, weight: 700 });
      s += T(ex + 12, cy + 22, '지구', { size: 14, weight: 700, anchor: 'start' });
      // 달 이름은 달 위, 달이 지구의 위나 아래에 있으면 달의 왼쪽
      if (side === 'left') s += T(mx - rM - 6, my, '달', { size: 14, weight: 700, anchor: 'end' });
      else s += T(mx, my - rM - 11, '달', { size: 14, weight: 700 });
    }
    return svg(W, H, s, '천체의 배치');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/12-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K;

  K.addDefs('<radialGradient id="g-l6-foam" cx=".36" cy=".32" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d1de"/></radialGradient>');
  K.addDefs('<linearGradient id="g-l6-torch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa5b8"/><stop offset=".5" stop-color="#667187"/><stop offset="1" stop-color="#434c5f"/></linearGradient>');

  // ■ FIG.l6_model(p) : 손전등과 스타이로폼 공 두 개로 하는 모형실험을 위에서 내려다본 평면 도해(360 × 210).
  //   왼쪽에 손전등과 빛 화살표 셋, 가운데에 큰 공, 큰 공의 손전등 반대쪽으로 뻗은 그림자(어두운 띠)를 늘 그린다.
  //   공은 손전등 쪽 절반이 밝고 반대쪽 절반이 어둡다. 받침판과 받침대는 그리지 않는다.
  //   small  작은 공의 자리. 'behind' 큰 공의 그림자 안(손전등의 맞은편), 'between' 손전등과 큰 공 사이(큰 공 표면에 작은 그림자가 생긴다),
  //          'side' 큰 공의 옆(그림에서는 위쪽, 빛을 그대로 받는 자리), 'none' 그리지 않는다. 기본값 'behind'
  //   marks  작은 공을 놓을 자리의 기호 [{ at, label }](3개까지). at은 'between', 'behind', 'side'. 점선 원과 기호를 그린다(작은 공이 이미 있는 자리에는 기호만)
  //   ring   true면 큰 공 둘레에 작은 공이 옮겨 다니는 길(점선 원)을 그린다. 기본값 false
  //   names  false면 이름표(손전등, 큰 공, 작은 공)를 적지 않는다. 기본값 true
  //   세 자리는 큰 공의 중심에서 같은 거리(70)에 있다. 그림 속에 천체 이름과 현상 이름은 적지 않는다.
  FIG.l6_model = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 360, H = 210, cy = 112, bx = 215, rb = 30, rs = 11, R = 70;
    const SH = '#3b4354', RAY = '#f08c00', DARK = '#0b1330';
    const SPOT = { between: [bx - R, cy], behind: [bx + R, cy], side: [bx, cy - R] };
    const ok = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(SPOT, k);
    const small = p.small === 'none' ? '' : ok(p.small) ? p.small : 'behind';
    const names = p.names !== false;
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim();
    // 공 하나. shade: 'all'이면 온통 그늘, 그 밖에는 손전등 반대쪽(오른쪽) 절반만 그늘
    const ball = (x, y, r, shade) =>
      `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="url(#g-l6-foam)"/>` +
      (shade === 'all'
        ? `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="${DARK}" opacity=".4"/>`
        : `<path d="M${r2(x)},${r2(y - r)} A${r},${r} 0 0 1 ${r2(x)},${r2(y + r)} Z" fill="${DARK}" opacity=".42"/>`);
    const rim = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    let s = '';

    // 큰 공의 그림자(손전등 반대쪽으로 뻗는 띠)
    s += `<polygon points="${bx},${cy - rb} ${W - 6},${cy - rb} ${W - 6},${cy + rb} ${bx},${cy + rb}" fill="${SH}" opacity=".82"/>`;
    // 작은 공이 손전등과 큰 공 사이에 있으면 작은 공의 그림자가 큰 공까지 뻗는다
    if (small === 'between') s += `<polygon points="${bx - R},${cy - rs} ${bx - rb + 3},${cy - rs} ${bx - rb + 3},${cy + rs} ${bx - R},${cy + rs}" fill="${SH}" opacity=".5"/>`;
    // 작은 공이 옮겨 다니는 길
    if (p.ring === true) s += `<circle cx="${bx}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4" stroke-dasharray="2 4.5"/>`;

    // 손전등(몸통, 머리, 빛이 나오는 창)
    s += `<rect x="10" y="${cy - 11}" width="42" height="22" rx="5" fill="url(#g-l6-torch)" stroke="${INK}" stroke-width="2"/>`;
    s += `<rect x="24" y="${cy - 4}" width="12" height="8" rx="3" fill="#2b3545"/>`;
    s += `<polygon points="52,${cy - 11} 64,${cy - 19} 72,${cy - 19} 72,${cy + 19} 64,${cy + 19} 52,${cy + 11}" fill="#7c879b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<rect x="72" y="${cy - 17}" width="5" height="34" rx="2" fill="#ffe58a" stroke="${INK}" stroke-width="1.6"/>`;
    // 빛: 평행한 화살표 셋
    for (const k of [-1, 0, 1]) s += arrow(84, cy + k * 24, 116, cy + k * 24, { color: RAY, w: 2.6, head: 10 });

    // 큰 공
    s += ball(bx, cy, rb, 'half');
    if (small === 'between') {
      s += `<clipPath id="l6-model-big"><circle cx="${bx}" cy="${cy}" r="${rb - 1}"/></clipPath>`;
      s += `<rect clip-path="url(#l6-model-big)" x="${bx - rb}" y="${cy - rs}" width="11" height="${2 * rs}" fill="${DARK}" opacity=".78"/>`;
    }
    s += rim(bx, cy, rb);

    // 작은 공
    if (small) {
      const sx = SPOT[small][0], sy = SPOT[small][1];
      if (small === 'behind') s += `<circle cx="${sx}" cy="${sy}" r="${rs + 1.8}" fill="none" stroke="#eef1f8" stroke-width="1.3"/>`;
      s += ball(sx, sy, rs, small === 'behind' ? 'all' : 'half') + rim(sx, sy, rs);
    }

    // 작은 공을 놓을 자리의 기호
    const seen = {};
    let n = 0;
    for (const m of Array.isArray(p.marks) ? p.marks : []) {
      if (!m || typeof m !== 'object' || !ok(m.at) || seen[m.at] || n >= 3) continue;
      seen[m.at] = true; n++;
      const mx = SPOT[m.at][0], my = SPOT[m.at][1], lab = txt(m.label), taken = m.at === small;
      if (!taken) s += `<circle cx="${mx}" cy="${my}" r="${rs}" fill="none" stroke="${m.at === 'behind' ? '#ffffff' : SUB}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      if (lab) {
        if (m.at === 'between') s += badge(mx, taken ? my + rs + 14 : my - rs - 14, lab, { r: 10 });
        else s += badge(mx + rs + 14, my, lab, { r: 10 });
      }
    }

    // 이름표
    if (names) {
      s += T(42, cy + 34, '손전등', { size: 14, weight: 700 });
      s += T(bx, cy + rb + 13, '큰 공', { size: 14, weight: 700 });
      if (small === 'between') s += T(bx - R, cy - rs - 12, '작은 공', { size: 14, weight: 700 });
      else if (small === 'side' && !seen.side) s += T(bx + rs + 7, cy - R, '작은 공', { size: 14, weight: 700, anchor: 'start' });
      else if (small === 'side') s += T(bx - rs - 7, cy - R, '작은 공', { size: 14, weight: 700, anchor: 'end' });
      else if (small === 'behind') {
        // 그림자 띠 바깥(위)에 적고 선으로 작은 공에 잇는다
        const x1 = bx + R + 13, y1 = cy - rb - 3, x2 = bx + R + 6, y2 = cy - 9;
        s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>`;
        s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
        s += T(bx + R + 16, cy - rb - 13, '작은 공', { size: 14, weight: 700 });
      }
    }
    return svg(W, H, s, '모형실험');
  };
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/13-write.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars
  // 묶음 3(번호 19~24)에는 새 그림이 없다. 19와 22는 앞 묶음의 l6_model을, 20, 21, 24는 공용 그림 eclipse를, 23은 사진 틀 photo를 인자만 바꿔 쓴다.
})(FIG);

// ═════ 160문항 확장 그림 조각 src-figs/l6/51-fixt1.js ═════
(function (FIG) {
  const K = FIG.kit;
  const { INK, SUB, r2, svg, T, arrow, poly, line2, leader, caption, box, badge } = K; // eslint-disable-line no-unused-vars

  // 앞 조각(12-write.js)과 글자까지 같은 정의다. addDefs가 같은 글은 한 번만 넣는다.
  K.addDefs('<radialGradient id="g-l6-foam" cx=".36" cy=".32" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d1de"/></radialGradient>');
  K.addDefs('<linearGradient id="g-l6-torch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa5b8"/><stop offset=".5" stop-color="#667187"/><stop offset="1" stop-color="#434c5f"/></linearGradient>');

  // ■ FIG.l6_row(p) : 태양, 지구, 달의 배치를 지구의 북극 위에서 내려다본 작은 그림(그림 보기용, 280 × 150). 그림자는 그리지 않는다. 번호 10만 쓴다.
  //   태양(왼쪽), 지구(오른쪽), 달의 공전 궤도(지구 둘레의 가는 원)의 자리와 크기는 늘 같고 달의 자리만 바뀐다.
  //   지구는 태양 반대쪽 절반이 어둡고, 달은 어느 자리에서나 그림 속 태양을 향한 절반이 밝다.
  //   moon   달의 자리(모두 궤도 위). 'between' 태양과 지구 사이, 'behind' 지구를 사이에 두고 태양의 맞은편,
  //          'up' 지구에서 직각 방향 위쪽, 'down' 직각 방향 아래쪽, 'offUp' 맞은편에서 위쪽으로 비스듬히 벗어난 자리,
  //          'offDown' 맞은편에서 아래쪽으로 비스듬히 벗어난 자리. 기본값 'between'
  //   names  false면 이름표(태양, 지구, 달)를 적지 않는다. 기본값 true
  //   (정답을 정할 때: 달은 시계 반대 방향으로 돌므로 'between' 삭, 'down' 상현, 'behind' 망, 'up' 하현, 'offUp'은 망과 하현 사이다. 그림에는 적지 않는다.)
  FIG.l6_row = p => {
    p = p && typeof p === 'object' ? p : {};
    const P = FIG.parts;
    const W = 280, H = 150, cy = 75, sx = 58, ex = 176, rS = 20, rE = 13, rM = 8, R = 46;
    const D2R = Math.PI / 180;
    // 지구에서 본 달의 방향(화면의 오른쪽이 0, 시계 반대 방향)
    const SPOT = { between: 180, behind: 0, up: 90, down: 270, offUp: 45, offDown: 315 };
    const key = Object.prototype.hasOwnProperty.call(SPOT, p.moon) ? p.moon : 'between';
    const a = SPOT[key], mx = ex + R * Math.cos(a * D2R), my = cy - R * Math.sin(a * D2R);
    // 달에서 본 태양의 방향(달의 밝은 쪽)
    const toSun = Math.atan2(my - cy, sx - mx) / D2R;
    let s = '';
    // 달의 공전 궤도
    s += `<circle cx="${ex}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4"/>`;
    // 태양
    s += P ? P.sun({ x: sx, y: cy, r: rS })
      : `<circle cx="${sx}" cy="${cy}" r="${rS}" fill="#ffc93c" stroke="${INK}" stroke-width="2"/>`;
    // 지구(태양이 왼쪽에 있으므로 오른쪽 절반이 밤)
    s += P ? P.earth({ x: ex, y: cy, r: rE, night: 0 })
      : `<circle cx="${ex}" cy="${cy}" r="${rE}" fill="#3b8de6" stroke="${INK}" stroke-width="2"/>`;
    // 달(태양 쪽 절반이 밝다)
    s += P ? P.moon({ x: mx, y: my, r: rM, sun: toSun })
      : `<circle cx="${r2(mx)}" cy="${r2(my)}" r="${rM}" fill="#4a5368"/>` +
        `<path d="M${r2(mx)},${r2(my - rM)} A${rM},${rM} 0 0 0 ${r2(mx)},${r2(my + rM)} Z" fill="#fff3c4"/>` +
        `<circle cx="${r2(mx)}" cy="${r2(my)}" r="${rM}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
    if (p.names !== false) {
      s += T(sx, cy + rS + 12, '태양', { size: 14, weight: 700 });
      // 지구 이름은 지구 바로 아래(궤도 안쪽, 달의 어느 자리와도 겹치지 않는 곳)
      s += T(ex, cy + rE + 11, '지구', { size: 14, weight: 700 });
      // 달 이름은 궤도 바깥쪽에 적는다
      const o = { size: 14, weight: 700 };
      if (key === 'between') s += T(mx - rM - 5, my, '달', Object.assign({ anchor: 'end' }, o));
      else if (key === 'behind') s += T(mx + rM + 5, my, '달', Object.assign({ anchor: 'start' }, o));
      else if (key === 'up') s += T(mx, my - rM - 10, '달', o);
      else if (key === 'down') s += T(mx, my + rM + 10, '달', o);
      else if (key === 'offUp') s += T(mx + rM + 5, my - 3, '달', Object.assign({ anchor: 'start' }, o));
      else s += T(mx + rM + 5, my + 3, '달', Object.assign({ anchor: 'start' }, o));
    }
    return svg(W, H, s, '천체의 배치');
  };

  // ■ FIG.l6_swap(p) : 손전등과 스타이로폼 공 두 개의 모형실험을 위에서 내려다본 평면 도해(360 × 210). 번호 22만 쓴다.
  //   l6_model의 "작은 공이 손전등과 큰 공 사이에 있고, 큰 공 둘레에 옮기는 길(점선 원)이 있는" 장면과 같은 자리, 같은 크기다.
  //   다른 점은 이름표 "작은 공"을 점선 원 바깥(왼쪽 위)에 적고 가는 선으로 작은 공에 이은 것뿐이다(글자가 점선과 겹치지 않게).
  //   왼쪽에 손전등과 빛 화살표 셋, 가운데에 큰 공과 손전등 반대쪽으로 뻗은 그림자, 손전등과 큰 공 사이에 작은 공과 그 그림자(큰 공 표면까지),
  //   큰 공 둘레의 점선 원, 그 맞은편 자리(큰 공의 그림자 안)에 점선으로 그린 빈 자리와 기호.
  //   label  맞은편 자리의 기호. 기본값 'X'. ''이면 적지 않는다
  //   names  false면 이름표(손전등, 큰 공, 작은 공)를 적지 않는다. 기본값 true
  //   그림 속에 천체 이름과 현상 이름은 적지 않는다.
  FIG.l6_swap = p => {
    p = p && typeof p === 'object' ? p : {};
    const W = 360, H = 210, cy = 112, bx = 215, rb = 30, rs = 11, R = 70;
    const SH = '#3b4354', RAY = '#f08c00', DARK = '#0b1330';
    const names = p.names !== false;
    const txt = v => (typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').trim();
    const lab = p.label == null ? 'X' : txt(p.label);
    // 공 하나: 손전등 반대쪽(오른쪽) 절반이 그늘
    const ball = (x, y, r) =>
      `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="url(#g-l6-foam)"/>` +
      `<path d="M${r2(x)},${r2(y - r)} A${r},${r} 0 0 1 ${r2(x)},${r2(y + r)} Z" fill="${DARK}" opacity=".42"/>`;
    const rim = (x, y, r) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    const sxm = bx - R, xx = bx + R; // 작은 공의 자리, 맞은편 자리
    let s = '';

    // 큰 공의 그림자(손전등 반대쪽으로 뻗는 띠)
    s += `<polygon points="${bx},${cy - rb} ${W - 6},${cy - rb} ${W - 6},${cy + rb} ${bx},${cy + rb}" fill="${SH}" opacity=".82"/>`;
    // 작은 공의 그림자(큰 공까지 뻗는다)
    s += `<polygon points="${sxm},${cy - rs} ${bx - rb + 3},${cy - rs} ${bx - rb + 3},${cy + rs} ${sxm},${cy + rs}" fill="${SH}" opacity=".5"/>`;
    // 작은 공을 옮기는 길
    s += `<circle cx="${bx}" cy="${cy}" r="${R}" fill="none" stroke="#8b95a7" stroke-width="1.4" stroke-dasharray="2 4.5"/>`;

    // 손전등(몸통, 머리, 빛이 나오는 창)
    s += `<rect x="10" y="${cy - 11}" width="42" height="22" rx="5" fill="url(#g-l6-torch)" stroke="${INK}" stroke-width="2"/>`;
    s += `<rect x="24" y="${cy - 4}" width="12" height="8" rx="3" fill="#2b3545"/>`;
    s += `<polygon points="52,${cy - 11} 64,${cy - 19} 72,${cy - 19} 72,${cy + 19} 64,${cy + 19} 52,${cy + 11}" fill="#7c879b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<rect x="72" y="${cy - 17}" width="5" height="34" rx="2" fill="#ffe58a" stroke="${INK}" stroke-width="1.6"/>`;
    // 빛: 평행한 화살표 셋
    for (const k of [-1, 0, 1]) s += arrow(84, cy + k * 24, 116, cy + k * 24, { color: RAY, w: 2.6, head: 10 });

    // 큰 공과 그 표면에 생긴 작은 공의 그림자
    s += ball(bx, cy, rb);
    s += `<clipPath id="l6-swap-big"><circle cx="${bx}" cy="${cy}" r="${rb - 1}"/></clipPath>`;
    s += `<rect clip-path="url(#l6-swap-big)" x="${bx - rb}" y="${cy - rs}" width="11" height="${2 * rs}" fill="${DARK}" opacity=".78"/>`;
    s += rim(bx, cy, rb);

    // 작은 공
    s += ball(sxm, cy, rs) + rim(sxm, cy, rs);

    // 맞은편 자리(빈 자리)와 기호
    s += `<circle cx="${xx}" cy="${cy}" r="${rs}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="3 3"/>`;
    if (lab) s += badge(xx + rs + 14, cy, lab, { r: 10 });

    // 이름표
    if (names) {
      s += T(42, cy + 34, '손전등', { size: 14, weight: 700 });
      s += T(bx, cy + rb + 13, '큰 공', { size: 14, weight: 700 });
      // "작은 공"은 점선 원 바깥(왼쪽 위)에 적고 가는 선으로 작은 공에 잇는다
      const tx = 118, ty = 60, x1 = 124, y1 = 70;
      const dx = sxm - x1, dy = cy - y1, L = Math.hypot(dx, dy) || 1, e = L - (rs + 1.5);
      s += `<line x1="${x1}" y1="${y1}" x2="${r2(x1 + dx / L * e)}" y2="${r2(y1 + dy / L * e)}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
      s += T(tx, ty, '작은 공', { size: 14, weight: 700 });
    }
    return svg(W, H, s, '모형실험');
  };
})(FIG);

/** 그림 한 장(SVG 문자열). kind는 그림 이름, p는 인자. */
export function u7Fig(kind: string, p: Record<string, unknown> = {}): string {
  return FIG[kind](p);
}
/** 보기 칸에 넣는 그림(그림 고르기 문항). */
export function u7OptFig(kind: string, p: Record<string, unknown> = {}): string {
  return `<span class="ex-optfig">${FIG[kind](p)}</span>`;
}
/** 문항 그림 칸에 넣는 표. 첫 줄은 머리, 각 줄의 첫 칸도 머리로 그린다. */
export function u7Table(head: string[], rows: string[][]): string {
  const tr = (cells: string[], allHead: boolean): string =>
    `<tr>${cells.map((c, i) => (allHead || i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`;
  return `<table class="ex-table">${tr(head, true)}${rows.map((r) => tr(r, false)).join("")}</table>`;
}
