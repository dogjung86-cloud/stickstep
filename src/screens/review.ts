// 복습 탭 — 오답노트 + 취약 단원 문제 뽑기(프리미엄, screens/weakDrill.ts) + 질문하기(준비 중 카드).
// 취약 문제 뽑기는 오답노트의 lessonId·시험 진단과 같은 데이터가 근거라 오답노트와 한집에 산다
// (2026-07-12 IA 개편 — 마이페이지에 묻으면 발견성이 죽는다는 결론).

import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import { wrongNoteCount, isPremium, isReviewMode } from "../core/store";
import { gnav, type GnavKey } from "../ui/gnav";
import type { Screen } from "../core/router";

export function reviewScreen(o: {
  onTab: (k: GnavKey) => void;
  onOpenNotebook: () => void;
  onOpenDrill: () => void;
}): Screen {
  const { open, overcome } = wrongNoteCount();
  // 복습 탭 콘텐츠는 전부 프리미엄(2026-07-15 사용자 확정) — 잠금이면 골드 크라운 필만 표시하고
  // 게이트·페이월 안내는 main.ts(openNotebook·openWeakDrill)가 담당한다.
  const locked = !isPremium() && !isReviewMode();
  const crown = (): HTMLElement => el("i", { class: "prep-pill gold", html: `${icon("crown", 11)}<span>프리미엄</span>` });

  const nb = el(
    "button",
    { class: "nb-entry" },
    el("span", { class: "nb-entry-ic", html: icon("book", 18) }),
    el("span", { class: "nb-entry-t", text: "오답노트" }),
    locked ? crown() : null,
    el("span", { class: "nb-entry-n", text: open > 0 ? `${open}문항 대기` : overcome > 0 ? "전부 해결!" : "아직 비어 있어요" }),
    el("span", { class: "nb-entry-go", html: icon("chevron", 16) }),
  );
  nb.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onOpenNotebook();
  });

  // 취약 단원 문제 뽑기
  const drillLocked = locked;
  const drill = el(
    "button",
    { class: "prep-card accent" },
    el("span", { class: "prep-ic", html: icon("target", 20) }),
    el(
      "span",
      { class: "prep-tx" },
      el(
        "b",
        {},
        el("span", { text: "취약 단원 문제 뽑기" }),
        drillLocked ? el("i", { class: "prep-pill gold", html: `${icon("crown", 11)}<span>프리미엄</span>` }) : null,
      ),
      el("span", { class: "prep-desc", text: "소단원을 직접 골라 나만의 맞춤 문제지를 만들어요" }),
    ),
    el("span", { class: "nb-entry-go", html: icon("chevron", 16) }),
  );
  drill.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onOpenDrill();
  });


  // 질문하기(AI 튜터) 카드는 2026-12-03 사용자 결정으로 뺐다(main.ts의 같은 날 메모).

  // 상단 뒤로가기(학습 탭 복귀, 2026-07-20 — 도전·마이 탭과 공통 문법)
  const backToHome = el("button", { class: "tab-back", attrs: { "aria-label": "학습 탭으로 돌아가기" }, html: icon("back", 19) });
  backToHome.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onTab("home");
  });

  const elm = el(
    "section",
    { class: "screen tabscr", attrs: { id: "sc-review" } },
    el(
      "div",
      { class: "tab-head" },
      el("div", { class: "tab-head-row" }, backToHome, el("div", { class: "h1 sm", text: "복습" })),
      el("div", { class: "sub", text: "틀린 문제를 내 것으로 만드는 곳이에요." }),
    ),
    el(
      "div",
      { class: "scroll" },
      el(
        "div",
        { class: "pad" },
        nb,
        drill,
        el("div", { class: "tab-footnote", text: "복습으로 다시 맞힌 문제는 오답노트에서 자동으로 해결 처리돼요." }),
      ),
    ),
    gnav("review", o.onTab),
  );

  return { el: elm };
}
