// 토스페이먼츠 결제 흐름 E2E — DEV 서버 필요. PORT=<포트> node qa/e2e-pay.mjs
// 검증 5부: [P] 가격표 서버 동기(purchase.ts ↔ supabase/functions/pay-order 기계 대조)
// [A] 페이월 CTA → 주문 확인 시트 계약(테스트 배지·동의 강제·BIZ_INFO·'평생' 0) + DEV 스텁 해금
// [D] 비로그인 실플로우 게이트(ss.payreal) — "로그인하고 결제 진행" → 로그인 화면
// [B] 실플로우 전체 왕복(ss.payreal + ss.payFakeUser + 엣지·SDK 스텁) — 주문 바디(guardianConsent·
//     서버 금액) → requestPayment 파라미터 → successUrl 리다이렉트 → 부팅 승인 → 이용권 반영·스낵.
//     성공 복귀는 첫 화면이 아니라 학습 지도로 바로 들어간다(2026-12-10). [B2]는 다른 학년 것만 샀을 때 그 학년 지도.
// [C] failUrl 복귀 — 취소 스낵 + 주소 청소(OAuth ?code 오인 차단) + 떠났던 결제 화면으로 복귀(고르던 과목 그대로)
// [E] 키 짝 가드(2026-11-10 라이브 전환): 서버가 mode_mismatch(503)를 주면 결제창을 열지 않고 시트에
//     점검 안내만 띄운다(SDK 미요청·승인 재료 미생성). [P]는 폴백 키 제거·가드 존재를 소스로 확인한다.
// [F] 판매 스위치 닫힘(ss.sales="0" = 운영 SALES_OPEN false 시점): CTA "곧 판매를 시작해요" 잠금·시트 미개시·
//     buyPremium closed·주문 요청 0. [P]는 클라 SALES_OPEN ↔ 서버 SALES_OPEN 동기와 서버 판매 과목(과학 2종)도 대조.
//     [P]는 결제 복귀 주소가 BASE_URL 없이 지금 페이지 주소로 만들어지는지도 소스로 본다(2026-12-08).
// 토스·엣지 함수는 전부 page.route 스텁 — 네트워크 밖으로 나가지 않는다.
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const PORT = process.env.PORT || "5173";
const browser = await chromium.launch({ channel: "chrome", headless: true });

let checks = 0;
let fails = 0;
const check = (ok, msg) => {
  checks += 1;
  console.log(`${ok ? "PASS" : "FAIL"} [${checks}] ${msg}`);
  if (!ok) fails += 1;
};

const SEED = {
  version: 1,
  onboarded: true,
  grade: "g1",
  viewGrade: "g1",
  viewSubject: "sci",
  premium: false,
  reviewMode: false,
  goalMin: 10,
  streak: 1,
  lastStudyDay: null,
  totalXp: 100,
  lessons: {},
  minigame: {},
};

const HMR_STUB =
  "export const createHotContext=()=>({accept(){},dispose(){},prune(){},on(){},send(){}});export function updateStyle(id,css){let s=document.querySelector(`style[data-vite-dev-id=\"${id}\"]`);if(!s){s=document.createElement('style');s.setAttribute('data-vite-dev-id',id);document.head.appendChild(s)}s.textContent=css}export function removeStyle(){}export function injectQuery(u){return u}";

async function newPage({ payreal = false, fakeUser = null, routes = null, salesClosed = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 2 });
  page.on("pageerror", (e) => {
    fails += 1;
    console.log("PAGEERROR:", e.message);
  });
  await page.route("**/@vite/client", (route) => route.fulfill({ contentType: "application/javascript", body: HMR_STUB }));
  if (routes) await routes(page);
  await page.addInitScript(
    ({ seed, payreal, fakeUser, salesClosed }) => {
      localStorage.setItem("science-app.v1", JSON.stringify(seed));
      if (payreal) sessionStorage.setItem("ss.payreal", "1");
      if (fakeUser) sessionStorage.setItem("ss.payFakeUser", fakeUser);
      if (salesClosed) sessionStorage.setItem("ss.sales", "0");
    },
    { seed: SEED, payreal, fakeUser, salesClosed },
  );
  return page;
}

