// u1(중1 Ⅰ 과학과 인류의 지속가능한 삶) 시험 풀 기계 검사 v3(2026-12 전면 재출제 규격). 커밋 전 스캔: node qa/check-exam-u1.mjs
//   규격의 정본은 src/content/exams/u1.ts 머리말과 EXAM_GUIDE.md의 "u1 v3" 소단락이다(u7 v3 검사를 이 풀에 맞췄다. 옛 v2 검사는 이 파일로 바꿨다).
//   보는 것: 문항 수와 id, 레슨별 난이도와 유형, 보기 형식, 숫자 입력 문항, 고정 순서 문항의 정답 자리, 짧은 라벨형 보기의 순서 고정, 보기별 이유,
//   여덟 시험지(forms)의 무중복과 균형, 같은 시험지에 두지 않을 짝(qa/exam-u1-conflicts.json), 그림 출력과 크기(사진은 쓰지 않는다),
//   글 규칙(대시, '교과서', 말투, 쓰지 않는 말, 탐구 단계의 이름).
import { build } from "esbuild";
import { readFileSync } from "node:fs";

const result = await build({ entryPoints: ["src/content/exams/u1.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
const mod = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const { pool, forms, pick } = mod.U1_EXAM;
const CONF = JSON.parse(readFileSync("qa/exam-u1-conflicts.json", "utf8"));

const plain = (v) => String(v ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").split(String.fromCharCode(160)).join(" ").trim();
let bad = 0;
const fail = (m) => { console.log("FAIL", m); bad++; };
const count = (arr, f) => arr.reduce((a, x) => { const k = f(x); a[k] = (a[k] || 0) + 1; return a; }, {});

// 레슨은 다섯이고 레슨마다 문항 수가 다르다(32·36·24·32·36). id는 u1e401부터 레슨 차례로 이어진다.
const NL = 5, PERS = [32, 36, 24, 32, 36], TOTAL = PERS.reduce((s, v) => s + v, 0);
const START = PERS.map((_, i) => 401 + PERS.slice(0, i).reduce((s, v) => s + v, 0));
// 레슨별 난이도(하, 중, 상)와 숫자 입력 수, 모두 고르기 수, 그림이나 표가 있는 문항의 최소. 난이도의 합은 64/64/32다(EXAM_GUIDE "u1 v3").
const LVQ = { 1: [13, 13, 6], 2: [14, 14, 8], 3: [10, 10, 4], 4: [13, 13, 6], 5: [14, 14, 8] };
const NUMQ = { 1: 0, 2: 3, 3: 0, 4: 0, 5: 0 };
const MULTIQ = { 1: 3, 2: 3, 3: 3, 4: 4, 5: 5 };
const FIGMIN = { 1: 12, 2: 22, 3: 8, 4: 10, 5: 12 };
// 시험지 하나에 레슨마다 들어가는 문항 수(레슨 1과 4는 늘 4, 레슨 3은 늘 3, 레슨 2와 5는 4~5로 둘을 합쳐 9)
const FORM_LESSON = { u1l1: [4, 4], u1l2: [4, 5], u1l3: [3, 3], u1l4: [4, 4], u1l5: [4, 5] };
// 쓰지 않는 말: 미래엔 본문에 없는 말, 한 출판사에만 있는 소재와 단계 이름이다.
// 정본은 작업 폴더 output/exam-pilot/g1u1/tools/config.json의 ban과 banRe(출제 지침)이고, 여기에는 그 목록을 그대로 옮겼다.
const BAN = [
  "조작 변인", "조작변인", "통제 변인", "통제변인", "종속 변인", "종속변인", "독립 변인", "독립변인", "대조 실험", "대조군", "실험군", "반복 측정", "평균을", "평균값",
  "결과 해석", "결과 분석", "주제 선정", "6단계", "6 단계", "여섯 단계", "일반화", "연구 윤리", "기울기", "오차", "내삽", "외삽", "원그래프", "띠그래프", "스프레드시트",
  "에이크만", "각기병", "린드", "괴혈병", "파스퇴르", "탄저", "하버", "암모니아", "비료", "와트", "제너", "플레밍", "훅의", "1780", "1796", "1928", "1960",
  "18세기", "19세기", "20세기", "태양 중심설", "금속 활자", "금속활자", "인쇄술", "전동기", "GPS", "위성 위치", "유전자 지도", "미디어 아트", "기초 과학", "융합",
  "바이러스", "내성", "양자 컴퓨터", "나노", "빅데이터", "생명공학", "인공 장기", "스마트 의료", "스마트 팜", "스마트팜", "저작권", "가짜 영상", "지속가능발전목표", "SDGs",
  "탄소 중립", "신재생", "적정 기술", "풍력", "온실 효과", "메테인", "메탄", "미세 플라스틱", "바이오 플라스틱", "에너지 소비 효율", "녹색 도시", "쓰레기 섬", "16배",
  "종이 헬리콥터", "봉숭아", "통얼음", "조각 얼음", "이온 음료", "탄산음료", "미세 먼지", "미세먼지", "연우", "색종이", "북극곰", "웨딩드레스", "패러글라이더", "커피박",
  "튜브 짜개", "양말 인형", "교복 물려주기", "견주", "교과서", "미래엔", "비상교육", "천재교육", "식빵", "실천 운동", "플러그를 뽑", "일회용 포장재", "결과 발표", "보고서", "발표 자료",
];
// 탐구 단계의 이름은 여러 교과서에 공통인 '탐구 설계'다(사용자 결정 2026-12-11). 문서 이름 '탐구 계획서'만 쓴다.
const BAN_RE = [[/탐구 계획(?!서)/, "탐구 계획(단계 이름은 탐구 설계, 문서는 탐구 계획서)"]];
const POSREF = ["첫 번째 보기", "두 번째 보기", "세 번째 보기", "네 번째 보기", "다섯 번째 보기", "마지막 보기"];
const LABEL = (o) => /^[㉠㉡㉢㉣㉤①②③④⑤가나다라마A-E()\s,·]+$/.test(o) || /^[㉠㉡㉢㉣㉤]\s/.test(o) || /^\([가-마]\)\s/.test(o);

// ── 문항 수, id, 레슨, 난이도, 유형 ──
if (pool.length !== TOTAL) fail(`문항 수 ${pool.length} (${TOTAL})`);
{
  let i = 0;
  for (let l = 1; l <= NL; l++) for (let k = 0; k < PERS[l - 1]; k++, i++) {
    const it = pool[i]; if (!it) break;
    const want = `u1e${START[l - 1] + k}`;
    if (it.id !== want) fail(`${it.id}: id는 ${want}이어야 한다(레슨 ${l}은 u1e${START[l - 1]}부터 ${PERS[l - 1]}개)`);
    if (it.lessonId !== `u1l${l}`) fail(`${it.id}: lessonId ${it.lessonId} (u1l${l})`);
  }
}
for (let l = 1; l <= NL; l++) {
  const a = pool.filter((it) => it.lessonId === `u1l${l}`), d = count(a, (it) => it.diff), t = count(a, (it) => it.type);
  if ([d[1] ?? 0, d[2] ?? 0, d[3] ?? 0].join(",") !== LVQ[l].join(",")) fail(`레슨 ${l}: 난이도 ${JSON.stringify(d)} (하·중·상 ${LVQ[l].join("·")})`);
  if ((t.multi ?? 0) !== MULTIQ[l]) fail(`레슨 ${l}: 모두 고르기 ${t.multi ?? 0}문항 (${MULTIQ[l]})`);
  if ((t.num ?? 0) !== NUMQ[l]) fail(`레슨 ${l}: 숫자 입력 ${t.num ?? 0}문항 (${NUMQ[l]})`);
  const figs = a.filter((it) => it.figure || (it.options ?? []).some((o) => o.includes("<svg"))).length;
  if (figs < FIGMIN[l]) fail(`레슨 ${l}: 그림이나 표가 있는 문항 ${figs} (${FIGMIN[l]} 이상)`);
}
const types = count(pool, (it) => it.type);
if (Object.keys(types).some((k) => !["mcq", "multi", "num"].includes(k))) fail(`유형 ${JSON.stringify(types)} (mcq, multi, num만)`);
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
    // 숫자 입력: 그래프나 표에서 읽은 두 값의 차를 구하는 문항이다(싹의 길이, 물의 온도, 질량). 단위는 발문과 입력 칸 옆에 함께 적는다.
    if (n) fail(`${it.id}: 숫자 입력인데 보기가 있다`);
    if (typeof it.answer !== "string" || !/^\d+(\.\d+)?$/.test(it.answer)) fail(`${it.id}: 숫자 정답 ${JSON.stringify(it.answer)}`);
    else if (it.answer.includes(".") !== (it.numKind === "dec")) fail(`${it.id}: 정답 ${it.answer}와 numKind ${it.numKind}가 맞지 않는다`);
    if (!it.unitLabel) fail(`${it.id}: unitLabel 없음`);
    else if (!plain(it.prompt).includes(`몇 ${it.unitLabel}`)) fail(`${it.id}: 발문에 "몇 ${it.unitLabel}"가 없다`);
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
for (const it of pool) {
  // 글 규칙(화면에 나오는 글)
  const all = [it.prompt, ...(it.bogi ?? []), ...(it.options ?? []).filter((o) => !o.includes("<svg")), it.explain, it.core, ...(it.optWhy ?? []), ...(it.optHead ?? [])].map((x) => String(x ?? "")).join("\n");
  for (const w of BAN) if (all.includes(w)) fail(`${it.id}: 쓰지 않는 말 "${w}"`);
  for (const [re, why] of BAN_RE) if (re.test(all)) fail(`${it.id}: 쓰지 않는 말 ${why}`);
  for (const w of POSREF) if (all.includes(w)) fail(`${it.id}: 보기를 자리로 가리킨다("${w}")`);
  if (/[①②③④⑤]/.test(String(it.explain) + (it.optWhy ?? []).join(""))) fail(`${it.id}: 해설이나 보기별 이유가 보기를 번호로 가리킨다`);
  const tags = (all.match(/<[^>]+>/g) || []).filter((t) => !/^<\/?(u|br|b|sub|sup)>$/.test(t) && !/^<span class=('xh'|"ex-pair"|"ex-optfig")>$/.test(t) && !/^<\/?span>$/.test(t) && !/^<table class="ex-table">|^<\/?(tr|th|td|table)>$/.test(t));
  if (tags.length) fail(`${it.id}: 화면에서 사라지는 꺾쇠 글 ${tags.slice(0, 3).join(" ")}(〈보기〉처럼 쓴다)`);
  if (/<(?![a-z/])/.test(all)) fail(`${it.id}: 글 속의 부등호 <는 &lt;로 적는다`);
}

// ── 그림 ──
// 탐구 단계, 기술, 실천의 이름이 답인 문항이 많다. 그림 설명글(aria-label)이 발문에도 그림 글자에도 없는 이름을 말하면 화면 낭독에서 답을 알려 주게 된다.
const NAMES = ["문제 인식", "가설 설정", "탐구 설계", "탐구 수행", "자료 해석", "결론 도출", "변인 통제", "인공지능", "증강 현실", "사물 인터넷", "첨단 바이오",
  "탄소 포집", "수소 연료 전지", "태양광", "업사이클링", "새활용", "지구 온난화", "환경오염", "자원 고갈", "줄이기", "재사용하기", "거절하기", "재활용하기",
  "현미경", "렌즈", "증기 기관", "백신", "항생제", "인공위성", "자율주행"];
const figWords = (s) => s.replace(/aria-label="[^"]*"/g, "").replace(/<[^>]+>/g, " ");
for (const it of pool) {
  for (const [where, s] of [["그림", it.figure ?? ""], ...(it.options ?? []).map((o, i) => [`보기 ${i + 1}`, o])]) {
    if (!s.includes("<svg")) continue;
    if (/NaN|undefined|Infinity/.test(s)) fail(`${it.id} ${where}: 그림에 NaN, undefined, Infinity`);
    const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s);
    if (!vb) fail(`${it.id} ${where}: viewBox 없음`);
    else if (where === "그림" && +vb[1] > 380) fail(`${it.id}: 그림 폭 ${vb[1]} (380 이하. 폰의 그림 칸에서 글자가 작아진다)`);
    else if (where === "그림" && +vb[2] > 300) fail(`${it.id}: 그림 높이 ${vb[2]} (300 이하)`);
    const shown = plain(it.prompt) + " " + figWords(s);
    for (const m of s.matchAll(/aria-label="([^"]*)"/g)) for (const w of NAMES) if (m[1].includes(w) && !shown.includes(w)) fail(`${it.id} ${where}: 그림 설명글이 발문과 그림에 없는 "${w}"을 말한다`);
    if (s.includes('loading="lazy"')) fail(`${it.id}: lazy 금지`);
    // 이 풀은 사진을 쓰지 않는다(그림은 모두 코드로 그린 SVG)
    if (/<image\b/.test(s)) fail(`${it.id} ${where}: 사진(<image>)이 있다(이 풀은 코드 그림만)`);
  }
  if (/<img/.test(String(it.figure ?? "") + (it.options ?? []).join(""))) fail(`${it.id}: <img>가 있다(이 풀은 코드 그림만)`);
}

// ── 여덟 시험지 ──
// 시험지마다 20문항. 레슨 몫은 FORM_LESSON의 범위 안이다. 난이도는 하 8, 중 8, 상 4.
let weakLeft = 0;
if (!Array.isArray(forms) || forms.length !== 8) fail(`forms ${forms?.length} (8)`);
else {
  const all = forms.flat();
  if (new Set(all).size !== TOTAL || all.length !== TOTAL) fail(`시험지끼리 겹치거나 빠진 문항이 있다(서로 다른 문항 ${new Set(all).size}, 합 ${all.length})`);
  const key = (a, b) => [a, b].sort().join("|");
  const hard = new Set(CONF.hard.map(([a, b]) => key(a, b))), weak = new Set(CONF.weak.map(([a, b]) => key(a, b)));
  for (const id of [...CONF.hard.flat(), ...CONF.weak.flat(), ...(CONF.groups ?? []).flatMap((g) => g.ids)]) if (!byId.has(id)) fail(`qa/exam-u1-conflicts.json: 없는 문항 ${id}`);
  forms.forEach((f, i) => {
    const items = f.map((id) => byId.get(id));
    if (f.length !== pick || items.some((it) => !it)) { fail(`시험지 ${i + 1}: 문항 수 ${f.length} 또는 없는 id`); return; }
    const ls = count(items, (it) => it.lessonId), d = count(items, (it) => it.diff), t = count(items, (it) => it.type);
    if (Object.keys(ls).length !== NL || Object.entries(ls).some(([l, c]) => !FORM_LESSON[l] || c < FORM_LESSON[l][0] || c > FORM_LESSON[l][1])) fail(`시험지 ${i + 1}: 레슨별 ${JSON.stringify(ls)} (${JSON.stringify(FORM_LESSON)})`);
    if ((ls.u1l2 ?? 0) + (ls.u1l5 ?? 0) !== 9) fail(`시험지 ${i + 1}: 레슨 2와 5를 합쳐 ${(ls.u1l2 ?? 0) + (ls.u1l5 ?? 0)}문항 (9)`);
    if (d[1] !== 8 || d[2] !== 8 || d[3] !== 4) fail(`시험지 ${i + 1}: 난이도 ${JSON.stringify(d)} (하 8, 중 8, 상 4)`);
    if ((t.multi ?? 0) < 2 || (t.multi ?? 0) > 3) fail(`시험지 ${i + 1}: 모두 고르기 ${t.multi ?? 0} (2~3)`);
    if ((t.num ?? 0) > 1) fail(`시험지 ${i + 1}: 숫자 입력 ${t.num} (1 이하)`);
    // 같은 소재나 같은 판단이 한 시험지에 몰리지 않게 묶음마다 max개까지만 둔다(해양 쓰레기 수거 로봇 문항, 네 영역 분류 문항)
    for (const g of CONF.groups ?? []) { const n = f.filter((id) => g.ids.includes(id)).length; if (n > g.max) fail(`시험지 ${i + 1}: ${g.name} ${n}문항 (${g.max} 이하)`); }
    for (let x = 0; x < f.length; x++) for (let y = x + 1; y < f.length; y++) {
      const k = key(f[x], f[y]);
      if (hard.has(k)) fail(`시험지 ${i + 1}: ${f[x]}와 ${f[y]}는 같은 시험지에 두지 않는다`);
      else if (weak.has(k)) { weakLeft++; console.log(`  알림 시험지 ${i + 1}: 약한 짝 ${f[x]}, ${f[y]}가 함께 있다`); }
    }
  });
  if (weakLeft > 8) fail(`약한 짝이 한 시험지에 ${weakLeft}쌍 남았다(8쌍 이하)`);
}

// ── 글 규칙(소스 전체) ──
for (let l = 1; l <= NL; l++) {
  const src = readFileSync(`src/content/exams/u1l${l}.ts`, "utf8").replace(/\r\n/g, "\n");
  const body = src.split("\n").filter((ln) => !ln.trim().startsWith("//")).join("\n");
  if (/[–—]/.test(src)) fail(`u1l${l}.ts: 대시 금지`);
  if (body.includes("교과서")) fail(`u1l${l}.ts: '교과서'라는 말을 쓰지 않는다`);
  // 줄바꿈은 따지지 않는다: 이 리포는 core.autocrlf=true라 새로 체크아웃하면 CRLF가 된다. 풀은 esbuild로 읽으니 영향이 없다(u2 ~ u7 검사와 같음).
  // 이 풀은 시험지 말투(~이다)다. 해요체가 섞이면 알린다.
  const hae = body.match(/[가-힣](해요|어요|아요|이에요|예요|세요|네요|죠)[.?!"]/g);
  if (hae) fail(`u1l${l}.ts: 해요체가 섞였다 (${hae.slice(0, 3).join(" ")})`);
}

console.log(`문항 ${pool.length} · 유형 ${JSON.stringify(types)} · 그림 ${pool.filter((it) => it.figure).length} · 시험지 ${forms?.length ?? 0} · 한 시험지에 남은 약한 짝 ${weakLeft}`);
console.log(bad ? `FAIL ${bad}건` : "PASS");
process.exit(bad ? 1 : 0);
