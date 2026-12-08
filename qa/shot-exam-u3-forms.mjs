// 중1 Ⅲ 열 단원 종합 평가 v3: 160문항을 앱 시험 화면에서 한 장씩 찍고, 그림이 읽히는 크기인지 잰다.
// PORT=<dev 포트> node qa/shot-exam-u3-forms.mjs [출력 폴더] [wide]
//   · 여덟 시험지를 차례로 연다(이력 seen에 다른 일곱 묶음을 넣어 두면 남은 묶음 하나가 뽑힌다).
//   · 문항마다 캡처(<폴더>/f<시험지>-<번호>-<문항 id>.png)와 측정값을 남긴다.
//     측정: 그림 배율(그려진 폭 ÷ viewBox 폭), 그림 속 가장 작은 글자의 화면 크기(px), 보기 카드와 표의 가로 넘침.
//   · 끝에 <폴더>/metrics.json 을 쓰고, 화면 글자 10px 미만인 그림과 넘침을 알린다(알림일 뿐, 눈으로 확인한다).
//   · 둘째 인자 wide 를 주면 1366×768 넓은 화면으로 찍는다.
import { chromium } from "playwright-core";
import fs from "node:fs";

const PORT = process.env.PORT || "5173";
const OUT = process.argv[2] || "qa/shots/u3v3-all";
const WIDE = process.argv[3] === "wide";
fs.mkdirSync(OUT, { recursive: true });
// 문항 차례는 응시마다 달라 파일 이름이 바뀐다. 지난 캡처가 섞이지 않게 먼저 지운다.
for (const f of fs.readdirSync(OUT)) if (/^f\d-\d\d-u3e\d+\.png$/.test(f)) fs.unlinkSync(`${OUT}/${f}`);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const VIEW = WIDE ? { width: 1366, height: 768 } : { width: 390, height: 1400 };

const BASE = {
  version: 1, onboarded: true, grade: "g1", viewGrade: "g1", viewSubject: "sci",
  premium: true, reviewMode: false, goalMin: 10, streak: 0, lastStudyDay: null,
  totalXp: 0, lessons: {}, minigame: {},
};

async function open(state) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: WIDE ? 1 : 2 });
  await page.route("**/@vite/client", (r) => r.fulfill({
    contentType: "application/javascript",
    body: `export function updateStyle(id, css){ let el = document.querySelector('style[data-vite-dev-id="' + id + '"]'); if (!el) { el = document.createElement("style"); el.setAttribute("data-vite-dev-id", id); document.head.appendChild(el); } el.textContent = css; }
export function removeStyle(id){ document.querySelector('style[data-vite-dev-id="' + id + '"]')?.remove(); }
export function createHotContext(){ return { accept(){}, acceptExports(){}, dispose(){}, prune(){}, on(){}, off(){}, send(){}, invalidate(){}, data: {} }; }
export function injectQuery(u){ return u; }
export const ErrorOverlay = class {};
export default {};`,
  }));
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
  await page.addInitScript((s) => localStorage.setItem("science-app.v1", JSON.stringify(s)), state);
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#sc-splash", { timeout: 25000 });
  await page.mouse.click(Math.round(VIEW.width / 2), 300);
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.includes("둘러보기")), { timeout: 15000 });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("둘러보기")).click());
  await page.waitForSelector("#sc-home", { timeout: 15000 });
  await page.waitForTimeout(600);
  await page.waitForSelector(".unit-tab", { timeout: 12000 });
  await page.evaluate(() => [...document.querySelectorAll(".unit-tab")].find((t) => t.textContent.includes("열"))?.click());
  await page.waitForTimeout(650);
  await page.waitForSelector(".screen.active .gm-node.exam", { timeout: 8000 });
  await page.evaluate(() => document.querySelector(".screen.active .gm-node.exam").click());
  await page.waitForTimeout(850);
  await page.waitForSelector(".screen.active .ex-title", { timeout: 8000 });
  await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
  return page;
}