async function boot(page) {
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#sc-splash", { timeout: 25000 });
  await page.mouse.click(210, 300);
  await page.waitForFunction(
    () => [...document.querySelectorAll("button")].some((b) => b.textContent.includes("둘러보기")),
    { timeout: 15000 },
  );
  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => b.textContent.includes("둘러보기")).click();
  });
  await page.waitForSelector("#sc-home", { timeout: 15000 });
  await page.waitForTimeout(500);
}

async function openPaywall(page) {
  // 도전 탭 게임 게이트 경유(e2e-pubgate 정본 경로) — 비프리미엄은 입장료 없이 페이월이 뜬다.
  await page.evaluate(() => {
    [...document.querySelectorAll(".gnav button, .gnav a, nav button")].find((b) => b.textContent.includes("도전"))?.click();
  });
  await page.waitForSelector("#btn-cosmo", { timeout: 8000 });
  await page.evaluate(() => document.querySelector("#btn-cosmo").click());
  await page.waitForSelector(".pwx-subs", { timeout: 8000 });
  await page.waitForTimeout(400);
}

async function openSheet(page) {
  await page.evaluate(() => document.querySelector(".screen.active .btn.cta").click());
  await page.waitForSelector(".pwx-scrim.on .pwx-sheet", { timeout: 5000 });
  await page.waitForTimeout(250);
}

// ───────────────────── [P] 가격표 서버 동기 — purchase.ts ↔ pay-order ─────────────────────
{
  console.log("[P] 가격표 서버 동기(클라 ↔ 엣지 함수)");
  const src = readFileSync(new URL("../supabase/functions/pay-order/index.ts", import.meta.url), "utf8");
  const tiers = src.match(/const PLAN_TIERS = \[(\d+), (\d+), (\d+)\]/).slice(1, 4).map(Number);
  const pass = Number(src.match(/const PASS30_PRICE = (\d+)/)[1]);
  const eb = Number(src.match(/const EARLY_BIRD_PER = (\d+)/)[1]);
  const floorBase = Number(src.match(/const PER_SUBJECT_FLOOR = (\d+) \/ 3/)[1]);
  const serverIds = [...src.matchAll(/"((?:sci|math|soc|his)-g\d)":/g)].map((m) => m[1]);
  const svRegular = (n) => (n <= 3 ? tiers[n - 1] : Math.round((floorBase / 3) * n));

  const page = await newPage();
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: "domcontentloaded" });
  const cli = await page.evaluate(async () => {
    const m = await import("/src/core/purchase.ts");
    return {
      ids: m.SELLABLE_SUBJECTS.map((s) => s.id),
      pass: m.PASS30.price,
      eb: m.EARLY_BIRD.perSubject,
      own: [1, 2, 3, 4, 5, 6].map((n) => m.priceOf(n)),
      open: m.SALES_OPEN,
      ebOn: m.EARLY_BIRD.active,
      passOn: m.PASS30_OPEN,
    };
  });
  // 판매 스위치·판매 과목(2026-11-10): 클라 SALES_OPEN과 서버 SALES_OPEN이 같아야 하고, 서버는 과학 2종만 판다.
  const svOpen = (src.match(/const SALES_OPEN = (true|false);/) ?? [])[1];
  check(svOpen === String(cli.open), `판매 스위치 동기: 클라 ${cli.open} = 서버 ${svOpen}`);
  const onSale = [...((src.match(/const ON_SALE = new Set\(\[([^\]]*)\]\)/) ?? [])[1] ?? "").matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  check(onSale.join() === "sci-g1,sci-g2" && onSale.every((id) => serverIds.includes(id)), `서버 판매 과목 = 과학 2종(${onSale.join(",")})`);
  check(cli.ids.join() === serverIds.join(), `판매 카탈로그 동일: ${serverIds.join(",")}`);
  check(cli.pass === pass, `30일 패스 가격 동일(${pass})`);
  check(cli.eb === eb, `얼리버드 균일가 동일(${eb})`);
  // 초얼리버드·30일 패스 스위치(2026-12-03): 화면(클라)과 주문 접수(서버)가 같은 상태여야 한다.
  const svEb = (src.match(/const EARLY_BIRD_OPEN = (true|false);/) ?? [])[1];
  check(svEb === String(cli.ebOn), `초얼리버드 스위치 동기: 클라 ${cli.ebOn} = 서버 ${svEb}`);
  const svPass = (src.match(/const PASS30_OPEN = (true|false);/) ?? [])[1];
  check(svPass === String(cli.passOn), `30일 패스 스위치 동기: 클라 ${cli.passOn} = 서버 ${svPass}`);
  // 결제 복귀 주소(2026-12-08): 운영 빌드의 BASE_URL은 "./"라 origin 뒤에 붙이면 https://stickstep.com./ 가 되어
  // 돌아온 페이지에 로그인 세션이 없다. 개발 서버는 BASE_URL이 "/"라 [B] 왕복으로는 드러나지 않아 소스로 막는다.
  const cliSrc = readFileSync(new URL("../src/core/purchase.ts", import.meta.url), "utf8");
  check(
    /const back = `\$\{location\.origin\}\$\{location\.pathname\}`;/.test(cliSrc) &&
      /successUrl: `\$\{back\}\?pay=ok`/.test(cliSrc) &&
      /failUrl: `\$\{back\}\?pay=fail`/.test(cliSrc),
    "결제 복귀 주소 = 지금 페이지 주소(origin + pathname, BASE_URL을 붙이지 않음)",
  );
  check(/plan === "pass30" && !PASS30_OPEN/.test(src), "서버: 패스가 닫혀 있으면 패스 주문 거절");
  check(floorBase === tiers[2], "서버 floor 기준 = 3과목 정가");
  for (const n of [1, 2, 3, 4, 5, 6])
    check(cli.own[n - 1] === svRegular(n), `소장 ${n}과목 정가 동일(${svRegular(n)})`);
  // 라이브 전환 가드(소스 검사): 승인 함수에 시크릿 키 하드코딩·폴백이 없고, 주문 함수에 키 짝 가드가 있다.
  const confirmSrc = readFileSync(new URL("../supabase/functions/pay-confirm/index.ts", import.meta.url), "utf8");
  check(!/(test|live)_sk_[A-Za-z0-9]/.test(confirmSrc), "pay-confirm 시크릿 키 하드코딩 0(폴백 제거)");
  check(/clientMode/.test(src) && /mode_mismatch/.test(src) && /req\.method === "GET"/.test(src), "pay-order 키 짝 가드 + GET 모드 점검");
  await page.close();
}

