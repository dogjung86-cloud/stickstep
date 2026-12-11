// pay-refund·pay-confirm 엣지 함수의 돈 계산과 상태 전이를 서버 없이 돌려 본다(2026-12-10).
// 운영 서버는 라이브 키라 테스트 결제가 막혀 있어서(PAYMENTS.md), 환불 함수는 실서버로 시험할 수 없다.
// 그래서 함수 소스를 그대로 묶어(esbuild) 가짜 DB(메모리)와 가짜 토스(fetch)를 물려 실제 핸들러를 부른다.
// 실행: node qa/check-pay-refund.mjs   (개발 서버가 필요 없다)
import { build } from "esbuild";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = mkdtempSync(join(tmpdir(), "ss-refund-"));

// ── 가짜 DB: 함수가 쓰는 supabase-js 호출 꼴만 흉내 낸다 ──
const fakeSb = `
export const db = { orders: [], entitlements: [] };
export const hooks = { failUpdate: 0 };
const clone = (v) => JSON.parse(JSON.stringify(v));
class Q {
  constructor(t) { this.t = t; this.f = []; this.op = "select"; this.ret = false; this.lim = null; this.ord = null; }
  select() { if (this.op !== "select") this.ret = true; return this; }
  update(p) { this.op = "update"; this.p = p; return this; }
  delete() { this.op = "delete"; return this; }
  upsert(rows, o) { this.op = "upsert"; this.rows = Array.isArray(rows) ? rows : [rows]; this.o = o || {}; return this; }
  insert(rows) { this.op = "insert"; this.rows = Array.isArray(rows) ? rows : [rows]; return this; }
  // "refund_pending->>at"처럼 jsonb 안의 값을 거르는 PostgREST 문법도 흉내 낸다(글자로 비교).
  eq(k, v) { const [a, b] = k.split("->>"); this.f.push((r) => (b === undefined ? r[a] : r[a] == null ? null : String(r[a][b] ?? "")) === v); return this; }
  in(k, vs) { this.f.push((r) => vs.includes(r[k])); return this; }
  is(k, v) { this.f.push((r) => (r[k] ?? null) === v); return this; }
  not(k, op, v) { if (op === "is") this.f.push((r) => (r[k] ?? null) !== v); return this; }
  order(k, o) { this.ord = [k, o?.ascending !== false]; return this; }
  limit(n) { this.lim = n; return this; }
  maybeSingle() { return this.run().then((r) => ({ data: r.data?.[0] ?? null, error: r.error })); }
  then(a, b) { return this.run().then(a, b); }
  async run() {
    const T = db[this.t];
    const hit = () => T.filter((r) => this.f.every((fn) => fn(r)));
    if (this.op === "select") {
      let rows = hit();
      if (this.ord) rows = [...rows].sort((x, y) => (x[this.ord[0]] < y[this.ord[0]] ? -1 : 1) * (this.ord[1] ? 1 : -1));
      if (this.lim) rows = rows.slice(0, this.lim);
      return { data: clone(rows), error: null };
    }
    if (this.op === "update") {
      if (this.t === "orders" && hooks.failUpdate > 0 && "refunded_amount" in this.p) { hooks.failUpdate--; return { data: null, error: { message: "boom" } }; }
      const rows = hit();
      for (const r of rows) Object.assign(r, clone(this.p));
      return { data: this.ret ? clone(rows) : null, error: null };
    }
    if (this.op === "delete") {
      const rows = hit();
      db[this.t] = T.filter((r) => !rows.includes(r));
      return { data: this.ret ? clone(rows) : null, error: null };
    }
    const keys = (this.o.onConflict || "").split(",").filter(Boolean);
    for (const row of this.rows) {
      const old = keys.length ? db[this.t].find((r) => keys.every((k) => r[k] === row[k])) : null;
      if (old) { if (!this.o.ignoreDuplicates) Object.assign(old, clone(row)); }
      else db[this.t].push(clone(row));
    }
    return { data: null, error: null };
  }
}
export function createClient() {
  return {
    // 토큰이 이메일 모양이면 그 이메일을 가진 사용자로 본다(운영 계정 시험용).
    auth: { getUser: async (jwt) => ({ data: { user: jwt ? { id: jwt, email: jwt.includes("@") ? jwt : undefined } : null } }) },
    from: (t) => new Q(t),
  };
}
`;
writeFileSync(join(out, "fake-sb.mjs"), fakeSb);