/** 지금 문항의 그림과 보기를 잰다. */
const measure = () => {
  const a = document.querySelector(".screen.active"), q = a.querySelector(".ex-q");
  const svgs = [...a.querySelectorAll(".ex-q svg, .opts svg")].filter((s) => s.viewBox?.baseVal?.width > 0 && !s.closest(".radio, .check, .btn"));
  const figs = svgs.map((s) => {
    const r = s.getBoundingClientRect(), vb = s.viewBox.baseVal;
    const k = Math.min(r.width / vb.width, r.height / vb.height);
    let minFont = Infinity, minText = "";
    for (const t of s.querySelectorAll("text")) {
      if (!t.textContent.trim()) continue;
      const fs = parseFloat(getComputedStyle(t).fontSize) || 0;
      // 글자가 든 그룹의 확대까지 치려고 실제 그려진 높이에서 되짚는다(대략 글자 크기 = 상자 높이 ÷ 1.15)
      const h = t.getBoundingClientRect().height / 1.15;
      const px = Math.min(fs * k, h || fs * k);
      if (px < minFont) { minFont = px; minText = t.textContent.trim().slice(0, 12); }
    }
    return { where: s.closest(".opts") ? "보기" : "발문", w: Math.round(r.width), h: Math.round(r.height), k: +k.toFixed(2), minFont: Number.isFinite(minFont) ? +minFont.toFixed(1) : null, minText };
  });
  const over = [];
  for (const el of a.querySelectorAll(".opts .opt, .ex-pair, .ex-opt-head, .q-figure-art, .ex-bogi, .ex-table")) {
    if (el.scrollWidth > el.clientWidth + 1) over.push(`${el.className.split(" ")[0]} ${el.scrollWidth}>${el.clientWidth}`);
  }
  const foot = a.querySelector(".ex-footer, .footer")?.getBoundingClientRect();
  const last = [...a.querySelectorAll(".opts .opt, .mnp-k")].pop()?.getBoundingClientRect();
  return { qid: q.dataset.qid, type: q.dataset.type, figs, over, contentBottom: last ? Math.round(last.bottom) : null, footTop: foot ? Math.round(foot.top) : null };
};

const answer = async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const a = document.querySelector(".screen.active"), q = a.querySelector(".ex-q");
  const type = q.dataset.type, ans = JSON.parse(q.dataset.ans);
  const opts = [...a.querySelectorAll(".opts .opt")];
  if (type === "mcq") opts.find((o) => +o.dataset.oi === ans).click();
  else if (type === "multi") for (const oi of ans) { opts.find((o) => +o.dataset.oi === oi).click(); await sleep(40); }
  else for (const ch of String(ans)) { [...a.querySelectorAll(".mnp-k")].find((k) => k.textContent.trim() === ch)?.click(); await sleep(35); }
};

const boot = await browser.newPage();
await boot.goto(`http://localhost:${PORT}/`, { waitUntil: "domcontentloaded" });
const { forms, all } = await boot.evaluate(async () => { const m = await import("/src/content/exams/u3.ts"); return { forms: m.U3_EXAM.forms, all: m.U3_EXAM.pool.map((q) => q.id) }; });
await boot.close();

const metrics = [];
for (let f = 0; f < forms.length; f++) {
  const mine = new Set(forms[f]);
  const page = await open({ ...BASE, exams: { u3exam: { attempts: 1, best: 10, conquered: false, seen: all.filter((id) => !mine.has(id)) } } });
  for (let i = 0; i < 20; i++) {
    await page.waitForSelector(".screen.active .ex-q", { timeout: 8000 });
    await page.waitForTimeout(420);
    const m = await page.evaluate(measure);
    if (!mine.has(m.qid)) throw new Error(`시험지 ${f + 1}에 없는 문항이 나왔다: ${m.qid}`);
    m.form = f + 1; m.no = i + 1;
    metrics.push(m);
    await page.screenshot({ path: `${OUT}/f${f + 1}-${String(i + 1).padStart(2, "0")}-${m.qid}.png` });
    await page.evaluate(answer);
    await page.waitForTimeout(140);
    await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
    await page.waitForTimeout(260);
  }
  await page.close();
  console.log(`시험지 ${f + 1} 끝`);
}
fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify(metrics, null, 1));

const small = metrics.flatMap((m) => m.figs.filter((g) => g.minFont != null && g.minFont < 10).map((g) => `${m.qid} (시험지 ${m.form}, ${m.no}번) ${g.where} 그림 ${g.w}×${g.h} 배율 ${g.k} 가장 작은 글자 ${g.minFont}px "${g.minText}"`));
const over = metrics.filter((m) => m.over.length).map((m) => `${m.qid} (시험지 ${m.form}, ${m.no}번) ${m.over.join(", ")}`);
console.log(`\n문항 ${metrics.length}, 그림 있는 문항 ${metrics.filter((m) => m.figs.length).length}`);
console.log(`화면 글자 10px 미만인 그림 ${small.length}`); for (const s of [...new Set(small)]) console.log("  ", s);
console.log(`가로 넘침 ${over.length}`); for (const s of over) console.log("  ", s);
await browser.close();