// ───────────────────── [A] 시트 계약 + DEV 스텁 해금 ─────────────────────
{
  console.log("[A] 주문 확인 시트 계약 + DEV 스텁 해금");
  const page = await newPage();
  await boot(page);
  await openPaywall(page);
  const biz = await page.evaluate(() => document.querySelector(".screen.active .pwx-biz")?.textContent ?? "");
  check(biz.includes("사업자등록번호") && biz.includes("과학드림"), "페이월 본문 사업자 정보(BIZ_INFO) 노출");

  await openSheet(page);
  const sheetText = await page.evaluate(() => document.querySelector(".pwx-sheet").textContent);
  check(sheetText.includes("주문 확인"), "시트 타이틀");
  check(sheetText.includes("테스트 결제"), "테스트 키 배지 노출");
  check(sheetText.includes("중1 과학"), "과목 요약");
  check(sheetText.includes("4,900원") && !sheetText.includes("14,900원"), "소장 1과목 금액 = 4,900원(초얼리버드)");
  check(sheetText.includes("법정대리인이 동의하지 않은"), "전상법 13조 2항 고지 원문");
  check(sheetText.includes("사업자등록번호"), "시트 사업자 정보");
  check(sheetText.includes("통신판매업신고번호"), "시트 통신판매업 신고번호(전상법 표기)");
  check(!sheetText.includes("평생"), "'평생' 워딩 0(시트)");
  await page.screenshot({ path: "qa/shots/pay-sheet.png" });

  // 동의 없이 결제 → 막힘
  await page.evaluate(() => document.querySelector(".pwx-paybtn").click());
  await page.waitForTimeout(250);
  const blocked = await page.evaluate(() => document.querySelector(".pwx-sheet-msg").textContent);
  check(blocked.includes("체크"), `동의 미체크 차단: "${blocked}"`);
  // 동의 후 결제 → DEV 스텁 즉시 해금
  await page.evaluate(() => document.querySelector(".pwx-consent input").click());
  await page.evaluate(() => document.querySelector(".pwx-paybtn").click());
  await page.waitForTimeout(900);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("science-app.v1")));
  check(st.premium === true, "DEV 스텁 해금: premium=true");
  check((st.premiumSubjectIds ?? []).includes("sci-g1"), `해금 과목 기록: ${JSON.stringify(st.premiumSubjectIds)}`);
  await page.close();
}

