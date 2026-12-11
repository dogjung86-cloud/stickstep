// u7(중1 Ⅶ 태양계) 시험 풀 기계 검사 v3(2026-12 전면 재출제 규격). 커밋 전 스캔: node qa/check-exam-u7.mjs
//   규격의 정본은 src/content/exams/u7.ts 머리말과 EXAM_GUIDE.md의 "u7 v3" 소단락이다(g2u7 v3, u2 v3 ~ u6 v3와 같은 방식. 옛 v2 검사는 이 파일로 바꿨다).
//   보는 것: 문항 수와 id, 레슨별 난이도와 유형, 보기 형식, 숫자 입력 문항, 고정 순서 문항의 정답 자리, 짧은 라벨형 보기의 순서 고정, 보기별 이유,
//   여덟 시험지(forms)의 무중복과 균형, 같은 시험지에 두지 않을 짝(qa/exam-u7-conflicts.json), 그림 출력과 크기, NASA 사진 파일,
//   글 규칙(대시, '교과서', 말투, 쓰지 않는 말).
import { build } from "esbuild";
import { readFileSync, existsSync } from "node:fs";

const result = await build({ entryPoints: ["src/content/exams/u7.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
const mod = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const { pool, forms, pick } = mod.U7_EXAM;
const CONF = JSON.parse(readFileSync("qa/exam-u7-conflicts.json", "utf8"));

const plain = (v) => String(v ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").split(String.fromCharCode(160)).join(" ").trim();
let bad = 0;
const fail = (m) => { console.log("FAIL", m); bad++; };
const count = (arr, f) => arr.reduce((a, x) => { const k = f(x); a[k] = (a[k] || 0) + 1; return a; }, {});

// 레슨은 여섯이고 레슨마다 문항 수가 다르다(26·22·28·32·28·24). id는 u7e401부터 레슨 차례로 이어진다.
const NL = 6, PERS = [26, 22, 28, 32, 28, 24], TOTAL = PERS.reduce((s, v) => s + v, 0);
const START = PERS.map((_, i) => 401 + PERS.slice(0, i).reduce((s, v) => s + v, 0));
// 레슨별 난이도(하, 중, 상)와 숫자 입력 수, 모두 고르기 수. 난이도의 합은 64/64/32다(EXAM_GUIDE "u7 v3").
const LVQ = { 1: [10, 11, 5], 2: [9, 9, 4], 3: [11, 11, 6], 4: [13, 13, 6], 5: [11, 11, 6], 6: [10, 9, 5] };
const NUMQ = { 1: 0, 2: 0, 3: 2, 4: 2, 5: 0, 6: 0 };
const MULTIQ = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3 };
const FIGMIN = 11;
// 시험지 하나에 레슨마다 들어가는 문항 수(레슨 4는 늘 4, 레슨 6은 늘 3, 나머지는 몫 행렬에 따라 2~4)
const FORM_LESSON = { u7l1: [3, 4], u7l2: [2, 3], u7l3: [3, 4], u7l4: [4, 4], u7l5: [3, 4], u7l6: [3, 3] };
// 쓰지 않는 말: 미래엔 본문에 없는 말과 한 출판사에만 있는 소재다.
// 정본은 작업 폴더 output/exam-pilot/g1u7/tools/config.json의 ban(출제 지침)이고, 여기에는 그 목록을 그대로 옮겼다.
const BAN = [
  "밀도", "자전 주기", "공전 주기", "내행성", "외행성", "본그림자", "반그림자", "금환", "남중", "자기장", "자기 폭풍", "델린저", "스피큘", "카이퍼", "오르트", "유성", "메테인", "메탄",
  "올림포스", "핵융합", "항성", "광년", "시직경", "백도", "춘분", "추분", "삭망월", "항성월", "29.5", "27.3", "월령", "음력", "밀물", "썰물", "조석", "상현망", "하현망", "크레이터",
  "테라포밍", "외계", "중력", "공전 속도", "자전 속도", "적도 지방", "남반구", "주극성", "출몰성", "전몰성", "천정", "자오선", "견주", "교과서", "미래엔", "비상", "천재", "다누리",
  "추석", "카시오페이아", "회전의자", "스마트 기기", "코딩",
];
const POSREF = ["첫 번째 보기", "두 번째 보기", "세 번째 보기", "네 번째 보기", "다섯 번째 보기", "마지막 보기"];
const LABEL = (o) => /^[㉠㉡㉢㉣㉤①②③④⑤가나다라마A-E()\s,·]+$/.test(o) || /^[㉠㉡㉢㉣㉤]\s/.test(o) || /^\([가-마]\)\s/.test(o);

// ── 문항 수, id, 레슨, 난이도, 유형 ──
if (pool.length !== TOTAL) fail(`문항 수 ${pool.length} (${TOTAL})`);
{
  let i = 0;
  for (let l = 1; l <= NL; l++) for (let k = 0; k < PERS[l - 1]; k++, i++) {
    const it = pool[i]; if (!it) break;
    const want = `u7e${START[l - 1] + k}`;
    if (it.id !== want) fail(`${it.id}: id는 ${want}이어야 한다(레슨 ${l}은 u7e${START[l - 1]}부터 ${PERS[l - 1]}개)`);
    if (it.lessonId !== `u7l${l}`) fail(`${it.id}: lessonId ${it.lessonId} (u7l${l})`);
  }
}
for (let l = 1; l <= NL; l++) {
  const a = pool.filter((it) => it.lessonId === `u7l${l}`), d = count(a, (it) => it.diff), t = count(a, (it) => it.type);
  if ([d[1] ?? 0, d[2] ?? 0, d[3] ?? 0].join(",") !== LVQ[l].join(",")) fail(`레슨 ${l}: 난이도 ${JSON.stringify(d)} (하·중·상 ${LVQ[l].join("·")})`);
  if ((t.multi ?? 0) !== MULTIQ[l]) fail(`레슨 ${l}: 모두 고르기 ${t.multi ?? 0}문항 (${MULTIQ[l]})`);
  if ((t.num ?? 0) !== NUMQ[l]) fail(`레슨 ${l}: 숫자 입력 ${t.num ?? 0}문항 (${NUMQ[l]})`);
  const figs = a.filter((it) => it.figure || (it.options ?? []).some((o) => o.includes("<svg"))).length;
  if (figs < FIGMIN) fail(`레슨 ${l}: 그림이나 표가 있는 문항 ${figs} (${FIGMIN} 이상)`);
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
    // 숫자 입력: 그래프나 그림에서 읽은 값으로 한두 번 셈하는 문항이다(흑점 수의 주기, 북쪽 하늘의 칸). 단위는 발문과 입력 칸 옆에 함께 적는다.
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
    // 모두 고르기의 정답은 둘이나 셋이다(넷이면 틀린 하나만 찾으면 풀린다. 작업 폴더 README의 좁힌 수정)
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
  for (const w of POSREF) if (all.includes(w)) fail(`${it.id}: 보기를 자리로 가리킨다("${w}")`);
  if (/[①②③④⑤]/.test(String(it.explain) + (it.optWhy ?? []).join(""))) fail(`${it.id}: 해설이나 보기별 이유가 보기를 번호로 가리킨다`);
  const tags = (all.match(/<[^>]+>/g) || []).filter((t) => !/^<\/?(u|br|b|sub|sup)>$/.test(t) && !/^<span class=('xh'|"ex-pair"|"ex-optfig")>$/.test(t) && !/^<\/?span>$/.test(t) && !/^<table class="ex-table">|^<\/?(tr|th|td|table)>$/.test(t));
  if (tags.length) fail(`${it.id}: 화면에서 사라지는 꺾쇠 글 ${tags.slice(0, 3).join(" ")}(〈보기〉처럼 쓴다)`);
  if (/<(?![a-z/])/.test(all)) fail(`${it.id}: 글 속의 부등호 <는 &lt;로 적는다`);
}

// ── 그림과 사진 ──
// 천체나 현상의 이름이 답인 문항이 많다. 그림 설명글(aria-label)이 발문에도 그림 글자에도 없는 이름을 말하면 화면 낭독에서 답을 알려 주게 된다.
const NAMES = ["개기일식", "부분일식", "개기월식", "부분월식", "상현", "하현", "보름달", "초승달", "그믐달", "채층", "코로나", "홍염", "흑점", "쌀알 무늬", "광구", "플레어",
  "소행성", "혜성", "왜소 행성", "지구형", "목성형", "수성", "금성", "화성", "목성", "토성", "천왕성", "해왕성", "북극성", "북두칠성"];
const figWords = (s) => s.replace(/aria-label="[^"]*"/g, "").replace(/<[^>]+>/g, " ");
const PHOTO_DIR = "public/exam/u7/nasa/";
const photosUsed = new Set();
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
    // 사진은 SVG <image>로 넣고, 파일은 public/exam/u7/nasa/에 있어야 한다(바깥 주소와 글자로 품은 사진은 쓰지 않는다)
    for (const m of s.matchAll(/<image\b[^>]*\bhref="([^"]*)"/g)) {
      const u = m[1], f = /(?:^|\/)exam\/u7\/nasa\/([\w-]+\.jpg)$/.exec(u);
      if (!f) fail(`${it.id} ${where}: 사진 주소 ${u.slice(0, 60)} (exam/u7/nasa/의 파일만)`);
      else if (!existsSync(PHOTO_DIR + f[1])) fail(`${it.id} ${where}: 사진 파일 없음 ${PHOTO_DIR + f[1]}`);
      else photosUsed.add(f[1]);
    }
  }
  if (/<img/.test(String(it.figure ?? ""))) fail(`${it.id}: 사진은 <img>가 아니라 그림 틀(u7Fig("photo"))로 넣는다`);
}
if (photosUsed.size !== 12) fail(`문항이 쓰는 사진 ${photosUsed.size}장 (12)`);
{
  const credits = readFileSync("public/photos/CREDITS.md", "utf8");
  for (const f of photosUsed) if (!credits.includes(`exam/u7/nasa/${f}`)) fail(`public/photos/CREDITS.md에 ${f}의 출처가 없다`);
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
  for (const id of [...CONF.hard.flat(), ...CONF.weak.flat()]) if (!byId.has(id)) fail(`qa/exam-u7-conflicts.json: 없는 문항 ${id}`);
  forms.forEach((f, i) => {
    const items = f.map((id) => byId.get(id));
    if (f.length !== pick || items.some((it) => !it)) { fail(`시험지 ${i + 1}: 문항 수 ${f.length} 또는 없는 id`); return; }
    const ls = count(items, (it) => it.lessonId), d = count(items, (it) => it.diff), t = count(items, (it) => it.type);
    if (Object.keys(ls).length !== NL || Object.entries(ls).some(([l, c]) => !FORM_LESSON[l] || c < FORM_LESSON[l][0] || c > FORM_LESSON[l][1])) fail(`시험지 ${i + 1}: 레슨별 ${JSON.stringify(ls)} (${JSON.stringify(FORM_LESSON)})`);
    if (d[1] !== 8 || d[2] !== 8 || d[3] !== 4) fail(`시험지 ${i + 1}: 난이도 ${JSON.stringify(d)} (하 8, 중 8, 상 4)`);
    if ((t.multi ?? 0) < 2 || (t.multi ?? 0) > 3) fail(`시험지 ${i + 1}: 모두 고르기 ${t.multi ?? 0} (2~3)`);
    if ((t.num ?? 0) > 1) fail(`시험지 ${i + 1}: 숫자 입력 ${t.num} (1 이하)`);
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
  const src = readFileSync(`src/content/exams/u7l${l}.ts`, "utf8").replace(/\r\n/g, "\n");
  const body = src.split("\n").filter((ln) => !ln.trim().startsWith("//")).join("\n");
  if (/[–—]/.test(src)) fail(`u7l${l}.ts: 대시 금지`);
  if (body.includes("교과서")) fail(`u7l${l}.ts: '교과서'라는 말을 쓰지 않는다`);
  // 줄바꿈은 따지지 않는다: 이 리포는 core.autocrlf=true라 새로 체크아웃하면 CRLF가 된다. 풀은 esbuild로 읽으니 영향이 없다(g2u7, u2 ~ u6 검사와 같음).
  // 이 풀은 시험지 말투(~이다)다. 해요체가 섞이면 알린다.
  const hae = body.match(/[가-힣](해요|어요|아요|이에요|예요|세요|네요|죠)[.?!"]/g);
  if (hae) fail(`u7l${l}.ts: 해요체가 섞였다 (${hae.slice(0, 3).join(" ")})`);
}

console.log(`문항 ${pool.length} · 유형 ${JSON.stringify(types)} · 그림 ${pool.filter((it) => it.figure).length} · 사진 ${photosUsed.size}장 · 시험지 ${forms?.length ?? 0} · 한 시험지에 남은 약한 짝 ${weakLeft}`);
console.log(bad ? `FAIL ${bad}건` : "PASS");
process.exit(bad ? 1 : 0);
