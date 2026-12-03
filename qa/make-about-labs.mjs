// 소개 페이지(public/about.html)의 랩 조작 장면을 지금 앱에서 찍어 짧은 mp4로 굽는다.
// PORT=<dev 포트> node qa/make-about-labs.mjs [이름 …]   → public/about/lab-<이름>.mp4(660w, 소리 없음)와 표지 lab-<이름>.webp
// · 움직이는 webp는 한 편에 1MB를 넘어(입자가 많은 무대) mp4로 바꿨다(한 편 100~250KB). 페이지는 muted·loop·playsinline으로 튼다.
// · 개발 서버 전용(?open=<레슨>으로 레슨을 바로 열고 검토 모드로 랩 스텝까지 넘긴다).
// · 실제 포인터 조작을 녹화하고(손가락 자리에 동그라미를 얹는다), 제목부터 조작부까지를 같은 크기로 잘라 낸다.
// · 랩을 바꾸거나 더하려면 LABS 표에 줄을 더한다. about.html의 캡션도 함께 고친다. ffmpeg 필요.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = process.env.PORT || "5173";
const ONLY = process.argv.slice(2);
const VW = 390, VH = 760, K = 2; // 녹화는 2배로 받아 480w로 줄인다
const CROP = { y: 58, h: 462 }; // 머리줄 아래 제목부터 조작부까지(모든 랩 공통)
const TMP = "qa/tmp-about/vid";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** range 입력의 손잡이를 from → to(0~1)로 끈다. */
async function dragRange(page, sel, from, to, ms) {
  const b = await page.locator(sel).first().boundingBox();
  const x = (p) => b.x + 13 + p * (b.width - 26);
  const y = b.y + b.height / 2;
  await page.mouse.move(x(from), y);
  await page.mouse.down();
  const n = Math.max(8, Math.round(ms / 40));
  for (let i = 1; i <= n; i++) {
    const t = i / n, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(x(from + (to - from) * e), y);
    await sleep(ms / n);
  }
  await page.mouse.up();
}
async function tap(page, loc, hold = 110) {
  const b = await loc.boundingBox();
  if (!b) return false;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await sleep(120);
  await page.mouse.down();
  await sleep(hold);
  await page.mouse.up();
  return true;
}

const LABS = [
  {
    name: "heat", lesson: "u3l1", step: 1,
    async play(page) {
      await sleep(500);
      await dragRange(page, ".bv-range-in", 0.22, 0.95, 1900);
      await sleep(1500);
      await dragRange(page, ".bv-range-in", 0.95, 0.06, 2100);
      await sleep(1300);
    },
  },
  {
    name: "balloon", lesson: "u6l3", step: 1,
    async play(page) {
      await sleep(500);
      await dragRange(page, ".bv-range-in", 0.6, 0.0, 1700);
      await sleep(1400);
      await dragRange(page, ".bv-range-in", 0.0, 1.0, 2300);
      await sleep(1500);
    },
  },
  {
    name: "color", lesson: "g2u3l6", step: 3,
    async play(page) {
      await sleep(400);
      for (const k of ["r", "g"]) { await tap(page, page.locator(`.g2u3x-ch.${k}`)); await sleep(1100); }
      await tap(page, page.locator(".g2u3x-ch.b")); await sleep(1500);
      await tap(page, page.locator(".g2u3x-ch.g")); await sleep(1200);
      await tap(page, page.locator(".g2u3x-ch.r")); await sleep(600);
      await tap(page, page.locator(".g2u3x-ch.g")); await sleep(1300);
    },
  },
  {
    name: "moon", lesson: "u7l5", step: 1,
    async play(page) {
      await sleep(600);
      const n = await page.locator(".u7x-mpos").count();
      const cur = await page.evaluate(() => [...document.querySelectorAll(".u7x-mpos")].findIndex((e) => e.classList.contains("cur")));
      for (let i = 0; i < 4; i++) {
        await tap(page, page.locator(".u7x-shutter")); await sleep(1000);
        if (i === 3) break;
        await tap(page, page.locator(".u7x-mpos").nth((cur + i + 1) % n)); await sleep(1100);
      }
      await sleep(500);
    },
  },
  {
    name: "heart", lesson: "g2u6l3", step: 1,
    async play(page) {
      await sleep(500);
      for (let i = 0; i < 2; i++) {
        await tap(page, page.locator('.g2u6x-chipbtn[data-k="atrium"]')); await sleep(1700);
        await tap(page, page.locator('.g2u6x-chipbtn[data-k="ventricle"]')); await sleep(1900);
      }
    },
  },
  {
    name: "circuit", lesson: "g2u7l3", step: 1,
    async play(page) {
      await sleep(600);
      await tap(page, page.locator(".bv-ctl .bv-btn").nth(0)); await sleep(2800);
      await tap(page, page.locator(".bv-ctl .bv-btn").nth(1)); await sleep(3000);
    },
  },
];