async function load(fn) {
  const file = join(out, `${fn}.mjs`);
  await build({
    entryPoints: [join(root, "supabase/functions", fn, "index.ts")],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: file,
    logLevel: "silent",
    plugins: [
      {
        name: "fake-sb",
        setup(b) {
          b.onResolve({ filter: /^npm:@supabase\/supabase-js/ }, () => ({ path: "./fake-sb.mjs", external: true }));
        },
      },
    ],
  });
  let handler = null;
  globalThis.Deno = { env: { get: (k) => env[k] }, serve: (h) => (handler = h) };
  await import(pathToFileURL(file).href);
  return handler;
}

const env = { SUPABASE_URL: "x", SUPABASE_SERVICE_ROLE_KEY: "x", TOSS_SECRET_KEY: "live_sk_fake" };
const { db, hooks } = await import(pathToFileURL(join(out, "fake-sb.mjs")).href);

// ── 가짜 토스 ──
// 실제 토스처럼 ① 같은 멱등 키의 요청에는 처음 응답을 그대로 돌려주고 ② 남은 금액보다 큰 취소는 거절한다.
// cancel 모드: ok · reject(403 취소 불가) · limit(400 취소 한도 초과, 2026-12-11 운영에서 실제로 받은 응답) ·
// lost(취소는 됐는데 응답이 끊김) · down(닿지도 못함)
const toss = { balance: {}, calls: [], cancel: "ok", get: "ok", idem: {} };
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  const m = u.match(/\/v1\/payments\/([^/]+)(\/cancel)?$/);
  if (u.endsWith("/v1/payments/confirm")) {
    toss.calls.push({ kind: "confirm" });
    return new Response(JSON.stringify({ code: "ALREADY_PROCESSED_PAYMENT", message: "이미 처리된 결제" }), { status: 400 });
  }
  if (!m) throw new Error("unexpected fetch " + u);
  const key = decodeURIComponent(m[1]);
  if (m[2]) {
    const body = JSON.parse(init.body);
    const idk = init.headers?.["Idempotency-Key"];
    toss.calls.push({ kind: "cancel", key, amount: body.cancelAmount, idk });
    if (toss.cancel === "down") throw new Error("network"); // 닿지도 못함(멱등 기록도 없다)
    const seen = idk && toss.idem[idk];
    if (seen) return new Response(JSON.stringify(seen.body), { status: seen.status });
    const answer = (status, b) => {
      if (idk) toss.idem[idk] = { status, body: b };
      return new Response(JSON.stringify(b), { status });
    };
    if (toss.cancel === "reject") return answer(403, { code: "NOT_CANCELABLE_PAYMENT", message: "취소할 수 없는 결제" });
    if (toss.cancel === "limit") return answer(400, { code: "EXCEED_CANCEL_LIMIT", message: "취소 한도 금액을 초과 하였습니다." });
    if (body.cancelAmount > toss.balance[key]) return answer(400, { code: "NOT_CANCELABLE_AMOUNT", message: "취소할 수 없는 금액" });
    toss.balance[key] -= body.cancelAmount;
    const res = answer(200, { status: toss.balance[key] === 0 ? "CANCELED" : "PARTIAL_CANCELED", balanceAmount: toss.balance[key] });
    if (toss.cancel === "lost") throw new Error("network"); // 취소는 됐는데 응답이 끊김
    return res;
  }
  toss.calls.push({ kind: "get", key });
  if (toss.get === "down") throw new Error("network");
  return new Response(JSON.stringify({ balanceAmount: toss.balance[key] }), { status: 200 });
};

let fails = 0;
let n = 0;
const check = (ok, label, extra = "") => {
  n++;
  if (!ok) fails++;
  console.log(`${ok ? "  ok " : "FAIL "} ${label}${ok ? "" : "  " + extra}`);
};

