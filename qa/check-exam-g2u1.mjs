// g2u1(중2 Ⅰ 물질의 특성) 시험 풀 기계 검사 v3(2026-12 전면 재출제 규격). 커밋 전 스캔: node qa/check-exam-g2u1.mjs
//   규격의 정본은 src/content/exams/g2u1.ts 머리말과 EXAM_GUIDE.md의 "g2u1 v3" 절이다(u1 v3 검사를 이 풀에 맞췄다. 옛 v2 검사는 이 파일로 바꿨다).
//   보는 것: 문항 수와 id, 레슨별 난이도와 유형, 보기 형식, 숫자 입력 문항(단위와 소수), 고정 순서 문항의 정답 자리, 짧은 라벨형 보기의 순서 고정, 보기별 이유,
//   여덟 시험지(forms)의 무중복과 균형(레슨 몫, 무료 레슨 합, 난이도, 유형), 같은 시험지에 두지 않을 짝(qa/exam-g2u1-conflicts.json),
//   그림 출력과 크기(사진은 쓰지 않는다), 글 규칙(대시, '교과서', 말투, 쓰지 않는 말).
//   문항 글은 뒤에 조금 바뀔 수 있어서 문항 내용에 기대는 값은 넣지 않았다(문항 수, 난이도, 유형 수처럼 글을 고쳐도 변하지 않는 값만 센다).
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { NL, PERS, TOTAL, ID_START, FREE_LESSONS, FREE_SUM, FORM_LESSON, FORM_KIND, KIND_NAME, kindOf } from "./exam-g2u1-lib.mjs";

