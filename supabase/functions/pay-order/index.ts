// 스틱스텝 결제 1단계 — 주문 생성. "가격은 서버가 결정한다"(core/purchase.ts 헤더의 예약 설계).
// 클라이언트가 보낸 {plan, subjectIds, amount}를 검증해 orders(pending) 행을 만들고
// 토스 결제창에 넘길 {orderId, amount, orderName}을 돌려준다.
// - 금액은 서버 가격표로 재계산 — 클라이언트 표시가와 다르면 주문을 거부한다(조작·스테일 차단).
// - 소장은 "지금 판매 중인 가격"만 통과한다: 정가 사다리는 늘, 초얼리버드 균일가는 EARLY_BIRD_OPEN일 때만.
//   (2026-12-03 전에는 얼리버드 가격을 늘 받았다. 할인 폭이 커져 끝난 뒤에는 서버가 거절하게 했다.)
//   (가격표 자체를 바꿀 때는 이 파일도 함께 — qa/check-pay.mjs가 두 파일의 일치를 기계 검증.)
// - 배포: Supabase 엣지 함수(관리 API), verify_jwt=false(CORS preflight 통과) + 코드에서 JWT 직접 검증.
// - 키 짝 가드(2026-11-10 라이브 전환): 클라이언트 키 모드(clientMode: live/test)와 서버 시크릿 모드가
//   다르면 결제창을 열기 전에 503으로 막는다. GET은 운영 점검용으로 서버 모드·판매 상태만 돌려준다(키 값은 비공개).
// - 판매 스위치(2026-11-10): SALES_OPEN false면 모든 주문을 403(sales_closed), 판매 과목은 ON_SALE(과학 2종)만.
import { createClient } from "npm:@supabase/supabase-js@2";

// ── 가격표 — app/src/core/purchase.ts와 반드시 동기(qa/check-pay.mjs) ──
const PLAN_TIERS = [12900, 21900, 29700]; // 소장 1/2/3과목 정가(2026-12-03 사용자 확정. 그전 14900/24900/33900)
const PER_SUBJECT_FLOOR = 29700 / 3; // 4과목째부터 과목당 9,900원 고정
const PASS30_PRICE = 4900; // 30일 시험 대비 패스(과목당 균일)
const EARLY_BIRD_PER = 4900; // 초얼리버드 소장 균일가(2026-12-03 사용자 확정. 그전 9900)
// 초얼리버드 가격으로 만든 주문을 받는가. app/src/core/purchase.ts EARLY_BIRD.active와 같은 값(qa/e2e-pay [P]).
// 할인을 끝낼 때 false로 바꿔 다시 배포해야, 끝난 할인가로 꾸민 주문이 거절된다.
const EARLY_BIRD_OPEN = true;
// 30일 패스를 파는가. app/src/core/purchase.ts PASS30_OPEN과 같은 값(qa/e2e-pay [P]).
// 2026-12-03 사용자 확정: 패스는 시험 기간에 연다. 닫혀 있는 동안 패스 주문은 403(not_on_sale).
const PASS30_OPEN = false;
const SELLABLE: Record<string, string> = {
  "sci-g1": "중1 과학",
  "math-g1": "중1 수학",
  "sci-g2": "중2 과학",
  "math-g2": "중2 수학",
};

// 판매 스위치와 판매 과목(2026-11-10 사용자 확정): 카드 결제 승인은 끝났지만 판매 개시는 아직이다.
// SALES_OPEN은 app/src/core/purchase.ts의 같은 이름 상수와 반드시 같은 값(qa/e2e-pay [P]가 대조).
// 판매 과목은 우선 과학 2종만 받는다(SELLABLE은 상품명용 카탈로그라 전 과목 유지).
const SALES_OPEN = false;
const ON_SALE = new Set(["sci-g1", "sci-g2"]);
const CLOSED_MSG = "곧 판매를 시작해요. 조금만 기다려 주세요.";