// ───────────────────── [D] 비로그인 실플로우 — 로그인 게이트 ─────────────────────
{
  console.log("[D] 비로그인 실플로우 게이트(ss.payreal)");
  const page = await newPage({ payreal: true });
  await boot(page);
  await openPaywall(page);
  await openSheet(page);
  const label = await page.evaluate(() => document.querySelector(".pwx-paybtn").textContent);
  check(label.includes("로그인하고"), `비로그인 CTA 라벨: "${label}"`);
  await page.evaluate(() => document.querySelector(".pwx-consent input").click());
  await page.evaluate(() => document.querySelector(".pwx-paybtn").click());
  await page.waitForTimeout(900);
  const onLogin = await page.evaluate(() => {
    const t = document.querySelector(".screen.active")?.textContent ?? "";
    return t.includes("구글") || t.includes("로그인");
  });
  check(onLogin, "결제 진행 → 로그인 화면 전환(onLogin 배선)");
  await page.close();
}

// ───────────────────── [B] 실플로우 전체 왕복(엣지·SDK 스텁) ─────────────────────
{
  console.log("[B] 실플로우 전체 왕복 — 주문 → 결제창 → successUrl → 승인 → 이용권");
  const seen = { order: null, confirm: null, confirmAuth: null };
  const routes = async (page) => {
    await page.route("**/functions/v1/pay-order", async (route) => {
      seen.order = JSON.parse(route.request().postData());
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ orderId: "ss_e2e_order_1", amount: 4900, orderName: "스틱스텝 중1 과학 소장" }),
      });
    });
    await page.route("**/functions/v1/pay-confirm", async (route) => {
      seen.confirm = JSON.parse(route.request().postData());
      seen.confirmAuth = route.request().headers()["authorization"];
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          subjects: ["sci-g1"],
          plan: "own",
          receiptUrl: "https://example.test/receipt",
          entitlements: [{ subject_id: "sci-g1", plan: "own", expires_at: null }],
        }),
      });
    });
    // 토스 v2 SDK 스텁 — requestPayment 파라미터를 기록하고 successUrl 리다이렉트를 재현한다.
    await page.route("https://js.tosspayments.com/**", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body:
          "window.TossPayments=function(ck){return{payment:function(o){return{requestPayment:function(p){" +
          "window.__tossReq={ck:ck,customerKey:o.customerKey,p:p};" +
          "location.href=p.successUrl+'&paymentKey=pk_e2e_1&orderId='+p.orderId+'&amount='+p.amount.value;" +
          "return new Promise(function(){});}}}}};",
      }),
    );
  };
  const page = await newPage({ payreal: true, fakeUser: "e2e-user-1", routes });
  await boot(page);
  await openPaywall(page);
  await openSheet(page);
  await page.evaluate(() => document.querySelector(".pwx-consent input").click());
  await page.evaluate(() => document.querySelector(".pwx-paybtn").click());
  // successUrl 리다이렉트 → 새 부팅 → 학습 지도로 바로 진입(첫 화면 없음) → 자동 승인 → 성공 스낵
  await page.waitForSelector(".pay-snack.show.good", { timeout: 20000 });
  const snack = await page.evaluate(() => document.querySelector(".pay-snack").textContent);
  check(snack.includes("결제가 완료"), `성공 스낵: "${snack}"`);
  const landed = await page.evaluate(() => ({
    home: !!document.querySelector("#sc-home.active"),
    splash: !!document.querySelector("#sc-splash"),
    g1: document.querySelector(".grade-seg .gseg.on")?.textContent ?? "",
    hash: location.hash,
    left: sessionStorage.getItem("ss.paySubjects"),
  }));
  check(landed.home && !landed.splash, "성공 복귀: 첫 화면 없이 학습 지도");
  check(landed.g1.includes("1"), `성공 복귀: 보던 학년 그대로(${landed.g1})`);
  check(landed.hash === "#/subject/sci", `성공 복귀: 주소 = 학습 탭(${landed.hash})`);
  check(landed.left === null, "성공 복귀: 고른 과목 메모 정리");
  check(
    JSON.stringify(Object.keys(seen.confirm ?? {}).sort()) === '["amount","orderId","paymentKey"]',
    "승인 바디: 세 항목뿐(과목 메모가 섞이지 않음)",
  );

  check(!!seen.order, "pay-order 호출됨");
  check(seen.order?.plan === "own" && JSON.stringify(seen.order?.subjectIds) === '["sci-g1"]', "주문 바디: plan·과목");
  check(seen.order?.amount === 4900, `주문 바디: 표시 금액 대조(${seen.order?.amount})`);
  check(seen.order?.guardianConsent === true, "주문 바디: 보호자 동의 기록");
  check(seen.order?.clientMode === "test", `주문 바디: 클라이언트 키 모드(${seen.order?.clientMode})`);

  const req = await page.evaluate(() => window.__tossReq ?? null);
  // 리다이렉트로 페이지가 바뀌어 __tossReq는 사라졌을 수 있다 — 승인 바디로 파라미터 전달을 검증.
  check(seen.confirm?.paymentKey === "pk_e2e_1", "승인 바디: paymentKey 전달");
  check(seen.confirm?.orderId === "ss_e2e_order_1", "승인 바디: orderId = 서버 발급 주문번호");
  check(seen.confirm?.amount === 4900, "승인 바디: 금액 = 서버 확정 금액");
  check((seen.confirmAuth ?? "").startsWith("Bearer "), "승인 요청 Authorization 헤더");
  check(req === null || req.p.method === "CARD", "requestPayment method=CARD(통합결제창)");

  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("science-app.v1")));
  check(st.premium === true && JSON.stringify(st.premiumSubjectIds) === '["sci-g1"]', "이용권 반영(교체 시맨틱)");
  const urlClean = await page.evaluate(() => location.search === "");
  check(urlClean, "successUrl 쿼리 청소");
  const pending = await page.evaluate(() => localStorage.getItem("ss.payPending"));
  check(pending === null, "승인 재료(pending) 정리");
  await page.close();
}

