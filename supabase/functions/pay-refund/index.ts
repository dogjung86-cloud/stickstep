// 스틱스텝 결제 3단계: 결제 내역 조회와 환불(2026-12-10, 앱의 "결제 내역 · 환불" 화면이 부른다).
// 환불 정책(public/refund.html)의 "단순 변심 환불"만 여기서 바로 처리한다: 결제일부터 7일 이내이고
// 이용을 시작하지 않은 과목. 그 밖의 환불(미성년자 결제 취소, 회사 귀책, 잘못 결제된 금액)은 지금처럼 메일로 받는다.
//
// POST { action: "list" }                                   → 내 결제 내역과 과목별 환불 가능 여부
// POST { action: "refund", orderId, subjectIds, expectedAmount } → 토스 결제 취소 + 이용권 회수 + 원장 기록
// POST { action: "admin" }                                  → (운영 계정만) 처리할 환불 목록. 열 때마다 결제사 상태를 다시 보고 맞춘다
// GET                                                        → 운영 점검(서버 키 모드만. 키 값은 내보내지 않는다)
//
// 환불 자격은 전부 서버가 본다(클라이언트가 보낸 것은 "어느 주문의 어느 과목"과 화면에 보여 준 금액뿐이다).
// - 본인 주문, status 'paid', 결제일부터 7일(결제일 다음 날부터 세어 7일째 날의 자정, 한국 시간)
// - 그 과목의 이용권이 이 주문에서 나왔고 used_at이 비어 있다(유료 첫 입장 확인에서 "입장할게요"를 누르면 채워진다)
// - 금액: 환불 정책 4절의 "남는 과목을 결제 당시 조건으로 다시 계산한 차액". 균일가(얼리버드, 30일 패스)는 과목당 값 × 과목 수,
//   정가 사다리는 아래 가격표로 다시 계산한다. 가격표가 결제 당시와 맞지 않으면 부분 환불을 자동으로 하지 않는다(메일 안내).
//
// 돈이 한 번만 나가게 하는 장치
// - orders.refund_pending을 "비어 있을 때만" 채우는 조건부 갱신이 잠금이다(한 주문에 환불 하나씩).
// - 이용권은 토스 취소보다 먼저 지운다. 지울 때 조건(used_at is null)을 다시 걸어 "확인과 회수"가 한 번에 일어난다.
//   토스 응답을 못 받았으면 결제 조회로 실제 취소 여부를 보고 맞춘다(settle). 취소되지 않았으면 이용권을 되돌린다.
// - 원장의 환불 누계는 더하지 않고 토스의 남은 금액(balanceAmount)에서 역산한다(같은 일이 두 번 적혀도 값이 같다).
//
// 결제사가 취소를 거절한 환불은 접수해 둔다(2026-12-11. 결제 다음 날 누른 첫 실사용 환불이 토스 취소 한도 초과로 거절됐다)
// - 토스는 가맹점마다 취소 한도를 둔다: 정산 예정 금액 + 그날 승인 금액 − 그날 취소 금액(그날 지급할 금액은 뺀다).
//   매출이 적을 때는 결제한 다음 날부터 수수료를 뗀 정산 예정 금액이 결제 금액보다 작아 전액 취소가 EXCEED_CANCEL_LIMIT로
//   거절된다(결제한 날에는 그날 승인 금액이 더해져서 된다). 거절(4xx)이면 고객의 환불 자격은 이미 확인했으니 실패를 보이지 않고
//   요청을 받아 둔다: 회수한 이용권은 그대로 두고 진행 표시(refund_pending)에 held를 적는다. 고객 화면은 "환불 접수"를 보인다
//   (환불 정책 8절: 확정되면 3영업일 이내에 돌려준다).
// - 마무리: 운영자가 토스 상점관리자에서 그 결제를 취소한다(한도 초과면 "취소액 입금"). 그 뒤 고객의 결제 내역이나 운영 목록이
//   열릴 때 결제 조회로 취소를 확인해 원장에 적는다. 남은 결제 전부를 취소하는 환불이면, 마지막 시도에서 RETRY_GAP이 지났을 때
//   취소를 한 번 더 시도한다(그날 다른 결제가 들어오면 한도가 늘어 저절로 되기도 한다. 일부 취소는 운영자 몫, recheckHeld).
//   접수한 환불은 저절로 되돌리지 않는다.
// 배포: pay-order와 같다(관리 API, verify_jwt=false, 코드에서 JWT 직접 검증). 시크릿은 TOSS_SECRET_KEY 하나를 함께 쓴다.
import { createClient } from "npm:@supabase/supabase-js@2";

