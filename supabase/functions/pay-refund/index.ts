// 스틱스텝 결제 3단계: 결제 내역 조회와 환불(2026-12-10, 앱의 "결제 내역 · 환불" 화면이 부른다).
// 환불 정책(public/refund.html)의 "단순 변심 환불"만 여기서 바로 처리한다: 결제일부터 7일 이내이고
// 이용을 시작하지 않은 과목. 그 밖의 환불(미성년자 결제 취소, 회사 귀책, 잘못 결제된 금액)은 지금처럼 메일로 받는다.
//
// POST { action: "list" }                                   → 내 결제 내역과 과목별 환불 가능 여부
// POST { action: "refund", orderId, subjectIds, expectedAmount } → 토스 결제 취소 + 이용권 회수 + 원장 기록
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
//   토스가 거절하면 지운 이용권을 되돌린다. 토스 응답을 못 받았으면 결제 조회로 실제 취소 여부를 보고 맞춘다(settle).
// - 원장의 환불 누계는 더하지 않고 토스의 남은 금액(balanceAmount)에서 역산한다(같은 일이 두 번 적혀도 값이 같다).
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
const MAIL = "support@stickstep.com";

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

interface Pending {
  ids: string[];
  amount: number;
  at: string;
  ents: Record<string, unknown>[];
}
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
type SubState = "refundable" | "used" | "expired" | "refunded" | "manual";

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
  const modeOk = !!o.payment_key && mode !== null && o.test_mode === (mode !== "live");
  return o.subject_ids.map((id) => {
    let state: SubState;
    const e = ents.get(id);
    if (o.status === "canceled" || done.includes(id)) state = "refunded";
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
    busy: !!o.refund_pending,
    subjects,
    refundByCount,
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
  const loadOrder = async (orderId: string): Promise<OrderRow | null> => {
    const { data } = await sb.from("orders").select("*").eq("order_id", orderId).maybeSingle();
    const o = data as OrderRow | null;
    return o && o.user_id === user.id ? o : null;
  };
  const restoreEnts = async (rows: Record<string, unknown>[]): Promise<void> => {
    if (rows.length === 0) return;
    await sb.from("entitlements").upsert(rows, { onConflict: "user_id,subject_id", ignoreDuplicates: true });
  };
  const clearPending = async (orderId: string): Promise<void> => {
    await sb.from("orders").update({ refund_pending: null }).eq("order_id", orderId);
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
    return false; // 진행 표시가 남아 있으니 다음 호출의 settle이 다시 적는다
  };

  /** 끊긴 환불 맞추기: 토스 결제를 조회해 취소가 실제로 됐는지 보고 원장에 적거나(됨) 이용권을 되돌린다(안 됨).
   *  "done" 취소됨 · "reverted" 취소 안 됨(되돌림) · "unknown" 판단할 수 없어 그대로 둠. */
  const settle = async (o: OrderRow): Promise<"done" | "reverted" | "unknown"> => {
    const p = o.refund_pending;
    if (!p || !o.payment_key || !mode) return "unknown";
    try {
      const res = await fetch(`https://api.tosspayments.com/v1/payments/${encodeURIComponent(o.payment_key)}`, {
        headers: { Authorization: auth },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return "unknown";
      const pay = (await res.json()) as { balanceAmount?: unknown };
      const balance = typeof pay.balanceAmount === "number" ? pay.balanceAmount : NaN;
      if (balance === paidLeft(o) - p.amount) return (await finalize(o, p, balance)) ? "done" : "unknown";
      if (balance === paidLeft(o)) {
        await restoreEnts(p.ents ?? []);
        await clearPending(o.order_id);
        return "reverted";
      }
      return "unknown"; // 금액이 어느 쪽과도 맞지 않는다: 건드리지 않고 사람이 본다
    } catch {
      return "unknown";
    }
  };

  // ── 결제 내역 ──
  if (body.action === "list") {
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .in("status", ["paid", "canceled"])
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) return json(500, { error: "server_error", message: RETRY });
    let orders = (data ?? []) as OrderRow[];
    // 끊긴 환불이 있으면 먼저 맞춘다(정상 진행 중인 것은 건드리지 않는다).
    const stale = orders.filter((o) => o.refund_pending && Date.now() - Date.parse(o.refund_pending.at) > PENDING_TTL);
    if (stale.length > 0) {
      for (const o of stale) await settle(o);
      const again = await Promise.all(orders.map((o) => loadOrder(o.order_id)));
      orders = again.filter((o): o is OrderRow => !!o);
    }
    const ents = await loadEnts();
    if (!ents) return json(500, { error: "server_error", message: RETRY });
    const now = Date.now();
    return json(200, { ok: true, orders: orders.map((o) => viewOf(o, ents, now, mode)) });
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
    if (Date.now() - Date.parse(order.refund_pending.at) <= PENDING_TTL)
      return json(409, { error: "busy", message: "이 결제의 환불을 처리하고 있어요. " + RETRY });
    const r = await settle(order);
    if (r === "unknown")
      return json(409, { error: "busy", message: `앞선 환불을 확인하고 있어요. 계속되면 ${MAIL}으로 알려 주세요.` });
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
  const pending: Pending = { ids, amount, at: new Date().toISOString(), ents: saved as Record<string, unknown>[] };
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
    await clearPending(orderId);
    return json(409, {
      error: "not_refundable_used",
      message: "그사이 이용을 시작한 과목이 있어요. 결제 내역을 다시 불러와 주세요.",
    });
  }

  // 3) 토스 결제 취소(부분 취소는 cancelAmount). 시도마다 다른 멱등 키: 같은 요청이 망에서 두 번 가도 한 번만 처리된다.
  let pay: Record<string, unknown> | null = null;
  let definiteFail: { code: string; message: string } | null = null;
  try {
    const res = await fetch(
      `https://api.tosspayments.com/v1/payments/${encodeURIComponent(order.payment_key ?? "")}/cancel`,
      {
        method: "POST",
        headers: {
          Authorization: auth,
          "Content-Type": "application/json",
          "Idempotency-Key": `${orderId}:${pending.at}`,
        },
        body: JSON.stringify({ cancelReason: "고객 요청(이용 전 환불)", cancelAmount: amount }),
        signal: AbortSignal.timeout(25000),
      },
    );
    const parsed = (await res.json()) as Record<string, unknown>;
    if (res.ok) pay = parsed;
    else if (res.status >= 400 && res.status < 500)
      definiteFail = { code: String(parsed.code ?? "CANCEL_FAILED"), message: String(parsed.message ?? "") };
  } catch {
    /* 응답을 받지 못했다: 아래에서 결제 조회로 맞춘다 */
  }

  if (pay && typeof pay.balanceAmount === "number") {
    await finalize(order, pending, pay.balanceAmount); // 실패해도 진행 표시가 남아 다음 호출이 원장을 맞춘다
  } else {
    // 거절(4xx)이든 응답 없음이든 실제 상태는 토스가 안다. 조회해서 맞춘다.
    const r = await settle({ ...order, refund_pending: pending });
    if (r === "reverted") {
      await sb
        .from("orders")
        .update({ fail_code: definiteFail?.code ?? "CANCEL_NO_RESPONSE", fail_message: definiteFail?.message ?? "" })
        .eq("order_id", orderId);
      return json(402, {
        error: definiteFail?.code ?? "cancel_failed",
        message: `결제 취소가 되지 않았어요${definiteFail?.message ? `(${definiteFail.message})` : ""}. ${RETRY} 계속되면 ${MAIL}으로 알려 주세요.`,
      });
    }
    if (r === "unknown")
      return json(502, {
        error: "toss_unreachable",
        message: "결제사 확인이 늦어지고 있어요. 몇 분 뒤 결제 내역을 다시 열면 결과가 보여요.",
      });
  }

  const nowIso = new Date().toISOString();
  const { data: active } = await sb.from("entitlements").select("subject_id, plan, expires_at, used_at, created_at").eq("user_id", user.id);
  return json(200, {
    ok: true,
    amount,
    subjects: ids,
    entitlements: ((active ?? []) as { expires_at: string | null }[]).filter((e) => !e.expires_at || e.expires_at > nowIso),
  });
});