let NOW = Date.parse("2026-12-10T03:00:00Z"); // 12월 10일 낮 12시(한국 시간)
// 함수 코드의 시계를 통째로 NOW에 묶는다: Date.now()와 인자 없는 new Date() 둘 다(함수가 진행 표시 시각을 new Date()로 적는다).
// 예전에는 Date.now만 바꿔서, 검사를 돌리는 실제 시각에 따라 "끊긴 환불" 검사가 붙었다 떨어졌다 했다(2026-12-11).
const RealDate = Date;
class FakeDate extends RealDate {
  constructor(...a) {
    if (a.length === 0) super(NOW);
    else super(...a);
  }
  static now() {
    return NOW;
  }
}
globalThis.Date = FakeDate;
const kst = (s) => Date.parse(s + "+09:00");

function seed({ id = "ss_a", user = "u1", subjects = ["sci-g1", "sci-g2"], amount = 9800, kind = "earlybird", approved = "2026-12-08T10:00:00", used = [], test = false }) {
  const approvedIso = new Date(kst(approved)).toISOString();
  db.orders.push({
    order_id: id, user_id: user, plan: "own", subject_ids: subjects, amount, price_kind: kind, status: "paid",
    payment_key: "pk_" + id, method: "카드", receipt_url: "https://r/" + id, test_mode: test, approved_at: approvedIso,
    refunded_subject_ids: [], refunded_amount: 0, canceled_at: null, refund_pending: null, created_at: approvedIso,
  });
  for (const s of subjects)
    db.entitlements.push({ user_id: user, subject_id: s, plan: "own", expires_at: null, order_id: id, used_at: used.includes(s) ? approvedIso : null, created_at: approvedIso });
  toss.balance["pk_" + id] = amount;
}
function reset() {
  db.orders.length = 0;
  db.entitlements.length = 0;
  toss.calls.length = 0;
  toss.cancel = "ok";
  toss.get = "ok";
  toss.idem = {};
  hooks.failUpdate = 0;
  NOW = Date.parse("2026-12-10T03:00:00Z");
}
const order = (id = "ss_a") => db.orders.find((o) => o.order_id === id);
const entIds = (user = "u1") => db.entitlements.filter((e) => e.user_id === user).map((e) => e.subject_id).sort().join(",");
const cancels = () => toss.calls.filter((c) => c.kind === "cancel");

const refund = await load("pay-refund");
const call = async (handler, body, user = "u1") => {
  const res = await handler(new Request("http://x/", { method: "POST", headers: user ? { Authorization: `Bearer ${user}` } : {}, body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};

console.log("[1] 목록과 과목별 상태");
reset();
seed({ used: ["sci-g2"] });
let r = await call(refund, { action: "list" });
let v = r.body.orders?.[0];
check(r.status === 200 && r.body.orders.length === 1, "내 주문 1건");
check(v.subjects[0].state === "refundable" && v.subjects[1].state === "used", "이용 전 = 환불 가능, 이용 시작 = 불가", JSON.stringify(v.subjects));
check(JSON.stringify(v.refundByCount) === "[0,4900]", "환불 금액표 [0, 4900]", JSON.stringify(v.refundByCount));
check(new Date(v.deadline).getTime() === kst("2026-12-16T00:00:00") - 1, "기한 = 결제일 다음 날부터 7일째 날의 끝(12월 15일)", v.deadline);
check((await call(refund, { action: "list" }, null)).status === 401, "로그인 없으면 401");
check((await call(refund, { action: "list" }, "u2")).body.orders.length === 0, "남의 주문은 보이지 않는다");

console.log("[2] 균일가 부분 환불 → 나머지 환불");
reset();
seed({});
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 200 && r.body.amount === 4900, "한 과목 환불 4,900원", JSON.stringify(r));
check(cancels().length === 1 && cancels()[0].amount === 4900, "토스 부분 취소 4,900원 한 번");
check(entIds() === "sci-g1", "환불한 과목의 이용권만 회수");
check(order().status === "paid" && order().refunded_amount === 4900 && order().refunded_subject_ids.join() === "sci-g2" && order().refund_pending === null, "원장: 일부 환불, 진행 표시 비움");
check(r.body.entitlements.length === 1 && r.body.entitlements[0].subject_id === "sci-g1", "응답에 남은 이용권");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 409 && cancels().length === 1, "같은 과목을 다시 환불하면 거절, 토스 호출 없음", JSON.stringify(r));
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 200 && order().status === "canceled" && order().refunded_amount === 9800 && !!order().canceled_at, "남은 과목 환불 → 주문 전체 환불");
check(entIds() === "" && toss.balance.pk_ss_a === 0, "이용권 0, 토스 잔액 0");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 409, "환불 끝난 주문은 거절");