// 정가 사다리: supabase/functions/pay-order, app/src/core/purchase.ts와 같은 값(qa/e2e-pay [P]가 대조).
const PLAN_TIERS = [7900, 13900, 18900];
const PER_SUBJECT_FLOOR = 18900 / 3;
const priceRegular = (n: number): number =>
  n <= 0 ? 0 : n <= 3 ? PLAN_TIERS[n - 1] : Math.round(PER_SUBJECT_FLOOR * n);

const SELLABLE: Record<string, string> = {
  "sci-g1": "중1 과학",
  "math-g1": "중1 수학",
  "sci-g2": "중2 과학",
  "math-g2": "중2 수학",
};

const REFUND_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;
const KST = 9 * 60 * 60 * 1000;
const PENDING_TTL = 90 * 1000; // 이 시간이 지난 진행 표시는 끊긴 환불로 보고 토스 조회로 맞춘다
const RETRY_GAP = 15 * 60 * 1000; // 접수해 둔 환불의 취소를 다시 시도하는 최소 간격
const MAIL = "support@stickstep.com";
// 운영 계정: 처리할 환불 목록(action "admin")을 본다. 앱 src/core/auth.ts의 PRIVILEGED_EMAILS와 같은 값(qa/check-pay-refund [8]이 대조).
// 이 목록이 내보내는 것은 주문 번호, 과목, 금액, 날짜, 결제사 거절 코드뿐이다(고객 이메일이나 이름은 싣지 않는다).
const ADMIN_EMAILS = ["sciencegive@gmail.com", "dogjung86@naver.com"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};
const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const tossSecret = (): string => (Deno.env.get("TOSS_SECRET_KEY") ?? "").replace(/﻿/g, "").trim();
const tossMode = (): "live" | "test" | null => {
  const s = tossSecret();
  return s ? (s.startsWith("live_") ? "live" : "test") : null;
};

/** 결제사가 취소를 거절해 접수만 해 둔 환불. */
interface Held {
  since: string; // 접수한 때
  code: string; // 결제사가 마지막으로 돌려준 거절 코드
  message: string;
  tried: string; // 마지막으로 취소를 시도한 때
  tries: number; // 접수한 뒤 다시 시도한 횟수(다시 시도할 때 멱등 키에 쓴다)
}
interface Pending {
  /** 이 진행 표시의 표식(무작위). 토스 멱등 키의 재료이고, 조건부 갱신이 "그 진행 표시일 때만"을 가린다.
   *  2026-12-11 전에 만든 진행 표시에는 없다(그때는 at이 그 일을 했다, pidOf). */
  id?: string;
  ids: string[];
  amount: number;
  at: string; // 잠근 때(진행 표시가 끊겼는지 보는 기준)
  ents: Record<string, unknown>[];
  held?: Held;
}
const pidOf = (p: Pending): string => p.id ?? p.at;
interface OrderRow {
  order_id: string;
  user_id: string;
  plan: string;
  subject_ids: string[];
  amount: number;
  price_kind: string;
  status: string;
  payment_key: string | null;
  method: string | null;
  receipt_url: string | null;
  test_mode: boolean;
  approved_at: string | null;
  refunded_subject_ids: string[] | null;
  refunded_amount: number | null;
  canceled_at: string | null;
  refund_pending: Pending | null;
}
interface EntRow {
  subject_id: string;
  order_id: string | null;
  used_at: string | null;
}
type SubState = "refundable" | "used" | "expired" | "refunded" | "requested" | "manual";

