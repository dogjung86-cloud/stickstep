import { findEpisode, episodeOfLesson, isVideoVisible, isVideoLocked, type VideoEpisode } from "./content/videos";
import { paidUsePending, confirmPaidUse } from "./core/paidUse";
import { openPaidUseSheet } from "./ui/paidUseGate";
import { videoScreen } from "./screens/video";
import { runningLoops } from "./core/anim";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/ui.css";
import "./styles/video.css";
import "./styles/bio3.css";
import "./styles/bio3-hook.css";
import "./styles/bio4.css";
import "./styles/bio6.css";
import "./styles/bio4-hook.css";
import "./styles/opener.css";
import "./styles/opener-u2rest.css";
import "./styles/opener-u1.css";
// 중1 과학 v5(랩과 도입 재제작, 2026-11-12) 단원별 시트. 단원을 맡은 세션은 자기 시트만 채운다(접두 .uNx-, 도입은 .opn-uN-)
import "./styles/u1v5.css";
import "./styles/u2v6.css";
import "./styles/u3v5.css";
import "./styles/u4v5.css";
import "./styles/u5v5.css";
import "./styles/u6v5.css";
import "./styles/u7v5.css";
// 중2 과학 v5(전면 재제작, 2026-11-12) 단원별 시트. 접두 .g2uNx-, 도입은 .opn-g2uN-
import "./styles/g2u1v5.css";
import "./styles/g2u2v5.css";
import "./styles/g2u3v5.css";
import "./styles/g2u4v5.css";
import "./styles/g2u5v5.css";
import "./styles/g2u6v5.css";
import "./styles/g2u6ride.css";
import "./styles/g2u7v5.css";
import "./styles/g2u8v5.css";
import "./styles/plant3.css";
import "./styles/plant3-hook.css";
import "./styles/body3.css";
import "./styles/body3-hook.css";
import "./styles/math.css";
import "./styles/math2.css";
import "./styles/body-hook.css";
import "./styles/body.css";
import "./styles/policy.css";
import "./styles/stickavatar.css";
import "./styles/game.css";
import "./styles/plant2.css";
import "./styles/soc.css";
import "./styles/his.css";
import "./styles/desktop.css";
import "./styles/wide.css";
import "./styles/school.css";
import "./styles/refund.css";
import { initWide } from "./core/wide";

import { nav } from "./core/router";
import { parseRoute, writeHash } from "./core/route";
import type { AppRoute } from "./core/route";
import { getState, completeLesson, setOnboarding, setViewSubject, setViewGrade, getViewSubject, getViewGrade, isPremium, isReviewMode, setPremiumOverride, setAdminOverride, canSeeAllSubjects, hasSubjectChoice, isDone, setLastUnit, recentUnit } from "./core/store";
// AI 튜터(질문하기, 스틱쌤)는 2026-12-03 사용자 결정으로 뺐다(범용 AI가 충분히 좋아져 유료 기능으로 둘 이유가 없다).
// 배선만 풀었고 screens/tutor.ts, core/tutor.ts, styles/tutor.css 파일은 남겨 두었다. 되살리려면 이 커밋을 되돌린다.
import { splashScreen } from "./screens/splash";
import { subjectScreen } from "./screens/subject";
import { loginScreen } from "./screens/login";
import { notebookScreen, tidyStaleWrongNotes } from "./screens/notebook";
import { homeScreen } from "./screens/home";
import { doneScreen } from "./screens/done";
import { reviewScreen } from "./screens/review";
import { challengeScreen } from "./screens/challenge";
import { myScreen } from "./screens/my";
import type { GnavKey } from "./ui/gnav";
import { paywallScreen } from "./screens/paywall";
import { policyScreen } from "./screens/policy";
import { examScreen } from "./screens/exam";
import { weakDrillScreen } from "./screens/weakDrill";
import { createLessonPlayer } from "./lessons/player";
import { findLesson, findUnit, isPremiumLocked, passIdOfUnit, subjectOfUnit, gradeOfUnit } from "./content/curriculum";
import { initAuth, onAuthChange, isPrivilegedUser, currentUser, isAuthConfigured, hasStoredSession } from "./core/auth";
import { initSync } from "./core/sync";
import { capturePaymentReturn, resumePaymentConfirm } from "./core/purchase";

const frame = document.getElementById("frame")!;
nav.init(frame);

// 넓은 화면은 자동 전환이다(2026-11-14 사용자 확정. 2026-07-20의 "켠 사람만"을 뒤집었다).
// 마이 탭 "넓은 화면 레이아웃" 줄은 끄는 스위치(store.wideOff)이고, 바꾸면 core/wide.ts refreshWide()가 그 자리에서 반영한다.
initWide(); // 넓은 화면(태블릿 가로, PC)이면 스위치 없이 넓은 배치로(core/wide.ts가 html.wide와 html.dt를 붙인다)

// 마지막으로 연 단원 — 레슨 완료·X 이탈 후 홈이 그 단원 지도로 돌아가게 한다.
let lastUnitId: string | undefined;
// 새 레슨 첫 완료 귀환 시 홈 걷기 연출(README design/ "걷기 트리거 확정") — goHome이 1회 소비한다.
let walkFromLessonId: string | undefined;
// 현재 탭(하드웨어 뒤로가기 판단 근거) — goHome/goTab이 갱신한다.
let currentTab: GnavKey = "home";
// 스플래시는 앱을 열 때마다 거치는 공개 메인 화면이다. 세션 복원이 늦게 끝나도 버튼 문구가
// "한번 둘러보기" → "학습 이어가기"로 즉시 맞춰지도록 현재 스플래시의 갱신 함수를 잡아 둔다.
let updateSplashAuth: ((signedIn: boolean) => void) | null = null;