console.log("[3] 거절되는 경우(토스를 부르지 않는다)");
reset();
seed({ used: ["sci-g1"] });
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 409 && r.body.error === "not_refundable_used", "이용을 시작한 과목", JSON.stringify(r.body));
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1", "sci-g2"], expectedAmount: 9800 });
check(r.status === 409, "이용한 과목이 섞인 묶음");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 9800 });
check(r.status === 409 && r.body.error === "amount_mismatch", "화면 금액과 서버 금액이 다름");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["math-g1"], expectedAmount: 4900 });
check(r.status === 400, "주문에 없는 과목");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 }, "u2");
check(r.status === 404, "남의 주문");
NOW = kst("2026-12-15T23:59:00");
check((await call(refund, { action: "list" })).body.orders[0].subjects[1].state === "refundable", "7일째 날 23시 59분은 아직 환불 가능");
NOW = kst("2026-12-16T00:00:00");
check((await call(refund, { action: "list" })).body.orders[0].subjects[1].state === "expired", "8일째 날 0시부터 기간 지남");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 409 && r.body.error === "not_refundable_expired", "기간이 지난 환불");
check(cancels().length === 0 && entIds() === "sci-g1,sci-g2", "토스 호출 0, 이용권 그대로");
reset();
seed({ test: true });
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 409 && cancels().length === 0, "테스트 결제 주문은 라이브 키로 취소하지 않는다(메일 안내)");

console.log("[4] 정가 사다리: 남는 과목을 다시 계산한 차액");
reset();
seed({ subjects: ["sci-g1", "sci-g2", "math-g1"], amount: 18900, kind: "regular", used: ["sci-g1"] });
v = (await call(refund, { action: "list" })).body.orders[0];
check(JSON.stringify(v.refundByCount) === "[0,5000,11000]", "금액표 [0, 5000, 11000](세 과목 값에서 두 과목 값, 한 과목 값을 뺀 차액)", JSON.stringify(v.refundByCount));
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2", "math-g1"], expectedAmount: 11000 });
check(r.status === 200 && order().refunded_amount === 11000 && toss.balance.pk_ss_a === 7900, "두 과목 환불 11,000원, 남은 결제 = 한 과목 정가");
reset();
seed({ subjects: ["sci-g1", "sci-g2"], amount: 13900, kind: "regular" });
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 6000 });
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 7900 });
check(r.status === 200 && order().refunded_amount === 13900 && order().status === "canceled", "하나씩 두 번 환불해도 합계 = 결제 금액");
reset();
seed({ subjects: ["sci-g1", "sci-g2"], amount: 24900, kind: "regular" }); // 옛 가격표로 결제한 주문
v = (await call(refund, { action: "list" })).body.orders[0];
check(JSON.stringify(v.refundByCount) === "[0,null,24900]", "가격표가 바뀐 옛 주문: 부분 환불은 자동 계산 안 함, 전부 환불은 가능", JSON.stringify(v.refundByCount));

