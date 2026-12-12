// 중2 Ⅰ(물질의 특성) 단원 종합 평가 검사 공용: 앱 열기와 풀 읽기.
//   개발 서버로:      PORT=<dev 포트> node qa/e2e-exam-g2u1.mjs
//   서버 없이 번들로: NODE_ENV=development npx vite build --mode development --outDir <폴더> --emptyOutDir
//                     DIST=<폴더> node qa/e2e-exam-g2u1.mjs
//   (개발 모드 번들에는 보기의 data-oi와 문항의 data-ans가 살아 있다. qa/exam-u1-lib.mjs와 같은 방식)
// 풀(문항, 시험지, 뽑기)은 브라우저가 아니라 여기서 esbuild로 묶어 읽는다. 그래서 두 방식 모두 같은 검사가 돈다.
// 중2 단원이라 저장 상태의 학년을 중2로 둔다(G2_STATE: grade와 viewGrade가 g2). 홈이 중2 과학 단원 탭으로 열린다.
import { build } from "esbuild";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

export const DIST = process.env.DIST || "";
export const BASEURL = DIST ? "http://exam.test" : `http://localhost:${process.env.PORT || "5173"}`;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon", ".mp3": "audio/mpeg" };

/** 단원 고유 값. 레슨 아홉(22·16·22·14·22·16·15·16·17문항), id는 g2u1e401부터 레슨 차례로 이어진다. */
export const NL = 9;
export const PERS = [22, 16, 22, 14, 22, 16, 15, 16, 17];
export const TOTAL = PERS.reduce((s, v) => s + v, 0);
export const ID_START = 401;
export const EXAM_KEY = "g2u1exam";
export const UNIT_TAB = "물질의 특성";
/** 무료 레슨(src/content/g2/unit1.ts에서 premium이 붙지 않은 레슨 1~3). 시험지마다 이 셋을 합쳐 7~8문항이다. */
export const FREE_LESSONS = ["g2u1l1", "g2u1l2", "g2u1l3"];
export const FREE_SUM = [7, 8];
/** 시험지 하나에 레슨마다 들어가는 문항 수의 범위(레슨 2, 6, 8은 늘 2, 레슨 1, 3, 5와 9는 2~3, 레슨 4와 7은 1~2) */
export const FORM_LESSON = { g2u1l1: [2, 3], g2u1l2: [2, 2], g2u1l3: [2, 3], g2u1l4: [1, 2], g2u1l5: [2, 3], g2u1l6: [2, 2], g2u1l7: [1, 2], g2u1l8: [2, 2], g2u1l9: [2, 3] };
/** 시험지 하나의 유형 범위. 유형은 kindOf가 가른다. */
export const FORM_KIND = { num: [0, 1], multi: [2, 3], pair: [2, 4], figopt: [1, 3], bogi: [4, 5], mcq5: [6, 9] };
export const KIND_NAME = { num: "숫자 입력", multi: "모두 고르기", pair: "짝짓기", figopt: "그림 고르기", bogi: "합답", mcq5: "5지선다" };
/** 문항의 유형: 숫자 입력, 모두 고르기, ㄱㄴㄷ 합답, 짝짓기(머리줄), 그림 고르기(보기가 그림), 5지선다 */
export const kindOf = (it) => it.type === "num" ? "num" : it.type === "multi" ? "multi" : it.bogi ? "bogi" : it.optHead ? "pair" : (it.options ?? []).some((o) => o.includes("<svg")) ? "figopt" : "mcq5";
/** 중2로 여는 저장 상태의 바탕 */
export const G2_STATE = {
  version: 1, onboarded: true, grade: "g2", viewGrade: "g2", viewSubject: "sci",
  premium: false, reviewMode: false, goalMin: 10, streak: 0, lastStudyDay: null,
  totalXp: 0, lessons: {}, minigame: {}, exams: {},
};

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

/** 풀과 뽑기 함수를 읽는다(src/content/exams/g2u1.ts, types.ts). */
export async function loadExam() {
  const result = await build({
    stdin: { contents: `export { G2U1_EXAM } from "./src/content/exams/g2u1.ts"; export { drawExamItems } from "./src/content/exams/types.ts";`, resolveDir: process.cwd(), loader: "ts" },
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

/** 중2 과학 홈에서 "물질의 특성" 단원 탭을 누르고 지도의 평가 노드를 기다린다. 탭이 없으면(학년이 중2로 열리지 않았으면) 바로 알린다. */
export async function openUnit(page) {
  await page.waitForSelector(".unit-tab", { timeout: 12000 });
  const found = await page.evaluate((name) => {
    const tab = [...document.querySelectorAll(".unit-tab")].find((t) => t.textContent.includes(name));
    tab?.click();
    return !!tab;
  }, UNIT_TAB);
  if (!found) throw new Error(`단원 탭 "${UNIT_TAB}"이 없다(홈이 중2 과학으로 열렸는지 본다: 저장 상태의 grade와 viewGrade가 g2)`);
  await page.waitForTimeout(650);
  await page.waitForSelector(".screen.active .gm-node.exam", { timeout: 8000 });
}

/** 숫자판으로 값을 넣는다(브라우저 안에서 부른다). 소수점 키의 글자는 가운뎃점이다(이 풀에는 소수 답이 있다). */
export const TYPE_NUM = `async (val) => { const a = document.querySelector(".screen.active"); for (const ch of String(val)) { const want = ch === "." ? "·" : ch; [...a.querySelectorAll(".mnp-k")].find((k) => k.textContent.trim() === want)?.click(); await new Promise((r) => setTimeout(r, 35)); } }`;