function goHome(): void {
  currentTab = "home";
  const walkFrom = walkFromLessonId;
  walkFromLessonId = undefined;
  nav.reset(
    homeScreen(
      openLesson,
      lastUnitId,
      { onOpenExam: openExam, onTab: goTab, onOpenNotebook: openNotebook, onOpenSplash: () => showSplash(true), onOpenVideo: openVideo },
      { walkFrom },
    ),
  );
}

/** 스플래시의 "학습 이어가기" — 마지막 대단원의 과목·학년을 복원한 뒤 그 지도에 초점을 맞춘다.
 *  과목 공개 게이트가 닫혀 있으면 숨김 과목(수학·사회·역사)의 최근 단원은 복귀 목적지가 될 수
 *  없다(과거에 열어 본 기록이 있어도 과학 지도로) — 진행 기록 자체는 보존된다. */
function resumeLearning(): void {
  const recent = recentUnit();
  if (recent && findUnit(recent) && (canSeeAllSubjects() || subjectOfUnit(recent) === "sci")) {
    lastUnitId = recent;
    setViewSubject(subjectOfUnit(recent));
    setViewGrade(gradeOfUnit(recent));
  }
  goHome();
}

/** 하단 탭 전환(2026-07-12 IA 개편) — 탭은 스택을 쌓지 않고 reset으로 갈아끼운다. */
function goTab(k: GnavKey): void {
  // 과목 탭은 지금 검토 모드와 dev에서만 선다(store.hasSubjectChoice). 닫혀 있는데 들어오는 길
  // (예전 주소 #/subjects)은 학습 탭으로 돌린다.
  if (k === "subjects" && !hasSubjectChoice()) k = "home";
  currentTab = k;
  if (k === "home") {
    goHome();
  } else if (k === "subjects") {
    // 과목 탭(2026-07-20 신설) — 허브를 탭 화면으로. 과목을 고르면 pickSubject가 학습 탭으로 점프(런처형).
    nav.reset(
      subjectScreen({
        mode: "hub",
        onTab: goTab,
        onPickScience: () => pickSubject("sci"),
        onPickMath: () => pickSubject("math"),
        onPickSoc: () => pickSubject("soc"),
        onPickHis: () => pickSubject("his"),
      }),
    );
  } else if (k === "review") {
    nav.reset(
      reviewScreen({
        onTab: goTab,
        onOpenNotebook: openNotebook,
        onOpenDrill: openWeakDrill,
      }),
    );
  } else if (k === "challenge") {
    nav.reset(
      challengeScreen({
        onTab: goTab,
        onPlayStepRush: openStepRush,
        onPlayCosmo: openCosmoMerge,
        onPlayOneStroke: openOneStroke,
        onPlayLaserMaze: openLaserMaze,
      }),
    );
  } else {
    nav.reset(
      myScreen({
        onTab: goTab,
        onOpenAccount: openLogin,
        onOpenPaywall: (onUnlocked) =>
          nav.go(
            paywallScreen({
              onLogin: () => openLogin("back"),
              sub: "모든 프리미엄 레슨과 단원 평가 재응시를 열 수 있어요.",
              onUnlocked: () => {
                nav.back();
                onUnlocked?.();
              },
              onClose: () => nav.back(),
            }),
          ),
        onOpenPolicy: openPolicy,
        onOpenRefund: openRefund,
        onOpenTerms: openTerms,
        onOpenOrders: openOrders,
      }),
    );
    // 비로그인 유저의 마이 탭 = 로그인 유도 창구(2026-07-20 사용자 확정) — 마이 화면 위에
    // 로그인 화면을 얹는다(닫으면 마이 화면). 스텁 모드(env 없음 — dev·e2e)는 로그인이 불가하니 생략.
    // 세션 토큰 흔적이 있으면(부팅 복원이 끝나기 전일 수 있음) 띄우지 않는다 — 복원이 끝나는 순간
    // 비로그인 로그인 화면이 로그인된 모습으로 뒤바뀌는 경합 혼란 차단(2026-07-21 사용자 보고).
    if (isAuthConfigured() && !currentUser() && !hasStoredSession()) openLogin();
  }
}