/** 환불 기한: 결제일 다음 날부터 세어 7일째 날이 끝나는 때(한국 시간 자정). 이 시각부터는 기한이 지난 것이다. */
function deadlineOf(approvedIso: string): number {
  const local = Date.parse(approvedIso) + KST;
  return Math.floor(local / DAY) * DAY + (REFUND_DAYS + 1) * DAY - KST;
}

const refundedIds = (o: OrderRow): string[] => o.refunded_subject_ids ?? [];
const paidLeft = (o: OrderRow): number => o.amount - (o.refunded_amount ?? 0);

/** 남아 있는 과목 가운데 k개를 환불할 때 돌려줄 금액. 자동으로 계산할 수 없으면 null(메일 안내). */
function refundFor(o: OrderRow, k: number): number | null {
  const n0 = o.subject_ids.length;
  const remain = o.subject_ids.filter((id) => !refundedIds(o).includes(id)).length;
  const left = paidLeft(o);
  if (k < 1 || k > remain || left <= 0) return null;
  if (k === remain) return left; // 남은 과목을 모두 환불하면 남은 결제 금액 전부
  let amount: number;
  if (o.price_kind === "regular") {
    // 결제 당시의 사다리가 지금 가격표와 같을 때만 다시 계산한다(가격표가 바뀐 뒤의 옛 주문은 사람이 본다).
    if (priceRegular(n0) !== o.amount || priceRegular(remain) !== left) return null;
    amount = left - priceRegular(remain - k);
  } else {
    const unit = o.amount / n0; // 균일가(얼리버드, 30일 패스): 과목당 값은 주문에서 그대로 나온다
    if (!Number.isInteger(unit)) return null;
    amount = unit * k;
  }
  return amount > 0 && amount <= left ? amount : null;
}

function subjectStates(o: OrderRow, ents: Map<string, EntRow>, now: number, mode: "live" | "test" | null) {
  const done = refundedIds(o);
  const pend = o.refund_pending?.ids ?? [];
  const modeOk = !!o.payment_key && mode !== null && o.test_mode === (mode !== "live");
  return o.subject_ids.map((id) => {
    let state: SubState;
    const e = ents.get(id);
    if (o.status === "canceled" || done.includes(id)) state = "refunded";
    else if (pend.includes(id)) state = "requested"; // 환불을 처리하는 중이거나 접수해 둔 과목(이용권은 이미 회수했다)
    else if (!e || e.order_id !== o.order_id) state = "manual"; // 이용권이 이 주문과 이어져 있지 않다(사람이 본다)
    else if (e.used_at) state = "used";
    else if (!o.approved_at || now >= deadlineOf(o.approved_at)) state = "expired";
    else if (!modeOk) state = "manual";
    else state = "refundable";
    return { id, name: SELLABLE[id] ?? id, state };
  });
}

function viewOf(o: OrderRow, ents: Map<string, EntRow>, now: number, mode: "live" | "test" | null) {
  const subjects = subjectStates(o, ents, now, mode);
  const can = subjects.filter((s) => s.state === "refundable").length;
  const refundByCount: (number | null)[] = [0];
  for (let k = 1; k <= can; k++) refundByCount.push(refundFor(o, k));
  const p = o.refund_pending;
  return {
    orderId: o.order_id,
    plan: o.plan,
    amount: o.amount,
    refundedAmount: o.status === "canceled" ? o.amount : (o.refunded_amount ?? 0),
    status: o.status,
    approvedAt: o.approved_at,
    deadline: o.approved_at ? new Date(deadlineOf(o.approved_at) - 1).toISOString() : null, // 기한의 마지막 순간(표시용)
    method: o.method,
    receiptUrl: o.receipt_url,
    busy: !!p && !p.held,
    held: p?.held ? { amount: p.amount, since: p.held.since } : null,
    subjects,
    refundByCount,
  };
}

/** 운영 목록 한 줄. 고객을 알아볼 정보(이메일, 이름)는 싣지 않는다. */
function adminView(o: OrderRow) {
  const p = o.refund_pending as Pending;
  return {
    orderId: o.order_id,
    amount: p.amount,
    subjects: p.ids.map((id) => SELLABLE[id] ?? id),
    approvedAt: o.approved_at,
    since: p.held?.since ?? p.at,
    held: !!p.held,
    code: p.held?.code ?? null,
    message: p.held?.message ?? null,
    tries: p.held?.tries ?? 0,
    triedAt: p.held?.tried ?? p.at,
    testMode: o.test_mode,
  };
}

