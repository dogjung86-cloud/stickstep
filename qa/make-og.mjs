// 공유 그림(public/og-image.png, 1200×630)을 코드로 굽는다. 이미지 생성 모델을 쓰지 않는다.
// node qa/make-og.mjs [출력 경로]
// · 인물은 코드 그림 스틱맨(public/sketch/splash/study.svg, 시작 화면의 "공부하자!" 정착 컷) 그대로.
// · 글은 index.html의 검색 제목과 같아야 한다("한 걸음씩 정복하는 중학교 과학"). 앱 첫 화면의 태그라인(core/brand.ts)과는 다르다. 과목 칩은 넣지 않는다(과학 전용).
// · 글꼴은 앱과 같은 Pretendard(CDN). 받지 못하면 시스템 글꼴로 굽히니 결과를 눈으로 확인한다.
// · 다시 구웠으면 그림 주소의 ?v= 숫자를 올린다: index.html(og:image, twitter:image), public/about.html(og:image).
//   카카오톡은 미리보기 그림을 그림 주소로 따로 캐시해서, 파일만 덮어쓰면 옛 그림이 계속 나온다(2026-12-08 겪음, 그때 ?v=2).
import { chromium } from "playwright-core";
import fs from "node:fs";

const OUT = process.argv[2] || "public/og-image.png";
const b64 = (p) => fs.readFileSync(p).toString("base64");
const STUDY = `data:image/svg+xml;base64,${b64("public/sketch/splash/study.svg")}`;
const MARK = `data:image/png;base64,${b64("public/brand/favicon-180.png")}`;

// 지도의 발자국 도장(#bsfp)과 같은 밑창 실루엣. 발끝이 -y.
const FOOT = `<path d="M0,-5.6 C1.8,-5.6 3.2,-4.4 3.2,-2.6 C3.2,-0.8 2.5,0.8 1.7,1.4 C1.2,1.8 -1.2,1.8 -1.7,1.4 C-2.5,0.8 -3.2,-0.8 -3.2,-2.6 C-3.2,-4.4 -1.8,-5.6 0,-5.6 Z"/><rect x="-2" y="2.9" width="4" height="2.7" rx="1.35"/>`;