console.log("[5] 토스가 거절하거나 응답이 끊긴 경우");
reset();
seed({});
toss.cancel = "reject";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 200 && r.body.held === true, "토스 거절(4xx) → 실패를 보이지 않고 접수(200 held, 2026-12-11부터)", JSON.stringify(r));
check(entIds() === "sci-g1" && order().refund_pending?.held?.code === "NOT_CANCELABLE_PAYMENT" && order().refunded_amount === 0, "이용권은 회수한 채, 접수 표시와 거절 코드, 원장 그대로");
check(r.body.entitlements.length === 1 && r.body.entitlements[0].subject_id === "sci-g1", "응답의 남은 이용권에 접수한 과목이 없다");
reset();
seed({});
toss.cancel = "lost";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 200 && order().refunded_amount === 4900 && entIds() === "sci-g1", "취소는 됐는데 응답이 끊김 → 결제 조회로 확인해 원장에 적는다", JSON.stringify(r));
reset();
seed({});
toss.cancel = "down";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 402 && entIds() === "sci-g1,sci-g2" && order().refund_pending === null, "토스에 닿지 못함 → 조회로 미취소 확인, 이용권 되돌림", JSON.stringify(r));
reset();
seed({});
toss.cancel = "lost";
toss.get = "down";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 502 && !!order().refund_pending, "취소 응답도 조회도 끊김 → 502, 진행 표시 남김");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 409 && r.body.error === "busy" && cancels().length === 1, "진행 중인 주문에 또 환불 → 거절(토스 추가 호출 없음)");
toss.get = "ok";
NOW += 2 * 60 * 1000;
v = (await call(refund, { action: "list" })).body.orders[0];
check(order().refund_pending === null && order().refunded_amount === 4900 && v.subjects[1].state === "refunded" && !v.busy, "2분 뒤 목록을 열면 끊긴 환불을 맞춘다(취소됨으로 확정)", JSON.stringify(v.subjects));
check(entIds() === "sci-g1" && toss.balance.pk_ss_a === 4900, "이용권과 토스 잔액이 원장과 같다");
reset();
seed({});
hooks.failUpdate = 3; // 토스 취소 뒤 원장 기록이 세 번 다 실패
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 200 && !!order().refund_pending && order().refunded_amount === 0, "원장 기록 실패: 돈은 나갔고 진행 표시가 남는다");
NOW += 2 * 60 * 1000;
await call(refund, { action: "list" });
check(order().refund_pending === null && order().refunded_amount === 4900 && cancels().length === 1, "다음 목록 조회가 원장을 맞춘다(토스 취소는 한 번뿐)");

console.log("[6] 동시에 두 번 누른 경우");
reset();
seed({ subjects: ["sci-g1", "sci-g2", "math-g1"], amount: 14700 });
const both = await Promise.all([
  call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 }),
  call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1", "sci-g2"], expectedAmount: 9800 }),
]);
const okN = both.filter((b) => b.status === 200).length;
check(okN === 1 && cancels().length === 1, "겹치는 두 요청 가운데 하나만 처리", both.map((b) => b.status).join());
check(order().amount - order().refunded_amount === toss.balance.pk_ss_a && order().refund_pending === null, "원장과 토스 잔액 일치");
check(db.entitlements.length === 3 - order().refunded_subject_ids.length, "남은 이용권 수 = 환불하지 않은 과목 수");

console.log("[7] pay-confirm: 환불한 과목을 다시 지급하지 않는다");
const confirm = await load("pay-confirm");
reset();
seed({});
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
r = await call(confirm, { paymentKey: "pk_ss_a", orderId: "ss_a", amount: 9800 });
check(r.status === 200 && entIds() === "sci-g1" && r.body.subjects.join() === "sci-g1", "일부 환불 뒤 승인 재호출: 환불한 과목은 지급하지 않는다", JSON.stringify(r.body));
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
r = await call(confirm, { paymentKey: "pk_ss_a", orderId: "ss_a", amount: 9800 });
check(r.status === 409 && entIds() === "" && order().status === "canceled", "전부 환불한 주문의 승인 재호출: 거절, 이용권 0", JSON.stringify(r));
check(!toss.calls.some((c) => c.kind === "confirm"), "토스 승인 API를 부르지 않는다");

