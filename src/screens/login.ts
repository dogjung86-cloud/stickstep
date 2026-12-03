// 로그인·마이페이지 — 소셜 로그인(구글·카카오)과 로그인 후 내 정보/학습 요약.
// 정책: 로그인은 강요하지 않는다 — 학습은 로그인 없이 가능하고, 기록은 기기에 저장.
// 네이버는 Supabase 미지원이라 버튼을 두지 않는다(수요 확인 후 커스텀 구현 검토).
// Supabase 환경변수(.env.local)가 없으면 스텁 모드(안내 스낵만) — dev·e2e에서 백엔드 없이 동작.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import { stickAvatar } from "../ui/avatar";
import { ACCOUNT_ART, STUDY_ART } from "../ui/sketchArt";
import { getState, currentStreak, wrongNoteCount, applySyncedState } from "../core/store";
import type { Screen } from "../core/router";
import { consumeAuthError, currentUser, deleteAccount, isAuthConfigured, onAuthChange, signInWith, signInWithEmailPassword } from "../core/auth";
import type { AuthUser, OAuthProvider } from "../core/auth";

// 간이 소셜 마크 — 외부 이미지 없이 브랜드가 연상되는 최소 글리프
const G_MARK = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="3.2" stroke-linecap="round">
  <path d="M20 12a8 8 0 1 1-2.3-5.6" stroke="#4285F4"/>
  <path d="M20 12h-8" stroke="#34A853"/>
</svg>`;
const KAKAO_MARK = `<svg viewBox="0 0 24 24" width="20" height="20" fill="#3C1E1E">
  <path d="M12 4C7 4 3 7.2 3 11.2c0 2.6 1.7 4.8 4.3 6.1l-1 3.7 4-2.4c.6.1 1.1.1 1.7.1 5 0 9-3.2 9-7.2S17 4 12 4z"/>