const priceRegular = (n: number): number => (n <= 3 ? PLAN_TIERS[n - 1] : Math.round(PER_SUBJECT_FLOOR * n));

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// 결제 모드 = 서버 시크릿 키의 접두(live_sk_ / test_sk_)로만 판별한다. 키 값은 어디에도 내보내지 않는다.
const tossMode = (): "live" | "test" | null => {
  const s = (Deno.env.get("TOSS_SECRET_KEY") ?? "").replace(/﻿/g, "").trim();
  return s ? (s.startsWith("live_") ? "live" : "test") : null;
};
const SETUP_MSG = "결제 설정을 점검하고 있어요. 잠시 후 다시 시도해 주세요.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  // 운영 점검용(라이브 전환 확인): 서버가 어떤 모드의 시크릿을 쥐고 있는지만 알려 준다.
  if (req.method === "GET")
    return json(200, {
      ok: true,
      mode: tossMode() ?? "unset",
      open: SALES_OPEN,
      onSale: [...ON_SALE],
      earlyBird: EARLY_BIRD_OPEN,
      pass30: PASS30_OPEN,
    });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  // 판매 개시 전에는 로그인·가격 검증보다 먼저 거절한다(주문 행도 만들지 않는다).
  if (!SALES_OPEN) return json(403, { error: "sales_closed", message: CLOSED_MSG });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: userData } = jwt ? await sb.auth.getUser(jwt) : { data: { user: null } };
  const user = userData?.user;
  if (!user) return json(401, { error: "login_required", message: "로그인이 필요해요." });

  let body: { plan?: string; subjectIds?: unknown; amount?: unknown; guardianConsent?: unknown; clientMode?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "bad_request", message: "요청 형식이 올바르지 않아요." });
  }

  const plan = body.plan === "pass30" ? "pass30" : body.plan === "own" ? "own" : null;
  const ids = Array.isArray(body.subjectIds) ? [...new Set(body.subjectIds.filter((v) => typeof v === "string"))] : [];
  if (!plan || ids.length < 1 || ids.length > 8 || ids.some((id) => !(id in SELLABLE)))
    return json(400, { error: "bad_request", message: "주문 정보가 올바르지 않아요." });
  if (ids.some((id) => !ON_SALE.has(id)))
    return json(403, { error: "not_on_sale", message: "아직 판매하지 않는 과목이 들어 있어요." });
  if (plan === "pass30" && !PASS30_OPEN)
    return json(403, { error: "not_on_sale", message: "30일 패스는 지금 판매하지 않아요." });
  // 보호자 동의·주문 확인 체크는 결제 진입의 필수 관문(전상법 13조 2항 증적) — 서버도 강제한다.
  if (body.guardianConsent !== true)
    return json(400, { error: "consent_required", message: "주문 확인과 동의에 체크해 주세요." });

  // 키 짝 가드: 두 키 중 하나만 바뀐 상태(전환 도중의 틈, 설정 실수)에서는 결제창을 열지 않는다.
  // 그대로 진행하면 카드 인증까지 마친 뒤 승인 단계에서야 실패한다. clientMode가 없는 구버전 클라이언트는 통과.
  const mode = tossMode();
  if (!mode) return json(503, { error: "pay_not_configured", message: SETUP_MSG });
  if ((body.clientMode === "live" || body.clientMode === "test") && body.clientMode !== mode)
    return json(503, { error: "mode_mismatch", message: SETUP_MSG });

  // 이미 이용 중인 과목은 이중 결제 차단(페이월도 막지만 서버가 최종 방어선).
  const nowIso = new Date().toISOString();
  const { data: ents, error: entErr } = await sb
    .from("entitlements")
    .select("subject_id, plan, expires_at")
    .eq("user_id", user.id)
    .in("subject_id", ids);
  if (entErr) return json(500, { error: "server_error", message: "잠시 후 다시 시도해 주세요." });
  const active = (ents ?? []).filter((e) => !e.expires_at || e.expires_at > nowIso).map((e) => e.subject_id);
  if (active.length > 0)
    return json(409, {
      error: "already_owned",
      subjects: active,
      message: `${active.map((id) => SELLABLE[id]).join(", ")}은(는) 이미 이용 중이에요.`,
    });

  // 금액 검증 — 서버 가격표의 "판매 성립 가격"과 정확히 일치해야 한다.
  const n = ids.length;
  const claimed = typeof body.amount === "number" ? body.amount : -1;
  let priceKind: "regular" | "earlybird" | "pass30";
  if (plan === "pass30") {
    if (claimed !== PASS30_PRICE * n)
      return json(409, { error: "price_mismatch", message: "가격 정보가 갱신됐어요. 화면을 새로고침해 주세요." });
    priceKind = "pass30";
  } else if (claimed === priceRegular(n)) priceKind = "regular";
  else if (EARLY_BIRD_OPEN && claimed === EARLY_BIRD_PER * n) priceKind = "earlybird";
  else return json(409, { error: "price_mismatch", message: "가격 정보가 갱신됐어요. 화면을 새로고침해 주세요." });

  const orderId = "ss_" + crypto.randomUUID().replace(/-/g, ""); // 토스 규격: 6~64자 [A-Za-z0-9_-]
  const planLabel = plan === "pass30" ? "30일 패스" : "소장";
  const first = SELLABLE[ids[0]];
  const orderName = n === 1 ? `스틱스텝 ${first} ${planLabel}` : `스틱스텝 ${first} 외 ${n - 1}과목 ${planLabel}`;

  const { error: insErr } = await sb.from("orders").insert({
    order_id: orderId,
    user_id: user.id,
    plan,
    subject_ids: ids,
    amount: claimed,
    price_kind: priceKind,
    status: "pending",
    test_mode: mode !== "live", // 원장 구분은 주문 시점부터(컬럼 기본값 true라 라이브 대기 주문이 테스트로 보이던 것 교정)
    guardian_consent: true,
    consent_ua: req.headers.get("User-Agent") ?? null,
  });
  if (insErr) return json(500, { error: "server_error", message: "주문을 만들지 못했어요. 잠시 후 다시 시도해 주세요." });

  return json(200, { orderId, amount: claimed, orderName });
});
