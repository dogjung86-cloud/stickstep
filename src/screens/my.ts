// 마이 탭 — "프로필 카드 → 스텝 요약 → 메뉴" 한 화면 구성(2026-07-15 리디자인).
// 아바타 편집은 인라인 픽커 대신 바텀시트로 분리: 프로필 카드의 아바타(또는 연필 버튼)가 연다.
// 시트 본문은 ui/avatarEditor.ts(v2, 2026-11)가 그린다. '캐릭터 고르기'와 '직접 꾸미기'는 완전히
// 분리된 상태다. 프리셋을 골라도 내가 꾸민 조합(avatarCustom)은 남고, 파츠를 만지는 순간 커스텀이
// 대표가 된다(사용자 확정: 고른 캐릭터를 이어서 꾸미게 하지 않는다). 선택은 즉시 적용(앱 관례,
// 저장 버튼 없음. 시트의 '완료'는 닫기일 뿐). 스텝 장화 단계표도 같은 시트 문법으로 연다.
// 소셜 프로필 사진은 쓰지 않는다(미성년 개인정보). 하단에는 개인정보처리방침과 로그인 상태의
// 로그아웃만 작게 두고, 사업자 정보는 로그인 없이 볼 수 있는 공개 스플래시가 전담한다.

import { refreshWide } from "../core/wide";
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import { getState, currentStreak, setNickname, setSchool, isWideOff, setWideOff, isPremium, hasSubjectChoice, getViewGrade } from "../core/store";
import { onAuthChange, currentUser, pushNickname, signOut } from "../core/auth";
import { ownedPremiumSubjectIds, SELLABLE_SUBJECTS, hasPass, salesOpen, isRefundOperator, listHeldRefunds } from "../core/purchase";
import { openParentShareSheet } from "../ui/parentShareSheet";
import { SCHOOL_KINDS, SCHOOL_KIND_DEFAULT, SCHOOL_QUERY_MIN, SCHOOL_QUERY_MAX, cleanSchoolQuery, pushSchool, schoolAllowed, searchSchools, type School } from "../core/school";
import { nickBlocked } from "../core/nickFilter";
import { openSchoolRank } from "../ui/schoolRank";
import { bootLevel, BOOT_TIERS } from "../core/level";
import { bootArt } from "../ui/boots";
import { profileAvatar, setProfileAvatar } from "../ui/avatar";
import { avatarEditor } from "../ui/avatarEditor";
import { gnav, refreshGnavMyIcon, type GnavKey } from "../ui/gnav";
import type { Screen } from "../core/router";

