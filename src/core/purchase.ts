// 결제: 토스페이먼츠 v2 결제창 실연동(2026-08-13 테스트 키 가동 → 2026-11-10 라이브 키 전환).
// 흐름: 주문 생성(pay-order 엣지 함수 — 가격은 서버가 재계산) → 토스 결제창(리다이렉트) →
// successUrl 복귀 → 승인(pay-confirm 엣지 함수 — 토스 승인 API + 과목별 이용권 지급) →
// entitlements(서버 진실)를 store에 반영. 라이브 전환 = 키 2개 교체(절차는 app/PAYMENTS.md).
// Capacitor 앱 포장 시에는 이 파일만 IAP 브리지(cordova-plugin-purchase/RevenueCat)로 바꾼다.
// 페이월 UI는 아래 카탈로그·요금표만 읽으므로 결제 수단이 바뀌어도 그대로 동작한다.
import { applySyncedState, getState, hasPremiumOverride, isPremium, setPremium } from "./store";
import { currentUser, getSupabase, isAuthConfigured, isPrivilegedUser, onAuthChange } from "./auth";

/** 판매 과목 카탈로그 — 이용권 단위 = 학년×과목. icon은 core/icons.ts 키.
 *  중1 사회·역사는 콘텐츠가 있어도 판매 목록에서 일단 제외(2026-07-20 사용자 지시 — 추후 재추가).
 *  id·가격을 바꾸면 supabase/functions/pay-order(서버 가격표)도 함께 — qa/check-pay.mjs가 기계 검증. */
export type SellableSubject = { id: string; name: string; icon: string };
export const SELLABLE_SUBJECTS: SellableSubject[] = [
  { id: "sci-g1", name: "중1 과학", icon: "flask" },
  { id: "math-g1", name: "중1 수학", icon: "mathop" },
  { id: "sci-g2", name: "중2 과학", icon: "flask" },
  { id: "math-g2", name: "중2 수학", icon: "mathop" },
];

/** 과목 수별 정가(부가세 포함 표시가). 2026-12-03 사용자 확정: 1과목 7,900원("마라탕 한 그릇 값", 초얼리버드 뒤에
 *  실제로 팔 가격). 묶음은 할인 폭을 그전과 비슷한 비율로 두어 13,900/18,900원으로 잡았다(내 제안, 사용자 조정 가능).
 *  같은 날 앞서 12,900원으로 올렸다가, 판 적 없는 가격을 정가로 두고 할인이라 표시하면 안 된다는 판단으로 내렸다.
 *  그전 2026-07-12 판은 14,900/24,900/33,900원.
 *  선택 개수 제한 없음 + 할인 사다리는 3과목에서 끝(2026-07-15 사용자 확정):
 *  4과목째부터는 과목당 가격이 3과목 수준(6,300원)에 고정. n과목 = 6,300 × n원. */
export const PLAN_TIERS = [
  { n: 1, price: 7900 },
  { n: 2, price: 13900 },
  { n: 3, price: 18900 },
] as const;

/** 이용 방법(플랜) — 가격 사다리 v4(2026-07-27 확정).
 *  own = "소장". '평생' 워딩은 전면 금지 — 서비스 무기한 보장을 약속하는 말이라 부채가 되고
 *  소비자도 반신반의한다. 제공기간 표기(2026-08-14 토스PG 12개월 정책 대응): 유료 제공기간 =
 *  결제일부터 12개월 + 이후 서비스가 제공되는 동안 무상 연장(정본 refund.html 10절 — entitlements의
 *  own은 여전히 만료 없음(expires_at null), 12개월은 "환불 채무 범위"지 이용권 만료가 아니다).
 *  pass30 = 30일 시험 대비 패스(단건 결제·자동 연장 없음), 과목당 균일가·묶음 할인 없음 —
 *  "패스 세 번이면 소장 가격"(4,900×3≈14,900, 옛 정가 기준)이 업셀 사다리였다. 패스는 지금 닫혀 있다(PASS30_OPEN). 만료 집행은 서버 이용권(entitlements
 *  expires_at)이 담당 — store에는 만료 필드를 두지 않는다(로그인 시 서버 진실로 교체 반영).
 *  월 정기결제(구독)는 도입하지 않는다(2026-07-27 사용자 확정 — 시험 달만 결제하는 체리피킹 역선택
 *  + 빌링키 심사·해지 CS 비용이 2,750원 매출로 회수 불가. 재제안 금지). */
export type PlanId = "own" | "pass30";
export const PASS30 = { price: 4900, days: 30 } as const;

/** 30일 패스 판매 스위치(2026-12-03 사용자 확정: 패스는 시험 기간에 연다. 지금은 닫힘).
 *  false면 페이월이 플랜 카드(30일 패스 vs 소장)를 그리지 않아 소장만 보이고, 서버(pay-order PASS30_OPEN)도
 *  패스 주문을 거절한다. 두 값은 반드시 같다(qa/e2e-pay [P]가 대조). 얼리버드가 끝나도 패스가 저절로 나타나지 않는다.
 *  열 때는 가격부터 다시 정한다: 지금 4,900원은 초얼리버드 소장가와 같고, "패스 세 번이면 소장 가격" 사다리는
 *  옛 정가 14,900원에 맞춘 값이다. 소장 정가가 7,900원이 되면서 한 달 이용권이 들어갈 가격 틈이 거의 없으니,
 *  되살리지 않는 것도 방법이다. */
export const PASS30_OPEN = false;

/** 30일 패스를 지금 파는가. DEV에선 sessionStorage "ss.pass"("1"/"0")로 강제 가능(눈검수·QA용, ss.eb 문법). */
export function pass30Open(): boolean {
  if (isDev) {
    const o = sessionStorage.getItem("ss.pass");
    if (o === "1") return true;
    if (o === "0") return false;
  }
  return PASS30_OPEN;
}

