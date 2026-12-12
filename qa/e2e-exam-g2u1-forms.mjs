// 중2 Ⅰ 물질의 특성 단원 종합 평가 v3: 여덟 시험지 출제 검사.
//   개발 서버로:      PORT=<dev 포트> node qa/e2e-exam-g2u1-forms.mjs
//   서버 없이 번들로: DIST=<개발 모드 번들 폴더> node qa/e2e-exam-g2u1-forms.mjs
// (qa/e2e-exam-u1-forms.mjs를 이 풀에 맞춘 것. 레슨이 아홉이고 시험지마다 레슨 몫이 조금씩 다르다: 레슨 2, 6, 8은 늘 2문항,
//  레슨 1, 3, 5, 9는 2~3문항, 레슨 4와 7은 1~2문항, 무료 레슨 1~3은 합쳐 7~8문항. 숫자 입력은 시험지마다 0~1문항이고 사진 문항은 없다.
//  앱 열기와 풀 읽기는 qa/exam-g2u1-lib.mjs를 쓰고, 풀은 브라우저가 아니라 Node에서 읽는다. 번들에는 /src 주소가 없어서다.
//  중2 단원이라 저장 상태의 학년을 중2로 심어 연다.)
// 프리미엄 계정으로 아홉 번 응시하며 본다.
//   1) 1~8번째 응시가 저마다 여덟 시험지 가운데 하나 그대로이고, 서로 하나도 겹치지 않고 합치면 160문항 전부인가
//   2) 응시마다 20문항, 레슨 몫과 무료 레슨 합이 위 범위 안, 난이도 하 8 중 8 상 4,
//      유형이 범위 안(숫자 입력 0~1, 모두 고르기 2~3, 짝짓기 2~4, 그림 고르기 1~3, 합답 4~5, 5지선다 6~9)인가
//   3) 9번째 응시는 8번째와 겹치지 않는가(한 바퀴 돈 뒤에도 연속 응시는 겹치지 않는다)
//   4) 그림 고르기(여러 칸), 짝짓기(머리줄), 표, 숫자판, 보기 상자, 리뷰의 보기별 이유가 화면에 나오는가
//      (폰과 넓은 화면 캡처는 qa/shots/g2u1v3-*.png). 사진은 어느 문항에도 없어야 한다.
//   5) 숫자 입력 7문항: 숫자판이 나오고, 입력 칸 옆의 단위가 풀의 unitLabel(g/cm³ 또는 g)과 같고,
//      소수 답은 소수점 키로 넣은 값이 입력 칸에 그대로 보이며, 정답을 넣은 응시는 100점으로 채점되는가
import { chromium } from "playwright-core";
import fs from "node:fs";
import { wire, loadExam, toExamIntro, openUnit, G2_STATE, NL, TOTAL, FREE_LESSONS, FREE_SUM, FORM_LESSON, FORM_KIND, kindOf } from "./exam-g2u1-lib.mjs";

fs.mkdirSync("qa/shots", { recursive: true });
const { G2U1_EXAM } = await loadExam();
const browser = await chromium.launch({ channel: "chrome", headless: true });
let PASS = 0, FAIL = 0, pageErrors = 0;
const ok = (cond, name, extra = "") => { if (cond) { PASS++; console.log("  ok  ", name); } else { FAIL++; console.log("  FAIL", name, extra); } };

// 중2로 여는 저장 상태(프리미엄 계정)
const BASE = { ...G2_STATE, premium: true };

async function open(viewport, scale) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  // 개발 서버면 동시 세션이 소스를 저장해도 풀 리로드로 죽지 않게 HMR만 끄고(CSS 주입은 살아 있어 캡처에 스타일이 실린다),
  // 번들이면 파일을 직접 내준다(qa/exam-g2u1-lib.mjs)
  await wire(page);
  page.on("pageerror", (e) => { pageErrors++; console.log("PAGEERROR:", e.message); });
  const W = (ms) => page.waitForTimeout(ms);
  await page.addInitScript((s) => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("science-app.v1", JSON.stringify(s)); sessionStorage.setItem("seeded", "1"); } }, BASE);
  await toExamIntro(page, viewport.width); // 스플래시를 지나 홈까지
  await openUnit(page); // "물질의 특성" 단원 탭을 누르고 평가 노드를 기다린다
  await page.evaluate(() => document.querySelector(".screen.active .gm-node.exam").click());
  await W(850);
  await page.waitForSelector(".screen.active .ex-title", { timeout: 8000 });
  return { page, W };
}