// ── 안드로이드 하드웨어(브라우저) 뒤로가기 = 앱 내 뒤로가기(2026-07-20 사용자 피드백) ──
// 가드 히스토리 상태 1개를 유지: 루트(학습 탭 홈)가 아니면 pushState로 back을 가로채 두고,
// popstate가 오면 앱 내 이전 화면으로 이동한다. 루트에선 무장하지 않아(가드도 반납) 다음
// back이 자연스럽게 사이트를 떠난다. Capacitor WebView의 하드웨어 back도 같은 경로를 탄다.
let historyArmed = false;
// 히스토리 방향 판별 인덱스(2026-08-14) — 크롬은 해시 이동(주소창 수정·location.hash 대입)에도
// popstate를 쏜다. 엔트리마다 ssIdx를 심어 두면 popstate에서 "인덱스가 줄었다 = 진짜 뒤로가기 →
// appBack" / "늘었다·없다 = 해시 전진 내비 → 라우트 적용"을 가를 수 있다(없으면 해시 이동이
// appBack으로 오인돼 방금 연 화면이 닫히는 실사고 — qa/e2e-route.mjs [D] 회귀 가드).
let histIdx = 0;
try {
  history.replaceState({ ...((history.state as object | null) ?? {}), ssIdx: 0 }, "");
} catch {
  /* 무시 */
}
function armHistory(): void {
  if (!historyArmed) {
    history.pushState({ stickstep: true, ssIdx: histIdx + 1 }, "");
    histIdx += 1;
    historyArmed = true;
  }
}
/** 앱 내 뒤로가기 — 스택이 쌓였으면 pop, 루트의 비홈 탭이면 학습 탭으로. 처리했으면 true. */
function appBack(): boolean {
  if (nav.depth > 1) {
    nav.back();
    return true;
  }
  if (getState().onboarded && currentTab !== "home") {
    goTab("home");
    return true;
  }
  return false;
}
window.addEventListener("popstate", (e) => {
  // popstate 직후의 hashchange는 여기서 이미 처리한 이동 — 라우트 재적용을 잠깐 막는다
  // (이중 내비 차단, core/route.ts 계약 ②).
  hashFromPop = true;
  window.setTimeout(() => (hashFromPop = false), 80);
  const s = (e.state as { ssIdx?: number } | null)?.ssIdx;
  if (typeof s === "number" && s < histIdx) {
    // 인덱스 감소 = 진짜 뒤로가기(하드웨어 back·가드 반납) → 앱 내 뒤로가기
    histIdx = s;
    historyArmed = false;
    appBack(); // 이동이 일어나면 nav 변경 훅이 필요 시 다시 무장한다
    // 되돌아온 엔트리에는 예전에 써 둔 해시가 그대로 있다. 지금 화면에 맞춰 다시 쓴다(2026-11-11).
    // 가드 반납(루트 복귀 때의 history.back)은 화면 이동이 없어 nav 변경 훅이 돌지 않는다. 그 사이
    // 학습 탭의 과목이 바뀌었으면 주소만 이전 과목으로 남아, 같은 주소를 다시 쳐도 아무 일이 없고
    // 새로고침하면 이전 과목으로 돌아갔다. writeHash는 같은 주소면 아무것도 하지 않는다.
    syncHash();
    return;
  }
  // 인덱스 없음(새 해시 엔트리)·증가(브라우저 앞으로가기) = 주소 이동 — 라우트로 처리.
  if (typeof s === "number") {
    histIdx = s;
  } else {
    histIdx += 1;
    try {
      history.replaceState({ ...((history.state as object | null) ?? {}), ssIdx: histIdx }, "");
    } catch {
      /* 무시 */
    }
  }
  historyArmed = true; // 등 뒤에 엔트리가 생겼으니 back 1회는 우리가 받는다
  const r = parseRoute(location.hash);
  if (r) enterFromRoute(r);
});
nav.setOnChange(() => {
  if (nav.depth > 1 || currentTab !== "home") armHistory();
  // 루트 복귀 — 가드 상태를 조용히 반납(popstate는 루트라 no-op). 단 라우트 적용 버스트 중에는
  // 보류한다: enterFromRoute가 "goHome → 서브 화면 push"를 연달아 실행할 때 중간 홈 상태가
  // back()을 쏘면, 그 popstate가 방금 push한 화면을 도로 닫는 경합이 있었다(2026-08-14 실사고).
  else if (historyArmed && !routingBurst) history.back();
  syncHash(); // 화면 전환마다 주소창 해시를 따라 맞춘다(2026-08-14 URL 라우팅)
});

// ── URL 해시 라우팅(2026-08-14 토스PG 심사 대응 — 계약은 core/route.ts 헤더) ──
// 아웃바운드: 화면 → 주소. 스플래시·로그인·상품(페이월)·정책 화면과 최상위 탭만 주소를 가진다.
function syncHash(): void {
  const top = nav.top?.el;
  if (!top) return;
  const id = top.id;
  if (id === "sc-splash") writeHash("");
  else if (id === "sc-login") writeHash("login");
  else if (id === "sc-paywall") writeHash("pricing");
  else if (id === "sc-policy") writeHash(top.dataset.policyFile === "refund.html" ? "refund" : top.dataset.policyFile === "terms.html" ? "terms" : "privacy");
  else if (nav.depth === 1) writeHash(currentTab === "home" ? `subject/${getViewSubject()}` : currentTab);
  // 레슨·시험 등 그 외 화면은 주소를 바꾸지 않는다(마지막 주소 유지 — 계약 ③).
}

/** 인바운드: 주소 → 화면. 부팅 딥링크와 주소창 수정(hashchange) 공용. 스플래시를 건너뛰므로
 *  미온보딩 방문자(PG 심사역 포함)에게는 둘러보기와 같은 기본값을 먼저 심는다(showSplash 참조). */