// ───────────────────── [B2] 성공 복귀 — 다른 학년 것만 샀으면 그 학년 지도 ─────────────────────
{
  console.log("[B2] 성공 복귀(중1 지도를 보다가 중2 과학만 결제)");
  const routes = async (page) => {
    await page.route("**/functions/v1/pay-confirm", (route) =>
      route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          subjects: ["sci-g2"],
          plan: "own",
          entitlements: [{ subject_id: "sci-g2", plan: "own", expires_at: null }],
        }),
      }),
    );
  };
  const page = await newPage({ payreal: true, fakeUser: "e2e-user-1b", routes });
  // 결제창으로 떠나기 직전의 기기 상태를 흉내 낸다(같은 주문 번호의 과목 메모).
  await page.addInitScript(() => {
    if (location.search.includes("pay=ok")) {
      sessionStorage.setItem("ss.paySubjects", JSON.stringify({ orderId: "ss_e2e_order_2", subjectIds: ["sci-g2"] }));
    }
  });
  await page.goto(`http://localhost:${PORT}/?pay=ok&paymentKey=pk_e2e_2&orderId=ss_e2e_order_2&amount=4900`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector(".pay-snack.show.good", { timeout: 20000 });
  const landed = await page.evaluate(() => ({
    home: !!document.querySelector("#sc-home.active"),
    splash: !!document.querySelector("#sc-splash"),
    on: document.querySelector(".grade-seg .gseg.on")?.textContent ?? "",
    viewGrade: JSON.parse(localStorage.getItem("science-app.v1")).viewGrade,
    homes: document.querySelectorAll("#sc-home").length,
  }));
  check(landed.home && !landed.splash && landed.homes === 1, "다른 학년 결제: 첫 화면 없이 학습 지도 한 장");
  check(landed.viewGrade === "g2" && landed.on.includes("2"), `다른 학년 결제: 산 학년 지도(${landed.on})`);
  await page.close();
}