// 발자국 길: 왼쪽 아래에서 오른쪽 위 깃발까지 완만한 곡선을 따라 좌우 번갈아 찍는다.
function trail() {
  const P = (t) => {
    // 3차 베지어 (70,590) → (260,575) → (420,600) → (560,548)
    const a = [70, 592], b = [250, 566], c = [400, 612], d = [556, 552];
    const u = 1 - t;
    const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0];
    const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1];
    const dx = 3 * u * u * (b[0] - a[0]) + 6 * u * t * (c[0] - b[0]) + 3 * t * t * (d[0] - c[0]);
    const dy = 3 * u * u * (b[1] - a[1]) + 6 * u * t * (c[1] - b[1]) + 3 * t * t * (d[1] - c[1]);
    return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
  };
  let s = "";
  const N = 8;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1) * 0.94;
    const p = P(t);
    const side = i % 2 ? 1 : -1;
    const rad = ((p.ang - 90) * Math.PI) / 180;
    const ox = -Math.sin(rad) * 13 * side, oy = Math.cos(rad) * 13 * side;
    const op = (0.28 + 0.62 * (i / (N - 1))).toFixed(2);
    s += `<g transform="translate(${(p.x + ox).toFixed(1)} ${(p.y + oy).toFixed(1)}) rotate(${p.ang.toFixed(1)}) scale(${side < 0 ? -3.5 : 3.5},3.5)" opacity="${op}">${FOOT}</g>`;
  }
  return s;
}

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/pretendard/1.3.9/variable/pretendardvariable-dynamic-subset.min.css">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #191F28;
    font-family: "Pretendard Variable", "Pretendard", "Malgun Gothic", sans-serif; letter-spacing: -.03em;
    background: radial-gradient(900px 520px at 78% 46%, #EAF2FF 0%, rgba(234,242,255,0) 70%), linear-gradient(180deg, #FBFCFF 0%, #F5F8FD 100%); }
  .left { position: absolute; left: 72px; top: 118px; width: 640px; }
  .brand { display: flex; align-items: center; gap: 22px; }
  .brand img { width: 92px; height: 92px; border-radius: 24px; box-shadow: 0 10px 26px rgba(49,130,246,.28); }
  .brand b { font-size: 124px; font-weight: 800; line-height: 1; letter-spacing: -.045em; }
  .tag { margin-top: 34px; font-size: 47px; font-weight: 700; line-height: 1.25; white-space: nowrap; }
  .tag em { font-style: normal; color: #3182F6; font-weight: 800; }
  .chips { margin-top: 30px; display: flex; gap: 12px; }
  .chip { font-size: 25px; font-weight: 700; color: #2B5FB8; background: #E3EDFF; border-radius: 999px; padding: 10px 24px; letter-spacing: -.02em; }
  .tile { position: absolute; right: 76px; top: 92px; width: 446px; height: 446px; border-radius: 64px; overflow: hidden;
    background: linear-gradient(180deg, #DCE9FF 0%, #EDF4FF 100%); box-shadow: 0 2px 4px rgba(23,32,48,.04), 0 24px 60px rgba(49,130,246,.20); }
  .tile img { position: absolute; left: -12px; top: 6px; width: 470px; height: 470px; }
  svg.deco { position: absolute; left: 0; top: 0; }
</style></head><body>
  <svg class="deco" width="1200" height="630" viewBox="0 0 1200 630" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g fill="#3182F6">${trail()}</g>
    <!-- 깃발 -->
    <g transform="translate(590 496) scale(1.25)"><path d="M0 44V-6" stroke="#191F28" stroke-width="5"/><path d="M2-6h40l-11 12 11 12H2z" fill="#3182F6" stroke="#191F28" stroke-width="5"/><ellipse cx="0" cy="46" rx="15" ry="4.5" fill="#191F28" opacity=".14" stroke="none"/></g>
    <!-- 과학 소품: 플라스크(왼쪽 위), 원자(오른쪽 위), 행성(오른쪽 아래) -->
    <g transform="translate(654 96) rotate(-12)" stroke="#191F28" stroke-width="5">
      <path d="M-11-30h22M-7-30v20l-19 34a8 8 0 0 0 7 12h38a8 8 0 0 0 7-12L7-10v-20" fill="#fff"/>
      <path d="M-17 8h34l9 16a8 8 0 0 1-7 12h-38a8 8 0 0 1-7-12z" fill="#12B8A6" stroke="none"/>
      <path d="M-7-30v20l-19 34a8 8 0 0 0 7 12h38a8 8 0 0 0 7-12L7-10v-20"/>
      <circle cx="-4" cy="22" r="3.2" fill="#fff" stroke="none"/><circle cx="7" cy="16" r="2.4" fill="#fff" stroke="none"/>
      <circle cx="14" cy="-46" r="5" fill="#12B8A6" stroke-width="4"/><circle cx="-3" cy="-58" r="3.5" fill="#12B8A6" stroke-width="3.5"/>
    </g>
    <g transform="translate(1138 78)" stroke="#191F28" stroke-width="4.5">
      <ellipse rx="36" ry="13" transform="rotate(30)"/><ellipse rx="36" ry="13" transform="rotate(-30)"/><ellipse rx="36" ry="13" transform="rotate(90)"/>
      <circle r="8" fill="#F5B301"/>
    </g>
    <g transform="translate(1146 548)" stroke="#191F28" stroke-width="5">
      <circle r="27" fill="#FFD9A8"/><path d="M-21-8c12 6 30 6 42 0M-25 8c14 7 36 7 50 0" stroke-width="3.5" opacity=".55"/>
      <ellipse rx="47" ry="12" transform="rotate(-18)" stroke="#3182F6" stroke-width="5.5"/>
      <path d="M-25.5 9a27 27 0 0 1 51-17" fill="#FFD9A8" stroke="none"/><path d="M-27 0a27 27 0 0 1 54 0"/>
    </g>
  </svg>
  <div class="left">
    <div class="brand"><img src="${MARK}" alt=""><b>스틱스텝</b></div>
    <div class="tag">한 걸음씩 정복하는 <em>중학교 과학</em></div>
    <div class="chips"><span class="chip">직접 해 보는 실험</span><span class="chip">단원 평가</span><span class="chip">오답노트</span></div>
  </div>
  <div class="tile"><img src="${STUDY}" alt=""></div>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
const fontOk = await page.evaluate(() => document.fonts.check('800 40px "Pretendard Variable"', "스틱스텝"));
await page.screenshot({ path: OUT, type: "png" });
await browser.close();
console.log(`saved ${OUT} (${Math.round(fs.statSync(OUT).size / 1024)}KB) · Pretendard ${fontOk ? "적용" : "미적용(시스템 글꼴로 굽힘, 다시 실행)"}`);
