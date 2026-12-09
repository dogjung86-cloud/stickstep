// 페이월 v4 — "소장 + 가격 사다리" 리디자인(2026-07-27, 가격 구조 확정 대화 반영).
// v3(발자국 히어로 · 과목 다중 선택 · 영수증 카드) 골격은 유지하고 판매 언어와 SKU를 교체했다:
// ① '평생' 워딩 전면 폐기 → '소장'(문제집 메타포). '평생'은 서비스 무기한 보장을 약속하는 말이라
//    부채가 되고 소비자도 반신반의한다. 제공기간 표기(2026-08-14 토스PG 12개월 정책): 유료 제공기간
//    = 결제일부터 12개월 + 이후 무상 연장 — "기간 제한 없음" 계열 문구 금지(refund.html 10절 정본).
// ② 30일 시험 대비 패스(단건 4,900원/과목, 자동 연장 없음) — 월 정기결제는 기각(체리피킹 역선택+빌링 비용).
// ③ 얼리버드(4,900원 균일, 2026-12-03부터 켬. 화면 이름은 "얼리버드 할인가")가 켜져 있으면 플랜 카드를 숨기고 정가 취소선을 그린다.
//    30일 패스는 따로 스위치(core/purchase.ts pass30Open, 지금 닫힘)가 있어, 닫혀 있는 동안은 정가 상태에서도
//    소장만 보인다. 초얼리버드를 꺼도 패스가 저절로 나타나지 않는다.
// 업셀 사다리 = "패스 세 번이면 소장 가격"(4,900×3 ≈ 옛 정가 14,900. 패스를 다시 열 때 가격과 함께 다시 맞춘다).
// 가격·플랜은 core/purchase.ts(priceOfPlan · PASS30 · EARLY_BIRD)가 단일 진실 공급원.
// 환불 문구는 v3 확정 유지(전자상거래법 17조 — 가분적 콘텐츠 조항 + 무료 레슨이 시험 사용 상품):
// "이용을 시작하지 않은 과목만 7일 내 전액 환불". 전문은 public/refund.html 정본(파인프린트 아래 링크).
// e2e 계약: .pw-title 텍스트에 "프리미엄" 포함(qa/e2e-exam-*.mjs 24종이 참조) — 아이브로가 유지.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import {
  buyPremium,
  ownedPremiumSubjectIds,
  purchaseNeedsLogin,
  isTossTestMode,
  restorePurchase,
  SELLABLE_SUBJECTS,
  PER_SUBJECT_FLOOR,
  PASS30,
  pass30Open,
  EARLY_BIRD,
  earlyBirdActive,
  priceOf,
  priceOfPlan,
  saveOf,
  salesOpen,
  won,
  type PlanId,
} from "../core/purchase";
import { hasSubjectChoice } from "../core/store";
import { openParentShareSheet } from "../ui/parentShareSheet";
import { BRAND, BIZ_INFO } from "../core/brand";
import type { Screen } from "../core/router";
import { stepMarkSvg } from "../ui/stepMark";
import "../styles/paywall.css";

const base = (import.meta as unknown as { env: { BASE_URL: string } }).env?.BASE_URL || "/";