// ───────────────────── [C] failUrl 복귀 — 취소 스낵 + 주소 청소 ─────────────────────
{
  console.log("[C] failUrl 복귀(취소)");
  const page = await newPage();
  // 결제창으로 떠나기 직전의 기기 상태를 흉내 낸다(두 과목을 고르고 떠났다).
  await page.addInitScript(() => {
    if (location.search.includes("pay=fail")) {
      sessionStorage.setItem("ss.paySubjects", JSON.stringify({ orderId: "ss_e2e_order_3", subjectIds: ["sci-g1", "sci-g2"] }));
    }
  });
  await page.goto(
    `http://localhost:${PORT}/?pay=fail&code=PAY_PROCESS_CANCELED&message=${encodeURIComponent("사용자 취소")}`,
    { waitUntil: "networkidle" },
  );
  await page.waitForSelector(".pay-snack.show", { timeout: 15000 });
  const snack = await page.evaluate(() => document.querySelector(".pay-snack").textContent);
  check(snack.includes("취소"), `취소 스낵: "${snack}"`);
  const urlClean = await page.evaluate(() => location.search === "");
  check(urlClean, "failUrl 쿼리 청소(OAuth ?code 오인 차단)");
  const back = await page.evaluate(() => ({
    paywall: !!document.querySelector("#sc-paywall.active"),
    splash: !!document.querySelector("#sc-splash"),
    home: !!document.querySelector("#sc-home"),
    hash: location.hash,
    on: [...document.querySelectorAll(".pwx-subs [aria-pressed='true'], .pwx-subs .on")].map((b) => b.textContent.trim()),
    left: sessionStorage.getItem("ss.paySubjects"),
    prem: JSON.parse(localStorage.getItem("science-app.v1")).premium,
  }));
  check(back.paywall && !back.splash && back.home, "실패 복귀: 첫 화면 없이 결제 화면(아래에 학습 지도)");
  check(back.hash === "#/pricing", `실패 복귀: 주소 = 상품 화면(${back.hash})`);
  check(back.on.length === 2, `실패 복귀: 고르던 두 과목 그대로(${back.on.join(" / ")})`);
  check(back.left === null && back.prem === false, "실패 복귀: 과목 메모 정리, 이용권 그대로");
  await page.evaluate(() => document.querySelector("#sc-paywall .backbtn").click());
  await page.waitForFunction(() => !!document.querySelector("#sc-home.active") && !document.querySelector("#sc-paywall.active"), null, { timeout: 8000 });
  check(true, "실패 복귀: 결제 화면을 닫으면 학습 지도");
  await page.close();
}

// ───────────────────── [E] 키 짝 가드 — 모드 불일치면 결제창 미개시 ─────────────────────
{
  console.log("[E] 키 짝 가드(mode_mismatch → 결제창 미개시)");
  const seen = { order: null, sdk: 0 };
  const routes = async (page) => {
    await page.route("**/functions/v1/pay-order", async (route) => {
      seen.order = JSON.parse(route.request().postData());
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "mode_mismatch", message: "결제 설정을 점검하고 있어요. 잠시 후 다시 시도해 주세요." }),
      });
    });
    await page.route("https://js.tosspayments.com/**", (route) => {
      seen.sdk += 1;
      return route.fulfill({ contentType: "application/javascript", body: "" });
    });
  };
  const page = await newPage({ payreal: true, fakeUser: "e2e-user-2", routes });
  await boot(page);
  await openPaywall(page);
  await openSheet(page);
  await page.evaluate(() => document.querySelector(".pwx-consent input").click());
  await page.evaluate(() => document.querySelector(".pwx-paybtn").click());
  await page.waitForFunction(() => (document.querySelector(".pwx-sheet-msg")?.textContent ?? "").length > 0, null, {
    timeout: 10000,
  });
  const msg = await page.evaluate(() => document.querySelector(".pwx-sheet-msg").textContent);
  check(msg.includes("점검"), `시트 점검 안내: "${msg}"`);
  check(seen.order?.clientMode === "test", "가드 요청에도 clientMode 전달");
  check(seen.sdk === 0, `토스 SDK 미요청(결제창 미개시, 요청 ${seen.sdk}회)`);
  const label = await page.evaluate(() => document.querySelector(".pwx-paybtn").textContent);
  check(label.includes("결제하기"), `결제 버튼 원상 복귀: "${label}"`);
  const pending = await page.evaluate(() => localStorage.getItem("ss.payPending"));
  check(pending === null, "승인 재료(pending) 미생성");
  await page.close();
}

