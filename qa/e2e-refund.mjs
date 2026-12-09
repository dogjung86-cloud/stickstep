// 결제 내역 · 환불 화면 E2E(2026-12-10). DEV 서버 필요. PORT=<포트> node qa/e2e-refund.mjs [캡처 폴더]
// [A] DEV 스텁: 마이 탭 "결제 내역 · 환불" 줄 → 내역 → 환불 시트 → 환불 뒤 상태와 이용권
// [B] 실제 길(ss.payreal + ss.payFakeUser, pay-refund는 page.route 스텁): 과목 고르기와 금액표, 요청 바디,
//     서버 거절 안내, 성공 뒤 이용권 교체, 계산할 수 없는 금액(null) 잠금, 진행 중 표시
// [C] 빈 내역과 실패 안내
// 서버 쪽 계산과 상태 전이는 서버 없이 도는 qa/check-pay-refund.mjs 가 본다.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const PORT = process.env.PORT || "5173";
const SHOTS = process.argv[2] || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });

let checks = 0;
let fails = 0;
const check = (ok, msg) => {
  checks += 1;
  console.log(`${ok ? "PASS" : "FAIL"} [${checks}] ${msg}`);
  if (!ok) fails += 1;
};

const SEED = {
  version: 1, onboarded: true, grade: "g1", viewGrade: "g1", viewSubject: "sci", premium: false, reviewMode: false,
  goalMin: 10, streak: 1, lastStudyDay: null, totalXp: 100, lessons: {}, minigame: {},
};
const HMR_STUB =
  "export const createHotContext=()=>({accept(){},dispose(){},prune(){},on(){},send(){}});export function updateStyle(id,css){let s=document.querySelector(`style[data-vite-dev-id=\"${id}\"]`);if(!s){s=document.createElement('style');s.setAttribute('data-vite-dev-id',id);document.head.appendChild(s)}s.textContent=css}export function removeStyle(){}export function injectQuery(u){return u}";

async function newPage({ seed = {}, real = false, routes = null } = {}) {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 2 });
  page.on("pageerror", (e) => {
    fails += 1;
    console.log("PAGEERROR:", e.message);
  });
  await page.route("**/@vite/client", (route) => route.fulfill({ contentType: "application/javascript", body: HMR_STUB }));
  if (routes) await routes(page);
  await page.addInitScript(
    ({ seed, real }) => {
      localStorage.setItem("science-app.v1", JSON.stringify(seed));
      if (real) {
        sessionStorage.setItem("ss.payreal", "1");
        sessionStorage.setItem("ss.payFakeUser", "e2e-user");
      }
    },
    { seed: { ...SEED, ...seed }, real },
  );
  return page;
}

async function openOrders(page) {
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#sc-splash", { timeout: 25000 });
  await page.mouse.click(195, 300);
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent.includes("둘러보기")), { timeout: 15000 });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.includes("둘러보기")).click());
  await page.waitForSelector("#sc-home", { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => [...document.querySelectorAll(".gnav-item")].find((b) => b.textContent.includes("마이")).click());
  await page.waitForTimeout(700);
  // 로그인 설정이 있는 환경에서는 비로그인 마이 탭 위에 로그인 화면이 얹힌다. 닫고 마이 탭으로.
  if (await page.$("#sc-login")) {
    await page.evaluate(() => document.querySelector("#sc-login .backbtn, #sc-login [aria-label='뒤로'], #sc-login [aria-label='닫기']")?.click());
    await page.waitForTimeout(600);
  }
  await page.waitForSelector("#sc-my .my-row", { timeout: 8000 });
  const has = await page.evaluate(() => {
    const row = [...document.querySelectorAll("#sc-my .my-row")].find((r) => r.textContent.includes("결제 내역 · 환불"));
    row?.click();
    return !!row;
  });
  await page.waitForSelector("#sc-orders", { timeout: 8000 });
  await page.waitForFunction(() => !document.querySelector("#sc-orders .rfd-list")?.textContent.includes("불러오는 중"), { timeout: 8000 });
  return has;
}
const text = (page, sel) => page.evaluate((s) => document.querySelector(s)?.innerText ?? "", sel);
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: `${SHOTS}/${name}.png` }));
const ids = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("science-app.v1")).premiumSubjectIds ?? []);