/** 초얼리버드(2026-12-03 사용자 확정: 과목당 4,900원 균일가, 지금 켬. 화면 이름은 "얼리버드 할인가". 같은 날 "초얼리버드"에서 바꿨다).
 *  켜져 있는 동안 소장 = 과목당 4,900원(묶음 사다리 4과목째 6,300원보다도 낮아 전 구간에서 항상 유리하다.
 *  정가 취소선의 근거), 플랜 카드는 그리지 않는다(SKU 단일화).
 *  끝낼 때는 active를 false로, 서버(pay-order)의 EARLY_BIRD_OPEN도 false로 바꾸고 함수를 다시 배포한다
 *  (두 값은 같아야 한다. qa/e2e-pay [P]가 대조. 서버가 닫혀야 끝난 할인가로 만든 주문이 거절된다).
 *  그전 판(2026-07-27): 출시 기념 9,900원, 기본 꺼짐. */
export const EARLY_BIRD = { active: true, perSubject: 4900 } as const;

/** 얼리버드 활성 여부. DEV에선 sessionStorage "ss.eb"("1"/"0")로 강제 가능(눈검수·QA용 — srxSeed 문법). */
export function earlyBirdActive(): boolean {
  if (isDev) {
    const o = sessionStorage.getItem("ss.eb");
    if (o === "1") return true;
    if (o === "0") return false;
  }
  return EARLY_BIRD.active;
}

/** 판매 스위치. 2026-11-10 닫힘으로 배포(토스 카드 결제 승인 뒤, 판매 개시 전), 2026-12-08 열었다(사용자 지시, 과학만).
 *  false면 페이월 CTA가 "곧 판매를 시작해요"로 잠기고 buyPremium이 결제를 시작하지 않는다.
 *  서버 pay-order의 SALES_OPEN과 반드시 같은 값(qa/e2e-pay [P]가 대조). 바꿀 때는 두 값을 함께 바꾸고
 *  pay-order 재배포 + main 배포(절차는 PAYMENTS.md "판매 스위치"). 판매 과목 제한(과학)은 서버 ON_SALE 몫. */
export const SALES_OPEN = true;

/** 판매 개시 여부. 운영 빌드는 SALES_OPEN만 본다. DEV는 기본 열림(전 e2e·QA 계약 불변, 과목 공개 게이트와
 *  같은 문법)이고 sessionStorage "ss.sales"="0"이면 닫힘을 강제한다(운영 시점 눈검수·e2e용). */
export function salesOpen(): boolean {
  if (isDev) return sessionStorage.getItem("ss.sales") !== "0";
  return SALES_OPEN;
}

/** 플랜별 n과목 합계 판매가(얼리버드 반영). 정가 취소선·할인액 비교는 priceOf(n)로 계산한다. */
export function priceOfPlan(plan: PlanId, n: number): number {
  const k = Math.max(n, 1);
  if (plan === "pass30") return PASS30.price * k;
  return earlyBirdActive() ? EARLY_BIRD.perSubject * k : priceOf(k);
}

/** 3과목 이후 과목당 고정 단가(= 3과목 정가 ÷ 3 = 6,300원. 더 내려가지 않는다). */
export const PER_SUBJECT_FLOOR = PLAN_TIERS[2].price / 3;

/** n과목 합계 정가. */
export function priceOf(n: number): number {
  const k = Math.max(n, 1);
  return k <= PLAN_TIERS.length ? PLAN_TIERS[k - 1].price : Math.round(PER_SUBJECT_FLOOR * k);
}

/** 낱개(1과목 정가 × n) 대비 절약액. */
export const saveOf = (n: number) => PLAN_TIERS[0].price * Math.max(n, 1) - priceOf(n);
export const won = (v: number) => v.toLocaleString("ko-KR") + "원";

/** 이미 보유한 학년×과목 이용권. 구버전 premium=true와 운영 계정은 전 과목 권한이므로
 *  선택 목록이 없을 때 현재 판매 카탈로그 전체를 반환한다. */
export function ownedPremiumSubjectIds(): string[] {
  if (!isPremium()) return [];
  const valid = new Set(SELLABLE_SUBJECTS.map((s) => s.id));
  const saved = (getState().premiumSubjectIds ?? []).filter((id) => valid.has(id));
  return saved.length > 0 ? saved : [...valid];
}

/** 그 이용권(학년×과목 id, 예: "sci-g2")으로 잠긴 유료 콘텐츠를 열 수 있는가(2026-12-03).
 *  유료 레슨, 유료 개념 영상, 단원 평가 재응시의 잠금이 이 함수 하나를 본다(content/curriculum.ts hasPassForUnit).
 *  그전에는 isPremium()만 봐서 중1 과학 하나만 사도 중2 과학까지 모두 열렸다.
 *  ① 운영 계정 겹층은 전 과목이 열린다(기기에 일부 과목만 저장돼 있어도).
 *  ② 과목 목록 없이 premium=true만 있는 옛 저장분과 e2e 시드는 ownedPremiumSubjectIds()의 폴백으로
 *     판매 과목 전체를 가진 것으로 친다(예전과 같다).
 *  ③ 판매 목록에 없는 과목(사회, 역사)은 그 과목을 여는 이용권이 아직 없다. 과목별로 막으면 누구도 열 수 없으므로
 *     예전처럼 이용권이 하나라도 있으면 열린다. 그 과목을 판매 목록에 넣는 날 자동으로 과목별 판정이 된다.
 *  과목을 가리지 않는 유료 기능(오답노트, 튜터, 미니게임, 취약 단원 문제 뽑기)은 이 함수가 아니라 isPremium()을 본다. */
