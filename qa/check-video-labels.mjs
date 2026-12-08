// 지도 영상 칸의 이름표(.gv-label)가 지도 밖으로 나가거나 잘리거나 다른 것과 겹치는지 폭별로 잰다.
//  PPORT=<preview 포트> node qa/check-video-labels.mjs [캡처 폴더]   (운영 사이트: BASE=https://stickstep.com)
//  운영 번들(npm run build 뒤 npm run preview)로 돈다: 영상 칸은 운영 번들에서 올라간 영상 전부가 보인다.
//  폰 폭 여섯(320~430)과 넓은 화면 둘에서 중1, 중2의 모든 단원 지도를 넘기며 잰다. 몇 폭만 보려면 ONLY=375,390.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const PORT = process.env.PPORT || 5882;
const BASE = process.env.BASE || `http://localhost:${PORT}`; // 운영 사이트를 재려면 BASE=https://stickstep.com
const OUT = process.argv[2] || "";
if (OUT) mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: "chrome", headless: true });
let fail = 0;
const SIZES = [
  ["폰 320", { width: 320, height: 720 }],
  ["폰 360", { width: 360, height: 780 }],
  ["폰 375", { width: 375, height: 812 }],
  ["폰 390", { width: 390, height: 844 }],
  ["폰 412", { width: 412, height: 892 }],
  ["폰 430", { width: 430, height: 932 }],
  ["태블릿 1180", { width: 1180, height: 760 }],
  ["PC 1920", { width: 1920, height: 1080 }],
];
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
for (const [name, vp] of SIZES) {
  if (ONLY.length && !ONLY.includes(String(vp.width))) continue;
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: vp.width < 1000 ? 2 : 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await p.waitForSelector("#sc-splash");
  await p.mouse.click(vp.width / 2, vp.height / 2);
  const start = p.locator(".splash-foot button").first();
  await start.waitFor({ state: "visible", timeout: 15000 });
  await sleep(1200);
  await start.click();
  await p.waitForSelector("#sc-home");
  await sleep(1200);
  const res = { n: 0, two: 0, out: [], cut: [], hit: [] };
  for (const g of ["중1", "중2"]) {
    await p.evaluate((t) => [...document.querySelectorAll("#sc-home button")].find((x) => x.textContent.trim() === t)?.click(), g);
    await sleep(500);
    const tabs = await p.locator("#sc-home .unit-tab").count();
    for (let i = 0; i < tabs; i += 1) {
      await p.evaluate((k) => document.querySelectorAll("#sc-home .unit-tab")[k].click(), i);
      await sleep(550);
      const r = await p.evaluate(() => {
        const gm = document.querySelector("#sc-home .gamemap");
        if (!gm) return null;
        const G = gm.getBoundingClientRect();
        const box = (n) => n.getBoundingClientRect();
        const cross = (a, c) => !(a.right <= c.left + 1 || a.left >= c.right - 1 || a.bottom <= c.top + 1 || a.top >= c.bottom - 1);
        // 이름표가 닿으면 안 되는 것: 발자국 그림, 발자국 이름표, 다른 영상 칸과 그 이름표, 걷는 캐릭터
        const others = [...gm.querySelectorAll(".gm-node .gm-med, .gm-label, .gv-med, .gv-label, .gm-walker")];
        const out = { n: 0, two: 0, out: [], cut: [], hit: [] };
        for (const t of gm.querySelectorAll(".gm-vid")) {
          const lab = t.querySelector(".gv-label");
          const title = lab.querySelector("b");
          const L = box(lab);
          const tag = `${title.textContent} | ${lab.querySelector("small").textContent}`;
          out.n += 1;
          if (lab.classList.contains("two")) out.two += 1;
          // 지도 가장자리(= 폰에서는 화면 가장자리)에서 2px 안쪽까지 들어와야 한다
          if (L.left < G.left + 2 || L.right > G.right - 2) out.out.push(`${tag} 왼 ${Math.round(L.left - G.left)} 오른 ${Math.round(G.right - L.right)}`);
          if (title.scrollWidth > title.clientWidth + 0.5) out.cut.push(`${tag} ${title.clientWidth}/${title.scrollWidth}`);
          const own = t.querySelector(".gv-med");
          for (const o of others) {
            if (o === lab) continue;
            if (o === own ? cross(L, box(o)) : cross(L, box(o))) {
              out.hit.push(`${tag} ↔ ${o.className}${o === own ? "(자기 칸)" : ""}`);
              break;
            }
          }
        }
        return out;
      });
      if (!r) continue;
      res.n += r.n;
      res.two += r.two;
      for (const k of ["out", "cut", "hit"]) res[k].push(...r[k].map((s) => `${g} ${i + 1}단원: ${s}`));
      if (OUT && (r.two || r.out.length || r.cut.length || r.hit.length)) {
        await p.evaluate(() => (document.querySelector("#sc-home .gamemap .gv-label.two") ?? document.querySelector("#sc-home .gamemap .gm-vid"))?.scrollIntoView({ block: "center" }));
        await sleep(150);
        await p.screenshot({ path: `${OUT}/${name.replace(" ", "")}-${g === "중1" ? "g1" : "g2"}u${i + 1}.png` });
      }
    }
  }
  // 폰 320은 가장 좁은 폰이라 긴 제목 몇 개가 말줄임이 될 수 있다(안내만 하고 실패로 세지 않는다)
  const cutFail = name === "폰 320" ? 0 : res.cut.length;
  const bad = res.out.length + res.hit.length + cutFail + errors.length;
  fail += bad;
  console.log(`${bad ? "FAIL" : "  ok"} [${name}] 영상 칸 ${res.n}개, 두 줄 이름표 ${res.two}개, 지도 밖 ${res.out.length}, 제목 잘림 ${res.cut.length}, 겹침 ${res.hit.length}, 페이지 오류 ${errors.length}`);
  for (const s of [...res.out.map((x) => `  밖: ${x}`), ...res.cut.map((x) => `  잘림: ${x}`), ...res.hit.map((x) => `  겹침: ${x}`), ...errors.map((x) => `  오류: ${x}`)].slice(0, 40)) console.log(s);
  await ctx.close();
}
await b.close();
console.log(fail ? `\n실패 ${fail}건` : "\n모두 통과");
process.exit(fail ? 1 : 0);
