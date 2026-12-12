// 중2 Ⅰ 물질의 특성 단원 종합 평가 v3: 160문항을 앱 시험 화면에서 한 장씩 찍고, 그림이 읽히는 크기인지 잰다.
// (qa/shot-exam-u1-forms.mjs를 이 풀에 맞춘 것. 이 풀에는 사진 문항이 없어 사진 대기는 아무 일도 하지 않는다.)
// 개발 서버로:      PORT=<dev 포트> node qa/shot-exam-g2u1-forms.mjs [출력 폴더] [wide]
// 서버 없이 번들로: DIST=<개발 모드 번들 폴더> node qa/shot-exam-g2u1-forms.mjs [출력 폴더] [wide]
//   · 앱 열기와 풀 읽기는 qa/exam-g2u1-lib.mjs를 쓴다. 시험지 묶음(forms)은 브라우저가 아니라 Node에서 읽는다. 중2 단원이라 학년을 중2로 심어 연다.
//   · 여덟 시험지를 차례로 연다(이력 seen에 다른 일곱 묶음을 넣어 두면 남은 묶음 하나가 뽑힌다).
//   · 문항마다 캡처(<폴더>/f<시험지>-<번호>-<문항 id>.png)와 측정값을 남긴다. 폴더를 주지 않으면 qa/shots/g2u1v3-all.
//     눈검수용 캡처는 리포 밖 작업 폴더에 둔다: 폰은 output/exam-pilot/g2u1/shots/app/phone, 넓은 화면은 .../shots/app/wide.
//     측정: 그림 배율(그려진 폭 ÷ viewBox 폭), 그림 속 가장 작은 글자의 화면 크기(px), 보기 카드와 표의 가로 넘침.
//     u1 판에 더한 것: 그림의 아래 끝 자리를 재서, 보기나 발문 그림이 첫 화면 아래로 내려가는 문항을 알린다.
//   · 끝에 <폴더>/metrics.json 을 쓰고, 화면 글자 10px 미만인 그림과 넘침을 알린다(알림일 뿐, 눈으로 확인한다).
//   · 둘째 인자 wide 를 주면 1366×768 넓은 화면으로 찍는다.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { wire, loadExam, toExamIntro, openUnit, G2_STATE, EXAM_KEY } from "./exam-g2u1-lib.mjs";

const OUT = process.argv[2] || "qa/shots/g2u1v3-all";
const WIDE = process.argv[3] === "wide";
fs.mkdirSync(OUT, { recursive: true });
// 문항 차례는 응시마다 달라 파일 이름이 바뀐다. 지난 캡처가 섞이지 않게 먼저 지운다.
for (const f of fs.readdirSync(OUT)) if (/^f\d-\d\d-g2u1e\d+\.png$/.test(f)) fs.unlinkSync(`${OUT}/${f}`);
const { G2U1_EXAM } = await loadExam();
if (!G2U1_EXAM.forms?.length) throw new Error("G2U1_EXAM.forms가 없다(시험지 묶음이 있는 v3 풀에서 돈다)");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const VIEW = WIDE ? { width: 1366, height: 768 } : { width: 390, height: 1400 };

// 중2로 여는 저장 상태(프리미엄 계정). 응시 기록은 시험지마다 따로 넣는다.
const BASE = { ...G2_STATE, premium: true };

async function open(state) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: WIDE ? 1 : 2 });
  await wire(page); // 개발 서버면 HMR만 끄고, 번들이면 파일을 직접 내준다
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
  await page.addInitScript((s) => localStorage.setItem("science-app.v1", JSON.stringify(s)), state);
  await toExamIntro(page, VIEW.width); // 스플래시를 지나 홈까지
  await openUnit(page); // "물질의 특성" 단원 탭을 누르고 평가 노드를 기다린다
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
    return { where: s.closest(".opts") ? "보기" : "발문", w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), k: +k.toFixed(2), minFont: Number.isFinite(minFont) ? +minFont.toFixed(1) : null, minText };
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
  // 숫자 입력: 소수점 키의 글자는 가운뎃점이다(이 풀에는 소수 답이 있다)
  else for (const ch of String(ans)) { const want = ch === "." ? "·" : ch; [...a.querySelectorAll(".mnp-k")].find((k) => k.textContent.trim() === want)?.click(); await sleep(35); }
};

const forms = G2U1_EXAM.forms, all = G2U1_EXAM.pool.map((q) => q.id);

const metrics = [];
for (let f = 0; f < forms.length; f++) {
  const mine = new Set(forms[f]);
  const page = await open({ ...BASE, exams: { [EXAM_KEY]: { attempts: 1, best: 10, conquered: false, seen: all.filter((id) => !mine.has(id)) } } });
  for (let i = 0; i < 20; i++) {
    await page.waitForSelector(".screen.active .ex-q", { timeout: 8000 });
    await page.waitForTimeout(420);
    // 사진 문항: 사진(SVG <image>)이 다 받아진 뒤에 찍는다(같은 주소를 새 Image로 받아 두면 캐시에서 그려진다)
    const photos = await page.evaluate(async () => {
      const hs = [...document.querySelectorAll(".screen.active .ex-q image, .screen.active .opts image")].map((im) => im.getAttribute("href"));
      return Promise.all(hs.map((h) => new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth); im.onerror = () => res(0); im.src = new URL(h, location.href).href; })));
    });
    if (photos.length) await page.waitForTimeout(200);
    const m = await page.evaluate(measure);
    m.photos = photos.length; m.photoFail = photos.filter((w) => !w).length;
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
// 첫 화면 아래로 내려가는 것(스크롤하면 보인다. 넓은 화면에서 얼마나 많은지 알리기만 한다. 폰은 캡처 화면이 1400px로 길어서 아주 긴 문항만 잡힌다)
const lowOpt = metrics.filter((m) => m.contentBottom != null && m.footTop != null && m.contentBottom > m.footTop).map((m) => `${m.qid}(${m.contentBottom})`);
const lowFig = metrics.filter((m) => m.footTop != null && m.figs.some((g) => g.where === "발문" && g.bottom > m.footTop)).map((m) => `${m.qid}(${Math.max(...m.figs.filter((g) => g.where === "발문").map((g) => g.bottom))}, 배율 ${Math.max(...m.figs.filter((g) => g.where === "발문").map((g) => g.k))})`);
console.log(`보기나 숫자판이 첫 화면(아래 버튼 위 ${metrics[0]?.footTop}px) 아래로 내려가는 문항 ${lowOpt.length}`); if (lowOpt.length) console.log("  ", lowOpt.join(" "));
console.log(`발문 그림이 첫 화면 아래로 내려가는 문항 ${lowFig.length}`); if (lowFig.length) console.log("  ", lowFig.join(" "));
const photoItems = metrics.filter((m) => m.photos), photoFail = metrics.filter((m) => m.photoFail);
console.log(`사진 문항 ${photoItems.length}, 받지 못한 사진이 있는 문항 ${photoFail.length}`); for (const m of photoFail) console.log("  ", m.qid);
await browser.close();