/** 받침에 맞춘 보조사("중1 과학은", "중1 역사는"). */
function eun(word: string): string {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return `${word}은(는)`;
  return `${word}${c % 28 === 0 ? "는" : "은"}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method === "GET") return json(200, { ok: true, mode: tossMode() ?? "unset" });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: userData } = jwt ? await sb.auth.getUser(jwt) : { data: { user: null } };
  const user = userData?.user;
  if (!user) return json(401, { error: "login_required", message: "로그인이 필요해요." });

  let body: { action?: unknown; orderId?: unknown; subjectIds?: unknown; expectedAmount?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "bad_request", message: "요청 형식이 올바르지 않아요." });
  }

  const mode = tossMode();
  const auth = "Basic " + btoa(`${tossSecret()}:`);
  const RETRY = "잠시 후 다시 시도해 주세요.";

  const loadEnts = async (): Promise<Map<string, EntRow> | null> => {
    const { data, error } = await sb.from("entitlements").select("subject_id, order_id, used_at").eq("user_id", user.id);
    if (error) return null;
    return new Map(((data ?? []) as EntRow[]).map((e) => [e.subject_id, e]));
  };
  const activeEnts = async (): Promise<Record<string, unknown>[]> => {
    const nowIso = new Date().toISOString();
    const { data } = await sb.from("entitlements").select("subject_id, plan, expires_at, used_at, created_at").eq("user_id", user.id);
    return ((data ?? []) as { expires_at: string | null }[]).filter((e) => !e.expires_at || e.expires_at > nowIso);
  };
  const loadOrder = async (orderId: string): Promise<OrderRow | null> => {
    const { data } = await sb.from("orders").select("*").eq("order_id", orderId).maybeSingle();
    const o = data as OrderRow | null;
    return o && o.user_id === user.id ? o : null;
  };
  const restoreEnts = async (rows: Record<string, unknown>[]): Promise<void> => {
    if (rows.length === 0) return;
    await sb.from("entitlements").upsert(rows, { onConflict: "user_id,subject_id", ignoreDuplicates: true });
  };
  /** "이 진행 표시가 아직 그대로일 때만" 거는 조건(그사이 다른 진행 표시로 바뀌었으면 건드리지 않는다). */
  const samePending = (p: Pending): [string, string] => (p.id ? ["refund_pending->>id", p.id] : ["refund_pending->>at", p.at]);
  /** 진행 표시를 비운다(조건부). */
  const clearPending = async (orderId: string, p: Pending): Promise<void> => {
    await sb.from("orders").update({ refund_pending: null }).eq("order_id", orderId).eq(...samePending(p));
  };

  /** 결제사에 남은 결제 금액(취소되지 않은 금액). 조회하지 못하면 null. */
  const tossBalance = async (paymentKey: string | null): Promise<number | null> => {
    if (!paymentKey || !mode) return null;
    try {
      const res = await fetch(`https://api.tosspayments.com/v1/payments/${encodeURIComponent(paymentKey)}`, {
        headers: { Authorization: auth },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return null;
      const pay = (await res.json()) as { balanceAmount?: unknown };
      return typeof pay.balanceAmount === "number" ? pay.balanceAmount : null;
    } catch {
      return null;
    }
  };

  type CancelResult =
    | { kind: "ok"; balance: number }
    | { kind: "refused"; code: string; message: string } // 결제사가 거절했다(4xx): 취소되지 않았다
    | { kind: "lost" }; // 응답을 받지 못했거나 결제사 오류(5xx): 취소됐는지 모른다(결제 조회로 맞춘다)
  /** 토스 결제 취소(부분 취소는 cancelAmount). 멱등 키가 같으면 망에서 두 번 가도 한 번만 처리된다. */
  const tossCancel = async (o: OrderRow, amount: number, key: string): Promise<CancelResult> => {
    try {
      const res = await fetch(
        `https://api.tosspayments.com/v1/payments/${encodeURIComponent(o.payment_key ?? "")}/cancel`,
        {
          method: "POST",
          headers: { Authorization: auth, "Content-Type": "application/json", "Idempotency-Key": key },
          body: JSON.stringify({ cancelReason: "고객 요청(이용 전 환불)", cancelAmount: amount }),
          signal: AbortSignal.timeout(25000),
        },
      );
      const parsed = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok && typeof parsed.balanceAmount === "number") return { kind: "ok", balance: parsed.balanceAmount };
      if (res.status >= 400 && res.status < 500)
        return { kind: "refused", code: String(parsed.code ?? "CANCEL_FAILED"), message: String(parsed.message ?? "") };
      return { kind: "lost" };
    } catch {
      return { kind: "lost" };
    }
  };

  /** 토스 취소가 이루어진 환불을 원장에 적는다. balance = 토스에 남은 결제 금액. 같은 값으로 여러 번 불려도 결과가 같다. */
  const finalize = async (o: OrderRow, p: Pending, balance: number): Promise<boolean> => {
    const done = [...new Set([...refundedIds(o), ...p.ids])];
    const all = o.subject_ids.every((id) => done.includes(id));
    // 혹시 남아 있을 이용권을 한 번 더 지운다(진행 표시만 남기고 끊긴 경우).
    await sb.from("entitlements").delete().eq("user_id", o.user_id).eq("order_id", o.order_id).in("subject_id", p.ids);
    for (let i = 0; i < 3; i++) {
      const { error } = await sb
        .from("orders")
        .update({
          refunded_subject_ids: done,
          refunded_amount: o.amount - balance,
          status: all ? "canceled" : "paid",
          canceled_at: all ? new Date().toISOString() : o.canceled_at,
          refund_pending: null,
        })
        .eq("order_id", o.order_id);
      if (!error) return true;
    }
    return false; // 진행 표시가 남아 있으니 다음 호출이 다시 적는다
  };

  /** 결제사가 거절한 환불을 접수해 둔다(이용권은 회수한 그대로). retried: 접수한 뒤 다시 시도한 결과를 적는 것이면 true.
   *  조건부 갱신이라 그사이 원장에 적혀 진행 표시가 사라졌으면 되살리지 않는다. */
  const hold = async (o: OrderRow, p: Pending, fail: { code: string; message: string }, retried: boolean): Promise<boolean> => {
    const now = new Date().toISOString();
    const held: Held = p.held
      ? { ...p.held, code: fail.code, message: fail.message, tried: now, tries: p.held.tries + (retried ? 1 : 0) }
      : { since: now, code: fail.code, message: fail.message, tried: now, tries: 0 };
    for (let i = 0; i < 3; i++) {
      const { error } = await sb
        .from("orders")
        .update({ refund_pending: { ...p, held }, fail_code: fail.code, fail_message: fail.message })
        .eq("order_id", o.order_id)
        .eq(...samePending(p));
      if (!error) return true;
    }
    return false;
  };

  /** 끊긴 환불 맞추기: 토스 결제를 조회해 취소가 실제로 됐는지 보고 원장에 적거나(됨) 이용권을 되돌린다(안 됨).
   *  "done" 취소됨 · "reverted" 취소 안 됨(되돌림) · "unknown" 판단할 수 없어 그대로 둠. 접수해 둔 환불(held)은 recheckHeld가 맡는다. */
  const settle = async (o: OrderRow): Promise<"done" | "reverted" | "unknown"> => {
    const p = o.refund_pending;
    if (!p || p.held || !o.payment_key || !mode) return "unknown";
    const balance = await tossBalance(o.payment_key);
    if (balance === null) return "unknown";
    if (balance === paidLeft(o) - p.amount) return (await finalize(o, p, balance)) ? "done" : "unknown";
    if (balance === paidLeft(o)) {
      await restoreEnts(p.ents ?? []);
      await clearPending(o.order_id, p);
      return "reverted";
    }
    return "unknown"; // 금액이 어느 쪽과도 맞지 않는다: 건드리지 않고 사람이 본다
  };

  /** 접수해 둔 환불을 다시 본다: 결제사에서 취소됐으면(상점관리자에서 취소했거나 앞선 시도의 응답만 끊긴 경우) 원장에 적는다.
   *  아직이면 마지막 시도에서 RETRY_GAP이 지났을 때만 취소를 한 번 더 시도한다. 되돌리지는 않는다.
   *  "done" 원장에 적음 · "held" 아직 취소되지 않음 · "unknown" 판단할 수 없음. */
  const recheckHeld = async (o: OrderRow): Promise<"done" | "held" | "unknown"> => {
    const p = o.refund_pending;
    if (!p?.held || !o.payment_key || !mode) return "unknown";
    const left = paidLeft(o);
    const balance = await tossBalance(o.payment_key);
    if (balance !== null && balance === left - p.amount) return (await finalize(o, p, balance)) ? "done" : "unknown";
    if (balance !== left) return "unknown"; // 조회가 끊겼거나 금액이 어느 쪽과도 맞지 않는다: 사람이 본다
    // 일부 취소는 저절로 다시 시도하지 않는다: 운영자가 상점관리자에서 같은 결제를 일부 취소하는 순간과 겹치면 두 번 취소될 수
    // 있다(토스는 남은 금액보다 큰 취소만 거절한다). 남은 결제 전부를 취소하는 경우는 겹쳐도 두 번째가 거절되어 한 번만 된다.
    if (p.amount !== left) return "held";
    if (Date.now() - Date.parse(p.held.tried) < RETRY_GAP) return "held";
    // 다시 시도할 때마다 새 멱등 키(앞선 거절이 되풀이되지 않게). 같은 때 두 곳에서 다시 시도해도 키가 같아 한 번만 처리된다.
    const r = await tossCancel(o, p.amount, `${o.order_id}:${pidOf(p)}:r${p.held.tries + 1}`);
    if (r.kind === "ok") return (await finalize(o, p, r.balance)) ? "done" : "unknown";
    await hold(o, p, r.kind === "refused" ? r : { code: p.held.code, message: p.held.message }, true);
    return "held";
  };

  /** 진행 표시가 남은 주문 하나를 맞춘다. 원장이나 이용권이 바뀌었으면 true. */
  const reconcile = async (o: OrderRow): Promise<boolean> => {
    const p = o.refund_pending;
    if (!p) return false;
    if (p.held) return (await recheckHeld(o)) === "done";
    if (Date.now() - Date.parse(p.at) <= PENDING_TTL) return false; // 정상 진행 중인 것은 건드리지 않는다
    return (await settle(o)) !== "unknown";
  };

  // ── 결제 내역 ──
  if (body.action === "list") {
    const fetchMine = () =>
      sb
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .in("status", ["paid", "canceled"])
        .order("created_at", { ascending: false })
        .limit(30);
    const first = await fetchMine();
    if (first.error) return json(500, { error: "server_error", message: RETRY });
    let orders = (first.data ?? []) as OrderRow[];
    // 진행 표시가 남은 주문(끊긴 환불, 접수해 둔 환불)이 있으면 먼저 맞춘다.
    let changed = false;
    for (const o of orders.filter((x) => x.refund_pending)) changed = (await reconcile(o)) || changed;
    if (changed) {
      const again = await fetchMine();
      if (again.error) return json(500, { error: "server_error", message: RETRY });
      orders = (again.data ?? []) as OrderRow[];
    }
    const ents = await loadEnts();
    if (!ents) return json(500, { error: "server_error", message: RETRY });
    const now = Date.now();
    return json(200, { ok: true, orders: orders.map((o) => viewOf(o, ents, now, mode)) });
  }

  // ── 처리할 환불(운영 계정) ──
  if (body.action === "admin") {
    if (!ADMIN_EMAILS.includes((user.email ?? "").trim().toLowerCase()))
      return json(403, { error: "forbidden", message: "운영 계정만 볼 수 있어요." });
    const fetchOpen = () =>
      sb.from("orders").select("*").not("refund_pending", "is", null).order("created_at", { ascending: true }).limit(50);
    const first = await fetchOpen();
    if (first.error) return json(500, { error: "server_error", message: RETRY });
    let rows = (first.data ?? []) as OrderRow[];
    if (rows.length > 0) {
      for (const o of rows) await reconcile(o);
      const again = await fetchOpen(); // 다시 시도한 때와 횟수도 새로 보이게 늘 다시 읽는다
      if (again.error) return json(500, { error: "server_error", message: RETRY });
      rows = (again.data ?? []) as OrderRow[];
    }
    return json(200, { ok: true, items: rows.filter((o) => o.refund_pending).map(adminView) });
  }

  // ── 환불 ──
  if (body.action !== "refund") return json(400, { error: "bad_request", message: "요청 형식이 올바르지 않아요." });
  const orderId = typeof body.orderId === "string" ? body.orderId : "";
  const ids = Array.isArray(body.subjectIds)
    ? [...new Set(body.subjectIds.filter((v): v is string => typeof v === "string"))].sort()
    : [];
  const expected = typeof body.expectedAmount === "number" ? body.expectedAmount : NaN;
  if (!orderId || ids.length < 1 || !Number.isFinite(expected))
    return json(400, { error: "bad_request", message: "환불할 과목을 골라 주세요." });
  if (!mode) return json(503, { error: "pay_not_configured", message: "결제 설정을 점검하고 있어요. " + RETRY });

  let order = await loadOrder(orderId);
  if (!order) return json(404, { error: "order_not_found", message: "결제 내역을 찾지 못했어요." });
  if (order.refund_pending) {
    const p = order.refund_pending;
    if (p.held) {
      if ((await recheckHeld(order)) !== "done")
        return json(409, {
          error: "held",
          message: `이 결제의 환불 요청을 이미 받아 처리하고 있어요. 다른 과목도 환불하려면 ${MAIL}으로 알려 주세요.`,
        });
    } else {
      if (Date.now() - Date.parse(p.at) <= PENDING_TTL)
        return json(409, { error: "busy", message: "이 결제의 환불을 처리하고 있어요. " + RETRY });
      if ((await settle(order)) === "unknown")
        return json(409, { error: "busy", message: `앞선 환불을 확인하고 있어요. 계속되면 ${MAIL}으로 알려 주세요.` });
    }
    order = await loadOrder(orderId);
    if (!order) return json(404, { error: "order_not_found", message: "결제 내역을 찾지 못했어요." });
  }
  if (order.status !== "paid")
    return json(409, { error: "not_refundable", message: "이미 환불했거나 환불할 수 없는 결제예요." });

  const ents = await loadEnts();
  if (!ents) return json(500, { error: "server_error", message: RETRY });
  const states = new Map(subjectStates(order, ents, Date.now(), mode).map((s) => [s.id, s]));
  for (const id of ids) {
    const s = states.get(id);
    if (!s) return json(400, { error: "bad_request", message: "이 결제에 없는 과목이 들어 있어요." });
    if (s.state === "refundable") continue;
    const why =
      s.state === "used"
        ? `${eun(s.name)} 이용을 시작해서 환불할 수 없어요.`
        : s.state === "expired"
          ? "환불할 수 있는 기간(결제 후 7일)이 지났어요."
          : s.state === "refunded"
            ? `${eun(s.name)} 이미 환불했어요.`
            : s.state === "requested"
              ? `${eun(s.name)} 환불 요청을 이미 받았어요.`
              : `이 결제는 여기서 바로 환불할 수 없어요. ${MAIL}으로 알려 주시면 도와드릴게요.`;
    return json(409, { error: `not_refundable_${s.state}`, message: why });
  }
  const amount = refundFor(order, ids.length);
  if (amount === null)
    return json(409, {
      error: "manual_required",
      message: `이 결제는 환불 금액을 자동으로 계산할 수 없어요. ${MAIL}으로 알려 주시면 도와드릴게요.`,
    });
  if (amount !== expected)
    return json(409, { error: "amount_mismatch", message: "환불 금액이 바뀌었어요. 결제 내역을 다시 불러와 주세요." });

  // 1) 잠금: 진행 표시가 비어 있을 때만 채운다(되돌릴 이용권 사본을 함께 적는다).
  const { data: saved, error: savedErr } = await sb
    .from("entitlements")
    .select("*")
    .eq("user_id", user.id)
    .eq("order_id", orderId)
    .in("subject_id", ids);
  if (savedErr || (saved ?? []).length !== ids.length) return json(500, { error: "server_error", message: RETRY });
  const pending: Pending = {
    id: crypto.randomUUID(),
    ids,
    amount,
    at: new Date().toISOString(),
    ents: saved as Record<string, unknown>[],
  };
  const { data: locked } = await sb
    .from("orders")
    .update({ refund_pending: pending })
    .eq("order_id", orderId)
    .eq("status", "paid")
    .is("refund_pending", null)
    .select("order_id");
  if (!locked || locked.length !== 1)
    return json(409, { error: "busy", message: "이 결제의 환불을 처리하고 있어요. " + RETRY });

  // 2) 이용권 회수: "이용 전"을 조건으로 지운다(확인과 회수가 한 번에 일어나, 그사이 입장한 과목은 지워지지 않는다).
  const { data: gone, error: goneErr } = await sb
    .from("entitlements")
    .delete()
    .eq("user_id", user.id)
    .eq("order_id", orderId)
    .in("subject_id", ids)
    .is("used_at", null)
    .select("subject_id");
  if (goneErr || (gone ?? []).length !== ids.length) {
    const goneIds = new Set(((gone ?? []) as { subject_id: string }[]).map((g) => g.subject_id));
    await restoreEnts(pending.ents.filter((e) => goneIds.has(String(e.subject_id))));
    await clearPending(orderId, pending);
    return json(409, {
      error: "not_refundable_used",
      message: "그사이 이용을 시작한 과목이 있어요. 결제 내역을 다시 불러와 주세요.",
    });
  }

  // 3) 토스 결제 취소. 멱등 키 = 주문 번호 + 진행 표시의 표식(같은 요청이 망에서 두 번 가도 한 번만 처리된다).
  const result = await tossCancel(order, amount, `${orderId}:${pidOf(pending)}`);
  if (result.kind === "ok") {
    await finalize(order, pending, result.balance); // 실패해도 진행 표시가 남아 다음 호출이 원장을 맞춘다
  } else {
    // 거절이든 응답 없음이든 실제 상태는 토스가 안다. 조회해서 맞춘다(응답만 끊긴 취소, 상점관리자에서 이미 취소된 결제).
    const left = paidLeft(order);
    const balance = await tossBalance(order.payment_key);
    if (balance !== null && balance === left - amount) {
      await finalize(order, pending, balance);
    } else if (result.kind === "refused") {
      // 결제사가 취소를 거절했다(취소 한도 초과 등). 자격은 위에서 확인했으니 접수해 두고 운영자가 마무리한다.
      // 거절은 "취소되지 않았다"는 확답이라 조회가 끊겼어도 접수해 둔다(다음 확인이 맞춘다).
      if (!(await hold(order, pending, result, false)))
        return json(502, { error: "server_error", message: "환불 요청을 적지 못했어요. 몇 분 뒤 결제 내역을 다시 열어 주세요." });
      return json(200, {
        ok: true,
        held: true,
        amount,
        subjects: ids,
        message: "환불 요청을 받았어요. 3영업일 안에 결제했던 수단으로 돌려 드려요.",
        entitlements: await activeEnts(),
      });
    } else if (balance === left) {
      // 응답을 받지 못했고 취소되지도 않았다: 이용권을 되돌리고 다시 시도하게 한다.
      await restoreEnts(pending.ents);
      await clearPending(orderId, pending);
      await sb.from("orders").update({ fail_code: "CANCEL_NO_RESPONSE", fail_message: "" }).eq("order_id", orderId);
      return json(402, {
        error: "cancel_failed",
        message: `결제 취소가 되지 않았어요. ${RETRY} 계속되면 ${MAIL}으로 알려 주세요.`,
      });
    } else {
      return json(502, {
        error: "toss_unreachable",
        message: "결제사 확인이 늦어지고 있어요. 몇 분 뒤 결제 내역을 다시 열면 결과가 보여요.",
      });
    }
  }

  return json(200, { ok: true, amount, subjects: ids, entitlements: await activeEnts() });
});