let routingBurst = false;
function enterFromRoute(r: AppRoute): void {
  // 같은 서브 화면이 이미 떠 있으면 재적용하지 않는다(주소창 재입력·중복 hashchange 멱등).
  const topId = nav.top?.el.id ?? "";
  if ((r.k === "login" && topId === "sc-login") || (r.k === "pricing" && topId === "sc-paywall")) return;
  if (r.k === "policy" && topId === "sc-policy" && nav.top?.el.dataset.policyFile === r.file) return;
  if (!getState().onboarded) {
    setOnboarding("g1", 10);
    setViewGrade("g1");
    setViewSubject("sci");
  }
  routingBurst = true;
  try {
    if (r.k === "subject") {
      pickSubject(r.s); // 공개 게이트가 닫혀 있으면 getViewSubject 클램프가 과학 지도로 거른다
    } else if (r.k === "grade") {
      setViewGrade(r.g);
      goHome();
    } else if (r.k === "tab") {
      goTab(r.tab);
    } else {
      goHome(); // 닫기·뒤로가기가 홈으로 떨어지도록 홈을 깔고 위에 얹는다
      if (r.k === "login") openLogin();
      else if (r.k === "pricing") openPricing();
      else if (r.file === "refund.html") openRefund();
      else if (r.file === "terms.html") openTerms();
      else openPolicy();
    }
  } finally {
    // 버스트 종료 — 최종 상태가 루트 홈인데 가드가 남아 있으면 이제 반납한다(보류분 정산).
    window.setTimeout(() => {
      routingBurst = false;
      if (nav.depth === 1 && currentTab === "home" && historyArmed) history.back();
    }, 0);
  }
}

/** 결제 성공 복귀 때 보일 학년. 보던 학년의 이용권을 샀으면(또는 산 과목을 모르면) 그 학년 그대로,
 *  다른 학년 것만 샀으면 산 학년으로 간다(중1 지도를 보다가 중2 과학만 산 경우). 과목은 바꾸지 않는다. */
function gradeAfterPayment(subjectIds: string[]): "g1" | "g2" {
  const cur = getViewGrade();
  const bought = subjectIds.map((id) => (id.endsWith("-g1") ? "g1" : id.endsWith("-g2") ? "g2" : null));
  const first = bought.find((g): g is "g1" | "g2" => g !== null);
  return !first || bought.includes(cur) ? cur : first;
}

let hashFromPop = false;
// 폴백 — 크롬은 해시 이동도 popstate로 먼저 들어와 위에서 처리된다(hashFromPop이 이중 적용 차단).
// popstate 없이 hashchange만 오는 환경을 위한 안전망.
window.addEventListener("hashchange", () => {
  if (hashFromPop) return;
  const r = parseRoute(location.hash);
  if (r) enterFromRoute(r);
});

/** 오답노트 — 프리미엄 전용(복습 탭 콘텐츠 전면 프리미엄, 2026-07-15 사용자 확정).
 *  오답 "수집"은 무료 사용자도 계속된다(구매 순간 과거 오답이 이미 쌓여 있게) — 잠긴 건 열람·다시 풀기. */