const result = await build({ entryPoints: ["src/content/exams/g2u1.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
const mod = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const { pool, forms, pick } = mod.G2U1_EXAM;
const CONF = JSON.parse(readFileSync("qa/exam-g2u1-conflicts.json", "utf8"));

const plain = (v) => String(v ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").split(String.fromCharCode(160)).join(" ").trim();
let bad = 0;
const fail = (m) => { console.log("FAIL", m); bad++; };
const count = (arr, f) => arr.reduce((a, x) => { const k = f(x); a[k] = (a[k] || 0) + 1; return a; }, {});

// 레슨은 아홉이고 레슨마다 문항 수가 다르다(22·16·22·14·22·16·15·16·17). id는 g2u1e401부터 레슨 차례로 이어진다.
const START = PERS.map((_, i) => ID_START + PERS.slice(0, i).reduce((s, v) => s + v, 0));
// 레슨별 난이도(하, 중, 상). 합은 64/64/32다.
const LVQ = { 1: [9, 9, 4], 2: [6, 7, 3], 3: [9, 9, 4], 4: [6, 5, 3], 5: [9, 9, 4], 6: [7, 6, 3], 7: [6, 6, 3], 8: [6, 6, 4], 9: [6, 7, 4] };
// 레슨별 유형 수(5지선다, 합답, 그림 고르기, 짝짓기, 모두 고르기, 숫자 입력). 합은 60/36/17/22/18/7이다.
const KINDQ = {
  1: { mcq5: 8, bogi: 5, figopt: 2, pair: 2, multi: 2, num: 3 },
  2: { mcq5: 5, bogi: 4, figopt: 3, pair: 2, multi: 2, num: 0 },
  3: { mcq5: 9, bogi: 5, figopt: 1, pair: 3, multi: 2, num: 2 },
  4: { mcq5: 5, bogi: 3, figopt: 1, pair: 3, multi: 2, num: 0 },
  5: { mcq5: 9, bogi: 5, figopt: 3, pair: 3, multi: 2, num: 0 },
  6: { mcq5: 7, bogi: 3, figopt: 2, pair: 2, multi: 2, num: 0 },
  7: { mcq5: 6, bogi: 3, figopt: 2, pair: 2, multi: 2, num: 0 },
  8: { mcq5: 5, bogi: 4, figopt: 1, pair: 2, multi: 2, num: 2 },
  9: { mcq5: 6, bogi: 4, figopt: 2, pair: 3, multi: 2, num: 0 },
};
const KIND_TOTAL = { mcq5: 60, bogi: 36, figopt: 17, pair: 22, multi: 18, num: 7 };
// 그림이나 표가 있는 문항의 레슨별 최소(출제 지침 tools/config.json의 figMinByLesson. 문항을 고쳐 그림이 한둘 빠져도 걸리지 않게 실제 수가 아니라 하한을 본다)
const FIGMIN = { 1: 13, 2: 10, 3: 14, 4: 8, 5: 14, 6: 10, 7: 9, 8: 11, 9: 11 };
// 숫자 입력의 단위는 밀도(g/cm³)와 질량(g) 둘뿐이다.
const UNITS = ["g/cm³", "g"];
// 쓰지 않는 말: 미래엔 본문에 없는 말, 한 출판사에만 있는 소재다.
// 정본은 작업 폴더 output/exam-pilot/g2u1/tools/config.json의 ban(출제 지침)이고, 여기에는 그 목록을 그대로 옮겼다(그 파일에 banRe는 없다).
const BAN = [
  "견주", "무게", "비중", "부력", "겉보기", "과포화", "농도", "퍼센트", "용해 속도", "헨리", "융해", "응고", "승화", "냉각 곡선", "냉각곡선", "숨은열", "잠열", "증기압",
  "합금", "균일", "끓는점 오름", "어는점 내림", "부동액", "원심", "크로마토", "추출", "분별 증류", "리비히", "액체 공기", "분자", "글리세", "사금", "스타이로폼", "스티로폼",
  "LNG", "염화 마그네슘", "다이클로로벤젠", "스테아르산", "리놀레산", "텅스텐", "스테인리스", "인듐", "아스피린", "키질", "잠수병", "마시멜로", "코코아", "홍차", "서프보드",
  "구명조끼", "방울토마토", "달걀", "워터볼", "열기구", "마블링", "카놀라", "녹말", "사탕수수", "14 K", "교과서", "미래엔", "비상교육", "천재교육",
];
const BAN_RE = [];
const POSREF = ["첫 번째 보기", "두 번째 보기", "세 번째 보기", "네 번째 보기", "다섯 번째 보기", "마지막 보기"];
const LABEL = (o) => /^[㉠㉡㉢㉣㉤①②③④⑤가나다라마A-E()\s,·]+$/.test(o) || /^[㉠㉡㉢㉣㉤]\s/.test(o) || /^\([가-마]\)\s/.test(o);

// ── 문항 수, id, 레슨, 난이도, 유형 ──
if (pool.length !== TOTAL) fail(`문항 수 ${pool.length} (${TOTAL})`);
{
  let i = 0;
  for (let l = 1; l <= NL; l++) for (let k = 0; k < PERS[l - 1]; k++, i++) {
    const it = pool[i]; if (!it) break;
    const want = `g2u1e${START[l - 1] + k}`;
    if (it.id !== want) fail(`${it.id}: id는 ${want}이어야 한다(레슨 ${l}은 g2u1e${START[l - 1]}부터 ${PERS[l - 1]}개)`);
    if (it.lessonId !== `g2u1l${l}`) fail(`${it.id}: lessonId ${it.lessonId} (g2u1l${l})`);
  }
}
for (let l = 1; l <= NL; l++) {
  const a = pool.filter((it) => it.lessonId === `g2u1l${l}`), d = count(a, (it) => it.diff), k = count(a, kindOf);
  if ([d[1] ?? 0, d[2] ?? 0, d[3] ?? 0].join(",") !== LVQ[l].join(",")) fail(`레슨 ${l}: 난이도 ${JSON.stringify(d)} (하·중·상 ${LVQ[l].join("·")})`);
  for (const [name, want] of Object.entries(KINDQ[l])) if ((k[name] ?? 0) !== want) fail(`레슨 ${l}: ${KIND_NAME[name]} ${k[name] ?? 0}문항 (${want})`);
  const figs = a.filter((it) => it.figure || (it.options ?? []).some((o) => o.includes("<svg"))).length;
  if (figs < FIGMIN[l]) fail(`레슨 ${l}: 그림이나 표가 있는 문항 ${figs} (${FIGMIN[l]} 이상)`);
}
const types = count(pool, (it) => it.type);
if (Object.keys(types).some((k) => !["mcq", "multi", "num"].includes(k))) fail(`유형 ${JSON.stringify(types)} (mcq, multi, num만)`);
const kinds = count(pool, kindOf);
for (const [name, want] of Object.entries(KIND_TOTAL)) if ((kinds[name] ?? 0) !== want) fail(`${KIND_NAME[name]} ${kinds[name] ?? 0}문항 (${want})`);
const diffs = count(pool, (it) => it.diff);
if (diffs[1] !== 64 || diffs[2] !== 64 || diffs[3] !== 32) fail(`난이도 ${JSON.stringify(diffs)} (64/64/32)`);

// ── 문항 단위 ──
const byId = new Map();
for (const it of pool) {
  if (byId.has(it.id)) fail(`${it.id}: id 중복`);
  byId.set(it.id, it);
  for (const k of ["prompt", "explain", "core"]) if (!plain(it[k])) fail(`${it.id}: ${k} 없음`);
  if (!String(it.explain).includes("class='xh'>정답 풀이")) fail(`${it.id}: 해설에 정답 풀이 소제목 없음`);
  const n = it.options?.length ?? 0;
  if (it.type === "num") {
    // 숫자 입력: 밀도(g/cm³)나 질량(g)을 구하는 문항이다. 단위는 발문과 입력 칸 옆에 함께 적는다. 소수 답은 numKind가 dec여야 숫자판에 소수점 키가 나온다.
    if (n) fail(`${it.id}: 숫자 입력인데 보기가 있다`);
    if (typeof it.answer !== "string" || !/^\d+(\.\d+)?$/.test(it.answer)) fail(`${it.id}: 숫자 정답 ${JSON.stringify(it.answer)}`);
    else {
      if (it.answer.includes(".") !== (it.numKind === "dec")) fail(`${it.id}: 정답 ${it.answer}와 numKind ${it.numKind}가 맞지 않는다`);
      // 숫자판은 숫자를 네 자리까지만 받는다(ui/mathKit.ts). 0으로 끝나는 소수(1.60)는 학생이 1.6으로 넣으면 틀리게 채점된다.
      if (it.answer.replace(".", "").length > 4) fail(`${it.id}: 정답 ${it.answer}는 숫자판에 넣을 수 없다(숫자 네 자리까지)`);
      if (/\.\d*0$/.test(it.answer) || /^0\d/.test(it.answer)) fail(`${it.id}: 정답 ${it.answer}의 꼴(끝자리 0인 소수나 0으로 시작하는 수는 쓰지 않는다)`);
    }
    if (!["int", "dec"].includes(it.numKind)) fail(`${it.id}: numKind ${it.numKind} (int나 dec)`);
    if (!it.unitLabel) fail(`${it.id}: unitLabel 없음`);
    else {
      if (!UNITS.includes(it.unitLabel)) fail(`${it.id}: 단위 ${it.unitLabel} (${UNITS.join(", ")})`);
      if (!plain(it.prompt).includes(`몇 ${it.unitLabel}`)) fail(`${it.id}: 발문에 "몇 ${it.unitLabel}"가 없다`);
    }
    for (const m of String(it.figure ?? "").matchAll(/aria-label="([^"]*)"/g)) if (new RegExp(`(^|[^\\d.])${it.answer.replace(".", "\\.")}([^\\d.]|$)`).test(m[1])) fail(`${it.id}: 그림 설명글에 정답 숫자가 있다`);
    continue;
  }
  if (n !== 5) fail(`${it.id}: 보기 ${n}개 (5)`);
  if (new Set(it.options).size !== n) fail(`${it.id}: 보기 중복`);
  const opts = (it.options ?? []).map(plain), isFigOpt = (it.options ?? []).some((o) => o.includes("<svg")), isPair = !!it.optHead;
  const labelish = !isFigOpt && !isPair && opts.every(LABEL) && opts.reduce((s, o) => s + o.length, 0) / Math.max(1, n) <= 16;
  if (it.type === "mcq") {
    if (!(Number.isInteger(it.answer) && it.answer >= 0 && it.answer < n)) fail(`${it.id}: 정답 인덱스 ${it.answer}`);
    if (it.shuffle === false && it.answer === 0) fail(`${it.id}: 순서를 고정한 문항인데 첫 보기가 정답이다`);
    if (it.bogi && it.shuffle !== false) fail(`${it.id}: ㄱㄴㄷ 합답은 shuffle: false`);
    if (it.bogi && it.bogi.length !== 3) fail(`${it.id}: 보기 상자 ${it.bogi.length}개 (ㄱㄴㄷ 3개)`);
    if (it.bogi && !String(it.explain).includes("보기 하나씩")) fail(`${it.id}: 합답 해설에 보기 하나씩 판정이 없다`);
    if (labelish && it.shuffle !== false) fail(`${it.id}: 짧은 라벨형 보기인데 순서를 고정하지 않았다`);
  } else {
    const a = it.answer;
    // 모두 고르기의 정답은 둘이나 셋이다(넷이면 틀린 하나만 찾으면 풀린다)
    if (!Array.isArray(a) || a.length < 2 || a.length > 3 || a.some((x) => !(x >= 0 && x < n))) fail(`${it.id}: 모두 고르기 정답 ${JSON.stringify(a)} (정답 2~3개)`);
    // 순수 라벨 모두 고르기만 순서를 고정할 수 있고, 그때 첫 라벨은 정답이 아니어야 한다(EXAM_GUIDE 라벨 multi 예외)
    if (it.shuffle === false && (!labelish || a.includes(0))) fail(`${it.id}: 모두 고르기의 순서 고정은 순수 라벨형이고 첫 라벨이 정답이 아닐 때만`);
  }
  if (!it.bogi) {
    if (!Array.isArray(it.optWhy) || it.optWhy.length !== n) fail(`${it.id}: optWhy는 보기 수만큼`);
    else it.optWhy.forEach((w, i) => {
      const isAns = Array.isArray(it.answer) ? it.answer.includes(i) : it.answer === i;
      if (!w && (it.type === "multi" || !isAns)) fail(`${it.id}: ${i + 1}번째 보기의 이유가 없다`);
    });
  }
  const pairs = (it.options ?? []).filter((o) => o.includes('class="ex-pair"')).length, figs = (it.options ?? []).filter((o) => o.includes('class="ex-optfig"')).length;
  if (it.optHead) {
    if (pairs !== n) fail(`${it.id}: 머리줄이 있는데 짝짓기 보기가 아니다`);
    for (const o of it.options) if ((o.match(/<span>/g) || []).length !== it.optHead.length) fail(`${it.id}: 짝짓기 칸 수가 머리줄과 다르다`);
  } else if (pairs) fail(`${it.id}: 짝짓기 보기인데 머리줄이 없다`);
  if (figs && figs !== n) fail(`${it.id}: 그림 보기와 글 보기가 섞였다`);
  if (figs && !it.optCols) fail(`${it.id}: 그림 보기인데 optCols가 없다`);
}
const figWords = (s) => s.replace(/aria-label="[^"]*"/g, "").replace(/<[^>]+>/g, " ");
for (const it of pool) {
  // 글 규칙(화면에 나오는 글)
  const all = [it.prompt, ...(it.bogi ?? []), ...(it.options ?? []).filter((o) => !o.includes("<svg")), it.explain, it.core, ...(it.optWhy ?? []), ...(it.optHead ?? [])].map((x) => String(x ?? "")).join("\n");
  // 그림과 표 속의 글자, 그림 설명글(aria-label)도 화면이나 화면 낭독에 나온다. 쓰지 않는 말은 여기서도 본다.
  const figText = [it.figure ?? "", ...(it.options ?? []).filter((o) => o.includes("<svg"))].map((s) => figWords(s) + " " + [...s.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]).join(" ")).join("\n");
  for (const w of BAN) {
    if (all.includes(w)) fail(`${it.id}: 쓰지 않는 말 "${w}"`);
    else if (figText.includes(w)) fail(`${it.id}: 그림이나 표에 쓰지 않는 말 "${w}"`);
  }
  for (const [re, why] of BAN_RE) if (re.test(all) || re.test(figText)) fail(`${it.id}: 쓰지 않는 말 ${why}`);
  for (const w of POSREF) if (all.includes(w)) fail(`${it.id}: 보기를 자리로 가리킨다("${w}")`);
  if (/[①②③④⑤]/.test(String(it.explain) + (it.optWhy ?? []).join(""))) fail(`${it.id}: 해설이나 보기별 이유가 보기를 번호로 가리킨다`);
  const tags = (all.match(/<[^>]+>/g) || []).filter((t) => !/^<\/?(u|br|b|sub|sup)>$/.test(t) && !/^<span class=('xh'|"ex-pair"|"ex-optfig")>$/.test(t) && !/^<\/?span>$/.test(t) && !/^<table class="ex-table">|^<\/?(tr|th|td|table)>$/.test(t));
  if (tags.length) fail(`${it.id}: 화면에서 사라지는 꺾쇠 글 ${tags.slice(0, 3).join(" ")}(〈보기〉처럼 쓴다)`);
  if (/<(?![a-z/])/.test(all)) fail(`${it.id}: 글 속의 부등호 <는 &lt;로 적는다`);
}

// ── 그림 ──
// 물질의 특성이나 분리 방법의 이름이 답인 문항이 있다. 그림 설명글(aria-label)이 발문에도 그림 글자에도 없는 이름을 말하면 화면 낭독에서 답을 알려 주게 된다.
const NAMES = ["밀도", "용해도", "녹는점", "끓는점", "어는점", "순물질", "혼합물", "포화", "석출", "재결정", "분별 깔때기", "거름"];
// 장치 이름으로도 쓰는 말은 알리기만 한다(답을 알려 주는지는 문항을 보고 판단한다).
const NAMES_SOFT = ["증류"];
let softNote = 0;
for (const it of pool) {
  for (const [where, s] of [["그림", it.figure ?? ""], ...(it.options ?? []).map((o, i) => [`보기 ${i + 1}`, o])]) {
    if (!s.includes("<svg")) continue;
    if (/NaN|undefined|Infinity/.test(s)) fail(`${it.id} ${where}: 그림에 NaN, undefined, Infinity`);
    const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s);
    if (!vb) fail(`${it.id} ${where}: viewBox 없음`);
    else if (where === "그림" && +vb[1] > 380) fail(`${it.id}: 그림 폭 ${vb[1]} (380 이하. 폰의 그림 칸에서 글자가 작아진다)`);
    else if (where === "그림" && +vb[2] > 300) fail(`${it.id}: 그림 높이 ${vb[2]} (300 이하)`);
    const shown = plain(it.prompt) + " " + figWords(s);
    for (const m of s.matchAll(/aria-label="([^"]*)"/g)) {
      for (const w of NAMES) if (m[1].includes(w) && !shown.includes(w)) fail(`${it.id} ${where}: 그림 설명글이 발문과 그림에 없는 "${w}"을 말한다`);
      for (const w of NAMES_SOFT) if (m[1].includes(w) && !shown.includes(w)) { softNote++; console.log(`  알림 ${it.id} ${where}: 그림 설명글이 발문과 그림에 없는 "${w}"을 말한다("${m[1]}")`); }
    }
    if (s.includes('loading="lazy"')) fail(`${it.id}: lazy 금지`);
    // 이 풀은 사진을 쓰지 않는다(그림은 모두 코드로 그린 SVG)
    if (/<image\b/.test(s)) fail(`${it.id} ${where}: 사진(<image>)이 있다(이 풀은 코드 그림만)`);
  }
  if (/<img/.test(String(it.figure ?? "") + (it.options ?? []).join(""))) fail(`${it.id}: <img>가 있다(이 풀은 코드 그림만)`);
}

// ── 여덟 시험지 ──
// 시험지마다 20문항. 레슨 몫은 FORM_LESSON, 유형은 FORM_KIND의 범위 안이다. 난이도는 하 8, 중 8, 상 4. 무료 레슨(1~3)은 합쳐 7~8문항.
let weakLeft = 0;
if (!Array.isArray(forms) || forms.length !== 8) fail(`forms ${forms?.length} (8)`);
else {
  const all = forms.flat();
  if (new Set(all).size !== TOTAL || all.length !== TOTAL) fail(`시험지끼리 겹치거나 빠진 문항이 있다(서로 다른 문항 ${new Set(all).size}, 합 ${all.length})`);
  const key = (a, b) => [a, b].sort().join("|");
  const hard = new Set(CONF.hard.map(([a, b]) => key(a, b))), weak = new Set(CONF.weak.map(([a, b]) => key(a, b)));
  for (const id of [...CONF.hard.flat(), ...CONF.weak.flat(), ...(CONF.groups ?? []).flatMap((g) => g.ids)]) if (!byId.has(id)) fail(`qa/exam-g2u1-conflicts.json: 없는 문항 ${id}`);
  forms.forEach((f, i) => {
    const items = f.map((id) => byId.get(id));
    if (f.length !== pick || items.some((it) => !it)) { fail(`시험지 ${i + 1}: 문항 수 ${f.length} 또는 없는 id`); return; }
    const ls = count(items, (it) => it.lessonId), d = count(items, (it) => it.diff), k = count(items, kindOf);
    if (Object.keys(ls).length !== NL || Object.entries(ls).some(([l, c]) => !FORM_LESSON[l] || c < FORM_LESSON[l][0] || c > FORM_LESSON[l][1])) fail(`시험지 ${i + 1}: 레슨별 ${JSON.stringify(ls)} (${JSON.stringify(FORM_LESSON)})`);
    // 무료 응시에서 틀린 문항의 레슨 바로가기가 페이월로 새지 않으려면 시험지 앞쪽이 무료 레슨이어야 한다(레슨 1~3을 합쳐 7~8문항)
    const free = FREE_LESSONS.reduce((s, l) => s + (ls[l] ?? 0), 0);
    if (free < FREE_SUM[0] || free > FREE_SUM[1]) fail(`시험지 ${i + 1}: 무료 레슨(1~3)을 합쳐 ${free}문항 (${FREE_SUM[0]}~${FREE_SUM[1]})`);
    if (d[1] !== 8 || d[2] !== 8 || d[3] !== 4) fail(`시험지 ${i + 1}: 난이도 ${JSON.stringify(d)} (하 8, 중 8, 상 4)`);
    for (const [name, [lo, hi]] of Object.entries(FORM_KIND)) if ((k[name] ?? 0) < lo || (k[name] ?? 0) > hi) fail(`시험지 ${i + 1}: ${KIND_NAME[name]} ${k[name] ?? 0} (${lo}~${hi})`);
    // 같은 소재나 같은 판단이 한 시험지에 몰리지 않게 묶음마다 max개까지만 둔다(지금은 묶음이 없다)
    for (const g of CONF.groups ?? []) { const n = f.filter((id) => g.ids.includes(id)).length; if (n > g.max) fail(`시험지 ${i + 1}: ${g.name} ${n}문항 (${g.max} 이하)`); }
    for (let x = 0; x < f.length; x++) for (let y = x + 1; y < f.length; y++) {
      const kk = key(f[x], f[y]);
      if (hard.has(kk)) fail(`시험지 ${i + 1}: ${f[x]}와 ${f[y]}는 같은 시험지에 두지 않는다`);
      else if (weak.has(kk)) { weakLeft++; console.log(`  알림 시험지 ${i + 1}: 약한 짝 ${f[x]}, ${f[y]}가 함께 있다`); }
    }
  });
  if (weakLeft > 8) fail(`약한 짝이 한 시험지에 ${weakLeft}쌍 남았다(8쌍 이하)`);
}

// ── 글 규칙(소스 전체) ──
for (let l = 1; l <= NL; l++) {
  const src = readFileSync(`src/content/exams/g2u1l${l}.ts`, "utf8").replace(/\r\n/g, "\n");
  const body = src.split("\n").filter((ln) => !ln.trim().startsWith("//")).join("\n");
  if (/[–—]/.test(src)) fail(`g2u1l${l}.ts: 대시 금지`);
  if (body.includes("교과서")) fail(`g2u1l${l}.ts: '교과서'라는 말을 쓰지 않는다`);
  // 줄바꿈은 따지지 않는다: 이 리포는 core.autocrlf=true라 새로 체크아웃하면 CRLF가 된다. 풀은 esbuild로 읽으니 영향이 없다(u1 ~ u7 검사와 같음).
  // 이 풀은 시험지 말투(~이다)다. 해요체가 섞이면 알린다.
  const hae = body.match(/[가-힣](해요|어요|아요|이에요|예요|세요|네요|죠)[.?!"]/g);
  if (hae) fail(`g2u1l${l}.ts: 해요체가 섞였다 (${hae.slice(0, 3).join(" ")})`);
}
for (const f of ["src/content/exams/g2u1.ts", "src/ui/examFigG2u1.ts"]) if (/[–—]/.test(readFileSync(f, "utf8"))) fail(`${f}: 대시 금지`);

console.log(`문항 ${pool.length} · 유형 ${JSON.stringify(kinds)} · 그림이나 표 ${pool.filter((it) => it.figure || (it.options ?? []).some((o) => o.includes("<svg"))).length} · 시험지 ${forms?.length ?? 0} · 한 시험지에 남은 약한 짝 ${weakLeft}${softNote ? ` · 그림 설명글 알림 ${softNote}` : ""}`);
console.log(bad ? `FAIL ${bad}건` : "PASS");
process.exit(bad ? 1 : 0);