console.log("[8] 결제사가 취소를 거절한 환불은 접수해 두고 운영자가 마무리한다(취소 한도 초과, 2026-12-11)");
const RETRY_GAP = 15 * 60 * 1000;
// 운영에서 실제로 막힌 건과 같은 꼴: 한 과목 4,900원, 결제 다음 날 밤에 환불.
reset();
NOW = kst("2026-12-10T21:09:00");
seed({ subjects: ["sci-g1"], amount: 4900, approved: "2026-12-09T20:45:00" });
toss.cancel = "limit";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 200 && r.body.ok === true && r.body.held === true && r.body.amount === 4900, "한도 초과 → 200 접수(held)", JSON.stringify(r.body));
check(/3영업일/.test(r.body.message ?? ""), "접수 안내에 3영업일", r.body.message);
check(entIds() === "" && order().status === "paid" && order().refunded_amount === 0 && toss.balance.pk_ss_a === 4900, "이용권 회수, 원장과 토스 잔액은 그대로");
const held0 = order().refund_pending?.held;
check(held0?.code === "EXCEED_CANCEL_LIMIT" && held0?.tries === 0 && order().fail_code === "EXCEED_CANCEL_LIMIT", "접수 표시: 거절 코드, 시도 0번", JSON.stringify(order().refund_pending));
v = (await call(refund, { action: "list" })).body.orders[0];
check(v.subjects[0].state === "requested" && !v.busy && v.held?.amount === 4900 && v.held?.since === held0?.since, "목록: 과목은 '환불 접수', 카드에 접수 금액", JSON.stringify(v));
check(cancels().length === 1, "곧바로 다시 열면 취소를 다시 시도하지 않는다(간격 15분)");
NOW += 5 * 60 * 1000; // 진행 표시 TTL(90초)을 훌쩍 넘겨도 되돌리지 않는다
await call(refund, { action: "list" });
check(entIds() === "" && !!order().refund_pending?.held && cancels().length === 1, "5분 뒤: 이용권을 되돌리지 않고, 아직 다시 시도하지 않는다");
NOW += RETRY_GAP;
await call(refund, { action: "list" });
check(cancels().length === 2 && cancels()[1].idk.endsWith(":r1") && order().refund_pending?.held?.tries === 1, "간격이 지나면 새 멱등 키로 한 번 더 시도(여전히 한도 초과면 접수 유지)", JSON.stringify(cancels()));
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 409 && cancels().length === 2, "접수한 주문에 또 환불을 누르면 409, 토스 호출 없음", JSON.stringify(r.body));
const confirmHeld = await call(confirm, { paymentKey: "pk_ss_a", orderId: "ss_a", amount: 4900 });
check(confirmHeld.status === 200 && entIds() === "" && confirmHeld.body.subjects.length === 0, "결제 성공 주소를 다시 열어도 접수한 과목을 다시 지급하지 않는다", JSON.stringify(confirmHeld.body));
// 운영자가 상점관리자에서 취소한다(취소액 입금). 다음에 목록이 열리면 결제 조회로 확인해 원장에 적는다.
toss.balance.pk_ss_a -= 4900;
v = (await call(refund, { action: "list" })).body.orders[0];
check(order().status === "canceled" && order().refunded_amount === 4900 && !!order().canceled_at && order().refund_pending === null, "상점관리자 취소 뒤 목록을 열면 원장에 환불 완료", JSON.stringify(order()));
check(v.subjects[0].state === "refunded" && !v.held && cancels().length === 2, "목록: 환불 완료, 토스 취소 API는 더 부르지 않음");

// 남은 결제 전부를 취소하는 환불은 간격이 지나면 다시 시도하고, 그사이 한도가 늘었으면(그날 다른 결제) 저절로 끝난다.
reset();
seed({ subjects: ["sci-g1"], amount: 4900 });
toss.cancel = "limit";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.body.held === true && entIds() === "", "한 과목 주문 접수");
toss.cancel = "ok";
NOW += RETRY_GAP + 1000;
v = (await call(refund, { action: "list" })).body.orders[0];
check(cancels().length === 2 && order().status === "canceled" && order().refunded_amount === 4900 && order().refund_pending === null && toss.balance.pk_ss_a === 0, "다시 시도에서 취소되면 원장에 환불 완료", JSON.stringify(order()));
check(v.subjects[0].state === "refunded" && !v.held, "목록: 환불 완료");

