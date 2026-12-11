// 결제 내역 · 환불 화면 E2E(2026-12-10). DEV 서버 필요. PORT=<포트> node qa/e2e-refund.mjs [캡처 폴더]
// [A] DEV 스텁: 마이 탭 "결제 내역 · 환불" 줄 → 내역 → 환불 시트 → 환불 뒤 상태와 이용권
// [B] 실제 길(ss.payreal + ss.payFakeUser, pay-refund는 page.route 스텁): 과목 고르기와 금액표, 요청 바디,
//     서버 거절 안내, 성공 뒤 이용권 교체, 계산할 수 없는 금액(null) 잠금, 진행 중 표시
// [C] 빈 내역과 실패 안내
// [D] 결제사가 취소를 거절해 접수된 환불(2026-12-11): DEV 스텁(ss.refundhold)과 실제 길 스텁. 카드의 "환불 접수"와 안내,
//     운영 계정(ss.refundadmin)의 "처리할 환불" 목록과 주문 번호 복사, 마이 탭 줄의 표시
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

async function newPage({ seed = {}, real = false, routes = null, session = {} } = {}) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 700 },
    deviceScaleFactor: 2,
    timezoneId: "Asia/Seoul", // 처리 기한(영업일)과 날짜 표시는 한국 시간 기준
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.on("pageerror", (e) => {
    fails += 1;
    console.log("PAGEERROR:", e.message);
  });
  await page.route("**/@vite/client", (route) => route.fulfill({ contentType: "application/javascript", body: HMR_STUB }));
  if (routes) await routes(page);
  await page.addInitScript(
    ({ seed, real, session }) => {
      localStorage.setItem("science-app.v1", JSON.stringify(seed));
      if (real) {
        sessionStorage.setItem("ss.payreal", "1");
        sessionStorage.setItem("ss.payFakeUser", "e2e-user");
      }
      for (const [k, v] of Object.entries(session)) sessionStorage.setItem(k, v);
    },
    { seed: { ...SEED, ...seed }, real, session },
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
  check(!(await page.$("#sc-orders .rfd-ops")), "[A] 운영 계정이 아니면 '처리할 환불' 목록이 없다");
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

// ── [D] 결제사가 취소를 거절해 접수된 환불 ──
{
  // DEV 스텁: ss.refundhold면 환불이 접수로 남고, ss.refundadmin이면 운영 계정처럼 "처리할 환불"이 보인다.
  const page = await newPage({
    seed: { premium: true, premiumSubjectIds: ["sci-g1"] },
    session: { "ss.refundhold": "1", "ss.refundadmin": "1" },
  });
  await openOrders(page);
  check(!(await page.$("#sc-orders .rfd-ops")), "[D] 처리할 환불이 없으면 목록을 그리지 않는다");
  await page.click(".rfd-go");
  await page.waitForSelector(".rfd-sheet.open");
  await page.click(".rfd-confirm");
  await page.waitForFunction(() => document.querySelector("#sc-orders .rfd-pill")?.textContent === "환불 접수", { timeout: 6000 });
  const card = await text(page, "#sc-orders .rfd-card");
  check(/중1 과학\s*환불 접수 · 처리 중/.test(card) && card.includes("환불 요청을 받았어요") && card.includes("3영업일"), "[D] 카드: 환불 접수, 과목 상태와 3영업일 안내");
  check(!(await page.$("#sc-orders .rfd-go")) && !card.includes("다른 과목도"), "[D] 환불하기 단추 없음(남은 과목이 없으면 메일 안내도 없다)");
  check((await text(page, "#sc-orders .snack")).includes("환불 요청을 받았어요"), "[D] 스낵: 환불 요청을 받았어요");
  check((await ids(page)).length === 0, "[D] 접수한 과목은 기기에서도 잠긴다");
  await page.waitForSelector("#sc-orders .rfd-ops", { timeout: 6000 });
  const ops = await text(page, "#sc-orders .rfd-ops");
  check(ops.includes("처리할 환불") && ops.includes("1건") && ops.includes("ss_dev_stub") && ops.includes("4,900원"), "[D] 운영: 처리할 환불 1건(주문 번호, 금액)");
  check(ops.includes("취소액 입금") && ops.includes("취소 한도 초과") && /\d+월 \d+일\([일월화수목금토]\)까지 처리/.test(ops), "[D] 운영: 상점관리자 안내, 사유, 처리 기한");
  check((await page.evaluate(() => document.querySelector("#sc-orders .rfd-ops").compareDocumentPosition(document.querySelector("#sc-orders .rfd-card")) & Node.DOCUMENT_POSITION_FOLLOWING)) > 0, "[D] 운영 목록은 맨 위");
  check(!/[—–]|평생|교과서|스틱맨/.test(await text(page, "#sc-orders")), "[D] 화면 문구 규칙(대시, 금지어 0)");
  await page.click("#sc-orders .rfd-op-copy");
  await page.waitForTimeout(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
  check(clip === "ss_dev_stub" && (await text(page, "#sc-orders .snack")).includes("복사했어요"), "[D] 주문 번호 복사");
  await shot(page, "d1-held-ops");
  await page.click("#sc-orders .backbtn");
  await page.waitForTimeout(600);
  const row = await page.evaluate(() => [...document.querySelectorAll("#sc-my .my-row")].find((r) => r.textContent.includes("결제 내역 · 환불"))?.innerText ?? "");
  check(row.includes("처리할 환불 1건"), "[D] 마이 탭 줄에 '처리할 환불 1건'");
  await shot(page, "d2-my-row");
  await page.close();

  // 실제 길 스텁: 서버가 held로 답하는 경우와 운영 목록 요청(action admin)
  const srv = { calls: [], held: false };
  const view = () => ({
    orderId: "ss_e2e", plan: "own", amount: 9800, refundedAmount: 0, status: "paid",
    approvedAt: "2026-12-09T03:00:00.000Z", deadline: "2026-12-16T14:59:59.999Z", method: "카드", receiptUrl: null, busy: false,
    held: srv.held ? { amount: 4900, since: "2026-12-10T12:09:52.000Z" } : null,
    subjects: [
      { id: "sci-g1", name: "중1 과학", state: "refundable" },
      { id: "sci-g2", name: "중2 과학", state: srv.held ? "requested" : "refundable" },
    ],
    refundByCount: srv.held ? [0, 4900] : [0, 4900, 9800],
  });
  const route = (p) =>
    p.route("**/functions/v1/pay-refund", async (r) => {
      const req = r.request();
      const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const body = JSON.parse(req.postData() || "{}");
      srv.calls.push(body);
      const json = (status, b) => r.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(b) });
      if (body.action === "list") return json(200, { ok: true, orders: [view()] });
      if (body.action === "admin")
        return json(200, {
          ok: true,
          items: srv.held
            ? [{ orderId: "ss_e2e", amount: 4900, subjects: ["중2 과학"], approvedAt: "2026-12-09T03:00:00.000Z", since: "2026-12-10T12:09:52.000Z", held: true, code: "EXCEED_CANCEL_LIMIT", message: "취소 한도 금액을 초과 하였습니다.", tries: 2, triedAt: "2026-12-11T01:00:00.000Z", testMode: false }]
            : [],
        });
      srv.held = true;
      return json(200, { ok: true, held: true, amount: 4900, subjects: body.subjectIds, message: "환불 요청을 받았어요.", entitlements: [{ subject_id: "sci-g1", plan: "own", expires_at: null, used_at: null, created_at: "2026-12-09T03:00:00.000Z" }] });
    });
  const p2 = await newPage({ real: true, seed: { premium: true, premiumSubjectIds: ["sci-g1", "sci-g2"] }, routes: route });
  await openOrders(p2);
  check(!srv.calls.some((c) => c.action === "admin"), "[D] 운영 계정이 아니면 운영 목록을 묻지 않는다");
  await p2.click(".rfd-go");
  await p2.waitForSelector(".rfd-sheet.open");
  await p2.click(".rfd-pick[data-subject='sci-g2']");
  await p2.click(".rfd-confirm");
  await p2.waitForFunction(() => document.querySelector("#sc-orders .rfd-pill")?.textContent === "환불 접수", { timeout: 6000 });
  const c2 = await text(p2, "#sc-orders .rfd-card");
  check(/중2 과학\s*환불 접수 · 처리 중/.test(c2) && /중1 과학\s*이용 전/.test(c2) && c2.includes("다른 과목도 환불하려면") && c2.includes("support@stickstep.com"), "[D] 실제 길: 접수 카드, 남은 과목은 메일 안내");
  check(!(await p2.$("#sc-orders .rfd-go")) && JSON.stringify(await ids(p2)) === '["sci-g1"]', "[D] 실제 길: 접수 중엔 환불하기 단추 없음, 서버가 준 이용권으로 교체");
  check((await text(p2, "#sc-orders .snack")).includes("3영업일"), "[D] 실제 길: 스낵에 3영업일");
  check(!(await p2.$(".rfd-sheet.open")), "[D] 실제 길: 접수 뒤 시트 닫힘");
  await p2.waitForTimeout(500); // 시트가 내려가는 움직임이 끝난 뒤 캡처
  await shot(p2, "d3-real-held");
  await p2.close();

  const p3 = await newPage({ real: true, seed: { premium: true, premiumSubjectIds: ["sci-g1"] }, routes: route, session: { "ss.refundadmin": "1" } });
  await openOrders(p3);
  await p3.waitForSelector("#sc-orders .rfd-ops", { timeout: 6000 });
  const o3 = await text(p3, "#sc-orders .rfd-ops");
  check(srv.calls.some((c) => c.action === "admin") && o3.includes("ss_e2e") && o3.includes("중2 과학") && o3.includes("다시 시도 2번"), "[D] 실제 길 운영: action admin 요청과 목록(다시 시도 횟수)");
  check(o3.includes("12월 15일(화)까지 처리"), "[D] 처리 기한: 12월 10일(목) 밤 접수 → 주말 빼고 3영업일 = 12월 15일(화)");
  await p3.waitForTimeout(600); // 화면이 밀려 들어오는 움직임이 끝난 뒤 캡처
  await shot(p3, "d4-real-ops");
  await p3.close();
}

await browser.close();
console.log(`\n${fails === 0 ? "ALL PASS" : "FAILED"} — ${checks - fails}/${checks}`);
process.exit(fails === 0 ? 0 : 1);