export function hasPass(passId: string): boolean {
  if (!isPremium()) return false;
  if (hasPremiumOverride()) return true;
  if (!SELLABLE_SUBJECTS.some((s) => s.id === passId)) return true;
  return ownedPremiumSubjectIds().includes(passId);
}

const isDev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true;

// ---------- 토스페이먼츠 연동 환경 ----------
// 클라이언트 키는 공개 식별값(토스 문서 명시). 운영(Production) 빌드는 Vercel 환경변수
// VITE_TOSS_CLIENT_KEY(live_ck_…)를 쓰고, 서버 시크릿(supabase secrets TOSS_SECRET_KEY)은 같은 상점의
// live_sk_…다(PAYMENTS.md). 아래 기본값(테스트 키)은 dev·프리뷰 빌드 몫이며, 운영 서버가 라이브인데
// 테스트 키로 빌드되면 pay-order 키 짝 가드(clientMode)가 결제창을 열기 전에 막는다.
const env = (import.meta as unknown as { env?: Record<string, unknown> }).env ?? {};
const cleanEnv = (v: unknown): string => (typeof v === "string" ? v.replace(/﻿/g, "").trim() : "");
// 기본값 = 내 상점(MID sticksbzvn)의 테스트 클라이언트 키(2026-08-14 사용자 제공 — 공개 식별값이라
// 커밋 무해, 테스트 결제내역이 우리 상점 대시보드에 찍힌다). 라이브 키는 env로만(커밋 금지).
const TOSS_CLIENT_KEY = cleanEnv(env.VITE_TOSS_CLIENT_KEY) || "test_ck_0RnYX2w532YDNEa4BQRl8NeyqApQ";
const SUPABASE_URL = cleanEnv(env.VITE_SUPABASE_URL);

/** 테스트 결제 모드 여부 — 체크아웃 시트가 "테스트 결제" 배지를 띄우는 근거(라이브 키면 자동 소멸). */
export function isTossTestMode(): boolean {
  return !TOSS_CLIENT_KEY.startsWith("live_");
}

/** DEV 실플로우 강제(sessionStorage "ss.payreal"="1" — ss.eb 문법). 기본 DEV는 즉시 해금 스텁 유지(QA·e2e 계약). */
function devRealPay(): boolean {
  return isDev && sessionStorage.getItem("ss.payreal") === "1";
}

/** e2e 전용 가짜 로그인(sessionStorage "ss.payFakeUser"=uuid) — 결제 e2e가 엣지 함수를 page.route로
 *  스텁하고 전체 파이프라인을 실플레이하기 위한 장치. DEV에서만 읽는다. */
function fakeUserId(): string | null {
  return isDev ? sessionStorage.getItem("ss.payFakeUser") : null;
}

/** 구매 흐름에 로그인이 필요한 상태인지 — 체크아웃 시트가 CTA 라벨("로그인하고 결제 진행")을 바꾸는 근거. */
export function purchaseNeedsLogin(): boolean {
  if (isDev && !devRealPay()) return false; // DEV 스텁은 즉시 해금이라 로그인 불필요
  if (fakeUserId()) return false;
  return isAuthConfigured() && !currentUser();
}

// ---------- 토스 v2 SDK 로더(GIS 스크립트 로더 문법 — auth.ts와 동일 패턴) ----------
interface TossPayment {
  requestPayment(params: Record<string, unknown>): Promise<void>;
}
interface TossSdk {
  payment(opts: { customerKey: string }): TossPayment;
}
type TossFactory = (clientKey: string) => TossSdk;
declare global {
  interface Window {
    TossPayments?: TossFactory;
  }
}

let tossPromise: Promise<TossFactory | null> | null = null;
function loadTossSdk(): Promise<TossFactory | null> {
  if (!tossPromise) {
    tossPromise = new Promise((resolve) => {
      if (window.TossPayments) {
        resolve(window.TossPayments);
        return;
      }
      try {
        const s = document.createElement("script");
        s.src = "https://js.tosspayments.com/v2/standard";
        s.async = true;
        s.onload = (): void => resolve(window.TossPayments ?? null);
        s.onerror = (): void => resolve(null);
        document.head.appendChild(s);
        window.setTimeout(() => resolve(window.TossPayments ?? null), 10000); // 로드 안전망(중복 resolve 무해)
      } catch {
        resolve(null);
      }
    });
  }
  return tossPromise;
}

// ---------- 엣지 함수 호출 ----------
async function sessionToken(): Promise<string | null> {
  if (fakeUserId()) return "e2e-stub-token"; // e2e: 서버는 page.route 스텁이라 검증 없음
  try {
    const c = await getSupabase();
    const { data } = await c.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

async function payApi(
  fn: "pay-order" | "pay-confirm" | "pay-refund",
  token: string,
  body: unknown,
): Promise<{ status: number; body: Record<string, unknown> | null }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = (await res.json()) as Record<string, unknown>;
    } catch {
      parsed = null;
    }
    return { status: res.status, body: parsed };
  } catch {
    return { status: 0, body: null };
  }
}

// ---------- 이용권(entitlements) — 서버 진실을 store에 반영 ----------
interface EntitlementRow {
  subject_id: string;
  plan: string;
  expires_at: string | null;
  /** 서버가 적은 이용 시작 시각(유료 첫 입장 확인). 이 값을 싣지 않은 응답(pay-confirm 등)에서는 undefined다. */
  used_at?: string | null;
  created_at?: string | null;
}