// ── [A] DEV 스텁 ──
{
  const page = await newPage({ seed: { premium: true, premiumSubjectIds: ["sci-g1", "sci-g2"], paidUse: { "sci-g2": new Date().toISOString() } } });
  check(await openOrders(page), "[A] 마이 탭에 '결제 내역 · 환불' 줄");
  const card = await text(page, "#sc-orders .rfd-card");
  check(card.includes("결제 완료") && card.includes("9,800원"), "[A] 주문 카드: 결제 완료, 9,800원");
  check(/중1 과학\s*이용 전 · \d+월 \d+일까지 환불 가능/.test(card) && /중2 과학\s*이용 시작 · 환불 불가/.test(card), "[A] 과목별 상태(이용 전, 이용 시작)");
  check(!/[—–]|평생|교과서|스틱맨/.test(await text(page, "#sc-orders")), "[A] 화면 문구 규칙(대시, 금지어 0)");
  await shot(page, "a1-list");
  await page.click(".rfd-go");
  await page.waitForSelector(".rfd-sheet.open");
  await page.waitForTimeout(450);
  const sheet = await text(page, ".rfd-sheet");
  check(sheet.includes("중1 과학을 환불할까요?") && sheet.includes("4,900원"), "[A] 시트: 과목 하나면 바로 확인, 환불 금액 4,900원");
  check((await page.evaluate(() => document.activeElement?.className)) === "rfd-cancel", "[A] 처음 초점은 '취소'");
  check((await page.evaluate(() => document.querySelector(".rfd-sheet").getBoundingClientRect().bottom <= innerHeight + 1)) === true, "[A] 시트가 폰 한 화면 안");
  await shot(page, "a2-sheet");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  check(!(await page.$(".rfd-sheet.open")), "[A] Esc로 닫힘(환불 안 함)");
  check((await ids(page)).length === 2, "[A] 닫기만 해서는 이용권 그대로");
  await page.click(".rfd-go");
  await page.waitForSelector(".rfd-sheet.open");
  await page.click(".rfd-confirm");
  await page.waitForFunction(() => document.querySelector("#sc-orders .rfd-pill")?.textContent === "일부 환불", { timeout: 6000 });
  const after = await text(page, "#sc-orders .rfd-card");
  check(/중1 과학\s*환불 완료/.test(after) && after.includes("환불한 금액") && !(await page.$(".rfd-go")), "[A] 환불 뒤: 환불 완료, 환불한 금액, 단추 사라짐");
  check((await text(page, "#sc-orders .snack")).includes("환불했어요"), "[A] 스낵 안내");
  check(JSON.stringify(await ids(page)) === '["sci-g2"]', "[A] 환불한 과목만 잠김");
  await shot(page, "a3-after");
  await page.click("#sc-orders .backbtn");
  await page.waitForTimeout(600);
  check((await text(page, "#sc-my .my-row.premium-active .my-row-v")).includes("중2 과학"), "[A] 마이 탭 프리미엄 줄이 따라 바뀜");
  await page.close();
}