/** 현재 문항에 답한다(개발 모드 전용 data-ans 사용). 화면에 무엇이 있는지도 돌려준다. */
async function answerCurrent(page, correct) {
  return page.evaluate(async (correct) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const a = document.querySelector(".screen.active"), q = a.querySelector(".ex-q");
    if (!q) return { err: "no-q" };
    const type = q.dataset.type, ans = JSON.parse(q.dataset.ans);
    const info = { qid: q.dataset.qid, type, cols: a.querySelector(".ex-opts.cols2, .ex-opts.cols3") ? 1 : 0, optFig: !!a.querySelector(".opt .ex-optfig svg"), head: !!a.querySelector(".ex-opt-head"), table: !!q.querySelector(".ex-table"), fig: !!q.querySelector(".q-figure svg"), bogi: !!q.querySelector(".ex-bogi, .bogi"), photos: [...a.querySelectorAll(".ex-q image, .opts image")].map((im) => im.getAttribute("href")) };
    if (type === "mcq") {
      const opts = [...a.querySelectorAll(".opts .opt")];
      (correct ? opts.find((o) => +o.dataset.oi === ans) : opts.find((o) => +o.dataset.oi !== ans)).click();
    } else if (type === "multi") {
      const opts = [...a.querySelectorAll(".opts .opt")];
      if (correct) for (const oi of ans) { opts.find((o) => +o.dataset.oi === oi).click(); await sleep(40); }
      else opts.find((o) => !ans.includes(+o.dataset.oi)).click();
    } else if (type === "num") {
      info.pad = !!a.querySelector(".mnp-k");
      info.unit = (a.querySelector(".ex-num-row .ex-unit")?.textContent ?? "").trim();
      // 소수 답이면 숫자판에 소수점 키(가운뎃점 글자)가 있어야 한다
      info.dotKey = [...a.querySelectorAll(".mnp-k")].some((k) => k.textContent.trim() === "·");
      const val = correct ? String(ans) : "999";
      for (const ch of val) { const want = ch === "." ? "·" : ch; [...a.querySelectorAll(".mnp-k")].find((k) => k.textContent.trim() === want)?.click(); await sleep(35); }
      // 입력 칸에 보이는 글자(단위를 뺀 것)
      const row = a.querySelector(".ex-num-row");
      info.typed = val; info.shown = [...(row?.children ?? [])].filter((c) => !c.classList.contains("ex-unit")).map((c) => c.textContent).join("").replace(/\s/g, "");
    } else return { err: `모르는 유형 ${type}` };
    return info;
  }, correct);
}

async function playExam(page, W, wrongAt, shots) {
  const seen = [];
  for (let i = 0; i < 20; i++) {
    await page.waitForSelector(".screen.active .ex-q", { timeout: 8000 });
    const peek = await page.evaluate(() => { const a = document.querySelector(".screen.active"); return { cols: !!a.querySelector(".ex-opts.cols2, .ex-opts.cols3"), head: !!a.querySelector(".ex-opt-head"), table: !!a.querySelector(".ex-q .ex-table"), fig: !!a.querySelector(".ex-q .q-figure svg"), num: a.querySelector(".ex-q")?.dataset.type === "num", bogi: !!a.querySelector(".ex-q .ex-bogi, .ex-q .bogi"), photo: !!a.querySelector(".ex-q image"), photoopt: !!a.querySelector(".opts image") }; });
    if (shots) for (const k of ["cols", "head", "table", "fig", "num", "bogi", "photo", "photoopt"]) if (peek[k] && !shots.done[k]) { shots.done[k] = true; await W(350); await page.screenshot({ path: `qa/shots/g2u1v3-${shots.tag}-${k}.png` }); }
    const r = await answerCurrent(page, !wrongAt.includes(i));
    if (r.err) throw new Error(`${r.err} at q${i + 1}`);
    seen.push(r);
    await W(120);
    if (await page.evaluate(() => document.querySelector(".screen.active .btn.cta").disabled)) throw new Error(`답을 넣었는데 버튼이 잠겨 있다: ${r.qid} (${r.type})`);
    await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
    await W(280);
  }
  await page.waitForSelector(".screen.active .ex-score-hero", { timeout: 10000 });
  await W(700);
  const score = await page.evaluate(() => document.querySelector(".screen.active .ex-score-hero")?.dataset?.score ?? "");
  return { seen, score };
}