export function paywallScreen(opts: {
  lessonTitle?: string;
  sub?: string;
  onUnlocked: () => void;
  onClose: () => void;
  /** 비로그인 상태에서 결제를 시작할 때 로그인 화면을 여는 배선(main.ts openLogin) — 없으면 안내 문구만. */
  onLogin?: () => void;
  /** 이 페이월을 연 콘텐츠가 속한 이용권 id(예: "sci-g2"). 잠금이 과목별이라, 누른 레슨이나 평가의 과목을 처음부터 골라 둔다
   *  (판매 목록에 보이고 아직 갖지 않은 과목일 때만. 아니면 예전처럼 갖지 않은 첫 과목). */
  subjectId?: string;
  /** 여러 과목을 처음부터 골라 둔다(결제 실패나 취소로 돌아왔을 때 고르던 과목 그대로). 살 수 있는 과목이 하나도 없으면 subjectId 규칙으로. */
  subjectIds?: string[];
}): Screen {
  const eb = earlyBirdActive();
  const close = el("button", { class: "backbtn", attrs: { "aria-label": "닫기" }, html: icon("x", 22) });
  close.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    opts.onClose();
  });
  const head = el("div", { class: "obhead" }, close, el("div", {}), el("div", { style: "width:38px" }));

  // ── 히어로: 문제집 앵커가 헤드라인 — "왜 이 가격이 싼가"를 비교 대상으로 못 박는다 ──
  // 간결판(2026-12-03 사용자 지시 "더 깔끔하고 간결하게"): 소개문을 빼고 마크, 제목, 신뢰 칩만 둔다.
  // 혜택 섹션(큰 줄 둘과 묶음 상자)은 없애고 가격 카드 아래 "이용권에 들어 있어요" 목록 하나로 합쳤다.
  // 순서도 히어로 → 과목 고르기 → 가격 카드 → 꼭 확인할 것 → 사업자 정보로 줄였다.
  const trust = (t: string): HTMLElement =>
    el("li", { class: "pwx-chip" }, el("span", { text: t })); // 체크 아이콘은 뺐다(세 칩이 폰에서도 한 줄에 들어가게, 2026-12-03)
  const hero = el(
    "header",
    { class: "pwx-hero pwx-rise r1" },
    el("div", { class: "pwx-markwrap", html: stepMarkSvg("pwx") }),
    el("div", { class: "pw-title pwx-eyebrow", text: `${BRAND.name} 프리미엄` }),
    // 제목(2026-12-03 사용자와 함께 정함): 문제집은 한 학기에 한 권(한 학년 두 권)인데 이용권은 한 학년 전체라, 정가로도
    // 문제집 값의 4분의 1이 안 된다. 그래서 "문제집 한 권 값으로"를 "반의반 값"과 "한 학년"으로 바꿨다. 쉼표 뒤에서 두 줄.
    // 값을 올려 한 학년 문제집 값의 4분의 1(지금 기준 약 9천 원)을 넘기면 이 문구를 다시 본다.
    el("h1", { class: "pwx-h1", html: "문제집 반의반 값으로,<br>한 학년 과학을 통째로" }),
    // 제공기간 칩(2026-08-14 토스PG 심사 대응): "기간 제한 없음" 계열 문구는 PG 신고 제공기간
    // (12개월)과 불일치로 읽혀 심사 반려 사유가 된다 — 소장 = 12개월 보장 + 무상 연장으로 표기.
    // 칩 문구(2026-12-03 사용자 지정, 같은 날 최종): "소장용", "월 정기 결제 없음", "이용 전이면 7일 내 환불". 제공기간 칩은 뺐다.
    // 세 칩은 폰에서도 한 줄에 들어가야 한다(사용자 지시). 글자 크기와 옆 여백이 히어로 너비를 따라 줄어든다(paywall.css .pwx-chip).
    // 문구를 늘리면 한 줄이 깨지니 320, 360, 375 너비에서 다시 잰다. 가격 아래 줄(pernote)은 없앴다.
    // 제공기간(12개월과 무상 연장) 표기는 아래 확인 사항과 주문 확인 시트 두 곳이 진다(사용자 확인. qa/e2e-route가 본다).
    // "이용 7일 전까지"처럼 쓰면 뜻이 달라진다: 기준은 결제 후 7일 이내이면서 이용을 시작하기 전이다.
    el("ul", { class: "pwx-chips" }, trust("소장용"), trust("월 정기 결제 없음"), trust("이용 전이면 7일 내 환불")),
  );

  // ── 과목 선택 — 다중 선택(최소 1, 개수 제한 없음) ──
  // 과목 공개 게이트(2026-08-11) — 일반 사용자에게는 판매 목록도 과학 SKU만 보인다(수학은
  // 운영 계정·검토 모드·dev 전용). 카탈로그(core/purchase.ts SELLABLE_SUBJECTS)는 불변 — 노출만 거른다.
  // 2026-12-03 사용자 지시("수학은 감춰놔야지"): 운영 계정도 일반 사용자처럼 과학만 본다. 그전에는 운영 계정으로
  // 로그인하면 수학 SKU가 "이용중"으로 함께 보였다. 수학이 보이는 것은 검토 모드와 로컬 dev뿐이다(과목 탭과 같은 조건).
  const sellable = hasSubjectChoice() ? SELLABLE_SUBJECTS : SELLABLE_SUBJECTS.filter((s) => s.id.startsWith("sci-"));
  const owned = new Set(ownedPremiumSubjectIds());
  const firstAvailable =
    sellable.find((s) => s.id === opts.subjectId && !owned.has(s.id)) ?? sellable.find((s) => !owned.has(s.id));
  const wanted = (opts.subjectIds ?? []).filter((id) => !owned.has(id) && sellable.some((x) => x.id === id));
  const picked = new Set<string>(wanted.length ? wanted : firstAvailable ? [firstAvailable.id] : []);
  const count = el("span", { class: "pwx-scount" });
  const helper = el("div", { class: "helper", attrs: { role: "status", "aria-live": "polite" } });
  const subjectMsg = el("div", { class: "pwx-submsg", attrs: { role: "status", "aria-live": "polite" } });

  const chips = sellable.map((s) => {
    const isOwned = owned.has(s.id);
    const chip = el(
      "button",
      {
        class: `pwx-sub ${isOwned ? "owned" : ""}`,
        attrs: {
          type: "button",
          "aria-pressed": "false",
          // 보유분은 소장인지 30일 패스인지 스텁 저장이 구분하지 못한다 — 중립 표현 유지.
          ...(isOwned ? { "aria-label": `${s.name}, 이미 이용 중인 과목` } : {}),
        },
      },
      el("span", { class: "pwx-dot", html: icon("check", 11), attrs: { "aria-hidden": "true" } }),
      el("span", { text: s.name }),
      isOwned ? el("em", { class: "pwx-owned", text: "이용중" }) : null,
    );
    chip.addEventListener("click", () => {
      if (isOwned) {
        haptic(HAPTIC.deny);
        subjectMsg.textContent = "이미 이용 중인 과목이에요. 다시 결제되지 않아요.";
        return;
      }
      if (picked.has(s.id)) {
        if (picked.size === 1) {
          haptic(HAPTIC.tap);
          subjectMsg.textContent = "최소 1과목은 골라야 해요.";
          return;
        }
        picked.delete(s.id);
      } else {
        picked.add(s.id);
      }
      haptic(HAPTIC.tap);
      subjectMsg.textContent = "";
      refresh(true);
    });
    return { id: s.id, chip, isOwned };
  });
  const hint = el("div", { class: "pwx-hint" }); // 플랜·얼리버드 상태를 따라가는 동적 안내 — refresh()가 채운다
  const subs = el(
    "section",
    { class: "pwx-subjects pwx-rise r2", attrs: { "aria-label": "이용할 과목 고르기" } },
    el("div", { class: "pwx-shead" }, el("h2", { text: "이용할 과목 고르기" }), count),
    el("div", { class: "pwx-subs", attrs: { role: "group" } }, ...chips.map((c) => c.chip)),
    subjectMsg,
    hint,
  );

  // ── 이용 방법(플랜) — 30일 패스 vs 소장(추천·기본 선택). 얼리버드 동안은 섹션 자체를 그리지 않는다 ──
  let plan: PlanId = "own";
  const planCards: { id: PlanId; card: HTMLElement }[] = [];
  const mkPlan = (id: PlanId, name: string, price: string, desc: string, badge?: string): HTMLElement => {
    const card = el(
      "button",
      { class: "pwx-plan", attrs: { type: "button", "aria-pressed": "false" } },
      badge ? el("span", { class: "pwx-plan-badge", text: badge }) : null,
      el("span", { class: "pwx-plan-name", text: name }),
      el("span", { class: "pwx-plan-price" }, el("b", { text: price }), el("span", { text: " · 과목당" })),
      el("span", { class: "pwx-plan-desc", text: desc }),
    );
    card.addEventListener("click", () => {
      if (plan === id) return;
      plan = id;
      haptic(HAPTIC.tap);
      refresh(true);
    });
    planCards.push({ id, card });
    return card;
  };
  // 30일 패스가 닫혀 있으면(core/purchase.ts pass30Open, 2026-12-03) 고를 방법이 소장 하나뿐이라 이 섹션을 그리지 않는다.
  const plans = eb || !pass30Open()
    ? null
    : el(
        "section",
        { class: "pwx-plans pwx-rise r3", attrs: { "aria-label": "이용 방법 고르기" } },
        el("div", { class: "pwx-shead" }, el("h2", { text: "이용 방법 고르기" })),
        el(
          "div",
          { class: "pwx-plangrid", attrs: { role: "group" } },
          mkPlan("pass30", "30일 패스", won(PASS30.price), "시험 기간 한 달만 가볍게"),
          mkPlan("own", "소장", won(priceOf(1)), "12개월 보장, 이후에도 무상 연장", "추천"),
        ),
      );

  // ── 가격 카드: 영수증처럼 — 얼마를, 몇 번, 무엇에 내는지 한눈에 ──
  const pname = el("span", { class: "pwx-pname" });
  // 이름 옆 배지: 소장이면 "소장용", 30일 패스면 "30일 이용"(2026-12-03 사용자 지시로 "1회 결제"에서 바꿈). refresh()가 채운다.
  const badge = el("span", { class: "pwx-badge", text: "소장용" });
  const strike = el("del", { class: "pwx-strike" }); // 얼리버드 정가 취소선(정가 = priceOf 사다리)
  const amount = el("span", { class: "pwx-amount" });
  const pernote = el("div", { class: "pwx-pernote" });
  const save = el("div", { class: "pwx-save" });
  const up = el("div", { class: "pwx-up" }); // 30일 패스 → 소장 업셀 한 줄
  const inc = (html: string): HTMLElement =>
    el("div", { class: "pwx-inc" }, el("span", { class: "pwx-inc-ic", html: icon("check", 14) }), el("span", { html }));
  const card = el(
    "section",
    { class: `pwx-card pwx-rise ${plans ? "r4" : "r3"}`, attrs: { "aria-label": "가격 안내" } },
    el(
      "div",
      { class: "pwx-cmain" },
      el("div", { class: "pwx-prow" }, pname, badge),
      // "한 번만 내요"는 뺐다(2026-12-03 사용자 지시. 위의 "1회 결제" 배지와 칩이 같은 말을 한다). 대신 취소선 정가를 키웠다.
      el("div", { class: "pwx-arow" }, strike, amount),
      pernote,
      save,
      up,
    ),
    el(
      "div",
      { class: "pwx-cinc", attrs: { "aria-label": "이용권에 들어 있는 것" } },
      el("div", { class: "pwx-cinc-cap", text: "이용권에 들어 있어요" }),
      inc("모든 레슨과 실험, 개념 영상"),
      inc("단원 평가 무제한 재응시"),
      inc("오답노트와 취약 단원 맞춤 문제지"),
      inc("쉬는 시간 게임"),
      inc("<strong>새로운 콘텐츠가 추가되어도 모두 무료</strong>"),
    ),
  );

  // 환불 고지 — 전자상거래법 17조 6항: 청약철회가 제한된다는 사실을 사전에 표시해야
  // 이용 개시분의 환불 거절이 유효하다(불가 문구는 필수 고지이지 과잉이 아님).
  // 단위는 반드시 "과목"으로 명시 — 결제 전체 불가로 읽히면 미개시 과목의 철회권(가분 조항)과 충돌.
  // 소장 제공기간(2026-08-14 확정 — 토스PG 12개월 정책 대응): 유료 제공기간 = 결제일부터 12개월,
  // 이후는 "서비스가 제공되는 동안" 무상 연장. 구 "기간 제한 없이" 문구는 PG 신고 기간과 불일치라
  // 폐기 — "서비스가 제공되는 동안" 예방선(v4, '평생 보장' 분쟁 차단)은 무상 연장 절에 그대로 산다.
  // 미성년자 줄은 간결판(사용자 확정 2026-07-15). 전상법 13조 2항 의무 고지 원문("법정대리인이
  // 동의하지 않으면 미성년자 본인 또는 법정대리인이 취소할 수 있다")은 결제 오픈 시 토스PG 결제
  // 단계·이용약관에 반드시 명문화한다(CLAUDE.md 미성년자 취소권 항목 참조 — 여기서 지운 게 아니라 이전).
  // 간결판(2026-12-03): 가운데 정렬 한 문단이던 것을 짧은 세 줄로 나눴다. 담는 내용은 그대로다
  // (환불 불가 사전 고지, 제공기간 12개월과 무상 연장, 미성년자 보호자 동의, VAT 포함).
  const fine = el(
    "ul",
    { class: "pwx-fine", attrs: { "aria-label": "결제 전에 꼭 확인해요" } },
    el("li", {
      html:
        "결제 후 7일 이내에는 이용을 시작하지 않은 과목을 전액 환불해 드려요. " +
        "<b>이용을 시작한 과목은 환불이 불가능해요.</b> 무료 레슨으로 먼저 체험해 보세요.",
    }),
    el("li", {
      text:
        "소장의 유료 서비스 제공기간은 결제일부터 12개월이고, 그 뒤에도 서비스가 제공되는 동안 " +
        "추가 비용 없이 계속 이용할 수 있어요(무상 연장).",
    }),
    el("li", { text: "미성년자는 반드시 보호자의 동의를 얻어 결제해 주세요. 가격은 VAT 포함이에요." }),
  );
  // 환불 정책 전문 링크 — 파인프린트 요약의 근거 문서(public/refund.html 정본). 페이월은 9곳에서
  // prop 없이 열리는 화면이라 인앱 정책 화면 배선 대신 정적 원본을 새 탭으로 연다.
  const fineLink = el(
    "div",
    { class: "pwx-fine-links" },
    el("a", { class: "pwx-fine-link", text: "환불 정책", attrs: { href: `${base}refund.html`, target: "_blank", rel: "noopener" } }),
    el("span", { attrs: { "aria-hidden": "true" }, text: "·" }),
    el("a", { class: "pwx-fine-link", text: "이용약관", attrs: { href: `${base}terms.html`, target: "_blank", rel: "noopener" } }),
  );

  // ── CTA → 주문 확인 시트(체크아웃) — 결제 직전 관문(2026-08-13 토스PG 연동과 세트) ──
  // 전상법 13조 2항 의무 고지 원문 + 보호자 동의·주문 확인 체크(pay-order가 orders.guardian_consent로
  // 기록) + 결제 시점 사업자 정보 표기. 실제 결제창은 토스가 연다(카드/간편결제 통합결제창).
  const cta = el("button", { class: "btn cta" });
  cta.addEventListener("click", () => {
    if (picked.size === 0 || !salesOpen()) return; // 판매 개시 전에는 주문 확인 시트를 열지 않는다
    haptic(HAPTIC.tap);
    openCheckout();
  });

  // ── 부모님께 소개하기(2026-12-10, core/parentShare.ts + ui/parentShareSheet.ts) ──
  // 카드를 쥔 사람은 부모라, 결제 버튼 바로 아래에서 고른 과목의 소개 링크를 보낸다. 누르면 보내기 시트
  // (카카오톡, 문자, 링크 복사, 다른 앱)가 아래에서 올라온다. 판매가 닫혀 있거나 살 과목이 없으면 단추를 숨긴다(refresh).
  const ask = el(
    "button",
    { class: "pwx-ask", attrs: { "aria-haspopup": "dialog" } },
    el("span", { class: "pwx-ask-ic", html: icon("share", 15) }),
    el("span", { text: "부모님께 소개하기" }),
  );
  ask.addEventListener("click", () => {
    if (picked.size === 0) return;
    haptic(HAPTIC.tap);
    openParentShareSheet(elm, [...picked]);
  });

  function openCheckout(): void {
    const n = picked.size;
    const total = priceOfPlan(plan, n);
    const names = sellable.filter((s) => picked.has(s.id)).map((s) => s.name);
    const needLogin = purchaseNeedsLogin();
    const payLabel = needLogin ? "로그인하고 결제 진행" : `${won(total)} 결제하기`;

    const row = (k: string, v: string, strong = false): HTMLElement =>
      el("div", { class: "pwx-ord" }, el("span", { text: k }), el(strong ? "b" : "span", { text: v }));
    const msg = el("div", { class: "pwx-sheet-msg", attrs: { role: "status", "aria-live": "polite" } });
    const check = el("input", { attrs: { type: "checkbox", id: "pwx-consent" } }) as HTMLInputElement;
    const payBtn = el("button", { class: "btn cta pwx-paybtn", text: payLabel });
    const cancelBtn = el("button", { class: "pwx-sheet-cancel", text: "돌아가기" });
    const sheet = el(
      "div",
      { class: "pwx-sheet", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "주문 확인" } },
      el("div", { class: "pwx-sheet-grab", attrs: { "aria-hidden": "true" } }),
      el(
        "div",
        { class: "pwx-sheet-head" },
        el("h2", { text: "주문 확인" }),
        // 테스트 키 가동 중임을 화면에서 즉시 알 수 있게 — 라이브 키(live_ck_)로 바꾸면 자동 소멸.
        isTossTestMode() ? el("span", { class: "pwx-testchip", text: "테스트 결제" }) : null,
      ),
      row("과목", names.join(" · ")),
      row("이용 방법", plan === "pass30" ? `30일 패스 · 오늘부터 ${PASS30.days}일` : "소장 · 제공기간 12개월(이후 무상 연장)"),
      row("결제 금액", `${won(total)} · VAT 포함`, true),
      el(
        "label",
        { class: "pwx-consent" },
        check,
        el("span", {
          text: "주문 내용을 확인했어요. 만 19세 미만은 보호자(법정대리인)의 동의를 받고 결제해요.",
        }),
      ),
      // 전자상거래법 13조 2항 의무 고지 원문 — 계약 체결(결제) 시점 고지 요건. 지우지 말 것.
      el("p", {
        class: "pwx-sheet-fine",
        text:
          "법정대리인이 동의하지 않은 미성년자의 결제는 미성년자 본인 또는 법정대리인이 취소할 수 있어요. " +
          "결제는 토스페이먼츠 결제창에서 안전하게 진행되며, 이용을 시작하지 않은 과목은 7일 이내 전액 환불돼요. " +
          "결제하면 이용약관과 환불 정책에 동의한 것으로 봐요.",
      }),
      msg,
      payBtn,
      cancelBtn,
      el("div", { class: "pwx-sheet-biz" }, ...BIZ_INFO.map((line) => el("div", { text: line }))),
    );
    const scrim = el("div", { class: "pwx-scrim" }, sheet);
    const closeSheet = (): void => {
      scrim.classList.remove("on");
      window.setTimeout(() => scrim.remove(), 240); // 닫기는 응답이라 빠르게(모션 격상 ① 비대칭)
    };
    scrim.addEventListener("click", (e) => {
      if (e.target === scrim) closeSheet();
    });
    cancelBtn.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      closeSheet();
    });

    let busy = false;
    payBtn.addEventListener("click", async () => {
      if (busy) return;
      if (!check.checked) {
        haptic(HAPTIC.deny);
        msg.textContent = "주문 확인과 동의에 체크해 주세요.";
        return;
      }
      haptic(HAPTIC.tap);
      if (needLogin) {
        if (opts.onLogin) {
          closeSheet();
          opts.onLogin();
        } else {
          msg.textContent = "마이 탭 → 계정 관리에서 로그인한 뒤 다시 시도해 주세요.";
        }
        return;
      }
      busy = true;
      payBtn.classList.add("busy");
      payBtn.textContent = "결제창을 여는 중이에요…";
      const r = await buyPremium({ subjectIds: [...picked], plan, guardianConsent: true });
      if (r.r === "ok") {
        haptic(HAPTIC.done);
        closeSheet();
        opts.onUnlocked();
        return;
      }
      if (r.r === "redirect") {
        payBtn.textContent = "결제창으로 이동하고 있어요…";
        return; // 페이지가 곧 토스 결제창으로 떠난다 — 복귀 부팅(capturePaymentReturn)이 이어받는다
      }
      busy = false;
      payBtn.classList.remove("busy");
      payBtn.textContent = payLabel;
      if (r.r === "login") {
        if (opts.onLogin) {
          closeSheet();
          opts.onLogin();
        } else {
          msg.textContent = "마이 탭 → 계정 관리에서 로그인한 뒤 다시 시도해 주세요.";
        }
        return;
      }
      msg.textContent =
        r.r === "unavailable"
          ? "지금은 결제를 시작할 수 없어요. 잠시 후 다시 시도해 주세요."
          : r.r === "closed"
            ? "곧 판매를 시작해요. 조금만 기다려 주세요."
            : r.msg;
    });

    elm.appendChild(scrim);
    void scrim.offsetWidth; // reflow 기반 등장(comic 컷 문법) — rAF는 프리뷰 하니스에서 얼어 시트가 안 뜬다
    scrim.classList.add("on");
  }
  const secure = el(
    "div",
    { class: "pwx-secure" },
    el("span", { class: "pwx-secure-ic", html: icon("lock", 12) }),
    // 판매 개시 전(salesOpen() false)에는 잠긴 CTA의 이유를 같은 자리에서 알린다.
    el("span", {
      text: salesOpen()
        ? "안전한 결제 · 이용 전 과목은 7일 내 전액 환불"
        : "판매 준비 중이에요 · 무료 레슨은 지금 바로 이용할 수 있어요",
    }),
  );
  const restore = el("button", { class: "pw-restore", text: "이미 구매했나요? 구매 복원" });
  restore.addEventListener("click", async () => {
    haptic(HAPTIC.tap);
    const r = await restorePurchase();
    if (r === "ok") {
      haptic(HAPTIC.done);
      opts.onUnlocked();
    } else if (r === "login") {
      helper.textContent = "구매할 때 쓴 계정으로 로그인하면 이용권이 자동으로 복원돼요.";
      opts.onLogin?.();
    } else {
      helper.textContent = "복원할 구매 내역을 찾지 못했어요.";
    }
  });

  function refresh(pop = false): void {
    const n = picked.size;
    const total = n > 0 ? priceOfPlan(plan, n) : 0;
    chips.forEach((c) => {
      const on = picked.has(c.id);
      c.chip.classList.toggle("on", on);
      c.chip.setAttribute("aria-pressed", String(on));
    });
    planCards.forEach((p) => {
      const on = p.id === plan;
      p.card.classList.toggle("on", on);
      p.card.setAttribute("aria-pressed", String(on));
    });
    count.textContent = n > 0 ? `${n}과목 선택` : "전체 이용 중";
    if (n === 0) {
      pname.textContent = "모든 과목을 이용 중이에요";
      badge.style.display = "none";
      strike.style.display = "none";
      amount.textContent = "";
      pernote.textContent = "구매한 과목은 다시 결제되지 않아요.";
      pernote.style.display = "";
      save.style.display = "none";
      up.style.display = "none";
      hint.textContent = "";
      cta.textContent = "모든 과목을 이용 중이에요";
      cta.disabled = true;
      ask.hidden = true;
      return;
    }
    cta.disabled = false;
    ask.hidden = !salesOpen();
    const firstName = sellable.find((s) => picked.has(s.id))?.name ?? "";

    // 과목 아래 안내 — 상태 우선순위: 얼리버드 균일가 → 패스 균일가 → 보유분 안내 → 묶음 사다리.
    // 노출 과목이 3종 미만이면(공개 게이트 — 과학 2종) 닿을 수 없는 "3과목부터" 문구를 뺀다.
    hint.textContent = eb
      ? `지금은 얼리버드 할인가 · 몇 과목을 담아도 과목당 ${won(EARLY_BIRD.perSubject)}`
      : plan === "pass30"
        ? `30일 패스는 몇 과목이든 과목당 ${won(PASS30.price)} · 묶음 할인은 소장에 있어요`
        : owned.size > 0
          ? "이용 중인 과목은 다시 결제되지 않아요 · 새로 고른 과목만 결제해요"
          : sellable.length >= 3
            ? `담을수록 과목당 가격이 내려가요 · 3과목부터는 과목당 ${won(PER_SUBJECT_FLOOR)}`
            : "담을수록 과목당 가격이 내려가요 · 함께 담으면 묶음 할인";

    // 이름 줄(2026-12-03 사용자 지시): 소장은 과목 이름만("중1 과학"), 여럿이면 "2과목 선택". 소장이라는 말은 옆 배지가 한다.
    pname.textContent =
      plan === "pass30"
        ? n === 1
          ? `${firstName} 30일 패스`
          : `선택한 ${n}과목 30일 패스`
        : n === 1
          ? firstName
          : `${n}과목 선택`;
    badge.textContent = plan === "pass30" ? "30일 이용" : "소장용";
    badge.style.display = "";
    amount.textContent = won(total);
    strike.style.display = eb ? "" : "none";
    strike.textContent = eb ? won(priceOf(n)) : "";
    pernote.textContent =
      plan === "pass30"
        ? n === 1
          ? `오늘부터 ${PASS30.days}일 이용 · 자동 연장 없어요`
          : `과목당 ${won(PASS30.price)} · 오늘부터 ${PASS30.days}일 이용 · 자동 연장 없어요`
        : n === 1
          ? "" // 한 과목 소장은 가격 아래에 덧붙일 말이 없다(소장용, 결제 조건은 제목 아래 칩이 말한다)
          : `과목당 ${won(Math.round(total / n))}`;
    pernote.style.display = pernote.textContent ? "" : "none";
    // 절약 필: 얼리버드 = 희소성 문구만(금액 금지), 정가 소장 = 낱개 대비 묶음 절약액(2과목부터).
    // **얼리버드에 절약 금액을 쓰지 않는 이유(2026-07-27 사용자 확정 — 되돌리지 말 것)**: 얼리버드는
    // 과목당 균일가인데 정가 사다리는 과목을 더할 때마다 추가 비용이 다르다(2026-12-03 판: 6,000/5,000/6,300).
    // 그래서 정가 대비 과목당 절약액이 구간마다 들쭉날쭉해 계산 오류처럼 보인다(3,000/2,050/1,400/1,400.
    // 퍼센트로 바꿔도 같다). 할인 크기는 취소선(.pwx-strike)이 이미 시각적으로 전달하므로,
    // 필은 "기간 한정" 희소성만 진다(끝나는 날을 정하지 않았으므로 "2달" 같은 기간은 적지 않는다).
    const saved = eb ? priceOf(n) - total : plan === "own" ? saveOf(n) : 0;
    save.style.display = saved > 0 ? "" : "none";
    save.textContent = saved > 0 ? (eb ? "얼리버드 할인가 · 기간 한정" : `따로 살 때보다 ${won(saved)} 아껴요`) : "";
    up.style.display = plan === "pass30" ? "" : "none";
    up.textContent = plan === "pass30" ? "패스 세 번이면 소장 가격이에요 · 오래 볼 거면 소장이 이득" : "";
    cta.textContent =
      plan === "pass30"
        ? n === 1
          ? `${firstName} 30일 패스 시작하기`
          : `${n}과목 30일 패스 시작하기`
        : n === 1
          ? `${firstName} 소장하기`
          : `${n}과목 소장하기`;
    // 판매 스위치(core/purchase.ts SALES_OPEN): 개시 전에는 가격 안내는 그대로 두고 CTA만 잠근다.
    if (!salesOpen()) {
      cta.textContent = "곧 판매를 시작해요";
      cta.disabled = true;
    }
    if (pop) {
      amount.classList.remove("pwx-pop");
      void amount.offsetWidth;
      amount.classList.add("pwx-pop");
    }
  }
  refresh();

  // 결제 시점 사업자 정보 표기(전자상거래법 — project-biz-info 잔여 항목 이행, 2026-08-13).
  // 값은 core/brand.ts BIZ_INFO 단일 출처 — 빈 배열이면 아무것도 안 보인다(의도된 동작).
  const biz = el(
    "div",
    { class: "pwx-biz", attrs: { "aria-label": "사업자 정보" } },
    ...BIZ_INFO.map((line) => el("span", { text: line })),
  );
  const body = el("div", { class: "scroll pad pwx-body" }, hero, subs, plans, card, fine, fineLink, biz, helper);
  const footer = el("div", { class: "footer pwx-footer" }, cta, ask, secure, restore);
  // id는 URL 해시 동기(main.ts syncHash — #/pricing)의 판별 근거.
  const elm = el("section", { class: "screen", attrs: { id: "sc-paywall" } }, head, body, footer);
  return { el: elm };
}