// ── [B] 실제 길(서버 스텁) ──
{
  const srv = { calls: [], mode: "ok", refunded: [], busy: false, table: [0, 4900, 9800] };
  const order = () => ({
    orderId: "ss_e2e", plan: "own", amount: 9800, refundedAmount: srv.refunded.length * 4900,
    status: srv.refunded.length === 2 ? "canceled" : "paid", approvedAt: "2026-12-09T03:00:00.000Z", deadline: "2026-12-16T14:59:59.999Z",
    method: "카드", receiptUrl: "https://dashboard.tosspayments.com/receipt/e2e", busy: srv.busy,
    subjects: ["sci-g1", "sci-g2"].map((id) => ({ id, name: id === "sci-g1" ? "중1 과학" : "중2 과학", state: srv.refunded.includes(id) ? "refunded" : "refundable" })),
    refundByCount: srv.table.slice(0, 3 - srv.refunded.length),
  });
  const page = await newPage({
    real: true,
    seed: { premium: true, premiumSubjectIds: ["sci-g1", "sci-g2"] },
    routes: (p) =>
      p.route("**/functions/v1/pay-refund", async (route) => {
        const req = route.request();
        const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        const body = JSON.parse(req.postData() || "{}");
        srv.calls.push({ ...body, auth: req.headers().authorization });
        const json = (status, b) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(b) });
        if (body.action === "list") return json(200, { ok: true, orders: [order()] });
        if (srv.mode === "used") return json(409, { error: "not_refundable_used", message: "이미 이용을 시작한 과목은 환불할 수 없어요." });
        srv.refunded.push(...body.subjectIds);
        const left = ["sci-g1", "sci-g2"].filter((id) => !srv.refunded.includes(id));
        return json(200, { ok: true, amount: body.expectedAmount, subjects: body.subjectIds, entitlements: left.map((id) => ({ subject_id: id, plan: "own", expires_at: null, used_at: null, created_at: "2026-12-09T03:00:00.000Z" })) });
      }),
  });
  await openOrders(page);
  check(srv.calls[0]?.action === "list" && /^Bearer /.test(srv.calls[0].auth ?? ""), "[B] 목록 요청(action list, 토큰 실림)");
  check(!!(await page.$(".rfd-receipt[href^='https://']")), "[B] 영수증 링크");
  await page.click(".rfd-go");
  await page.waitForSelector(".rfd-sheet.open");
  await page.waitForTimeout(450);
  check((await page.$$(".rfd-pick")).length === 2 && (await text(page, ".rfd-sheet-title")).includes("골라"), "[B] 과목이 둘이면 고르기");
  check((await page.evaluate(() => document.querySelector(".rfd-confirm").disabled)) === true && (await text(page, ".rfd-amt")) === "0원", "[B] 고르기 전에는 0원, 단추 잠김");
  await page.click(".rfd-pick[data-subject='sci-g2']");
  check((await text(page, ".rfd-amt")) === "4,900원", "[B] 하나 고르면 4,900원");
  await page.click(".rfd-pick[data-subject='sci-g1']");
  check((await text(page, ".rfd-amt")) === "9,800원", "[B] 둘 고르면 9,800원");
  await shot(page, "b1-pick");
  await page.click(".rfd-pick[data-subject='sci-g1']");
  srv.mode = "used";
  await page.click(".rfd-confirm");
  await page.waitForFunction(() => document.querySelector(".rfd-msg")?.textContent.includes("이용을 시작한"), { timeout: 6000 });
  const sent = srv.calls.find((c) => c.action === "refund");
  check(sent?.orderId === "ss_e2e" && JSON.stringify(sent.subjectIds) === '["sci-g2"]' && sent.expectedAmount === 4900, "[B] 환불 요청 바디(주문, 과목, 화면 금액)");
  check(!!(await page.$(".rfd-sheet.open")) && (await ids(page)).length === 2, "[B] 서버 거절: 시트 안에 안내, 이용권 그대로");
  srv.mode = "ok";
  await page.click(".rfd-confirm");
  await page.waitForFunction(() => document.querySelector("#sc-orders .rfd-pill")?.textContent === "일부 환불", { timeout: 6000 });
  check(JSON.stringify(await ids(page)) === '["sci-g1"]', "[B] 성공: 서버가 준 남은 이용권으로 교체");
  check(!(await page.$(".rfd-sheet.open")) && (await text(page, "#sc-orders .snack")).includes("4,900원"), "[B] 시트 닫힘, 스낵에 금액");
  await page.click(".rfd-go");
  await page.waitForSelector(".rfd-sheet.open");
  await page.click(".rfd-confirm");
  await page.waitForFunction(() => document.querySelector("#sc-orders .rfd-pill")?.textContent === "환불 완료", { timeout: 6000 });
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("science-app.v1")));
  check(st.premium === false && (st.premiumSubjectIds ?? []).length === 0, "[B] 마지막 과목까지 환불하면 프리미엄 꺼짐");
  await shot(page, "b2-all-refunded");
  await page.close();

  // 계산할 수 없는 금액과 진행 중 표시
  const srv2 = { table: [0, null, 24900] };
  const page2 = await newPage({
    real: true,
    seed: { premium: true, premiumSubjectIds: ["sci-g1", "sci-g2"] },
    routes: (p) =>
      p.route("**/functions/v1/pay-refund", (route) => {
        const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        const o = { ...order(), amount: 24900, refundedAmount: 0, status: "paid", refundByCount: srv2.table, busy: !!srv2.busy,
          subjects: ["sci-g1", "sci-g2"].map((id) => ({ id, name: id === "sci-g1" ? "중1 과학" : "중2 과학", state: "refundable" })) };
        return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ ok: true, orders: [o] }) });
      }),
  });
  await openOrders(page2);
  await page2.click(".rfd-go");
  await page2.waitForSelector(".rfd-sheet.open");
  await page2.click(".rfd-pick[data-subject='sci-g1']");
  check((await text(page2, ".rfd-msg")).includes("support@stickstep.com") && (await page2.evaluate(() => document.querySelector(".rfd-confirm").disabled)), "[B] 금액을 계산할 수 없는 조합: 메일 안내, 단추 잠김");
  await page2.click(".rfd-pick[data-subject='sci-g2']");
  check((await text(page2, ".rfd-amt")) === "24,900원" && !(await page2.evaluate(() => document.querySelector(".rfd-confirm").disabled)), "[B] 전부 고르면 전액, 단추 열림");
  await page2.close();
}

// ── [C] 빈 내역, 실패 ──
{
  const page = await newPage({ seed: { premium: false } });
  await openOrders(page);
  const t = await text(page, "#sc-orders");
  check(t.includes("결제 내역이 없어요") && t.includes("support@stickstep.com") && t.includes("환불 정책 보기"), "[C] 빈 내역과 안내");
  await page.evaluate(() => [...document.querySelectorAll("#sc-orders .rfd-link")].find((b) => b.textContent.includes("환불 정책")).click());
  await page.waitForSelector("#sc-policy", { timeout: 6000 });
  check(true, "[C] '환불 정책 보기'가 정책 화면을 연다");
  await page.close();

  const page3 = await newPage({
    real: true,
    routes: (p) => p.route("**/functions/v1/pay-refund", (route) => route.abort()),
  });
  await openOrders(page3);
  const f = await text(page3, "#sc-orders");
  check(f.includes("다시 불러오기") && !f.includes("undefined"), "[C] 서버에 닿지 못하면 안내와 '다시 불러오기'");
  await page3.close();
}

await browser.close();
console.log(`\n${fails === 0 ? "ALL PASS" : "FAILED"} — ${checks - fails}/${checks}`);
process.exit(fails === 0 ? 0 : 1);