// ═══════════ 폰: 아홉 번 응시 ═══════════
console.log("A. 폰 화면에서 아홉 번 응시");
const { page, W } = await open({ width: 420, height: 900 }, 2);
const pool = G2U1_EXAM.pool.map((it) => ({ id: it.id, lessonId: it.lessonId, diff: it.diff, type: it.type, kind: kindOf(it), unitLabel: it.unitLabel ?? "", answer: it.answer, numKind: it.numKind }));
ok(pool.length === TOTAL, "풀 160문항", String(pool.length));
const meta = new Map(pool.map((p) => [p.id, p]));
const NUM_TOTAL = pool.filter((p) => p.type === "num").length;
await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
const attempts = [], shots = { tag: "phone", done: {} };
for (let n = 1; n <= 9; n++) {
  const wrongAt = n === 1 ? [0, 1, 2, 5, 9] : [];
  const { seen, score } = await playExam(page, W, wrongAt, shots);
  attempts.push(seen);
  const ids = seen.map((s) => s.qid), byLesson = {}, lv = { 1: 0, 2: 0, 3: 0 }, kinds = {};
  for (const id of ids) { const m = meta.get(id); byLesson[m.lessonId] = (byLesson[m.lessonId] || 0) + 1; lv[m.diff]++; kinds[m.kind] = (kinds[m.kind] || 0) + 1; }
  // 레슨이 아홉이고 레슨 몫은 FORM_LESSON 범위 안, 무료 레슨(1~3)은 합쳐 7~8문항이다. 난이도는 시험지마다 하 8, 중 8, 상 4로 같다.
  const lessonOk = Object.keys(byLesson).length === NL && Object.entries(byLesson).every(([l, c]) => FORM_LESSON[l] && c >= FORM_LESSON[l][0] && c <= FORM_LESSON[l][1]);
  const free = FREE_LESSONS.reduce((s, l) => s + (byLesson[l] ?? 0), 0), freeOk = free >= FREE_SUM[0] && free <= FREE_SUM[1];
  const lvOk = lv[1] === 8 && lv[2] === 8 && lv[3] === 4;
  const kindOk = Object.entries(FORM_KIND).every(([k, [lo, hi]]) => (kinds[k] ?? 0) >= lo && (kinds[k] ?? 0) <= hi);
  const isForm = G2U1_EXAM.forms.some((f) => f.every((id) => ids.includes(id)));
  // 시험지 안의 차례는 레슨 진도 순이다(무료 레슨이 앞에 온다)
  const order = ids.map((id) => +meta.get(id).lessonId.replace("g2u1l", "")), sorted = order.every((v, i) => i === 0 || order[i - 1] <= v);
  ok(new Set(ids).size === 20 && isForm && lessonOk && freeOk && lvOk && kindOk && sorted, `${n}번째 응시: 여덟 시험지 가운데 하나 그대로, 레슨 몫과 무료 레슨 합 범위 안, 하 8 중 8 상 4, 유형 범위 안, 레슨 진도 순`, JSON.stringify({ isForm, byLesson, free, lv, kinds, sorted }));
  // 틀린 답을 넣지 않은 응시는 100점이어야 한다(소수 답을 숫자판으로 넣은 것까지 맞게 채점되는지 함께 본다)
  ok(score === String((20 - wrongAt.length) * 5), `${n}번째 응시: ${(20 - wrongAt.length) * 5}점으로 채점`, score);
  if (n === 1) {
    // 리뷰에서 틀린 문항을 펼쳐 보기별 이유가 나오는지 본다
    const rows = await page.$$(".screen.active .xr-row.bad .xr-head");
    for (const r of rows.slice(0, 5)) { await r.click(); await W(200); }
    const whyN = await page.evaluate(() => document.querySelectorAll(".screen.active .xr-row.open .xr-why").length);
    ok(whyN > 0, "리뷰에 보기별 이유가 나온다", String(whyN));
    const open1 = await page.$(".screen.active .xr-row.open");
    if (open1) await open1.screenshot({ path: "qa/shots/g2u1v3-phone-review.png" });
  }
  if (n < 9) {
    await page.evaluate(() => document.querySelector(".screen.active .ex-retake").click());
    await W(700);
    if (!(await page.$(".screen.active .ex-q"))) { await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click()); await W(400); }
  }
}
const first8 = attempts.slice(0, 8).flatMap((a) => a.map((s) => s.qid));
ok(new Set(first8).size === TOTAL, "1~8번째 응시의 문항이 하나도 겹치지 않고 160문항을 다 쓴다", `서로 다른 문항 ${new Set(first8).size}`);
const a8 = new Set(attempts[7].map((s) => s.qid)), a9 = attempts[8].map((s) => s.qid);
ok(a9.every((id) => !a8.has(id)), "9번째 응시는 8번째와 겹치지 않는다");
const all = attempts.flat();
ok(all.some((s) => s.cols && s.optFig), "그림 고르기 문항이 여러 칸으로 나온다");
ok(all.some((s) => s.head), "짝짓기 문항에 머리줄이 나온다");
ok(all.some((s) => s.table), "표가 있는 문항이 나온다");
// 숫자 입력: 여덟 시험지를 다 돌았으니 풀의 숫자 입력 문항이 모두 나왔어야 한다(9번째 응시는 되풀이라 뺀다)
const nums = attempts.slice(0, 8).flat().filter((s) => s.type === "num");
ok(nums.length === NUM_TOTAL && NUM_TOTAL === 7 && nums.every((s) => s.pad), "숫자 입력 문항 7개가 모두 숫자판으로 나온다", JSON.stringify(nums.map((s) => [s.qid, s.pad])));
ok(nums.every((s) => s.unit && s.unit === meta.get(s.qid).unitLabel && ["g/cm³", "g"].includes(s.unit)), "숫자 입력 칸 옆의 단위가 풀의 단위(g/cm³ 또는 g)와 같다", JSON.stringify(nums.map((s) => [s.qid, s.unit, meta.get(s.qid).unitLabel])));
ok(nums.every((s) => s.shown === s.typed), "숫자판으로 넣은 값이 입력 칸에 그대로 보인다(소수점 포함)", JSON.stringify(nums.map((s) => [s.qid, s.typed, s.shown])));
const decs = nums.filter((s) => meta.get(s.qid).numKind === "dec");
ok(decs.length >= 1 && decs.every((s) => s.dotKey) && nums.filter((s) => meta.get(s.qid).numKind !== "dec").every((s) => !s.dotKey), "소수 답 문항에만 소수점 키가 있다", JSON.stringify(nums.map((s) => [s.qid, meta.get(s.qid).numKind, s.dotKey])));
ok(all.every((s) => !s.photos.length), "어느 문항에도 사진이 없다(v3는 코드 그림과 표만 쓴다)");
ok(all.some((s) => s.bogi), "보기 상자가 있는 합답 문항이 나온다");
await page.close();

// ═══════════ 넓은 화면: 그림은 왼쪽, 답은 오른쪽 ═══════════
console.log("B. 넓은 화면");
const wide = await open({ width: 1366, height: 900 }, 1);
ok(await wide.page.evaluate(() => document.documentElement.classList.contains("wide")), "넓은 화면으로 열린다");
await wide.page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
const wideRun = await playExam(wide.page, wide.W, [], { tag: "wide", done: {} });
ok(wideRun.score === "100", "넓은 화면 응시도 100점으로 채점", wideRun.score);
await wide.page.close();

console.log(`\n결과: 통과 ${PASS}, 실패 ${FAIL}, 페이지 오류 ${pageErrors}`);
await browser.close();
process.exit(FAIL || pageErrors ? 1 : 0);