// 두 과목 가운데 하나만 접수한 경우(일부 취소): 저절로 다시 시도하지 않고 운영자가 상점관리자에서 마무리한다.
// 운영자의 일부 취소와 자동 시도가 겹치면 두 번 취소될 수 있어서다(토스는 남은 금액보다 큰 취소만 거절한다).
reset();
seed({});
toss.cancel = "limit";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.body.held === true && entIds() === "sci-g1", "두 과목 중 하나 접수");
v = (await call(refund, { action: "list" })).body.orders[0];
check(v.subjects[0].state === "refundable" && v.subjects[1].state === "requested" && v.held?.amount === 4900, "나머지 과목은 그대로 환불 가능으로 보인다", JSON.stringify(v.subjects));
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 409 && r.body.error === "held" && /support@stickstep\.com/.test(r.body.message) && entIds() === "sci-g1", "접수 중에는 같은 결제의 다른 과목을 받지 않고 메일로 안내(이용권 그대로)", JSON.stringify(r.body));
toss.cancel = "ok";
NOW += 3 * RETRY_GAP;
await call(refund, { action: "list" });
check(cancels().length === 1 && !!order().refund_pending?.held && toss.balance.pk_ss_a === 9800, "일부 취소는 간격이 지나도 저절로 다시 시도하지 않는다", JSON.stringify(cancels()));
toss.balance.pk_ss_a -= 4900; // 운영자가 상점관리자에서 4,900원 일부 취소
v = (await call(refund, { action: "list" })).body.orders[0];
check(order().refunded_amount === 4900 && order().refunded_subject_ids.join() === "sci-g2" && order().refund_pending === null && order().status === "paid", "상점관리자 일부 취소 뒤 원장에 일부 환불", JSON.stringify(order()));
check(v.subjects[1].state === "refunded" && v.subjects[0].state === "refundable" && cancels().length === 1, "목록: 한 과목 환불 완료, 다른 과목은 다시 환불 가능");
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
check(r.status === 200 && !r.body.held && order().status === "canceled" && toss.balance.pk_ss_a === 0, "이어서 나머지 과목 환불은 평소대로 바로 된다", JSON.stringify(r.body));

// 거절은 "취소되지 않았다"는 확답이라 결제 조회가 끊겨도 접수한다.
reset();
seed({});
toss.cancel = "limit";
toss.get = "down";
r = await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 });
check(r.status === 200 && r.body.held === true && entIds() === "sci-g1", "거절 + 조회 끊김 → 접수", JSON.stringify(r.body));
NOW += RETRY_GAP + 1000;
await call(refund, { action: "list" });
check(cancels().length === 1 && !!order().refund_pending?.held, "조회가 끊긴 동안은 다시 시도하지 않는다(판단할 수 없어 그대로 둔다)");
toss.get = "ok";

// 다시 시도의 응답이 끊겼는데 실제로는 취소된 경우: 다음 조회가 원장에 적는다(취소는 한 번뿐).
reset();
seed({ subjects: ["sci-g1"], amount: 4900 });
toss.cancel = "limit";
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
toss.cancel = "lost";
NOW += RETRY_GAP + 1000;
await call(refund, { action: "list" });
check(toss.balance.pk_ss_a === 0 && !!order().refund_pending?.held, "다시 시도가 실제로는 취소됨(응답만 끊김, 아직 접수 표시)");
v = (await call(refund, { action: "list" })).body.orders[0];
check(order().refunded_amount === 4900 && order().status === "canceled" && order().refund_pending === null && v.subjects[0].state === "refunded", "다음 조회가 결제 조회로 확인해 원장에 적는다", JSON.stringify(order()));
check(cancels().length === 2, "취소 요청은 두 번(처음 거절 + 다시 시도 한 번)뿐");

// 남은 결제 전부를 다시 시도하는 순간 운영자도 상점관리자에서 취소한 경우: 두 번째 취소는 잔액보다 커서 거절되고, 돈은 한 번만 나간다.
reset();
seed({ subjects: ["sci-g1"], amount: 4900 });
toss.cancel = "limit";
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g1"], expectedAmount: 4900 });
toss.cancel = "ok";
toss.balance.pk_ss_a -= 4900; // 운영자 취소가 먼저 닿았다
NOW += RETRY_GAP + 1000;
await call(refund, { action: "list" });
check(toss.balance.pk_ss_a === 0 && order().status === "canceled" && order().refunded_amount === 4900 && cancels().length === 1, "운영자 취소가 먼저면 조회로 확인해 원장에 적고 다시 시도하지 않는다", JSON.stringify(cancels()));