function openNotebook(): void {
  if (isPremium() || isReviewMode()) {
    nav.go(
      notebookScreen(
        () => nav.back(),
        openLesson,
        undefined, // 오답노트의 "스틱쌤에게 질문하기" 버튼(AI 튜터)은 뺐다
        (lessonId, proceed) => guardPaidUse(unitsOfLessons([lessonId]), proceed),
      ),
    );
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "틀린 문제가 오답노트에 차곡차곡 모여 있어요. 다시 풀어 완전히 내 것으로 만들 수 있어요.",
      onUnlocked: () => {
        nav.back();
        openNotebook();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 취약 단원 문제 뽑기(복습 탭) — 프리미엄 전용. 잠겨 있으면 페이월을 먼저 보여 준다. */
function openWeakDrill(): void {
  if (isPremium() || isReviewMode()) {
    nav.go(
      weakDrillScreen({
        onExit: () => goTab("review"),
        onOpenLesson: openLesson,
        onPaidUse: (lessonIds, proceed) => guardPaidUse(unitsOfLessons(lessonIds), proceed),
      }),
    );
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "취약 단원 문제 뽑기로 원하는 소단원만 골라 맞춤 문제지를 만들 수 있어요.",
      onUnlocked: () => {
        nav.back();
        openWeakDrill();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 스텝 러시(도전 탭 간판 미니게임) — 프리미엄 전용. 게임 코드는 동적 import(three 규칙)로
 *  플레이 순간에만 받는다. 나가기는 도전 탭으로 복귀. */
function openStepRush(): void {
  if (isPremium() || isReviewMode()) {
    void import("./game/stepRush/index").then(({ stepRushScreen }) => {
      nav.go(stepRushScreen({ onExit: () => goTab("challenge") }));
    });
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "도전 탭 미니게임 스텝 러시가 프리미엄에 포함돼 있어요. 무한 계단을 오르며 최고 기록에 도전해 보세요.",
      onUnlocked: () => {
        nav.back();
        openStepRush();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 태양 만들기(내부 모듈명 cosmoMerge, 도전 탭 미니게임 2호 — 수박게임 문법의 천체 합체) — 프리미엄 전용.
 *  게임 코드는 동적 import(three 규칙) — matter-js 물리까지 이 청크에 실려 초기 번들 무영향. */
function openCosmoMerge(): void {
  if (isPremium() || isReviewMode()) {
    void import("./game/cosmoMerge/index").then(({ cosmoScreen }) => {
      nav.go(cosmoScreen({ onExit: () => goTab("challenge") }));
    });
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "도전 탭 미니게임 태양 만들기가 프리미엄에 포함돼 있어요. 우주먼지를 합쳐 태양까지 키워 보세요.",
      onUnlocked: () => {
        nav.back();
        openCosmoMerge();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 레이저 미로(도전 탭 미니게임 — 거울 반사·빛의 합성 격자 퍼즐) — 프리미엄 전용, 동적 import(스텝 러시 문법). */
function openLaserMaze(): void {
  if (isPremium() || isReviewMode()) {
    void import("./game/laserMaze/index").then(({ laserMazeScreen }) => {
      nav.go(laserMazeScreen({ onExit: () => goTab("challenge") }));
    });
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "도전 탭 미니게임 레이저 미로가 프리미엄에 포함돼 있어요. 거울을 돌려 레이저를 보석까지 보내 보세요.",
      onUnlocked: () => {
        nav.back();
        openLaserMaze();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 네온 한붓그리기(도전 탭 미니게임 — 오일러 도형 스테이지 퍼즐) — 프리미엄 전용, 동적 import(스텝 러시 문법). */
function openOneStroke(): void {
  if (isPremium() || isReviewMode()) {
    void import("./game/oneStroke/index").then(({ oneStrokeScreen }) => {
      nav.go(oneStrokeScreen({ onExit: () => goTab("challenge") }));
    });
    return;
  }
  nav.go(
    paywallScreen({
      onLogin: () => openLogin("back"),
      sub: "도전 탭 미니게임 네온 한붓그리기가 프리미엄에 포함돼 있어요. 네온사인을 한 붓에 켜며 몇 판까지 가는지 도전해 보세요.",
      onUnlocked: () => {
        nav.back();
        openOneStroke();
      },
      onClose: () => nav.back(),
    }),
  );
}

/** 단원 종합 평가 — 항상 열린 지도 노드에서 진입. 재응시 잠금은 화면 안에서 페이월로 안내한다. */
function openExam(unitId: string): void {
  lastUnitId = unitId;
  rememberUnit(unitId); // 기기 기억 — 재접속·과목 전환 시 홈 지도 초기 포커스(store.lastUnits)
  nav.go(
    examScreen(unitId, {
      onExit: goHome,
      onOpenLesson: openLesson,
      onPaidUse: (proceed) => guardPaidUse([unitId], proceed),
      onPaywall: (unlocked) =>
        nav.go(
          paywallScreen({
            onLogin: () => openLogin("back"),
            subjectId: passIdOfUnit(unitId), // 재응시 잠금도 과목별이라 이 평가의 과목을 골라 둔다
            sub: "단원 종합 평가를 무제한으로 다시 풀고, 모든 프리미엄 레슨도 함께 열 수 있어요.",
            onUnlocked: () => {
              nav.back();
              unlocked();
            },
            onClose: () => nav.back(),
          }),
        ),
    }),
  );
}

// 과목 허브 진입은 하단 과목 탭(goTab "subjects")뿐 — 구 홈 앱바 subj-box 진입(openSubjects)은
// 폐기(2026-07-20 사용자 확정). 과목을 고르면 그 과목 지도로 홈을 다시 그린다.
function pickSubject(s: "sci" | "math" | "soc" | "his"): void {
  setViewSubject(s);
  lastUnitId = undefined; // 직전 과목의 단원 포커스를 버리고 새 과목 지도로
  goHome();
}

/** 로그인 화면 — afterLogin은 "이 화면에서 방금 로그인했을 때"의 목적지(2026-08-15 사용자 확정):
 *  기본 "home" = 메인 지도(resumeLearning — 최근 단원 복원), "back" = 이전 화면 복귀(페이월의
 *  "로그인하고 결제 진행" 경로 — 홈으로 던지면 결제 흐름이 끊긴다). 이미 로그인된 상태로 연
 *  계정 관리 화면은 영향 없음(login.ts onLoggedIn은 비로그인→로그인 전이에만 발동). */
function openLogin(afterLogin: "home" | "back" = "home"): void {
  nav.go(
    loginScreen(() => nav.back(), {
      onOpenNotebook: openNotebook,
      onOpenPolicy: openPolicy,
      onOpenTerms: openTerms,
      onLoggedIn: afterLogin === "back" ? () => nav.back() : resumeLearning,
    }),
  );
}

/** 상품(프리미엄 안내) 화면 단독 진입 — 심사·공유용 URL(#/pricing)이 여는 경로(2026-08-14).
 *  기존 9곳 게이트 진입과 달리 맥락 문구 없이 기본 페이월을 연다. 닫기·구매 완료 모두 홈 복귀. */
let pricingPick: string[] | undefined; // 결제 실패 복귀가 한 번 넘기는 "고르던 과목"(openPricing이 쓰고 비운다)
function openPricing(): void {
  const subjectIds = pricingPick;
  pricingPick = undefined;
  nav.go(
    paywallScreen({
      subjectIds,
      onLogin: () => openLogin("back"),
      onUnlocked: () => nav.back(),
      onClose: () => nav.back(),
    }),
  );
}

/** 개인정보처리방침 — 마이 탭 행과 로그인 화면 동의 고지가 함께 쓴다(원본: public/privacy.html). */
function openPolicy(): void {
  nav.go(policyScreen(() => nav.back()));
}

/** 환불 정책 — 마이 탭 legal 행이 쓴다(원본: public/refund.html).
 *  스플래시·페이월의 환불 링크는 정적 URL을 새 탭으로 직접 연다(policy.ts 헤더 주석 참조). */
function openRefund(): void {
  nav.go(policyScreen(() => nav.back(), { file: "refund.html", title: "환불 정책" }));
}

/** 결제 내역 · 환불(2026-12-10): 마이 탭 메뉴 줄이 연다. 환불하면 마이 탭의 프리미엄 줄을 다시 그린다(onChanged).
 *  화면은 동적 import(결제한 사람만 여는 화면이라 첫 번들에 싣지 않는다). */
function openOrders(onChanged?: () => void, onHeldCount?: (n: number) => void): void {
  void import("./screens/orders").then(({ ordersScreen }) =>
    nav.go(ordersScreen({ onClose: () => nav.back(), onLogin: () => openLogin("back"), onOpenRefund: openRefund, onChanged, onHeldCount })),
  );
}

/** 이용약관: 마이 탭 legal 행과 로그인 화면 동의 고지가 쓴다(원본: public/terms.html, 2026-12-03). */
function openTerms(): void {
  nav.go(policyScreen(() => nav.back(), { file: "terms.html", title: "이용약관" }));
}

// 보너스 미니게임은 도전 탭으로 이사(2026-07-12). 단열 디펜스는 폐기(2026-07-17 — minigame.ts 삭제),
// 별자리 한붓그리기도 폐기(2026-07-19 사용자 확정 — starGame.ts 삭제, 서로소 학습은 vennFactor 몫).
// 스텝 러시 = openStepRush(간판), 태양 만들기 = openCosmoMerge(matter-js 천체 합체),
// 네온 한붓그리기 = openOneStroke(오일러 스테이지 퍼즐), 레이저 미로 = openLaserMaze(빛 반사 퍼즐) —
// 넷 다 프리미엄 게이트 + 동적 import, 나가기는 도전 탭 복귀.

/** 최근에 연 단원을 기기에 기억(과목:학년 키) — 홈 지도가 재접속·과목 전환 시 이 단원부터 연다(2026-07-21). */
function rememberUnit(unitId: string): void {
  setLastUnit(`${subjectOfUnit(unitId)}:${gradeOfUnit(unitId)}`, unitId);
}

/** 유료 콘텐츠 첫 입장 확인(core/paidUse.ts): 결제한 과목의 유료 콘텐츠에 처음 들어가는 길이면 "입장하면 환불이 불가능합니다"
 *  시트를 띄우고, "입장할게요"를 눌렀을 때만 이어 간다. 물을 것이 없으면(무료 사용자, 이미 확인한 과목 등) 바로 이어 간다.
 *  유료 레슨, 유료 개념 영상, 단원 평가 재응시, 오답노트 다시 풀기, 취약 단원 문제 뽑기가 이 관문을 지난다(환불 정책 3절과 같은 목록). */
function guardPaidUse(unitIds: string[], proceed: () => void): void {
  const pending = paidUsePending(unitIds);
  const host = nav.top?.el;
  if (pending.length === 0 || !host) {
    proceed();
    return;
  }
  openPaidUseSheet(
    host,
    pending.map((s) => s.name),
    {
      onEnter: () => {
        confirmPaidUse(pending);
        proceed();
      },
    },
  );
}
const unitsOfLessons = (lessonIds: string[]): string[] => lessonIds.map((id) => findLesson(id)?.unit.id).filter((u): u is string => !!u);

/** 개념 영상을 연다. 닫으면(닫기 버튼이든 뒤로가기든) onClosed로 연 쪽에 알린다. 유료 잠금은 연 쪽이 먼저 거른다. */
function openVideo(episodeId: string, onClosed?: () => void): void {
  const ep = findEpisode(episodeId);
  if (!ep || !isVideoVisible(ep) || isVideoLocked(ep)) return;
  // 유료 영상(맡는 첫 레슨이 유료 레슨)은 그 과목의 이용 시작이다. 처음이면 먼저 묻는다.
  if (findLesson(ep.lessons[0])?.lesson.premium) guardPaidUse([ep.unitId], () => playVideo(ep, onClosed));
  else playVideo(ep, onClosed);
}
function playVideo(ep: VideoEpisode, onClosed?: () => void): void {
  rememberUnit(ep.unitId);
  lastUnitId = ep.unitId;
  // 영상 화면으로 넘어가면 라우터가 그리기 루프를 모두 멈춘다. 돌아왔을 때 보던 화면(랩의 무대 등)이 멈춘 채로 남지 않게,
  // 돌고 있던 루프를 받아 두었다가 영상이 닫히면 다시 돌린다. 화면을 다시 그리지 않으므로 스텝 안의 진행은 그대로다.
  const opener = nav.top?.el;
  const paused = runningLoops();
  nav.go(
    videoScreen(ep, {
      onBack: () => nav.back(),
      onClosed: () => {
        if (opener?.isConnected && nav.top?.el === opener) paused.forEach((l) => l.start());
        onClosed?.();
      },
    }),
  );
}

function openLesson(id: string): void {
  const found = findLesson(id);
  if (!found) return;
  lastUnitId = found.unit.id;
  rememberUnit(found.unit.id);
  // 프리미엄 잠금 — 구매 전에는 페이월로 안내
  if (isPremiumLocked(found.lesson)) {
    nav.go(
      paywallScreen({
        onLogin: () => openLogin("back"),
        subjectId: passIdOfUnit(found.unit.id), // 잠금이 과목별이라 누른 레슨의 과목을 골라 둔다
        lessonTitle: found.lesson.title,
        onUnlocked: goHome,
        onClose: () => nav.back(),
      }),
    );
    return;
  }
  // 유료 레슨은 그 과목의 이용 시작이다. 결제한 뒤 처음이면 먼저 묻는다(무료 레슨은 묻지 않는다).
  if (found.lesson.premium) guardPaidUse([found.unit.id], () => startLesson(id, found));
  else startLesson(id, found);
}
function startLesson(id: string, found: NonNullable<ReturnType<typeof findLesson>>): void {
  const wasDone = isDone(id); // 첫 완료 판정 — 복습 재플레이 귀환에는 걷기 연출이 없다
  const lessonVideo = episodeOfLesson(id); // 이 레슨을 맡는 개념 영상(없거나 아직 안 보이면 null)
  const player = createLessonPlayer(found.lesson, {
    video: lessonVideo ? { onOpen: () => openVideo(lessonVideo.id) } : undefined,
    onExit: goHome,
    onComplete: (r) => {
      const gained = completeLesson(r.lessonId, r.acc, r.xp);
      if (!wasDone) walkFromLessonId = r.lessonId; // 완료 화면 "홈으로" 귀환과 동시에 자동 재생
      const note = found.lesson.doneNote ?? found.lesson.subtitle ?? "한 걸음 더 나아갔어요!";
      nav.go(doneScreen(r, gained, note, goHome));
    },
  });
  nav.go(player); // 화면이 치워질 때 스텝의 정리(onExit)까지 라우터에 넘긴다(뒤로가기로 나가도 타이머와 WebGL을 돌려준다)
}

function showSplash(instant = false): void {
  // 공개 진입 플로우(2026-07-21 사용자 확정): 누구나 앱을 열면 스플래시(=상시 메인)를 먼저 거친다.
  // 신규 사용자도 설문(학년·과목·학습량) 없이 곧바로 중1 과학 지도로 보낸다(2026-08-11 사용자
  // 확정 — 공개 과목이 과학뿐이라 물을 게 없다. screens/onboarding.ts는 배선만 해제, 파일 보존).
  // 기본값 = 중1·과학·하루 10분, 학년은 홈 상단 세그(중1⇄중2)로 언제든 전환한다.
  const enterOnboarding = (): void => {
    if (getState().onboarded) {
      resumeLearning();
      return;
    }
    setOnboarding("g1", 10);
    setViewGrade("g1");
    setViewSubject("sci");
    goHome();
  };
  const splash = splashScreen({
    signedIn: !!currentUser() || hasStoredSession(),
    instant,
    onStart: enterOnboarding,
    onLogin: () =>
      nav.go(
        loginScreen(
          () => nav.back(),
          // 스플래시에서 로그인하면 메인 지도로 — X로 스플래시에 돌아가는 게 아니라(2026-08-15 사용자 확정)
          { onOpenNotebook: openNotebook, onOpenPolicy: openPolicy, onOpenTerms: openTerms, onLoggedIn: resumeLearning },
        ),
      ),
  });
  updateSplashAuth = splash.setSignedIn;
  splash.onExit = () => {
    if (updateSplashAuth === splash.setSignedIn) updateSplashAuth = null;
  };
  nav.reset(splash);
}

// 옛 문제 오답 정리(2026-12-03): 평가 재출제나 레슨 문제 교체로 원본이 사라진 오답을 켤 때 한 번 치운다.
// 복습 탭과 홈의 "오답 N문제" 숫자가 풀 수 없는 문제까지 세지 않게 하려는 것이다. 로그인으로 서버 기록이 합쳐진 뒤의 것은 오답노트를 열 때 다시 본다.
tidyStaleWrongNotes();

// 토스 결제창 복귀 접수 — 반드시 부팅 라우팅·initAuth보다 먼저(failUrl의 ?code=…를 OAuth 코드
// 교환이 오인하지 않게 주소를 즉시 청소한다). 승인 실행은 아래 resumePaymentConfirm이 맡는다.
const payReturn = capturePaymentReturn();
// 주소 청소(replaceState)가 히스토리 방향 인덱스를 지웠을 수 있어 재스탬프(armHistory 항목 참조).
try {
  history.replaceState({ ...((history.state as object | null) ?? {}), ssIdx: histIdx }, "");
} catch {
  /* 무시 */
}

// [검수용, 개발 서버 전용] ?open=u3l2 처럼 레슨 id를 주면 그 레슨을 바로 연다(완료를 기록하지 않는다). 운영 번들에는 이 분기가 없다.
const bootRoute = parseRoute(location.hash);
const devOpen = import.meta.env.DEV ? new URLSearchParams(location.search).get("open") : null;
if (devOpen && findLesson(devOpen)) {
  const devVideo = episodeOfLesson(devOpen); // 바로 연 레슨에도 머리줄의 영상 버튼을 단다(검수용)
  nav.go(
    createLessonPlayer(findLesson(devOpen)!.lesson, {
      onExit: goHome,
      onComplete: () => goHome(),
      video: devVideo ? { onOpen: () => openVideo(devVideo.id) } : undefined,
    }),
  );
} else if (bootRoute) {
  enterFromRoute(bootRoute); // 딥링크(#/pricing·#/login 등) — 스플래시를 건너뛰고 해당 화면으로(2026-08-14)
} else if (payReturn?.ok) {
  // 결제 성공 복귀는 첫 화면(스플래시)을 다시 보이지 않고 학습 지도로 바로 들어간다(2026-12-10 사용자 지시).
  // 승인은 아래 resumePaymentConfirm이 로그인 복원 뒤에 하고, 끝나면 지도를 다시 그려 잠금을 푼다.
  enterFromRoute({ k: "grade", g: gradeAfterPayment(payReturn.subjectIds) });
} else if (payReturn) {
  // 실패나 취소 복귀는 떠났던 결제 화면으로 돌아온다(같은 날 사용자 지시). 고르던 과목을 그대로 골라 두고,
  // 사유 안내(취소했어요 등)는 아래 resumePaymentConfirm이 그 위에 띄운다. 닫으면 학습 지도다.
  pricingPick = payReturn.subjectIds;
  enterFromRoute({ k: "pricing" });
} else {
  showSplash();
}

// [DEV 전용] 걷기 연출 눈검수 트리거 — 콘솔에서 __walkHome("u1l2")처럼 방금 완료한 레슨 id를 넘기면
// 실제 완료 귀환과 같은 경로(goHome 1회 소비)로 재생된다. 프로덕션 번들에는 포함되지 않는다.
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__walkHome = (id: string) => {
    const found = findLesson(id);
    if (!found) return;
    lastUnitId = found.unit.id;
    walkFromLessonId = id;
    goHome();
  };
}

// 로그인·동기화 부팅 — Supabase 환경변수(.env.local)가 없으면 둘 다 no-op(core/auth.ts 참조).
// initSync가 먼저 리스너를 배선해야 initAuth의 세션 복원 이벤트를 놓치지 않는다.
// 운영 계정 프리미엄 겹층 — 지정 이메일 로그인 시 결제 없이 전 기능(로그아웃하면 자동 해제).
// 과목 공개 게이트도 같은 지점에서 주입 — 운영 계정만 수학·사회·역사가 보인다(store.canSeeAllSubjects).
onAuthChange((u) => {
  const shown = getViewSubject(); // 지금 학습 탭이 보여 주는 과목(게이트가 닫혀 있으면 과학으로 걸러진 값)
  setPremiumOverride(isPrivilegedUser(u));
  setAdminOverride(isPrivilegedUser(u));
  // 운영 계정 여부가 바뀌면 과목 공개 게이트가 열리고 닫혀, 학습 탭이 보여 줄 과목이 달라질 수 있다.
  // 대표 사례: 운영 계정이 #/subject/math 주소로 새로 열면 로그인 복원보다 화면이 먼저 그려져 과학
  // 지도가 뜬다. 학습 탭이 맨 위에 떠 있을 때만 그 자리에서 다시 그린다(2026-11-11). 과목이 그대로면
  // 아무것도 하지 않으므로, 토큰 갱신처럼 같은 사용자로 다시 오는 인증 알림에는 반응하지 않는다.
  if (getViewSubject() !== shown && nav.depth === 1 && currentTab === "home" && nav.top?.el.id === "sc-home") {
    lastUnitId = undefined; // pickSubject와 같은 이유: 직전 과목의 단원 포커스를 버린다
    goHome();
  }
  // 저장된 세션은 initAuth 복원 전에도 로그인 사용자 버튼을 먼저 보여 줘 깜빡임을 막는다.
  updateSplashAuth?.(!!u || hasStoredSession());
});
initSync();
void initAuth();

// ── 결제창 복귀 마무리 — 세션 복원을 기다렸다가 승인(pay-confirm)까지 밀어붙이고 결과를 알린다.
// 화면 스택과 무관한 전역 스낵(.pay-snack, paywall.css) — 스플래시 위에서도 보인다.
let paySnackEl: HTMLElement | null = null;
let paySnackTimer = 0;
function paySnack(msg: string, good: boolean): void {
  if (!paySnackEl) {
    paySnackEl = document.createElement("div");
    paySnackEl.className = "pay-snack";
    document.body.appendChild(paySnackEl);
  }
  paySnackEl.textContent = msg;
  paySnackEl.classList.toggle("good", good);
  paySnackEl.classList.add("show");
  window.clearTimeout(paySnackTimer);
  paySnackTimer = window.setTimeout(() => paySnackEl?.classList.remove("show"), good ? 4200 : 3400);
}
resumePaymentConfirm((msg, ok) => {
  paySnack(msg, ok);
  // 이용권이 방금 반영됐다면 떠 있는 홈 지도의 크라운 잠금을 즉시 다시 그린다. 홈이 맨 위에 있을 때만이다:
  // 결제 성공 복귀는 지도로 바로 들어가므로(위 부팅 분기), 승인이 끝나기 전에 레슨이나 다른 화면을 열었을 수 있다.
  // 그때 홈을 다시 깔면 보던 화면이 닫힌다. 다른 화면이면 건드리지 않는다(다음 홈 진입 때 새 상태로 그려진다).
  if (ok && nav.depth === 1 && nav.top?.el.id === "sc-home") goHome();
});