</svg>`;

const PROVIDER_LABEL: Record<string, string> = { google: "Google", kakao: "카카오", email: "이메일" };

const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || "/";

/** 비로그인 히어로: 스플래시 정착 컷과 같은 "공부하자!" 머리띠 스틱맨(코드 그림 public/sketch/splash/study.svg).
 *  파란 원 프레임에 가두지 않고 흰 배경 그대로 둔다(사용자 확정 2026-07-21).
 *  lazy 금지(.scroll 안 이미지 공통 규칙), 로드 실패 시 파란 원 + 스틱맨 쌤 폴백. */
function heroArt(): HTMLElement {
  const host = el("div", { class: "login-study", attrs: { "aria-hidden": "true" } });
  const img = el("img", { attrs: { src: base + STUDY_ART, alt: "" } }) as HTMLImageElement;
  img.addEventListener("error", () => {
    host.className = "login-ava"; // 폴백은 기존 원형 프레임 문법으로
    host.replaceChildren(stickAvatar("wave"));
  });
  host.appendChild(img);
  return host;
}

/** 로그인 계정 관리 히어로: 책을 펼쳐 놓고 읽는 스틱맨(코드 그림 public/sketch/account.svg). */
function accountHeroArt(): HTMLElement {
  const host = el("div", { class: "login-study login-account-study", attrs: { "aria-hidden": "true" } });
  const img = el("img", { attrs: { src: base + ACCOUNT_ART, alt: "" } }) as HTMLImageElement;
  img.addEventListener("error", () => {
    host.className = "login-ava";
    host.replaceChildren(stickAvatar("wave"));
  });
  host.appendChild(img);
  return host;
}

export function loginScreen(
  onClose: () => void,
  extras?: { onOpenNotebook?: () => void; onOpenPolicy?: () => void; onOpenTerms?: () => void; onLoggedIn?: () => void },
): Screen {
  let offAuth: (() => void) | null = null;
  const unsub = (): void => {
    offAuth?.();
    offAuth = null;
  };
  const leave = (): void => {
    unsub();
    onClose();
  };

  const close = el("button", { class: "backbtn", attrs: { "aria-label": "닫기" }, html: icon("x", 22) });
  close.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    leave();
  });
  const head = el("div", { class: "obhead" }, close, el("div", {}), el("div", { style: "width:38px" }));

  let snackTimer = 0;
  const snackEl = el("div", { class: "snack" });
  function snack(msg: string): void {
    snackEl.textContent = msg;
    snackEl.classList.add("show");
    window.clearTimeout(snackTimer);
    snackTimer = window.setTimeout(() => snackEl.classList.remove("show"), 2200);
  }

  const body = el("div", { class: "scroll pad" });
  const footer = el("div", { class: "footer" });

  let busy = false; // OAuth 이동 중 중복 탭 방지

  const social = (cls: string, mark: string, label: string, onTap: () => void): HTMLElement => {
    const b = el("button", { class: `login-btn ${cls}` }, el("span", { class: "login-mark", html: mark }), el("span", { text: label }));
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      onTap();
    });
    return b;
  };

  /** 오답노트 진입 카드 — 로그인된 계정 관리 화면에서만. 비로그인 로그인 유도 화면에서는 뺐다
   *  (2026-07-21 사용자 확정 — 화면의 본론은 로그인 CTA, 오답노트 정본 진입은 복습 탭). */
  const notebookCard = (): HTMLElement | null => {
    if (!extras?.onOpenNotebook) return null;
    const { open, overcome } = wrongNoteCount();
    const label = open > 0 ? `${open}문제 대기 중` : overcome > 0 ? "전부 해결" : "아직 비어 있어요";
    const c = el(
      "button",
      { class: "nb-entry" },
      el("span", { class: "nb-entry-ic", html: icon("bulb", 18) }),
      el("span", { class: "nb-entry-t", text: "오답노트" }),
      el("span", { class: "nb-entry-n", text: label }),
      el("span", { class: "nb-entry-go", html: icon("chevron", 16) }),
    );
    c.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      extras.onOpenNotebook?.();
    });
    return c;
  };

  /** 개인정보처리방침 링크(밑줄 텍스트 버튼) — 진입은 main.ts openPolicy가 연결한다. */
  const policyLink = (): HTMLElement => {
    const b = el("button", { class: "legal-link", text: "개인정보처리방침" });
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      extras?.onOpenPolicy?.();
    });
    return b;
  };

  /** 이용약관 링크(밑줄 텍스트 버튼). 진입은 main.ts openTerms가 연결한다. */
  const termsLink = (): HTMLElement => {
    const b = el("button", { class: "legal-link", text: "이용약관" });
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      extras?.onOpenTerms?.();
    });
    return b;
  };

  /** 회원탈퇴 — 밑줄 텍스트로 절제해 두고, 누르면 그 자리에서 경고 카드로 바뀌는 2단 확인. */
  let withdrawBusy = false;
  const withdrawArea = (): HTMLElement => {
    const wrap = el("div", { class: "acct-danger" });
    const openBtn = el("button", { class: "withdraw-open", text: "회원탈퇴" });
    openBtn.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      wrap.replaceChildren(confirmCard());
    });
    const confirmCard = (): HTMLElement => {
      const go = el("button", { class: "btn-danger", text: "모두 삭제하고 탈퇴하기" });
      const cancel = el("button", { class: "btn-ghost", text: "취소" });
      cancel.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        wrap.replaceChildren(openBtn);
      });
      go.addEventListener("click", () => {
        if (withdrawBusy) return;
        withdrawBusy = true;
        go.textContent = "탈퇴 처리 중…";
        go.setAttribute("disabled", "");
        void deleteAccount().then((r) => {
          withdrawBusy = false;
          if (r.ok) {
            // 성공 — onAuthChange가 화면을 비로그인 상태로 다시 그린다. 스낵만 남긴다.
            // 기기 데이터 소유 표식 해제: 주인 계정이 소멸했으니 게스트 귀속(재가입 시 병합 부활 —
            // 해제하지 않으면 sync.ts 계정 전환 교체가 본인 기기 기록을 날린다).
            // 내 학교는 학습 기록이 아니라 계정에 딸린 개인정보라 기기에서도 함께 지운다.
            applySyncedState({ syncedUserId: null, school: null });
            snack("탈퇴가 끝났어요. 이 기기의 학습 기록은 그대로 남아 있어요.");
          } else {
            go.textContent = "모두 삭제하고 탈퇴하기";
            go.removeAttribute("disabled");
            snack(`탈퇴하지 못했어요: ${r.reason ?? "잠시 후 다시 시도해 주세요"}`);
          }
        });
      });
      return el(
        "div",
        { class: "withdraw-card" },
        el("div", { class: "wd-title", text: "정말 탈퇴할까요?" }),
        el("div", {
          class: "wd-desc",
          text: "서버에 저장된 계정·학습 기록·이용권 정보가 모두 삭제되고 되돌릴 수 없어요. 이 기기에 남아 있는 기록은 지워지지 않지만, 다른 기기에서 다시 이어받을 수는 없게 돼요.",
        }),
        go,
        cancel,
      );
    };
    wrap.appendChild(openBtn);
    return wrap;
  };

  /** 이메일 로그인(2026-08-14 토스PG 심사 대응) — 소셜 아래 접힘 토글로 절제해 둔다.
   *  가입 UI는 없다(가입 정본은 소셜) — 심사용 테스트 계정·운영 발급 계정의 진입 경로.
   *  성공 시 onAuthChange 재렌더가 로그인 화면을 그린다(소셜과 동일 경로). */
  let emailBusy = false;
  const emailLoginArea = (): HTMLElement => {
    const wrap = el("div", { class: "login-email" });
    const toggle = el("button", { class: "login-email-toggle", text: "이메일로 로그인" });
    const em = el("input", {
      class: "login-input",
      attrs: { type: "email", placeholder: "이메일", autocomplete: "username", inputmode: "email", "aria-label": "이메일" },
    }) as HTMLInputElement;
    const pw = el("input", {
      class: "login-input",
      attrs: { type: "password", placeholder: "비밀번호", autocomplete: "current-password", "aria-label": "비밀번호" },
    }) as HTMLInputElement;
    const go = el("button", { class: "login-btn email", attrs: { type: "submit" } }, el("span", { text: "로그인" }));
    const form = el("form", { class: "login-email-form" }, em, pw, go) as HTMLFormElement;
    toggle.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      if (!isAuthConfigured()) {
        snack("이메일 로그인은 앱 출시와 함께 열려요!");
        return;
      }
      wrap.classList.add("open");
      em.focus();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (emailBusy || busy) return;
      const email = em.value.trim();
      if (!email || !pw.value) {
        snack("이메일과 비밀번호를 입력해 주세요.");
        return;
      }
      emailBusy = true;
      go.setAttribute("disabled", "");
      (go.firstChild as HTMLElement).textContent = "로그인 중…";
      void signInWithEmailPassword(email, pw.value).then((r) => {
        emailBusy = false;
        go.removeAttribute("disabled");
        (go.firstChild as HTMLElement).textContent = "로그인";
        // 성공은 onAuthChange 재렌더가 처리 — 실패만 이 화면에서 알린다.
        if (!r.ok) snack(`로그인하지 못했어요: ${r.reason ?? "잠시 후 다시 시도해 주세요"}`);
      });
    });
    wrap.append(toggle, form);
    return wrap;
  };

  const startOAuth = (provider: OAuthProvider, label: string): void => {
    if (busy) return;
    busy = true;
    // 구글은 GIS 원탭이면 이 페이지 안에서 끝난다 — "이동할게요" 단정 대신 중립 문구(2026-07-21).
    snack(`${label} 로그인을 시작할게요…`);
    void signInWith(provider).then((r) => {
      if (r === "redirect") return; // 공급자 페이지로 떠나는 중 — busy는 풀지 않는다
      busy = false;
      if (r === "error") snack("로그인 연결에 실패했어요. 잠시 후 다시 시도해 주세요.");
      // "done"은 onAuthChange 재렌더가 로그인 화면을 그리고, "cancel"(원탭 카드 닫음)은 조용히 복귀.
    });
  };

  function renderSignedOut(): void {
    footer.classList.remove("login-footer-empty");
    const hero = el(
      "div",
      { class: "login-hero" },
      heroArt(),
      el("div", { class: "pw-title", text: "로그인하고 기록을 지켜요" }),
      el("div", { class: "pw-sub", text: "기기를 바꿔도 학습 기록과 이용권이 그대로 이어져요." }),
    );
    const live = isAuthConfigured();
    const buttons = el(
      "div",
      { class: "login-list" },
      social("google", G_MARK, "Google로 계속하기", () =>
        live ? startOAuth("google", "구글") : snack("구글 로그인은 앱 출시와 함께 열려요!"),
      ),
      social("kakao", KAKAO_MARK, "카카오로 계속하기", () =>
        live ? startOAuth("kakao", "카카오") : snack("카카오 로그인은 앱 출시와 함께 열려요!"),
      ),
    );
    // 문구는 무료/프리미엄 구분을 정직하게(2026-07-21 사용자 확정) — 구 "모든 학습" 문구 폐기.
    const note = el("div", { class: "login-note", text: "로그인 없이 일부 단원을 학습할 수 있어요. 프리미엄 회원은 과목별 모든 콘텐츠를 이용할 수 있어요." });
    // 동의 고지 — 로그인은 방침 동의를 전제로 하고, 만 14세 미만은 보호자 동의가 필요하다(방침 6조).
    const legal = el(
      "div",
      { class: "login-legal" },
      el("span", { text: "로그인하면 " }),
      termsLink(),
      el("span", { text: "과 " }),
      policyLink(),
      el("span", { text: "에 동의한 것으로 봐요." }),
      el("br", {}),
      el("span", { text: "만 14세 미만은 보호자(법정대리인) 동의가 필요해요." }),
    );
    body.replaceChildren(hero, buttons, emailLoginArea(), note, legal);

    const later = el("button", { class: "btn-ghost", text: "나중에 할게요" });
    later.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      leave();
    });
    footer.replaceChildren(later);
  }

  function renderSignedIn(u: AuthUser): void {
    const who = u.name ?? u.email ?? "회원";
    const via = PROVIDER_LABEL[u.provider ?? ""] ?? "소셜";
    const hero = el(
      "div",
      { class: "login-hero" },
      accountHeroArt(),
      el("div", { class: "pw-title", text: who }),
      el("div", { class: "pw-sub", text: u.email ? `${via} 계정 · ${u.email}` : `${via} 계정으로 로그인됨` }),
    );

    // 나의 학습 요약 — 홈 칩과 같은 수치(스트릭·XP)에 완료 레슨 수를 더해 한눈에.
    const st = getState();
    const doneCount = Object.values(st.lessons).filter((l) => l.done).length;
    const stat = (num: string, label: string): HTMLElement =>
      el("div", { class: "my-stat" }, el("b", { text: num }), el("span", { text: label }));
    const stats = el(
      "div",
      { class: "my-stats" },
      stat(`${currentStreak()}일`, "연속 학습"),
      stat(`${st.totalXp}`, "스텝"),
      stat(`${doneCount}개`, "완료한 레슨"),
    );

    const note = el("div", { class: "login-note", text: "학습 기록이 자동으로 저장·동기화돼요. 다른 기기에서 같은 계정으로 로그인하면 기록이 이어져요." });
    const legal = el("div", { class: "login-legal" }, policyLink());
    body.replaceChildren(hero, stats, note, legal, withdrawArea());
    const nb = notebookCard();
    if (nb) body.insertBefore(nb, note);

    footer.replaceChildren();
    footer.classList.add("login-footer-empty");
  }

  function render(): void {
    const u = currentUser();
    if (u) renderSignedIn(u);
    else renderSignedOut();
  }

  // id는 URL 해시 동기(main.ts syncHash — #/login)의 판별 근거.
  const elm = el("section", { class: "screen", attrs: { id: "sc-login" } }, head, body, footer, snackEl);
  // 등록 즉시 1회 렌더 + 이후 로그인/로그아웃에 반응. 해제는 leave()와 라우터 onExit 양쪽에서(중복 안전).
  // 이 화면에서 방금 로그인이 일어난 순간(비로그인 → 로그인)은 계정 화면을 그리지 않고 목적지로
  // 보낸다(2026-08-15 사용자 확정 — 기본 = 메인 지도, 결제 유도 로그인 = 페이월 복귀. main.ts openLogin).
  // 로그인된 상태로 연 계정 관리 화면(마이 탭 경유)과 회원탈퇴(로그인 → 비로그인)는 기존 렌더 유지.
  let wasSignedIn = !!currentUser();
  offAuth = onAuthChange(() => {
    const signedIn = !!currentUser();
    if (signedIn && !wasSignedIn && extras?.onLoggedIn) {
      unsub();
      extras.onLoggedIn();
      return;
    }
    wasSignedIn = signedIn;
    render();
  });
  // OAuth 복귀가 에러였다면 원인을 보여 준다(조용한 실패 금지 — 실기기 디버깅의 유일한 창구)
  const authErr = consumeAuthError();
  if (authErr) window.setTimeout(() => snack(`로그인이 중단됐어요: ${authErr}`), 350);
  return { el: elm, onExit: unsub };
}