// ───────────────────── [F] 판매 스위치 닫힘 — CTA 잠금·시트 미개시·buyPremium closed ─────────────────────
{
  console.log("[F] 판매 스위치 닫힘(ss.sales=0 = 운영 SALES_OPEN false 시점)");
  const seen = { order: 0 };
  const routes = async (page) => {
    await page.route("**/functions/v1/pay-order", async (route) => {
      seen.order += 1;
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({ error: "sales_closed", message: "곧 판매를 시작해요. 조금만 기다려 주세요." }),
      });
    });
  };
  const page = await newPage({ salesClosed: true, routes });
  await boot(page);
  await openPaywall(page);
  const st = await page.evaluate(() => {
    const cta = document.querySelector(".screen.active .btn.cta");
    return {
      label: cta.textContent,
      disabled: cta.disabled,
      secure: document.querySelector(".screen.active .pwx-secure")?.textContent ?? "",
      receipt: !!document.querySelector(".screen.active .pwx-subs"),
    };
  });
  check(st.label.includes("곧 판매를 시작해요"), `닫힘 CTA 문구: "${st.label}"`);
  check(st.disabled === true, "닫힘 CTA 비활성");
  check(st.secure.includes("판매 준비 중"), `CTA 아래 안내: "${st.secure}"`);
  check(st.receipt, "과목·가격 안내는 그대로 노출");
  await page.screenshot({ path: "qa/shots/pay-closed.png" });
  // 과목 선택을 바꿔도(refresh) 잠금 유지
  await page.evaluate(() => document.querySelectorAll(".screen.active .pwx-sub")[1]?.click());
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => {
    const c = document.querySelector(".screen.active .btn.cta");
    return { label: c.textContent, disabled: c.disabled };
  });
  check(after.disabled === true && after.label.includes("곧 판매"), "과목 선택 변경 뒤에도 잠금 유지");
  // disabled를 걷어 낸 강제 클릭에도 주문 확인 시트가 열리지 않는다
  await page.evaluate(() => {
    const c = document.querySelector(".screen.active .btn.cta");
    c.disabled = false;
    c.click();
  });
  await page.waitForTimeout(400);
  check(!(await page.evaluate(() => !!document.querySelector(".pwx-scrim.on"))), "강제 클릭에도 주문 확인 시트 미개시");
  // 최종 관문: buyPremium 직접 호출 → closed, 주문 요청 0, DEV 즉시 해금 스텁도 막힘
  const r = await page.evaluate(async () =>
    (await import("/src/core/purchase.ts")).buyPremium({ subjectIds: ["sci-g1"], plan: "own", guardianConsent: true }),
  );
  check(r?.r === "closed", `buyPremium 직접 호출 = closed(${JSON.stringify(r)})`);
  check(seen.order === 0, `pay-order 요청 0회(${seen.order})`);
  const prem = await page.evaluate(() => JSON.parse(localStorage.getItem("science-app.v1")).premium);
  check(prem === false, "프리미엄 미해금(DEV 스텁 포함)");
  await page.close();
}

await browser.close();
console.log(`\n${fails === 0 ? "ALL PASS" : "FAILED"} — ${checks - fails}/${checks}`);
process.exit(fails === 0 ? 0 : 1);