export function myScreen(o: {
  onTab: (k: GnavKey) => void;
  onOpenAccount: () => void;
  onOpenPaywall: (onUnlocked?: () => void) => void;
  onOpenPolicy: () => void;
  onOpenRefund: () => void;
  /** 결제 내역 · 환불 화면(2026-12-10). 환불로 이용권이 바뀌면 onChanged를 부른다. */
  onOpenOrders: (onChanged?: () => void, onHeldCount?: (n: number) => void) => void;
  onOpenTerms: () => void;
}): Screen {
  const st = getState();
  const lv = bootLevel(st.lifeXp);

  // ---- 아바타(프로필 카드 + 탭바 마이 아이콘이 함께 갱신. 시트 미리보기는 편집기가 스스로 그린다) ----
  const bigAva = profileAvatar(st.avatarId, st.avatarCustom, st.avatarPreset);
  const avaFrame = el("div", { class: "mypf-ava" }, bigAva);
  const bar = gnav("my", o.onTab);
  function refreshAvatars(): void {
    const s = getState();
    setProfileAvatar(bigAva, s.avatarId, s.avatarCustom, s.avatarPreset);
    refreshGnavMyIcon(bar); // 로그인 상태면 탭바 아바타도 그 자리에서 바뀐다(재렌더 없이)
  }

  // ---- 프로필 카드 ----
  const editBtn = el("button", {
    class: "mypf-edit",
    attrs: { "aria-label": "아바타 꾸미기", "aria-haspopup": "dialog" },
    html: icon("pencil", 13),
  });
  // 닉네임은 계정 기능(2026-07-21 사용자 확정) — 비로그인은 항상 "게스트 스틱"(저장된 별명은
  // 로그인하면 복원). 로그아웃하면 이름도 게스트로 돌아가 로그인 여부가 이름만으로 구분된다.
  // 로그인 상태 이름 = 닉네임 우선(기기 저장) → 소셜 이름 → 기본. 연필 탭 → 닉네임 시트.
  const displayName = (): string => {
    const u = currentUser();
    if (!u) return "게스트 스틱";
    return getState().nickname ?? u.name ?? "스틱스텝 친구";
  };
  const nameEl = el("div", { class: "my-name", text: displayName() });
  const nickBtn = el("button", {
    class: "mypf-nick-edit",
    attrs: { "aria-label": "닉네임 바꾸기", "aria-haspopup": "dialog" },
    html: icon("pencil", 11),
  });
  // 내 학교 줄(선택 입력, 로그인 전용). 로그인 상태면 "내 학교" 시트를 열고, 게스트에게는 로그인을 권한다
  // (닉네임처럼 게스트에게는 저장된 학교도 보이지 않는다. 로그인하면 돌아온다).
  const schoolTxt = el("span", { class: "mypf-school-t" });
  const schoolBtn = el(
    "button",
    { class: "mypf-school", attrs: { "aria-haspopup": "dialog" } },
    el("span", { class: "mypf-school-ic", html: icon("school", 13) }),
    schoolTxt,
  );
  function refreshSchoolLine(): void {
    const can = schoolAllowed();
    const sc = can ? (getState().school ?? null) : null;
    schoolTxt.textContent = sc ? sc.name : can ? "학교 등록하기" : "로그인하고 학교 등록하기";
    schoolBtn.classList.toggle("empty", !sc);
    schoolBtn.setAttribute("aria-haspopup", can ? "dialog" : "false");
    schoolBtn.setAttribute("aria-label", sc ? `내 학교 ${sc.name}, 바꾸거나 해제하기` : can ? "내 학교 등록하기" : "로그인하고 내 학교 등록하기");
  }
  refreshSchoolLine();
  const badge = el("div", { class: "boot-badge" });
  // 레벨 숫자는 쓰지 않는다(총 14단계라 숫자가 작아 심심 — 장화 이름이 곧 등급, 사용자 확정 2026-07-12)
  badge.innerHTML = `${bootArt(lv.tier.id, 20)}<span>${lv.tier.name}</span>`;
  const prog = el("div", { class: "boot-prog" }, el("i", { style: `width:${Math.round(lv.progress * 100)}%` }));
  const progCap = el("div", { class: "boot-cap" });
  if (lv.next) {
    progCap.append(
      el("span", { html: `다음 <b>${lv.next.name}</b>까지` }),
      el("b", { text: `${lv.toNext.toLocaleString()}스텝 남음` }),
    );
  } else {
    progCap.append(el("span", { text: "가장 높은 장화를 신었어요!" }));
  }
  const prof = el(
    "section",
    { class: "my-prof", attrs: { "aria-label": "프로필" } },
    el(
      "div",
      { class: "mypf-top" },
      el("div", { class: "mypf-avawrap" }, avaFrame, editBtn),
      el("div", { class: "mypf-who" }, el("div", { class: "mypf-name-row" }, nameEl, nickBtn), badge, schoolBtn),
    ),
    prog,
    progCap,
  );

  // ---- 스텝 요약 ----
  const stats = el(
    "section",
    { class: "my-stats", attrs: { "aria-label": "학습 현황" } },
    el("div", { class: "my-stat" }, el("b", { text: st.lifeXp.toLocaleString() }), el("span", { text: "누적 스텝" })),
    el("div", { class: "my-stat" }, el("b", { text: st.totalXp.toLocaleString() }), el("span", { text: "보유 스텝" })),
    el("div", { class: "my-stat" }, el("b", { text: `${currentStreak()}일` }), el("span", { text: "연속 학습" })),
  );

  // ---- 바텀시트 공통(스크림 하나를 아바타·장화 시트가 공유) ----
  const scrim = el("div", { class: "scrim" });
  let opened: HTMLElement | null = null;
  let opener: HTMLElement | null = null;
  function openSheet(sh: HTMLElement, from?: HTMLElement): void {
    opened = sh;
    opener = from ?? null;
    scrim.classList.add("open");
    sh.classList.add("open");
    sh.querySelector<HTMLElement>(".mysheet-x")?.focus({ preventScroll: true });
  }
  function closeSheet(): void {
    if (!opened) return;
    opened.classList.remove("open");
    opened = null;
    scrim.classList.remove("open");
    opener?.focus({ preventScroll: true });
    opener = null;
  }
  scrim.addEventListener("click", closeSheet);
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") closeSheet();
  };
  document.addEventListener("keydown", onKey);

  /** doneLabel을 주면 닫기 X 대신 글자 버튼("완료")을 머리말에 둔다(풋 없이 본문을 끝까지 쓰는 시트용). */
  function sheetShell(title: string, body: HTMLElement, foot?: HTMLElement, doneLabel?: string): HTMLElement {
    const x = doneLabel
      ? el("button", { class: "mysheet-x txt", text: doneLabel })
      : el("button", { class: "mysheet-x", attrs: { "aria-label": "닫기" }, html: icon("x", 15) });
    x.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      closeSheet();
    });
    return el(
      "div",
      { class: "sheet mysheet", attrs: { role: "dialog", "aria-modal": "true", "aria-label": title } },
      el(
        "div",
        { class: "mysheet-card" },
        el("div", { class: "mysheet-grip", attrs: { "aria-hidden": "true" } }),
        el("div", { class: "mysheet-head" }, el("div", { class: "mysheet-title", text: title }), x),
        body,
        foot,
      ),
    );
  }

  // ---- 아바타 시트: 본문은 ui/avatarEditor(미리보기 무대 + 캐릭터 고르기 ⇄ 직접 꾸미기) ----
  // 선택은 즉시 저장되므로 저장 버튼은 없다. 머리말의 "완료"는 닫기일 뿐이고, 풋을 비운 만큼
  // 파츠 격자가 화면 아래까지 내려간다(폰 한 화면에서 세 줄 이상 보이게).
  const editor = avatarEditor(refreshAvatars);
  const avaSheet = sheetShell("아바타 꾸미기", editor.el, undefined, "완료");
  avaSheet.classList.add("ava");
  const openAvatarSheet = (): void => {
    haptic(HAPTIC.tap);
    editor.sync();
    openSheet(avaSheet, editBtn);
  };
  editBtn.addEventListener("click", openAvatarSheet);
  // 아바타 자체도 누르면 열린다(연필 27px보다 큰 과녁). 연필은 키보드·보조기기용 이름 있는 버튼으로 남긴다.
  avaFrame.addEventListener("click", openAvatarSheet);

  // ---- 장화 레벨 시트(단계표) ----
  const dex = el("div", { class: "bdex" });
  BOOT_TIERS.forEach((t, i) => {
    const got = st.lifeXp >= t.need;
    dex.appendChild(
      el(
        "div",
        { class: `bdex-row ${got ? "" : "locked"} ${t.id === lv.tier.id ? "on" : ""}` },
        el("span", { class: "bdex-art", html: bootArt(t.id, 26) }),
        el("span", { class: "bdex-name", text: t.name }),
        el("span", { class: "bdex-need", text: i === 0 ? "시작 장화" : `${t.need.toLocaleString()}스텝` }),
      ),
    );
  });
  const bootSheet = sheetShell("스텝 장화 레벨", el("div", { class: "mysheet-body" }, dex));

  // ---- 닉네임 시트 ----
  const nickInput = el("input", {
    class: "nick-input",
    attrs: { type: "text", maxlength: "12", placeholder: "별명을 입력해 주세요", "aria-label": "닉네임", autocomplete: "off", enterkeyhint: "done" },
  }) as HTMLInputElement;
  const NICK_HINT = "실명 대신 별명을 추천해요 · 학교 랭킹에 보여요 · 최대 12자";
  const nickHint = el("div", { class: "nick-hint", text: NICK_HINT });
  const nickSave = el("button", { class: "mysheet-done", text: "저장" });
  function saveNick(): void {
    haptic(HAPTIC.tap);
    // 닉네임은 학교 랭킹에서 같은 학교 친구에게 보인다. 쓸 수 없는 말은 저장하지 않는다.
    if (nickBlocked(nickInput.value)) {
      nickHint.textContent = "쓸 수 없는 말이 들어 있어요. 다른 별명으로 적어 주세요.";
      nickHint.classList.add("bad");
      return;
    }
    setNickname(nickInput.value);
    void pushNickname(getState().nickname); // 로그인 상태면 profiles.nickname에도 반영(아니면 no-op)
    nameEl.textContent = displayName();
    closeSheet();
    snack("이름을 바꿨어요");
  }
  nickSave.addEventListener("click", saveNick);
  nickInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveNick();
  });
  const nickSheet = sheetShell(
    "닉네임 바꾸기",
    el(
      "div",
      { class: "mysheet-body" },
      nickInput,
      nickHint,
    ),
    el("div", { class: "mysheet-foot" }, nickSave),
  );
  nickSheet.classList.add("nick");
  nickBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    nickInput.value = getState().nickname ?? "";
    nickHint.textContent = NICK_HINT;
    nickHint.classList.remove("bad");
    openSheet(nickSheet, nickBtn);
    nickInput.focus({ preventScroll: true }); // openSheet의 X 포커스를 입력으로 재지정(입력이 본론)
  });

  // ---- 내 학교 시트: 지금 등록한 학교(해제) + 이름 검색 → 결과를 누르면 바로 등록(앱 관례, 저장 버튼 없음) ----
  // 검색은 core/school.ts(나이스 학교기본정보, 서버 함수 경유. DEV는 스텁). 입력을 멈추고 0.3초 뒤,
  // 두 글자 이상일 때만 찾는다. 늦게 도착한 이전 검색 결과는 버린다(schSeq).
  const schCur = el("div", { class: "sch-cur" });
  const schInput = el("input", {
    class: "nick-input sch-input",
    attrs: {
      type: "search",
      maxlength: String(SCHOOL_QUERY_MAX),
      placeholder: "학교 이름을 두 글자 이상 적어 주세요",
      "aria-label": "학교 이름 검색",
      autocomplete: "off",
      enterkeyhint: "search",
    },
  }) as HTMLInputElement;
  const schList = el("div", { class: "sch-list", attrs: { "aria-live": "polite" } });
  let schKind = SCHOOL_KIND_DEFAULT;
  let schSeq = 0;
  let schTimer = 0;
  const schKinds = el("div", { class: "seg sch-kinds", attrs: { "aria-label": "학교급" } });
  const setSchKind = (k: string): void => {
    schKind = SCHOOL_KINDS.includes(k) ? k : SCHOOL_KIND_DEFAULT;
    schKinds.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.getAttribute("data-kind") === schKind));
  };
  if (SCHOOL_KINDS.length > 1) {
    SCHOOL_KINDS.forEach((k) => {
      const b = el("button", { class: k === schKind ? "on" : "", text: k, attrs: { "data-kind": k } });
      b.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        setSchKind(k);
        void runSchoolSearch();
      });
      schKinds.appendChild(b);
    });
  }
  function schNote(state: "idle" | "loading" | "empty" | "error", msg: string, retry?: boolean): void {
    schList.dataset.state = state;
    schList.replaceChildren(el("div", { class: `sch-note ${state}`, text: msg }));
    if (retry) {
      const again = el("button", { class: "sch-retry", text: "다시 시도" });
      again.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        void runSchoolSearch();
      });
      schList.appendChild(again);
    }
  }
  function renderSchoolCurrent(): void {
    const sc = getState().school ?? null;
    schCur.replaceChildren();
    schCur.hidden = !sc;
    if (!sc) return;
    const off = el("button", { class: "sch-off", text: "등록 해제" });
    off.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      setSchool(null);
      void pushSchool(null); // 로그인 상태면 서버 프로필에서도 지운다
      refreshSchoolLine();
      renderSchoolCurrent();
      snack("학교 등록을 해제했어요");
    });
    const rankGo = el("button", { class: "sch-rank", attrs: { "aria-haspopup": "dialog" } }, el("span", { html: icon("trophy", 14) }), el("span", { text: "우리 학교 순위 보기" }));
    rankGo.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      closeSheet();
      openSchoolRank(elm, { tab: "mine", onNeedSchool: () => schoolBtn.click(), from: schoolBtn });
    });
    schCur.append(
      el(
        "div",
        { class: "sch-cur-top" },
        el("span", { class: "sch-cur-ic", html: icon("school", 17) }),
        el(
          "div",
          { class: "sch-cur-who" },
          el("div", { class: "sch-cur-cap", text: "지금 등록한 학교" }),
          el("div", { class: "sch-cur-name", text: sc.name }),
          el("div", { class: "sch-cur-region", text: sc.region }),
        ),
        off,
      ),
      rankGo,
    );
  }
  function pickSchool(sc: School): void {
    haptic(HAPTIC.tap);
    const had = !!getState().school;
    setSchool(sc);
    void pushSchool(getState().school ?? null);
    refreshSchoolLine();
    closeSheet();
    snack(had ? "학교를 바꿨어요" : "학교를 등록했어요. 학교 랭킹에 함께해요");
  }
  async function runSchoolSearch(): Promise<void> {
    window.clearTimeout(schTimer);
    const seq = ++schSeq;
    const q = cleanSchoolQuery(schInput.value);
    if (q.length < SCHOOL_QUERY_MIN) {
      schNote("idle", q ? "한 글자만 더 적어 주세요" : "학교를 등록하면 학교별 스텝 랭킹에 함께할 수 있어요. 다니는 학교 이름으로 찾아보세요.");
      return;
    }
    schNote("loading", "찾는 중이에요");
    const r = await searchSchools(q, schKind);
    if (seq !== schSeq) return; // 그 사이 검색어가 바뀌었다
    if (!r.ok) {
      schNote("error", "학교 목록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.", true);
      return;
    }
    if (!r.items.length) {
      schNote("empty", "찾은 학교가 없어요. 이름을 다시 확인해 주세요.");
      return;
    }
    schList.dataset.state = "results";
    const curCode = getState().school?.code;
    schList.replaceChildren(
      ...r.items.map((sc) => {
        const b = el(
          "button",
          { class: `sch-item ${sc.code === curCode ? "on" : ""}`, attrs: { "data-code": sc.code } },
          el("span", { class: "sch-item-name", text: sc.name }),
          el("span", { class: "sch-item-region", text: sc.region }), // 이름이 같은 학교는 지역으로 구분한다
        );
        b.addEventListener("click", () => pickSchool(sc));
        return b;
      }),
    );
    if (r.total > r.items.length)
      schList.appendChild(
        el("div", { class: "sch-more", text: `${r.total}곳 가운데 ${r.items.length}곳만 보여요. 이름을 더 자세히 적어 보세요.` }),
      );
  }
  schInput.addEventListener("input", () => {
    window.clearTimeout(schTimer);
    schSeq += 1; // 입력 중에 도착하는 이전 결과는 버린다
    schTimer = window.setTimeout(() => void runSchoolSearch(), 300);
  });
  schInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      void runSchoolSearch();
      schInput.blur(); // 자판을 내려 결과를 넓게 보여 준다
    }
  });
  const schBody = el("div", { class: "mysheet-body sch-body" }, schCur);
  if (SCHOOL_KINDS.length > 1) schBody.appendChild(schKinds);
  schBody.append(
    schInput,
    el("div", { class: "nick-hint sch-hint", text: "한 곳만 등록돼요 · 이름과 지역만 저장해요 · 언제든 해제할 수 있어요" }),
    schList,
  );
  const schoolSheet = sheetShell("내 학교", schBody);
  schoolSheet.classList.add("sch");
  // 자판이 화면을 덮는 기기(iOS)에서 결과 목록 끝이 자판 밑에 깔리지 않게 그만큼 아래 여백을 준다.
  const vv = window.visualViewport;
  // 닉네임 시트는 바닥에 붙은 낮은 시트라 통째로 자판에 가려진다. 자판 높이만큼 시트를 들어 올린다(.mysheet.nick).
  const onVv = (): void => {
    const kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    schoolSheet.style.setProperty("--sch-kb", `${kb}px`);
    nickSheet.style.setProperty("--my-kb", `${kb}px`);
  };
  vv?.addEventListener("resize", onVv);
  vv?.addEventListener("scroll", onVv);
  schoolBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    if (!schoolAllowed()) {
      o.onOpenAccount(); // 게스트는 로그인 화면으로
      return;
    }
    schInput.value = "";
    setSchKind(getState().school?.kind ?? SCHOOL_KIND_DEFAULT); // 등록한 학교가 있으면 그 학교급에서 시작
    renderSchoolCurrent();
    void runSchoolSearch(); // 빈 검색어라 안내 문구만 그린다
    openSheet(schoolSheet, schoolBtn);
    if (!getState().school) schInput.focus({ preventScroll: true }); // 처음 등록이면 입력이 본론
  });

  // ---- 메뉴(흰 카드 하나에 행 목록) ----
  function row(opts: { ic: string; gold?: boolean; title: string; value?: string; onClick: (btn: HTMLElement) => void }): HTMLElement {
    const r = el(
      "button",
      { class: "my-row" },
      el("span", { class: `my-row-ic ${opts.gold ? "gold" : ""}`, html: opts.ic }),
      el("span", { class: "my-row-t", text: opts.title }),
      el("span", { class: "my-row-v", text: opts.value ?? "" }),
      el("span", { class: "my-row-go", html: icon("chevron", 15) }),
    );
    r.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      opts.onClick(r);
    });
    return r;
  }
  // 이용권은 과목별이고 잠금도 과목별로 판정한다(2026-12-03, core/purchase.ts hasPass). 구매는 고른 과목 id를 함께 저장하고,
  // 과목 목록이 없는 구버전 구매자·운영 계정은 현재 판매 과목 전체를 표시해 빈 이용권처럼 보이지 않게 한다.
  function premiumSummary(): string {
    if (!isPremium()) return "";
    const showAllSubjects = hasSubjectChoice();
    const ids = ownedPremiumSubjectIds();
    const groups = new Map<string, string[]>();
    for (const subject of SELLABLE_SUBJECTS) {
      if (!ids.includes(subject.id)) continue;
      // 공개하지 않은 과목(수학)은 이용권 줄에도 적지 않는다(2026-12-03 사용자 지시. 검토 모드와 로컬 dev에서만 보인다).
      if (!showAllSubjects && !subject.id.startsWith("sci-")) continue;
      const [grade, name] = subject.name.split(" ");
      if (!grade || !name) continue;
      groups.set(grade, [...(groups.get(grade) ?? []), name]);
    }
    const owned = [...groups].map(([grade, names]) => `${grade} ${names.join(" ")}`).join(" / ");
    return owned ? `이용중 / ${owned}` : "이용중";
  }
  const premiumRow = row({
    ic: icon("footstep", 17),
    gold: true,
    title: "프리미엄",
    value: premiumSummary(),
    onClick: () => o.onOpenPaywall(refreshPremiumRow),
  });
  premiumRow.classList.toggle("premium-active", isPremium());
  const premiumValue = premiumRow.querySelector<HTMLElement>(".my-row-v")!;
  function refreshPremiumRow(): void {
    premiumValue.textContent = premiumSummary();
    premiumRow.classList.toggle("premium-active", isPremium());
  }
  // 결제 내역 · 환불. 운영 계정에는 처리할 환불(결제사가 거절해 접수해 둔 환불, 2026-12-11)의 수를 이 줄에 보인다.
  const ordersRow = row({
    ic: icon("coin", 17),
    title: "결제 내역 · 환불",
    onClick: () => o.onOpenOrders(refreshPremiumRow, setHeldBadge),
  });
  const ordersValue = ordersRow.querySelector<HTMLElement>(".my-row-v")!;
  function setHeldBadge(n: number): void {
    ordersValue.textContent = n > 0 ? `처리할 환불 ${n}건` : "";
    ordersRow.classList.toggle("refund-alert", n > 0);
  }
  let heldSeq = 0;
  function refreshHeldBadge(): void {
    const seq = ++heldSeq;
    if (!isRefundOperator()) {
      setHeldBadge(0);
      return;
    }
    void listHeldRefunds().then((r) => {
      if (seq === heldSeq && r.r === "ok") setHeldBadge(r.items.length);
    });
  }
  const menuRows: HTMLElement[] = [
    row({ ic: bootArt(lv.tier.id, 19), title: "스텝 장화 레벨", value: lv.tier.name, onClick: (b) => openSheet(bootSheet, b) }),
    premiumRow,
    ordersRow,
    // 부모님께 소개하기(2026-12-10, ui/parentShareSheet.ts): 보내기 시트를 연다. 지금 공부하는 학년의 과학을 아직 사지 않았으면 그 과목을 싣는다.
    // 판매가 닫혀 있으면 줄을 두지 않는다(받은 부모가 결제할 곳이 없다).
    ...(salesOpen()
      ? [
          row({
            ic: icon("share", 17),
            title: "부모님께 소개하기",
            onClick: () => {
              const want = `sci-${getViewGrade()}`;
              openParentShareSheet(elm, SELLABLE_SUBJECTS.some((s) => s.id === want) && !hasPass(want) ? [want] : []);
            },
          }),
        ]
      : []),
    row({ ic: icon("book", 17), title: "과제함", onClick: () => snack("학급·과제 기능은 준비 중이에요") }),
  ];
  // 넓은 화면 레이아웃(데스크톱 셸) 토글 — 행은 항상 만들고 CSS 미디어쿼리로 ≥1024px에서만 보인다.
  // 화면 생성 시점의 matchMedia 결과로 DOM 자체를 빼면, 창을 나중에 넓혀도 행이 안 생기는 버그가 난다.
  const desktopRow = row({
    ic: icon("monitor", 17),
    title: "넓은 화면 레이아웃(PC, 태블릿용)",
    value: isWideOff() ? "꺼짐" : "켜짐",
    onClick: (b) => {
      const on = isWideOff(); // 꺼져 있으면 켠다
      setWideOff(!on);
      refreshWide(); // 저장 + 즉시 반영(넓은 화면이면 자동으로 켜지고, 이 줄은 끄는 스위치다)
      const v = b.querySelector<HTMLElement>(".my-row-v");
      if (v) v.textContent = on ? "켜짐" : "꺼짐";
      snack(on ? "넓은 화면 레이아웃을 켰어요" : "폰 화면 보기로 돌아왔어요");
    },
  });
  desktopRow.classList.add("desktop-pref-row");
  menuRows.push(desktopRow);

  const accountRow = row({ ic: icon("user", 17), title: "계정 관리 · 로그인", onClick: () => o.onOpenAccount() });
  const accountTitle = accountRow.querySelector<HTMLElement>(".my-row-t")!;
  menuRows.push(accountRow);
  const menu = el("nav", { class: "my-menu", attrs: { "aria-label": "더 보기" } }, ...menuRows);

  // ---- 상단 뒤로가기(학습 탭 복귀, 2026-07-20 — 복습·도전 탭과 공통 문법) ----
  const backToHome = el("button", { class: "tab-back", attrs: { "aria-label": "학습 탭으로 돌아가기" }, html: icon("back", 19) });
  backToHome.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onTab("home");
  });

  // ---- 하단 법적 고지 — 사업자 정보는 공개 스플래시로 옮긴다. 로그인 상태에선 로그아웃을 함께 둔다. ----
  const termsBtn = el("button", { class: "legal-link", text: "이용약관" });
  termsBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onOpenTerms();
  });
  const termsSep = el("span", { class: "my-legal-sep", text: "·", attrs: { "aria-hidden": "true" } });
  const polBtn = el("button", { class: "legal-link", text: "개인정보처리방침" });
  polBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onOpenPolicy();
  });
  const refundBtn = el("button", { class: "legal-link", text: "환불 정책" });
  refundBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onOpenRefund();
  });
  // 방침·환불 사이 구분점은 항상 표시 — legalSep은 로그아웃과 짝이라 signedIn 토글을 받는다(아래 onAuthChange).
  const polSep = el("span", { class: "my-legal-sep", text: "·", attrs: { "aria-hidden": "true" } });
  const legalSep = el("span", { class: "my-legal-sep", text: "·", attrs: { "aria-hidden": "true" } });
  const logoutBtn = el("button", { class: "legal-link my-logout", text: "로그아웃" }) as HTMLButtonElement;
  let logoutBusy = false;
  logoutBtn.addEventListener("click", () => {
    if (logoutBusy) return;
    logoutBusy = true;
    logoutBtn.disabled = true;
    haptic(HAPTIC.tap);
    void signOut().then(() => snack("로그아웃했어요. 기록은 이 기기에 그대로 남아요.")).finally(() => {
      logoutBusy = false;
      logoutBtn.disabled = false;
    });
  });
  const legal = el("div", { class: "my-legal" }, termsBtn, termsSep, polBtn, polSep, refundBtn, legalSep, logoutBtn);

  const elm = el(
    "section",
    { class: "screen tabscr", attrs: { id: "sc-my" } },
    el(
      "div",
      { class: "tab-head" },
      el("div", { class: "tab-head-row" }, backToHome, el("div", { class: "h1 sm", text: "마이" })),
    ),
    el("div", { class: "scroll" }, el("div", { class: "pad" }, prof, stats, menu, legal)),
    bar,
    scrim,
    avaSheet,
    bootSheet,
    nickSheet,
    schoolSheet,
  );

  let snackTimer = 0;
  const snackEl = el("div", { class: "snack" });
  elm.appendChild(snackEl);
  function snack(msg: string): void {
    snackEl.textContent = msg;
    snackEl.classList.add("show");
    window.clearTimeout(snackTimer);
    snackTimer = window.setTimeout(() => snackEl.classList.remove("show"), 2000);
  }

  const offAuth = onAuthChange(() => {
    const signedIn = !!currentUser();
    nameEl.textContent = displayName();
    nickBtn.classList.toggle("hidden", !signedIn); // 닉네임 편집은 로그인 전용(등록 즉시 1회 호출로 초기 상태도 처리)
    accountTitle.textContent = signedIn ? "계정 관리" : "계정 관리 · 로그인";
    refreshPremiumRow();
    refreshHeldBadge(); // 운영 계정만 서버에 묻는다(등록 즉시 1회 호출이 첫 표시를 맡는다)
    refreshSchoolLine(); // 로그인 직후 동기화가 서버의 학교를 채택했거나 계정이 바뀐 경우
    logoutBtn.hidden = !signedIn;
    legalSep.hidden = !signedIn;
    refreshGnavMyIcon(bar); // 로그인·로그아웃 즉시 탭바 아이콘도 아바타 ⇄ user로 전환
  });

  return {
    el: elm,
    onExit: () => {
      offAuth();
      window.clearTimeout(schTimer);
      vv?.removeEventListener("resize", onVv);
      vv?.removeEventListener("scroll", onVv);
      document.removeEventListener("keydown", onKey);
    },
  };
}