console.log("[9] 처리할 환불 목록(운영 계정만)");
reset();
seed({ id: "ss_a", user: "u1" });
seed({ id: "ss_b", user: "u2", subjects: ["sci-g1"], amount: 4900 });
toss.cancel = "limit";
await call(refund, { action: "refund", orderId: "ss_a", subjectIds: ["sci-g2"], expectedAmount: 4900 }, "u1");
await call(refund, { action: "refund", orderId: "ss_b", subjectIds: ["sci-g1"], expectedAmount: 4900 }, "u2");
r = await call(refund, { action: "admin" }, "u1");
check(r.status === 403, "일반 계정은 403", JSON.stringify(r));
r = await call(refund, { action: "admin" }, "someone@example.com");
check(r.status === 403, "운영 목록에 없는 이메일도 403");
r = await call(refund, { action: "admin" }, "dogjung86@naver.com");
const items = r.body.items ?? [];
check(r.status === 200 && items.length === 2, "운영 계정: 접수한 환불 2건(다른 사용자 것까지)", JSON.stringify(r.body));
const ia = items.find((i) => i.orderId === "ss_a");
check(ia?.amount === 4900 && ia?.subjects.join() === "중2 과학" && ia?.held === true && ia?.code === "EXCEED_CANCEL_LIMIT", "한 줄: 주문 번호, 금액, 과목 이름, 거절 코드", JSON.stringify(ia));
check(!JSON.stringify(items).includes("u1") && !JSON.stringify(items).includes("u2") && !("user_id" in (ia ?? {})), "고객을 알아볼 값(사용자 id, 이메일)은 싣지 않는다");
r = await call(refund, { action: "admin" }, " SCIENCEGIVE@gmail.com ");
check(r.status === 200, "이메일 대소문자와 공백은 가리지 않는다");
toss.balance.pk_ss_b -= 4900; // 운영자가 ss_b를 상점관리자에서 취소
r = await call(refund, { action: "admin" }, "dogjung86@naver.com");
check(r.body.items.length === 1 && r.body.items[0].orderId === "ss_a", "취소한 건은 운영 목록을 열 때 원장에 적고 목록에서 빠진다", JSON.stringify(r.body.items));
check(order("ss_b").status === "canceled" && order("ss_b").refunded_amount === 4900, "ss_b 원장: 환불 완료");
NOW += 2 * 60 * 1000;
order("ss_a").refund_pending.held = undefined; // 접수가 아닌 끊긴 진행 표시(결제사 응답 확인 중)도 목록에 보인다
order("ss_a").refund_pending.at = new Date(NOW - 10 * 60 * 1000).toISOString();
toss.get = "down";
r = await call(refund, { action: "admin" }, "dogjung86@naver.com");
check(r.body.items.length === 1 && r.body.items[0].held === false, "판단할 수 없는 진행 표시도 held=false로 보인다", JSON.stringify(r.body.items));
toss.get = "ok";

console.log("[10] 가격표와 운영 계정 동기");
const { readFileSync } = await import("node:fs");
const tiers = (f) => (readFileSync(join(root, "supabase/functions", f, "index.ts"), "utf8").match(/const PLAN_TIERS = \[([^\]]+)\]/) ?? [])[1]?.replace(/\s/g, "");
check(!!tiers("pay-refund") && tiers("pay-refund") === tiers("pay-order"), "PLAN_TIERS 일치", `${tiers("pay-refund")} / ${tiers("pay-order")}`);
const emails = (src, re) => [...((src.match(re) ?? [])[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort().join();
const adminFn = emails(readFileSync(join(root, "supabase/functions/pay-refund/index.ts"), "utf8"), /const ADMIN_EMAILS = \[([^\]]+)\]/);
const adminApp = emails(readFileSync(join(root, "src/core/auth.ts"), "utf8"), /const PRIVILEGED_EMAILS = new Set\(\[([^\]]+)\]\)/);
check(!!adminFn && adminFn === adminApp, "pay-refund ADMIN_EMAILS = 앱 PRIVILEGED_EMAILS", `${adminFn} / ${adminApp}`);

globalThis.Date = RealDate;
console.log(`\n${n - fails}/${n} 통과`);
process.exit(fails ? 1 : 0);
