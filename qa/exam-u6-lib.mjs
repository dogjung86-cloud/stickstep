// 중1 Ⅵ 단원 종합 평가 검사 공용: 앱 열기와 풀 읽기.
//   개발 서버로:      PORT=<dev 포트> node qa/e2e-exam-u6.mjs
//   서버 없이 번들로: NODE_ENV=development npx vite build --mode development --outDir <폴더> --emptyOutDir
//                     DIST=<폴더> node qa/e2e-exam-u6.mjs
//   (개발 모드 번들에는 보기의 data-oi와 문항의 data-ans가 살아 있다. qa/sketch/lib/app.mjs와 같은 방식)
// 풀(문항, 시험지, 뽑기)은 브라우저가 아니라 여기서 esbuild로 묶어 읽는다. 그래서 두 방식 모두 같은 검사가 돈다.
import { build } from "esbuild";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

export const DIST = process.env.DIST || "";
export const BASEURL = DIST ? "http://exam.test" : `http://localhost:${process.env.PORT || "5173"}`;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon", ".mp3": "audio/mpeg" };

/** 탭(또는 컨텍스트)에 앱을 물린다. 번들이면 파일을 직접 내주고, 개발 서버면 다른 세션의 저장으로 페이지가 다시 읽히지 않게 HMR만 끈다. */
export async function wire(target) {
  if (DIST) {
    await target.route(BASEURL + "/**", (route) => {
      const u = new URL(route.request().url());
      const rel = u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname.slice(1));
      const f = join(DIST, rel);
      if (!existsSync(f)) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ status: 200, contentType: MIME[extname(f)] ?? "application/octet-stream", body: readFileSync(f) });
    });
    // 바깥 주소는 막는다. 글꼴(index.html이 받는 Pretendard)만 지나가게 둔다: 막으면 캡처가 대체 글꼴로 찍혀 글자 폭과 크기 측정이 운영과 달라진다.
    // 오프라인에서 돌릴 때는 FONTS=0 을 주면 글꼴도 기다리지 않는다.
    const fontOk = process.env.FONTS !== "0";
    const FONT_URL = /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/pretendard\//;
    await target.route(/^https?:\/\/(?!exam\.test)/, (route) => (fontOk && FONT_URL.test(route.request().url()) ? route.continue() : route.abort()));
  } else {
    await target.route("**/@vite/client", (r) => r.fulfill({
      contentType: "application/javascript",
      body: `export function updateStyle(id, css){ let el = document.querySelector('style[data-vite-dev-id="' + id + '"]'); if (!el) { el = document.createElement("style"); el.setAttribute("data-vite-dev-id", id); document.head.appendChild(el); } el.textContent = css; }
export function removeStyle(id){ document.querySelector('style[data-vite-dev-id="' + id + '"]')?.remove(); }
export function createHotContext(){ return { accept(){}, acceptExports(){}, dispose(){}, prune(){}, on(){}, off(){}, send(){}, invalidate(){}, data: {} }; }
export function injectQuery(u){ return u; }
export const ErrorOverlay = class {};
export default {};`,
    }));
  }
}

/** 풀과 뽑기 함수를 읽는다(src/content/exams/u6.ts, types.ts). */
export async function loadExam() {
  const result = await build({
    stdin: { contents: `export { U6_EXAM } from "./src/content/exams/u6.ts"; export { drawExamItems } from "./src/content/exams/types.ts";`, resolveDir: process.cwd(), loader: "ts" },
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

/** 스플래시를 지나 홈까지 간다(단원 탭과 평가 노드는 그 뒤에 openUnit과 부르는 쪽이 누른다). */
export async function toExamIntro(page, width) {
  await page.goto(`${BASEURL}/`, { waitUntil: DIST ? "load" : "networkidle" });
  await page.waitForSelector("#sc-splash", { timeout: 25000 });
  await page.waitForTimeout(DIST ? 600 : 1200);
  await page.mouse.click(Math.round(width / 2), 300); // 플립북 건너뛰기
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.includes("둘러보기")), { timeout: 15000 });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("둘러보기")).click());
  await page.waitForSelector("#sc-home", { timeout: 15000 });
  await page.waitForTimeout(600);
}

export async function openUnit(page) {
  await page.waitForSelector(".unit-tab", { timeout: 12000 });
  await page.evaluate(() => [...document.querySelectorAll(".unit-tab")].find((t) => t.textContent.includes("기체의 성질"))?.click());
  await page.waitForTimeout(650);
  await page.waitForSelector(".screen.active .gm-node.exam", { timeout: 8000 });
}

/** 숫자판으로 값을 넣는다(브라우저 안에서 부른다). 소수점 키의 글자는 가운뎃점이다. */
export const TYPE_NUM = `async (val) => { const a = document.querySelector(".screen.active"); for (const ch of String(val)) { const want = ch === "." ? "·" : ch; [...a.querySelectorAll(".mnp-k")].find((k) => k.textContent.trim() === want)?.click(); await new Promise((r) => setTimeout(r, 35)); } }`;