const STUB = `export function updateStyle(id, css){ let el = document.querySelector('style[data-vite-dev-id="' + id + '"]'); if (!el) { el = document.createElement("style"); el.setAttribute("data-vite-dev-id", id); document.head.appendChild(el); } el.textContent = css; }
export function removeStyle(id){ document.querySelector('style[data-vite-dev-id="' + id + '"]')?.remove(); }
export function createHotContext(){ return { accept(){}, acceptExports(){}, dispose(){}, prune(){}, on(){}, off(){}, send(){}, invalidate(){}, data: {} }; }
export function injectQuery(u){ return u; }
export const ErrorOverlay = class {};
export default {};`;

fs.mkdirSync("public/about", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const lab of LABS) {
  if (ONLY.length && !ONLY.includes(lab.name)) continue;
  const dir = path.join(TMP, lab.name);
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: K });
  await ctx.route("**/@vite/client", (r) => r.fulfill({ contentType: "application/javascript", body: STUB }));
  await ctx.addInitScript(() => {
    localStorage.setItem("science-app.v1", JSON.stringify({ version: 1, onboarded: true, grade: "g1", viewGrade: "g1", viewSubject: "sci", premium: true, reviewMode: true, goalMin: 10, streak: 1, totalXp: 800, lessons: {}, minigame: {} }));
  });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/?open=${lab.lesson}`, { waitUntil: "load" });
  await page.waitForSelector(".screen.active .step", { timeout: 20000 });
  await sleep(600);
  for (let i = 0; i < lab.step; i++) { await page.evaluate(() => document.querySelector(".screen.active .xbtn.fwd").click()); await sleep(900); }
  await page.waitForSelector(".screen.active .bv-step .bv-stage", { timeout: 8000 });
  // 손가락 자리 표시(녹화에만 보인다)
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(49,130,246,.22);border:2px solid rgba(49,130,246,.75);pointer-events:none;z-index:99999;opacity:0;transition:opacity .2s, transform .12s;";
    document.body.appendChild(d);
    let hideT = 0;
    const show = (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; d.style.opacity = "1"; clearTimeout(hideT); hideT = setTimeout(() => (d.style.opacity = "0"), 1400); };
    addEventListener("pointermove", show, true);
    addEventListener("pointerdown", (e) => { show(e); d.style.transform = "scale(.72)"; }, true);
    addEventListener("pointerup", () => (d.style.transform = "scale(1)"), true);
  });
  await sleep(1300); // 무대 정착
  // 조작이 도는 동안 잘라 낼 영역만 2배 해상도로 이어 찍는다(녹화와 스크린캐스트는 1배로만 나와 흐리다). 찍은 시각을 함께 적는다.
  const frames = [];
  const clip = { x: 0, y: CROP.y, width: VW, height: CROP.h };
  let playing = true;
  const t0 = Date.now();
  const done = lab.play(page).finally(() => (playing = false));
  while (playing) {
    const t = (Date.now() - t0) / 1000;
    const buf = await page.screenshot({ clip, type: "jpeg", quality: 90 });
    frames.push({ t, buf });
  }
  await done;
  const dur = (Date.now() - t0) / 1000;
  await ctx.close();
  if (frames.length < 5) { console.log(`${lab.name}: 프레임 부족(${frames.length})`); continue; }
  fs.mkdirSync(dir, { recursive: true });
  let list = "";
  frames.forEach((f, i) => {
    const name = `c${String(i).padStart(4, "0")}.jpg`;
    fs.writeFileSync(path.join(dir, name), f.buf);
    const next = frames[i + 1]?.t ?? f.t + 0.5;
    list += `file '${name}'
duration ${Math.max(0.001, next - f.t).toFixed(3)}
`;
  });
  list += `file 'c${String(frames.length - 1).padStart(4, "0")}.jpg'
`;
  fs.writeFileSync(path.join(dir, "list.txt"), list);
  const out = `public/about/lab-${lab.name}.mp4`;
  const crop = "null"; // 찍을 때 이미 잘랐다
  execFileSync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-vf", "fps=20,scale=660:-2:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "27", "-preset", "slow", "-movflags", "+faststart", "-an", out], { stdio: "pipe" });
  // 표지(영상이 뜨기 전, 자동 재생이 막힌 기기에서 보이는 그림): 조작이 한창인 장면
  execFileSync("ffmpeg", ["-y", "-i", path.join(dir, `c${String(Math.floor(frames.length * 0.3)).padStart(4, "0")}.jpg`), "-frames:v", "1", "-vf", "scale=660:-2:flags=lanczos", "-c:v", "libwebp", "-q:v", "80", `public/about/lab-${lab.name}.webp`], { stdio: "pipe" });
  // 눈검수용 정지 화면 석 장
  [0.25, 0.55, 0.95].forEach((f, i) => {
    const src = path.join(dir, `c${String(Math.min(frames.length - 1, Math.floor(frames.length * f))).padStart(4, "0")}.jpg`);
    execFileSync("ffmpeg", ["-y", "-i", src, "-frames:v", "1", "-vf", `${crop},scale=390:-2`, path.join(dir, `f${i}.png`)], { stdio: "pipe" });
  });
  console.log(`${out} (${Math.round(fs.statSync(out).size / 1024)}KB, ${dur.toFixed(1)}초)`);
}
await browser.close();