/** 서버 이용권 목록으로 기기 프리미엄 상태를 교체한다(만료 패스 집행 포함).
 *  병합이 아니라 교체 — 30일 패스 만료가 이 지점에서 실효된다(오프라인 기기는 다음 접속 때). */
function applyEntitlements(rows: EntitlementRow[]): void {
  const valid = new Set(SELLABLE_SUBJECTS.map((s) => s.id));
  const now = Date.now();
  const ids = [
    ...new Set(
      rows
        .filter((e) => valid.has(e.subject_id) && (!e.expires_at || Date.parse(e.expires_at) > now))
        .map((e) => e.subject_id),
    ),
  ];
  // 이용권이 사라진 과목(환불, 30일 패스 만료)의 첫 입장 확인은 지운다. 다시 사면 다시 묻는다(core/paidUse.ts).
  const paidUse = Object.fromEntries(Object.entries(getState().paidUse ?? {}).filter(([id]) => ids.includes(id)));
  // 이용 시작은 서버에도 적힌다(entitlements.used_at, 2026-12-10 환불 버튼). 두 기록을 맞춘다:
  // ① 서버에 있으면 기기에도 적는다(다른 기기에서 입장한 과목은 여기서 다시 묻지 않는다).
  // ② 기기에만 있으면 서버로 보낸다(입장할 때 보낸 것이 망 사정으로 닿지 않은 경우). 다만 기기 기록이 지금 이용권보다
  //    오래됐으면 환불하고 다시 사기 전의 흔적이므로 보내지 않고 지운다(새 이용권의 환불 권리를 지킨다).
  const report: string[] = [];
  for (const e of rows) {
    if (!ids.includes(e.subject_id) || e.used_at === undefined) continue;
    if (e.used_at) paidUse[e.subject_id] = paidUse[e.subject_id] ?? e.used_at;
    else if (paidUse[e.subject_id]) {
      const stale = !!e.created_at && Date.parse(paidUse[e.subject_id]) < Date.parse(e.created_at);
      if (stale) delete paidUse[e.subject_id];
      else report.push(e.subject_id);
    }
  }
  applySyncedState({ premium: ids.length > 0, premiumSubjectIds: ids, paidUse });
  useReport = report.length > 0 ? reportPaidUse(report) : null;
}
/** 방금 applyEntitlements가 서버로 보낸 이용 시작 기록(없으면 null). 결제 내역은 이것이 닿은 뒤에 불러온다. */
let useReport: Promise<boolean> | null = null;

/** 이용 시작을 서버에 적는다(supabase/schema.sql mark_paid_use: 본인 이용권의 used_at을 한 번만 채운다).
 *  환불 함수(pay-refund)가 이 기록으로 "이용 전"을 확인한다. 실패하면 false이고, 기기 기록이 남아 있어
 *  다음 이용권 재조회(applyEntitlements)가 다시 보낸다. 로그인하지 않았거나 백엔드가 없으면 아무것도 하지 않는다. */
export async function reportPaidUse(subjectIds: string[]): Promise<boolean> {
  if (subjectIds.length === 0) return true;
  if (!isAuthConfigured() || !currentUser()) return false;
  try {
    const c = await getSupabase();
    const { error } = await c.rpc("mark_paid_use", { p_subjects: subjectIds });
    return !error;
  } catch {
    return false;
  }
}

/** 서버 이용권 재조회(로그인 직후 sync.ts fullSync·구매 복원이 호출) — 성공 여부만 반환.
 *  실패(오프라인 등) 시 기기 상태를 건드리지 않는다(학습은 잃지 않는다의 결제판). */
export async function refreshEntitlements(): Promise<boolean> {
  if (!isAuthConfigured() || !currentUser()) return false;
  try {
    const c = await getSupabase();
    // used_at·created_at은 환불 버튼(2026-12-10)과 함께 생긴 조회다. 운영 DB에 컬럼이 아직 없으면 옛 조회로 물러난다
    // (컬럼 추가보다 앱이 먼저 배포돼도 이용권 복원이 죽지 않게. 학교 컬럼 조회와 같은 이유).
    const full = await c.from("entitlements").select("subject_id, plan, expires_at, used_at, created_at");
    if (!full.error && full.data) {
      applyEntitlements(full.data as EntitlementRow[]);
      return true;
    }
    const { data, error } = await c.from("entitlements").select("subject_id, plan, expires_at");
    if (error || !data) return false;
    applyEntitlements(data as EntitlementRow[]);
    return true;
  } catch {
    return false;
  }
}

// ---------- 구매(주문 → 결제창) ----------
export type PurchaseOutcome =
  | { r: "ok" } // 즉시 해금(DEV 스텁)
  | { r: "redirect" } // 토스 결제창으로 이동 중(페이지가 곧 떠난다)
  | { r: "login" } // 로그인 필요
  | { r: "unavailable" } // 결제 환경 미구성(env 없음 등)
  | { r: "closed" } // 판매 개시 전(salesOpen() false): 주문·결제창 모두 시작하지 않는다
  | { r: "fail"; msg: string };

const PENDING_KEY = "ss.payPending"; // successUrl 복귀분의 승인 재료 — 승인 완료·확정 실패 시 제거
const FAIL_KEY = "ss.payFail"; // failUrl 복귀 1회성 안내(세션)
const PAID_SUBJECTS_KEY = "ss.paySubjects"; // 결제창으로 떠날 때 고른 과목(세션). 복귀한 화면이 어디로 갈지 정할 때만 읽는다

/** 결제창 복귀의 종류와 그 주문에서 고른 과목 id(모르면 빈 배열).
 *  성공이면 main.ts가 학습 지도로, 실패나 취소면 고른 과목을 그대로 둔 결제 화면으로 보낸다. */
export type PayReturn = { ok: boolean; subjectIds: string[] };

/** 프리미엄 구매(소장/30일 패스). 웹 = 토스 결제창(리다이렉트) — 성공 복귀는 successUrl 쿼리를
 *  capturePaymentReturn()이 접수하고 resumePaymentConfirm()이 승인까지 마친다.
 *  DEV 기본은 즉시 해금 스텁(기존 QA·e2e 계약 유지, 실플로우는 ss.payreal="1"). */
export async function buyPremium(selection?: {
  subjectIds: string[];
  plan?: PlanId;
  guardianConsent?: boolean;
}): Promise<PurchaseOutcome> {
  const subjectIds = [...new Set(selection?.subjectIds ?? [])];
  const plan: PlanId = selection?.plan ?? "own";
  if (!salesOpen()) return { r: "closed" }; // 페이월이 CTA를 잠그지만 다른 진입로에 대비한 최종 관문
  if (plan === "pass30" && !pass30Open()) return { r: "closed" }; // 30일 패스는 닫혀 있는 동안 팔지 않는다
  if (isDev && !devRealPay()) {
    setPremium(true, subjectIds);
    return { r: "ok" };
  }
  if (!isAuthConfigured() || subjectIds.length === 0) return { r: "unavailable" };
  const uid = fakeUserId() ?? currentUser()?.id;
  if (!uid) return { r: "login" };
  const token = await sessionToken();
  if (!token) return { r: "login" };

  // 1) 주문 생성 — 서버가 가격을 재계산·검증한다(여기서 보낸 amount는 "화면에 보여 준 금액" 대조용).
  const amount = priceOfPlan(plan, subjectIds.length);
  const order = await payApi("pay-order", token, {
    plan,
    subjectIds,
    amount,
    guardianConsent: selection?.guardianConsent === true,
    clientMode: isTossTestMode() ? "test" : "live", // 키 짝 가드: 서버 시크릿 모드와 다르면 503(결제창 미개시)
  });
  if (order.status !== 200 || !order.body) {
    if (order.status === 401) return { r: "login" };
    return { r: "fail", msg: String(order.body?.message ?? "주문을 만들지 못했어요. 잠시 후 다시 시도해 주세요.") };
  }
  const orderId = String(order.body.orderId ?? "");
  const serverAmount = Number(order.body.amount ?? amount);
  const orderName = String(order.body.orderName ?? "스틱스텝 프리미엄");

  // 2) 토스 결제창 — 모바일은 페이지 이동, 복귀는 successUrl/failUrl 쿼리로 돌아온다.
  const factory = await loadTossSdk();
  if (!factory) return { r: "fail", msg: "결제 모듈을 불러오지 못했어요. 네트워크를 확인해 주세요." };
  try {
    const user = currentUser();
    const payment = factory(TOSS_CLIENT_KEY).payment({ customerKey: uid });
    // 결제창으로 떠나기 직전에 승인 재료를 기기에 남긴다 — 복귀한 페이지(새 부팅)가 이어받는다.
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify({ orderId, amount: serverAmount }));
    } catch {
      /* 사생활 보호 모드 — successUrl 쿼리만으로도 승인 가능 */
    }
    try {
      sessionStorage.setItem(PAID_SUBJECTS_KEY, JSON.stringify({ orderId, subjectIds }));
    } catch {
      /* 무시: 없으면 성공 복귀는 보던 학년의 지도를, 실패 복귀는 기본 과목을 고른 결제 화면을 연다 */
    }
    // 복귀 주소는 지금 페이지 주소로 만든다(auth.ts의 OAuth redirectTo와 같은 방식). 예전에는 origin 뒤에
    // BASE_URL을 붙였는데 운영 빌드의 BASE_URL은 "./"라 https://stickstep.com./?pay=ok 가 됐다. 끝에 점이 붙은
    // 주소는 다른 출처라 돌아온 페이지에 로그인 세션이 없어 승인을 하지 못한다(2026-12-08 판매를 열기 전에 찾음).
    const back = `${location.origin}${location.pathname}`;
    await payment.requestPayment({
      method: "CARD", // 카드/간편결제 통합결제창
      amount: { currency: "KRW", value: serverAmount },
      orderId,
      orderName,
      successUrl: `${back}?pay=ok`,
      failUrl: `${back}?pay=fail`,
      ...(user?.email ? { customerEmail: user.email } : {}),
      ...(user?.name ? { customerName: user.name } : {}),
      card: { useEscrow: false, flowMode: "DEFAULT", useCardPoint: false, useAppCardOnly: false },
    });
    return { r: "redirect" };
  } catch (e) {
    try {
      localStorage.removeItem(PENDING_KEY);
    } catch {
      /* 무시 */
    }
    const err = e as { code?: string; message?: string } | null;
    if (err?.code === "USER_CANCEL") return { r: "fail", msg: "결제를 취소했어요." };
    return { r: "fail", msg: err?.message ?? "결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/** 기기 변경 등으로 구매 내역 복원 — 로그인 계정의 서버 이용권을 다시 불러온다. */
export type RestoreOutcome = "ok" | "none" | "login" | "unavailable";
export async function restorePurchase(): Promise<RestoreOutcome> {
  if (isDev && !devRealPay()) {
    setPremium(true);
    return "ok";
  }
  if (!isAuthConfigured()) return "unavailable";
  if (!currentUser()) return "login";
  const ok = await refreshEntitlements();
  return ok ? (ownedPremiumSubjectIds().length > 0 ? "ok" : "none") : "none";
}

// ---------- 결제창 복귀 처리(main.ts 부팅 최상단에서 호출) ----------
/** successUrl/failUrl 쿼리를 접수하고 주소를 즉시 청소한다.
 *  반드시 initAuth보다 먼저 — failUrl의 ?code=…를 OAuth 코드 교환이 오인하는 사고 차단. */
export function capturePaymentReturn(): PayReturn | null {
  let usp: URLSearchParams;
  try {
    usp = new URLSearchParams(location.search);
  } catch {
    return null;
  }
  const pay = usp.get("pay");
  if (!pay) return null;
  let result: PayReturn | null = null; // 재료가 빠진 성공 주소는 복귀로 치지 않는다(예전처럼 첫 화면)
  if (pay === "ok") {
    const paymentKey = usp.get("paymentKey");
    const orderId = usp.get("orderId");
    const amount = Number(usp.get("amount"));
    if (paymentKey && orderId && Number.isFinite(amount)) {
      try {
        localStorage.setItem(PENDING_KEY, JSON.stringify({ paymentKey, orderId, amount }));
      } catch {
        /* 무시 */
      }
      result = { ok: true, subjectIds: paidSubjectsOf(orderId) };
    }
  } else {
    try {
      sessionStorage.setItem(
        FAIL_KEY,
        JSON.stringify({ code: usp.get("code") ?? "", message: usp.get("message") ?? "" }),
      );
      localStorage.removeItem(PENDING_KEY);
    } catch {
      /* 무시 */
    }
    result = { ok: false, subjectIds: paidSubjectsOf(usp.get("orderId")) };
  }
  try {
    sessionStorage.removeItem(PAID_SUBJECTS_KEY);
  } catch {
    /* 무시 */
  }
  try {
    history.replaceState(null, "", location.pathname);
  } catch {
    /* 무시 */
  }
  return result;
}

/** 결제창으로 떠날 때 적어 둔 과목 목록. 복귀 주소에 주문 번호가 있으면 같은 주문일 때만 준다
 *  (취소 복귀는 주문 번호가 없을 수 있다. 메모는 이 탭에서 방금 떠난 주문의 것이라 그대로 쓴다). 모르면 빈 배열. */
function paidSubjectsOf(orderId: string | null): string[] {
  try {
    const raw = sessionStorage.getItem(PAID_SUBJECTS_KEY);
    if (!raw) return [];
    const v = JSON.parse(raw) as { orderId?: unknown; subjectIds?: unknown };
    if ((orderId && v.orderId !== orderId) || !Array.isArray(v.subjectIds)) return [];
    return v.subjectIds.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

interface PendingPay {
  orderId: string;
  amount: number;
  paymentKey?: string;
}

function readPending(): PendingPay | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as PendingPay;
    return p && typeof p.orderId === "string" && Number.isFinite(p.amount) ? p : null;
  } catch {
    return null;
  }
}

function clearPending(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* 무시 */
  }
}

/** 미완 승인(성공 복귀·이전 세션 잔여분)을 로그인 복원이 끝나는 대로 승인까지 밀어붙인다.
 *  notify(msg, ok)로 결과를 알린다 — 성공 시 이용권은 이미 store에 반영된 뒤다.
 *  실패 복귀(failUrl) 안내도 여기서 1회 소비한다. */
export function resumePaymentConfirm(notify: (msg: string, ok: boolean) => void): void {
  // 실패 복귀 안내(1회성) — 사용자가 결제창을 닫은 취소는 짧게, 그 외는 사유를 보여 준다.
  try {
    const failRaw = sessionStorage.getItem(FAIL_KEY);
    if (failRaw) {
      sessionStorage.removeItem(FAIL_KEY);
      const f = JSON.parse(failRaw) as { code?: string; message?: string };
      if (f.code === "PAY_PROCESS_CANCELED") notify("결제를 취소했어요.", false);
      else notify(`결제가 진행되지 않았어요${f.message ? `: ${f.message}` : ""}`, false);
    }
  } catch {
    /* 무시 */
  }

  const pending = readPending();
  if (!pending) return;
  if (!pending.paymentKey) {
    // 결제창으로 떠났지만 성공 쿼리 없이 돌아온 잔여분(창 이탈·뒤로가기) — 주문은 미결로 남고 무해.
    clearPending();
    return;
  }
  if (!isAuthConfigured() && !fakeUserId()) {
    clearPending();
    return;
  }

  let attempted = false;
  const attempt = async (): Promise<void> => {
    if (attempted) return;
    attempted = true;
    const token = await sessionToken();
    if (!token) {
      attempted = false; // 다음 로그인 이벤트 때 재시도
      return;
    }
    const res = await payApi("pay-confirm", token, pending);
    if (res.status === 200 && res.body?.ok) {
      clearPending();
      const ents = Array.isArray(res.body.entitlements) ? (res.body.entitlements as EntitlementRow[]) : [];
      if (ents.length > 0) applyEntitlements(ents);
      else {
        const subjects = Array.isArray(res.body.subjects) ? (res.body.subjects as string[]) : [];
        if (subjects.length > 0) setPremium(true, subjects); // 지급 재시도 대기 중에도 기기는 먼저 연다
      }
      notify("결제가 완료됐어요! 선택한 과목의 프리미엄이 열렸어요.", true);
      return;
    }
    if (res.status === 0 || res.status >= 500) {
      attempted = false; // 네트워크·서버 일시 장애 — 승인 재료를 남겨 다음 부팅이 재시도
      notify("결제 확인이 지연되고 있어요. 네트워크 연결 후 앱을 다시 열면 마무리돼요.", false);
      return;
    }
    if (res.status === 401) {
      attempted = false; // 세션 복원 전 — 로그인 이벤트가 다시 부른다
      return;
    }
    clearPending(); // 명확한 승인 실패(금액 불일치·세션 만료 등) — 재시도 무의미
    notify(String(res.body?.message ?? "결제 승인에 실패했어요. 결제는 청구되지 않아요."), false);
  };

  // 세션 복원(로그인)을 기다렸다가 시도 — onAuthChange는 등록 즉시 현재 상태로 1회 불린다.
  if (fakeUserId()) {
    void attempt();
    return;
  }
  onAuthChange((u) => {
    if (u) void attempt();
  });
  window.setTimeout(() => {
    if (!attempted && readPending()) notify("로그인하면 결제가 자동으로 마무리돼요.", false);
  }, 12000);
}

// ---------- 결제 내역과 환불(2026-12-10, screens/orders.ts가 쓴다) ----------
// 환불 자격과 금액은 전부 서버(supabase/functions/pay-refund)가 정한다. 여기는 그 답을 화면에 옮길 뿐이다.
// 바로 환불되는 것은 환불 정책의 "단순 변심 환불"(결제 후 7일 이내, 이용 전 과목)뿐이고, 나머지는 메일 문의다.
// 결제사가 취소를 거절한 환불(취소 한도 초과 등)은 서버가 접수해 두고 운영자가 마무리한다(2026-12-11, held).
/** 과목별 환불 상태: 환불 가능 · 이용 시작(불가) · 기간 지남 · 환불 완료 · 환불 접수(처리 중) · 메일 문의(자동으로 처리할 수 없는 경우). */
export type RefundState = "refundable" | "used" | "expired" | "refunded" | "requested" | "manual";
export interface OrderView {
  orderId: string;
  plan: PlanId;
  amount: number;
  refundedAmount: number;
  status: "paid" | "canceled";
  approvedAt: string | null;
  /** 환불 기한의 마지막 순간(결제일 다음 날부터 7일째 날의 끝, 한국 시간). */
  deadline: string | null;
  method: string | null;
  receiptUrl: string | null;
  /** 이 결제의 환불이 지금 처리 중이다(다른 창에서 눌렀거나 결제사 확인이 늦는 중). */
  busy: boolean;
  /** 결제사가 취소를 거절해 접수해 둔 환불(운영자가 마무리한다). 없으면 null. 이 기능 전의 서버 응답에는 없다. */
  held?: { amount: number; since: string } | null;
  subjects: { id: string; name: string; state: RefundState }[];
  /** refundByCount[k] = 환불 가능한 과목 가운데 k개를 환불할 때 돌려받는 금액. null이면 자동 계산 불가(메일 문의). */
  refundByCount: (number | null)[];
}
export type OrdersOutcome = { r: "ok"; orders: OrderView[] } | { r: "login" } | { r: "unavailable" } | { r: "fail"; msg: string };
/** held: 결제가 바로 취소되지 않고 환불 요청이 접수됐다(3영업일 안에 운영자가 마무리한다). */
export type RefundOutcome = { r: "ok"; amount: number; held: boolean } | { r: "login" } | { r: "fail"; msg: string };

// DEV 스텁(기본 개발 서버: 결제가 즉시 해금 스텁이라 서버에 주문이 없다): 지금 가진 이용권으로 주문 한 건을 지어 보여 준다.
// 환불하면 그 과목을 기기에서 잠그고 "환불 완료"로 남긴다(탭을 닫으면 사라진다). 실제 흐름은 ss.payreal="1".
// sessionStorage "ss.refundhold"="1"이면 환불이 결제사 거절로 접수된 것처럼 "환불 접수"로 남긴다(서버의 held 흉내).
const devRefunded = new Set<string>();
const devHeld = new Map<string, { ids: string[]; amount: number; since: string }>();
let devOrderIds: string[] = [];
const DEV_ORDER_ID = "ss_dev_stub";
function devOrders(): OrderView[] {
  const owned = (getState().premiumSubjectIds ?? []).filter((id) => SELLABLE_SUBJECTS.some((s) => s.id === id));
  devOrderIds = [...new Set([...devOrderIds, ...owned])];
  if (devOrderIds.length === 0) return [];
  const unit = EARLY_BIRD.perSubject;
  const used = getState().paidUse ?? {};
  const held = devHeld.get(DEV_ORDER_ID) ?? null;
  const subjects = devOrderIds.map((id) => ({
    id,
    name: SELLABLE_SUBJECTS.find((s) => s.id === id)?.name ?? id,
    state: (devRefunded.has(id) ? "refunded" : held?.ids.includes(id) ? "requested" : used[id] ? "used" : "refundable") as RefundState,
  }));
  const can = subjects.filter((s) => s.state === "refundable").length;
  const approved = Date.now() - 24 * 60 * 60 * 1000;
  return [
    {
      orderId: DEV_ORDER_ID,
      plan: "own",
      amount: unit * devOrderIds.length,
      refundedAmount: unit * devRefunded.size,
      status: devRefunded.size === devOrderIds.length ? "canceled" : "paid",
      approvedAt: new Date(approved).toISOString(),
      deadline: new Date(approved + 7 * 24 * 60 * 60 * 1000).toISOString(),
      method: "카드",
      receiptUrl: null,
      busy: false,
      held: held ? { amount: held.amount, since: held.since } : null,
      subjects,
      refundByCount: Array.from({ length: can + 1 }, (_, k) => unit * k),
    },
  ];
}

/** 내 결제 내역(최근 30건)과 과목별 환불 가능 여부. */
export async function listOrders(): Promise<OrdersOutcome> {
  if (isDev && !devRealPay()) return { r: "ok", orders: devOrders() };
  if (!isAuthConfigured() && !fakeUserId()) return { r: "unavailable" };
  if (!fakeUserId() && !currentUser()) return { r: "login" };
  const token = await sessionToken();
  if (!token) return { r: "login" };
  // 기기에만 남은 이용 시작 기록이 있으면 먼저 서버에 맞춘다(목록의 "이용 전"이 실제와 어긋나지 않게).
  if (!fakeUserId()) {
    await refreshEntitlements();
    await useReport;
  }
  const res = await payApi("pay-refund", token, { action: "list" });
  if (res.status === 401) return { r: "login" };
  if (res.status !== 200 || !res.body?.ok || !Array.isArray(res.body.orders))
    return { r: "fail", msg: String(res.body?.message ?? "결제 내역을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.") };
  return { r: "ok", orders: res.body.orders as OrderView[] };
}

/** 환불(결제 취소). amount는 화면에 보여 준 환불 금액이고 서버가 다시 계산해 다르면 거절한다.
 *  성공하면 환불한 과목의 이용권이 기기에서도 바로 사라진다. */
export async function requestRefund(orderId: string, subjectIds: string[], amount: number): Promise<RefundOutcome> {
  if (isDev && !devRealPay()) {
    const hold = sessionStorage.getItem("ss.refundhold") === "1";
    if (hold) devHeld.set(orderId, { ids: [...subjectIds], amount, since: new Date().toISOString() });
    else for (const id of subjectIds) devRefunded.add(id);
    const gone = (id: string): boolean => devRefunded.has(id) || !!devHeld.get(orderId)?.ids.includes(id);
    const left = (getState().premiumSubjectIds ?? []).filter((id) => !gone(id));
    applyEntitlements(left.map((id) => ({ subject_id: id, plan: "own", expires_at: null })));
    return { r: "ok", amount, held: hold };
  }
  const token = await sessionToken();
  if (!token) return { r: "login" };
  const res = await payApi("pay-refund", token, { action: "refund", orderId, subjectIds, expectedAmount: amount });
  if (res.status === 401) return { r: "login" };
  if (res.status !== 200 || !res.body?.ok) {
    const msg =
      res.status === 0
        ? "네트워크에 연결되지 않았어요. 연결을 확인하고 결제 내역을 다시 열어 주세요."
        : String(res.body?.message ?? "환불하지 못했어요. 잠시 후 다시 시도해 주세요.");
    return { r: "fail", msg };
  }
  // 서버가 돌려준 남은 이용권으로 기기를 바꾼다(빈 목록도 그대로 반영한다: 마지막 과목을 환불하면 프리미엄이 꺼진다).
  // 접수해 둔 환불(held)도 같다: 서버가 이용권을 이미 회수했다.
  if (Array.isArray(res.body.entitlements)) applyEntitlements(res.body.entitlements as EntitlementRow[]);
  else await refreshEntitlements();
  return { r: "ok", amount: Number(res.body.amount ?? amount), held: res.body.held === true };
}

// ---------- 처리할 환불(운영 계정, 2026-12-11) ----------
// 결제사가 취소를 거절해 접수해 둔 환불의 목록이다. 운영자가 토스 상점관리자에서 그 결제를 취소하면, 다음에 이 목록이나
// 고객의 결제 내역이 열릴 때 서버가 결제 조회로 취소를 확인해 원장에 적고 목록에서 뺀다. 서버는 운영 계정만 받는다(403).
// 고객을 알아볼 정보(이메일, 이름)는 오지 않는다: 주문 번호로 상점관리자에서 찾는다.
export interface HeldRefund {
  orderId: string;
  amount: number;
  /** 환불할 과목 이름. */
  subjects: string[];
  approvedAt: string | null;
  /** 접수한 때. 처리 기한(3영업일)의 기준이다. */
  since: string;
  /** false면 접수가 아니라 결제사 응답을 기다리는 중인 환불이다(보통 몇 분 안에 저절로 맞춰진다). */
  held: boolean;
  code: string | null;
  message: string | null;
  tries: number;
  triedAt: string;
  testMode: boolean;
}
export type HeldOutcome = { r: "ok"; items: HeldRefund[] } | { r: "fail"; msg: string };

/** 처리할 환불을 볼 수 있는 계정인가(운영 계정). DEV는 sessionStorage "ss.refundadmin"="1"로 켠다. */
export function isRefundOperator(): boolean {
  if (isDev && sessionStorage.getItem("ss.refundadmin") === "1") return true;
  return isPrivilegedUser(currentUser());
}

/** 처리할 환불 목록. 부를 때마다 서버가 결제사 상태를 다시 보고 끝난 것은 원장에 적는다. */
export async function listHeldRefunds(): Promise<HeldOutcome> {
  if (isDev && !devRealPay()) {
    const items: HeldRefund[] = [...devHeld].map(([orderId, h]) => ({
      orderId,
      amount: h.amount,
      subjects: h.ids.map((id) => SELLABLE_SUBJECTS.find((s) => s.id === id)?.name ?? id),
      approvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      since: h.since,
      held: true,
      code: "EXCEED_CANCEL_LIMIT",
      message: "취소 한도 금액을 초과 하였습니다.",
      tries: 0,
      triedAt: h.since,
      testMode: false,
    }));
    return { r: "ok", items };
  }
  const token = await sessionToken();
  if (!token) return { r: "fail", msg: "로그인이 필요해요." };
  const res = await payApi("pay-refund", token, { action: "admin" });
  if (res.status !== 200 || !res.body?.ok || !Array.isArray(res.body.items))
    return { r: "fail", msg: String(res.body?.message ?? "처리할 환불을 불러오지 못했어요.") };
  return { r: "ok", items: res.body.items as HeldRefund[] };
}
