// 오답노트 — 틀린 문항을 다시 풀어 "해결"하는 복습 화면. 복습 탭·마이페이지에서 진입.
// 데이터는 채점 순간의 스냅샷(store.wrongNotes)이라 콘텐츠가 바뀌어도 스스로 렌더된다.
// 탐색은 필터형(2026-07-15, 사용자 확정): 과목 세그(오답이 있는 과목이 둘일 때만) →
// 상태 탭 [다시 풀 문제 | 해결한 문제(라이브러리)] → 단원 칩(전체 + 오답 있는 단원, 하나뿐이면 생략)
// → 고른 단원의 카드만 보여준다. 목록을 전부 쌓아 놓는 구조(v1 단원 섹션 헤더)는 폐기.
// 레슨별 소구획은 두지 않는다 — 카드의 출처 라벨 + 레슨 순 정렬이 그 역할.
// 콘텐츠가 사라져 단원을 못 찾는 노트는 "지난 콘텐츠" 칩으로 모인다.
// 다시 풀기: mcq/ox 탭 즉시 채점 · multi 복수 선택+확인 · num은 숫자 입력판 · word는 용어 칩(2026-12-03.
// 그전에는 num/word가 "정답 확인하기"만 나와 보기가 빠진 문제처럼 보였다. 과학 단원 평가에 수치 단답이 126문항 있다).
// 종류 칩(전체 / 단원 평가 / 레슨 퀴즈)으로 출처를 가려 볼 수 있다(두 종류가 함께 있을 때만 보인다).
// 맞히면 해결(초록·해결한 문제 탭으로 이동), 또 틀리면 횟수 누적 + 해설 공개.
// 그림 문항: 그림은 스냅샷에 없고(용량) 원본 콘텐츠에서 역추적해 그대로 보여준다.
// 번호가 바뀌어도 발문이 같으면 찾고, 레슨 퀴즈는 보기와 정답이 같아도 찾는다(2026-12-03).
// 끝내 못 찾는 옛 문제(문제가 새로 바뀜)는 열 때 자동으로 정리한다(tidyStaleWrongNotes).
// 정리 모드: 머리줄의 "정리"로 카드를 골라 지운다(해결했든 아니든). 지운 자리는 store에 표시만 남아 기기끼리 합쳐도 되살아나지 않는다.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import { wrongNoteList, recordWrongNote, resolveWrongNote, removeWrongNotes, getViewSubject, getViewGrade } from "../core/store";
import type { WrongNote } from "../core/store";
import { CURRICULA_OF, SUBJECT_LABEL, GRADE_LABEL, findLesson, subjectOfUnit, gradeOfUnit } from "../content/curriculum";
import type { SubjectId, GradeId } from "../content/curriculum";
import { examById } from "../content/exams";
import { makeAnswerPad, checkAnswer } from "../ui/mathKit";
import type { ExamItem } from "../content/exams";
import { stickAvatar } from "../ui/avatar";
import type { Screen } from "../core/router";

const TYPE_LABEL: Record<WrongNote["type"], string> = {
  mcq: "선택형",
  ox: "OX",
  multi: "합답형",
  num: "수치 단답",
  word: "용어 단답",
};

/** 출처 라벨 — 전체 보기에서만 단원명을 병기(단원 칩으로 필터하면 중복이라 레슨 제목 + 종류만).
 *  콘텐츠가 없으면 종류만. */
function sourceLabel(n: WrongNote, withUnit: boolean): string {
  const found = findLesson(n.lessonId);
  if (!found) return "";
  return withUnit ? `${found.unit.title} · ${found.lesson.title}` : found.lesson.title;
}
const KIND_LABEL: Record<WrongNote["kind"], string> = { exam: "단원 평가", lesson: "레슨 퀴즈" };

/** 글만 남긴 발문(태그와 공백을 뺀 것). 문장을 조금 손본 정도는 같은 문제로 보려고 견줄 때 쓴다. */
const plain = (html: string): string => html.replace(/<[^>]+>/g, "").replace(/\s+/g, "");
const sameList = (a?: string[], b?: string[]): boolean => !!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * 시험 문항 원본. 오답노트는 그림과 그림 보기(SVG)를 저장하지 않으므로(용량) 여기서 다시 얻는다.
 * 찾는 순서(2026-12-03 넓힘): ① 키에 적힌 문항 id ② 같은 시험에서 발문이 같은 문항 ③ 같은 레슨을 맡는 문항 가운데 발문이 같은 것.
 * 평가를 다시 출제해 번호가 바뀌었어도 문제가 그대로면 ②③에서 찾는다. 문제 자체가 바뀌었으면 못 찾는다(null).
 */
function examItemOf(n: WrongNote): ExamItem | null {
  if (n.kind !== "exam") return null;
  const pool = examById(n.srcId)?.pool ?? [];
  const prefix = `e:${n.srcId}:`;
  if (n.key.startsWith(prefix)) {
    const byId = pool.find((x) => x.id === n.key.slice(prefix.length));
    if (byId) return byId;
  }
  const want = plain(n.q);
  if (!want) return null;
  return pool.find((x) => plain(x.prompt) === want) ?? null;
}

/** 레슨 퀴즈 원본 스텝. ① 발문이 똑같은 스텝 ② 글만 견줘 같은 스텝 ③ 보기와 정답이 똑같은 스텝(발문만 손본 경우). */
function quizStepOf(n: WrongNote): Record<string, unknown> | null {
  if (n.kind !== "lesson") return null;
  const steps = (findLesson(n.lessonId)?.lesson.steps ?? []).filter((x) => x.type === "quiz");
  const want = plain(n.q);
  return (
    steps.find((x) => x.prompt === n.q) ??
    steps.find((x) => typeof x.prompt === "string" && plain(x.prompt) === want) ??
    steps.find((x) => {
      if (!sameList(x.options as string[] | undefined, n.opts)) return false;
      const ans = Array.isArray(x.answer) ? x.answer : typeof x.answer === "number" ? [x.answer] : null;
      return !!ans && Array.isArray(n.answer) && ans.length === n.answer.length && ans.every((v, i) => v === (n.answer as number[])[i]);
    }) ??
    null
  ) as Record<string, unknown> | null;
}

/**
 * 그림 원본. 저장된 표시(hasFigure)에 기대지 않고 원본에 그림이 있으면 보여 준다(표시가 없던 옛 노트도 그림이 나온다).
 * 원본을 못 찾으면 null이고, 그때 hasFigure인 노트는 카드가 "그림을 불러올 수 없는 문제"로 안내한다.
 */
function figureOf(n: WrongNote): { html: string; dark: boolean } | null {
  if (n.kind === "exam") {
    const it = examItemOf(n);
    return it?.figure ? { html: it.figure, dark: !!it.figureDark } : null;
  }
  const step = quizStepOf(n);
  return step && typeof step.figure === "string" && step.figure ? { html: step.figure, dark: !!step.figureDark } : null;
}

/**
 * 옛 문제 자동 정리(2026-12-03 사용자 결정): 평가를 다시 출제하거나 레슨 문제를 바꿔 원본이 사라진 오답은 오답노트에서 치운다.
 * 원본 찾기(examItemOf, quizStepOf)가 끝내 못 찾은 것만 대상이다. 지운 자리 표시가 남아 다른 기기와 합쳐도 되살아나지 않는다.
 * 앱을 켤 때(main.ts)와 오답노트를 열 때 부른다. 정리한 개수는 오답노트를 처음 열 때 한 번 알린다.
 */
let tidiedSinceNotice = 0;
export function tidyStaleWrongNotes(): number {
  // 개발 서버에서는 기본으로 꺼 둔다(검사와 화면 자료 스크립트가 지어낸 오답을 심어 쓰기 때문). 켜려면 sessionStorage "ss.nbtidy"="1".
  if (import.meta.env.DEV && sessionStorage.getItem("ss.nbtidy") !== "1") return 0;
  const stale = wrongNoteList().filter((n) => (n.kind === "exam" ? !examItemOf(n) : !quizStepOf(n)));
  const n = removeWrongNotes(stale.map((x) => x.key));
  tidiedSinceNotice += n;
  return n;
}

export function notebookScreen(
  onClose: () => void,
  onOpenLesson?: (id: string) => void,
  onAskTutor?: (n: WrongNote) => void, // AI 튜터 활성 시에만 전달(main.ts가 게이트) — 카드에 질문 버튼이 생긴다
  // 다시 풀기는 유료 복습 기능이라 그 문제 과목의 이용 시작이다. 결제 뒤 처음이면 main.ts가 먼저 묻고 proceed를 부른다.
  onPaidUse?: (lessonId: string, proceed: () => void) => void,
): Screen {
  const close = el("button", { class: "backbtn", attrs: { "aria-label": "닫기" }, html: icon("x", 22) });
  close.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    onClose();
  });
  // 정리 모드(2026-12-03 사용자 지시: 해결했든 아니든 너무 쌓이면 지울 수 있게). 머리줄 오른쪽 "정리"를 누르면 카드를 골라
  // 지우는 모드가 된다. 과목, 학년, 탭, 종류, 단원 필터는 그대로 쓸 수 있어서 "해결한 문제 전부"나 "이 단원 전부"처럼 골라 지운다.
  const editBtn = el("button", { class: "nb-edit", text: "정리" }) as HTMLButtonElement;
  let tidy = false;
  const picked = new Set<string>();
  const head = el(
    "div",
    { class: "obhead" },
    close,
    el("div", { class: "nb-htitle", text: "오답노트" }),
    editBtn,
  );

  let snackTimer = 0;
  const snackEl = el("div", { class: "snack" });
  function snack(msg: string): void {
    snackEl.textContent = msg;
    snackEl.classList.add("show");
    window.clearTimeout(snackTimer);
    snackTimer = window.setTimeout(() => snackEl.classList.remove("show"), 2200);
  }

  const body = el("div", { class: "scroll pad" });
  let subj: SubjectId = getViewSubject(); // 과목 필터 — 기본은 지금 학습 중인 과목
  let grade: GradeId = getViewGrade(); // 학년 필터(2026-07-20 사용자 피드백) — 기본은 지금 보는 학년
  let tab: "open" | "done" = "open"; // 상태 탭 — 다시 풀 문제 ⇄ 해결한 문제(라이브러리)
  let unitSel = "all"; // 단원 필터 — "all"(전체) | unitId | ""(지난 콘텐츠)
  let kindSel: "all" | WrongNote["kind"] = "all"; // 종류 필터: 전체 | 단원 평가 | 레슨 퀴즈(2026-12-03)

  function render(): void {
    body.replaceChildren();
    const notes = wrongNoteList();

    if (!notes.length) {
      tidy = false;
      paintTidy();
      body.appendChild(
        el(
          "div",
          { class: "nb-empty" },
          el("div", { class: "login-ava" }, stickAvatar("wave")),
          el("div", { class: "nb-empty-t", text: "아직 오답이 없어요" }),
          el("div", { class: "nb-empty-s", text: "문제를 틀리면 여기에 자동으로 모여요. 다시 풀어서 완전히 내 것으로 만들어요." }),
        ),
      );
      return;
    }

    // ── 과목 → 단원 분류. 콘텐츠가 사라져 단원을 못 찾는 노트는 id 접두로 과목만 추정해
    //    "" 묶음(지난 콘텐츠)에 담는다 — 수학 레슨 id는 m으로 시작(subjectOfUnit과 같은 규칙).
    const unitOf = new Map<string, string>(); // note.key -> unitId("" = 원문 소실)
    const bySubj = new Map<SubjectId, Map<string, WrongNote[]>>();
    for (const n of notes) {
      const unit = findLesson(n.lessonId)?.unit ?? null;
      const s: SubjectId = unit ? subjectOfUnit(unit.id) : n.lessonId.startsWith("m") ? "math" : "sci";
      unitOf.set(n.key, unit?.id ?? "");
      const m = bySubj.get(s) ?? new Map<string, WrongNote[]>();
      const arr = m.get(unit?.id ?? "") ?? [];
      arr.push(n);
      m.set(unit?.id ?? "", arr);
      bySubj.set(s, m);
    }

    const subjects = (Object.keys(SUBJECT_LABEL) as SubjectId[]).filter((s) => bySubj.has(s));
    if (!subjects.includes(subj)) subj = subjects[0]; // 선택 과목에 오답이 없으면 있는 쪽으로

    const units = bySubj.get(subj)!;
    // 학년 후보 — 이 과목에서 오답이 있는 학년만. 원문 소실 노트("")는 학년을 모르니 학년 무관 항상 포함.
    const gradesHere = (["g1", "g2"] as GradeId[]).filter((g) =>
      [...units.entries()].some(([uid, arr]) => uid !== "" && gradeOfUnit(uid) === g && arr.length > 0),
    );
    if (gradesHere.length && !gradesHere.includes(grade)) grade = gradesHere[0];

    // ① 필터 행 — 과목 세그(과목이 둘 이상) + 학년 세그(학년이 둘 다 있을 때). 홈 학년 세그 스타일 재사용.
    const filters = el("div", { class: "nb-filters" });
    if (subjects.length > 1) {
      const seg = el("div", { class: "grade-seg nb-subjseg" });
      for (const s of subjects) {
        const openN = [...bySubj.get(s)!.values()].flat().filter((n) => !n.overcome).length;
        const b = el("button", { class: `gseg ${s === subj ? "on" : ""}`, text: openN ? `${SUBJECT_LABEL[s]} ${openN}` : SUBJECT_LABEL[s] });
        b.addEventListener("click", () => {
          if (s === subj) return;
          haptic(HAPTIC.tap);
          subj = s;
          unitSel = "all";
          render();
        });
        seg.appendChild(b);
      }
      filters.appendChild(seg);
    }
    if (gradesHere.length > 1) {
      const gseg = el("div", { class: "grade-seg nb-subjseg" });
      for (const g of gradesHere) {
        const openN = [...units.entries()]
          .filter(([uid]) => uid !== "" && gradeOfUnit(uid) === g)
          .flatMap(([, arr]) => arr)
          .filter((n) => !n.overcome).length;
        const b = el("button", { class: `gseg ${g === grade ? "on" : ""}`, text: openN ? `${GRADE_LABEL[g]} ${openN}` : GRADE_LABEL[g] });
        b.addEventListener("click", () => {
          if (g === grade) return;
          haptic(HAPTIC.tap);
          grade = g;
          unitSel = "all";
          render();
        });
        gseg.appendChild(b);
      }
      filters.appendChild(gseg);
    }
    if (filters.childElementCount) body.appendChild(filters);

    // 현재 과목+학년 범위의 노트(소실 노트는 항상 포함)
    const inGrade = (n: WrongNote): boolean => {
      const uid = unitOf.get(n.key) ?? "";
      return uid === "" || gradeOfUnit(uid) === grade;
    };
    const mine = [...units.values()].flat().filter(inGrade);
    const openAll = mine.filter((n) => !n.overcome);
    const doneAll = mine.filter((n) => n.overcome);

    // ② 상태 탭 — 다시 풀 문제 ⇄ 해결한 문제(다시 풀어 맞힌 문제의 라이브러리)
    const tabs = el("div", { class: "seg nb-tabs" });
    for (const [k, label] of [["open", `다시 풀 문제 ${openAll.length}`], ["done", `해결한 문제 ${doneAll.length}`]] as const) {
      const b = el("button", { class: k === tab ? "on" : "", text: label });
      b.addEventListener("click", () => {
        if (tab === k) return;
        haptic(HAPTIC.tap);
        tab = k;
        unitSel = "all";
        render();
      });
      tabs.appendChild(b);
    }
    body.appendChild(tabs);

    // ③ 단원 칩 — 현재 탭에 문제가 있는 단원만(커리큘럼 순, 중1 → 중2). 원문 소실분은 "지난 콘텐츠".
    //    단원이 하나뿐이면 고를 게 없으니 칩 행을 생략한다(전체 = 그 단원).
    const inTab = (n: WrongNote): boolean => (tab === "open" ? !n.overcome : n.overcome);
    // 종류 칩: 이 탭에 단원 평가와 레슨 퀴즈 오답이 함께 있을 때만 보인다(하나뿐이면 고를 것이 없다).
    const tabNotes = mine.filter(inTab);
    const examN = tabNotes.filter((n) => n.kind === "exam").length;
    const lessonN = tabNotes.length - examN;
    if (!(examN && lessonN)) kindSel = "all";
    if (examN && lessonN) {
      const kchips = el("div", { class: "nb-uchips nb-kchips", attrs: { "aria-label": "문제 종류" } });
      for (const [k, label, count] of [["all", "전체", tabNotes.length], ["exam", KIND_LABEL.exam, examN], ["lesson", KIND_LABEL.lesson, lessonN]] as const) {
        const c = el("button", { class: `nb-uchip ${kindSel === k ? "on" : ""}`, attrs: { "data-kind": k } }, el("span", { text: label }), el("i", { text: String(count) }));
        c.addEventListener("click", () => {
          if (kindSel === k) return;
          haptic(HAPTIC.tap);
          kindSel = k;
          unitSel = "all";
          render();
        });
        kchips.appendChild(c);
      }
      body.appendChild(kchips);
    }
    const inKind = (n: WrongNote): boolean => kindSel === "all" || n.kind === kindSel;
    const pool = tabNotes.filter(inKind);
    const inView = (n: WrongNote): boolean => inTab(n) && inKind(n);
    const unitsInTab = CURRICULA_OF[subj][grade].filter((u) => (units.get(u.id) ?? []).some(inView));
    const lostN = (units.get("") ?? []).filter(inView).length;
    const avail = ["all", ...unitsInTab.map((u) => u.id), ...(lostN ? [""] : [])];
    if (!avail.includes(unitSel)) unitSel = "all";
    if (avail.length > 2) {
      const chips = el("div", { class: "nb-uchips" });
      const chip = (id: string, label: string, count: number): void => {
        const c = el("button", { class: `nb-uchip ${unitSel === id ? "on" : ""}` }, el("span", { text: label }), el("i", { text: String(count) }));
        c.addEventListener("click", () => {
          if (unitSel === id) return;
          haptic(HAPTIC.tap);
          unitSel = id;
          render();
        });
        chips.appendChild(c);
      };
      chip("all", "전체", pool.length);
      for (const u of unitsInTab) chip(u.id, u.title, (units.get(u.id) ?? []).filter(inView).length);
      if (lostN) chip("", "지난 콘텐츠", lostN);
      body.appendChild(chips);
    }

    // ④ 목록 — 단원(커리큘럼 순) → 레슨 순 → 최근순. 전체 보기에서만 카드 라벨에 단원명 병기.
    const order = new Map<string, number>();
    [...CURRICULA_OF[subj].g1, ...CURRICULA_OF[subj].g2].forEach((u, i) => order.set(u.id, i));
    const lessonIdx = (id: string): number => findLesson(id)?.index ?? 99;
    const list = pool
      .filter((n) => unitSel === "all" || unitOf.get(n.key) === unitSel)
      .sort(
        (a, b) =>
          (order.get(unitOf.get(a.key) ?? "") ?? 999) - (order.get(unitOf.get(b.key) ?? "") ?? 999) ||
          lessonIdx(a.lessonId) - lessonIdx(b.lessonId) ||
          b.ts - a.ts,
      );

    if (unitSel === "") body.appendChild(el("div", { class: "nb-unit-hint", text: "콘텐츠 업데이트로 원문과 연결이 끊긴 문제예요. 다시 풀기는 그대로 할 수 있어요." }));

    if (!list.length) {
      body.appendChild(
        tab === "open"
          ? el("div", { class: "nb-allclear" }, el("span", { html: icon("check", 18) }), el("span", { text: "지금 다시 풀 문제가 없어요. 전부 해결했어요!" }))
          : el("div", { class: "nb-libempty", text: "아직 해결한 문제가 없어요. 다시 풀어서 맞히면 여기에 모여요." }),
      );
    }
    shownKeys = list.map((n) => n.key);
    if (tidy && list.length) {
      const allOn = shownKeys.every((k) => picked.has(k));
      const all = el("button", { class: `nb-pickall ${allOn ? "on" : ""}` }, el("span", { class: "nb-pickdot", attrs: { "aria-hidden": "true" }, html: icon("check", 12) }), el("span", { text: `이 목록 전체 선택 (${list.length})` }));
      all.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        if (allOn) shownKeys.forEach((k) => picked.delete(k));
        else shownKeys.forEach((k) => picked.add(k));
        render();
      });
      body.appendChild(all);
    }
    for (const n of list) body.appendChild(noteCard(n, unitSel === "all"));
    paintTidy();
  }

  // ---- 정리 모드의 아래 막대: 고른 개수와 지우기(두 번 눌러야 지워진다) ----
  let shownKeys: string[] = [];
  let armTimer = 0;
  const delBtn = el("button", { class: "nb-delbtn" }) as HTMLButtonElement;
  const tidyBar = el("div", { class: "nb-tidybar" }, el("div", { class: "nb-tidybar-note", text: "지운 문제는 되돌릴 수 없어요. 같은 문제를 또 틀리면 다시 모여요." }), delBtn);
  function disarm(): void {
    window.clearTimeout(armTimer);
    delBtn.classList.remove("armed");
  }
  function paintTidy(): void {
    elm.classList.toggle("nb-tidying", tidy);
    editBtn.textContent = tidy ? "완료" : "정리";
    editBtn.hidden = !tidy && wrongNoteList().length === 0;
    if (!tidy) return;
    disarm();
    delBtn.disabled = picked.size === 0;
    delBtn.textContent = picked.size ? `선택한 ${picked.size}문제 지우기` : "지울 문제를 골라 주세요";
  }
  delBtn.addEventListener("click", () => {
    if (!picked.size) return;
    haptic(HAPTIC.tap);
    if (!delBtn.classList.contains("armed")) {
      delBtn.classList.add("armed");
      delBtn.textContent = `정말 지울까요? 한 번 더 누르면 ${picked.size}문제가 지워져요`;
      armTimer = window.setTimeout(paintTidy, 3500);
      return;
    }
    const n = removeWrongNotes([...picked]);
    picked.clear();
    tidy = wrongNoteList().length > 0 && tidy;
    snack(`${n}문제를 지웠어요.`);
    render();
  });
  editBtn.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    tidy = !tidy;
    picked.clear();
    render();
  });

  function noteCard(n: WrongNote, withUnit: boolean): HTMLElement {
    const card = el("div", { class: `nb-card ${n.overcome ? "overcome" : ""}` });
    const fig = figureOf(n);
    const lessonAlive = !!(onOpenLesson && findLesson(n.lessonId));

    const meta = el("div", { class: "nb-meta" });
    meta.appendChild(el("span", { class: `nb-chip kind ${n.kind}`, text: KIND_LABEL[n.kind] }));
    const srcText = sourceLabel(n, withUnit);
    if (srcText) meta.appendChild(el("span", { class: "nb-src", text: srcText }));
    meta.appendChild(el("span", { class: "nb-chip", text: TYPE_LABEL[n.type] ?? n.type }));
    if (n.hasFigure && !fig) meta.appendChild(el("span", { class: "nb-chip fig", text: "그림 문제" }));
    if (n.wrongCount >= 2 && !n.overcome) meta.appendChild(el("span", { class: "nb-chip warn", text: `${n.wrongCount}번 틀림` }));
    if (n.overcome) meta.appendChild(el("span", { class: "nb-chip ok", text: "해결" }));
    card.appendChild(meta);

    card.appendChild(el("div", { class: "nb-q", html: n.q }));
    if (n.bogi?.length) {
      const box = el("div", { class: "nb-bogi" });
      const label = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ"];
      n.bogi.forEach((b, i) => box.appendChild(el("div", { class: "nb-bogi-row", html: `<b>${label[i] ?? i + 1}.</b> ${b}` })));
      card.appendChild(box);
    }
    if (fig) {
      // 시험 리뷰와 같은 문법(q-figure) — 다시 풀 때 그림을 보며 풀 수 있어야 한다
      card.appendChild(
        el("div", { class: `q-figure ${fig.dark ? "dark" : ""}` }, el("div", { class: "q-figure-art", html: fig.html })),
      );
    } else if (n.hasFigure) {
      // 원본이 사라진 옛 문제는 열 때 자동으로 정리되므로(tidyStaleWrongNotes) 여기까지 오는 일은 드물다. 안내만 둔다.
      card.appendChild(el("div", { class: "nb-fignote", text: "문제가 새로 바뀌면서 이 문제의 그림을 불러올 수 없어요." }));
    }

    const zone = el("div", { class: "nb-zone" });
    card.appendChild(zone);

    if (tidy) {
      // 정리 모드: 카드를 눌러 고른다. 풀기 단추와 레슨 바로가기는 그리지 않는다.
      card.classList.add("pick");
      card.classList.toggle("on", picked.has(n.key));
      card.setAttribute("role", "checkbox");
      card.setAttribute("aria-checked", picked.has(n.key) ? "true" : "false");
      card.tabIndex = 0;
      card.prepend(el("span", { class: "nb-pickdot", attrs: { "aria-hidden": "true" }, html: icon("check", 12) }));
      const toggle = (): void => {
        haptic(HAPTIC.tap);
        if (picked.has(n.key)) picked.delete(n.key);
        else picked.add(n.key);
        card.classList.toggle("on", picked.has(n.key));
        card.setAttribute("aria-checked", picked.has(n.key) ? "true" : "false");
        paintTidy();
      };
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          toggle();
        }
      });
      return card;
    }

    if (!n.overcome) {
      const start = el("button", { class: "nb-retry", text: "다시 풀기" });
      start.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        const go = (): void => {
          start.remove();
          mountSolver(n, card, zone);
        };
        if (onPaidUse) onPaidUse(n.lessonId, go);
        else go();
      });
      zone.appendChild(start);
    } else if (n.explain) {
      const show = el("button", { class: "nb-ghost", text: "해설 다시 보기" });
      show.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        show.remove();
        zone.appendChild(explainBox(n));
      });
      zone.appendChild(show);
    }

    // 스틱쌤에게 질문 — 이 문항 스냅샷을 그라운딩으로 AI 튜터 채팅을 연다
    if (onAskTutor) {
      const ask = el("button", { class: "nb-lesson nb-ask", html: `스틱쌤에게 질문하기 ${icon("bulb", 13)}` });
      ask.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        onAskTutor(n);
      });
      card.appendChild(ask);
    }

    // 원문 복습 — 콘텐츠가 살아 있을 때만
    if (lessonAlive) {
      const go = el("button", { class: "nb-lesson", html: `레슨 복습하기 ${icon("chevron", 13)}` });
      go.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        onOpenLesson(n.lessonId);
      });
      card.appendChild(go);
    }
    return card;
  }

  function explainBox(n: WrongNote): HTMLElement {
    const box = el("div", { class: "nb-explain" });
    if (n.explain) box.appendChild(el("div", { class: "nb-explain-body", html: n.explain }));
    if (n.core) box.appendChild(el("div", { class: "nb-core", html: `<b>핵심</b> ${n.core}` }));
    return box;
  }

  /** 다시 풀기 UI — 유형별 채점. 맞히면 해결(라이브러리 탭으로), 틀리면 횟수 누적 + 정답·해설 공개. */
  function mountSolver(n: WrongNote, card: HTMLElement, zone: HTMLElement): void {
    const finish = (good: boolean): void => {
      if (good) {
        resolveWrongNote(n.key);
        card.classList.add("overcome");
        snack("해결했어요! 이제 이 문제는 내 거예요.");
        haptic(HAPTIC.correct);
      } else {
        const { key, kind, srcId, lessonId, type, q, bogi, opts, answer, explain, core, hasFigure } = n;
        recordWrongNote({ key, kind, srcId, lessonId, type, q, bogi, opts, answer, explain, core, hasFigure });
        snack("괜찮아요. 해설을 읽고 다음에 다시 도전해요.");
        haptic(HAPTIC.wrong);
      }
      zone.appendChild(explainBox(n));
      if (good) window.setTimeout(render, 1400); // 해결 애니 여운 뒤 목록 갱신(오답은 해설을 읽게 그대로 둔다)
    };

    // 수치 단답: 시험과 같은 숫자 입력판으로 직접 답을 쓴다(2026-12-03). 입력판 종류는 원본 문항에서, 없으면 정답 모양에서 고른다.
    if (n.type === "num") {
      const srcNum = examItemOf(n);
      const ans = String(n.answer);
      const kind = srcNum?.numKind ?? (ans.includes("/") ? "frac" : ans.includes(".") ? "dec" : "int");
      const check = el("button", { class: "nb-retry", text: "확인하기" }) as HTMLButtonElement;
      check.disabled = true;
      const pad = makeAnswerPad(kind, (ready) => {
        check.disabled = !ready;
      });
      const row = el("div", { class: "ex-num-row nb-num-row" }, pad.ansEl);
      if (srcNum?.unitLabel) row.appendChild(el("span", { class: "ex-unit", text: srcNum.unitLabel }));
      zone.append(row, pad.padEl, check);
      check.addEventListener("click", () => {
        if (check.disabled) return;
        const good = checkAnswer(pad.value(), ans).good;
        pad.setEnabled(false);
        pad.flash(good);
        pad.padEl.remove();
        check.remove();
        if (!good) zone.appendChild(el("div", { class: "nb-answer", html: `정답: <b>${ans}</b>${srcNum?.unitLabel ? ` ${srcNum.unitLabel}` : ""}` }));
        finish(good);
      });
      return;
    }

    // 용어 단답: 원본 문항의 용어 칩에서 하나를 고른다. 원본이 사라져 칩을 못 찾으면 아래의 정답 확인 방식으로 물러난다.
    const bank = n.type === "word" ? (examItemOf(n)?.bank ?? []) : [];
    if (n.type === "word" && bank.length) {
      const words = [...bank];
      for (let i = words.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [words[i], words[j]] = [words[j], words[i]];
      }
      const grid = el("div", { class: "ex-bank nb-bank" });
      const check = el("button", { class: "nb-retry", text: "확인하기" }) as HTMLButtonElement;
      check.disabled = true;
      let picked: string | null = null;
      const chips = words.map((w) => {
        const chip = el("button", { class: "ex-chip", text: w }) as HTMLButtonElement;
        chip.addEventListener("click", () => {
          if (check.isConnected === false) return;
          haptic(HAPTIC.tap);
          picked = w;
          chips.forEach((c) => c.classList.remove("sel"));
          chip.classList.add("sel");
          check.disabled = false;
        });
        grid.appendChild(chip);
        return chip;
      });
      zone.append(grid, check);
      check.addEventListener("click", () => {
        if (!picked) return;
        const good = picked === String(n.answer);
        chips.forEach((c) => {
          c.disabled = true;
          if (c.textContent === String(n.answer)) c.classList.add("good");
          else if (c.textContent === picked) c.classList.add("bad");
        });
        check.remove();
        finish(good);
      });
      return;
    }

    if (n.type === "word") {
      // 원본을 찾지 못한 용어 단답: 정답을 확인하고 스스로 판단한다
      const reveal = el("button", { class: "nb-retry", text: "정답 확인하기" });
      reveal.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        reveal.remove();
        zone.appendChild(el("div", { class: "nb-answer", html: `정답: <b>${String(n.answer)}</b>` }));
        const ok = el("button", { class: "nb-retry ok", text: "이제 알겠어요" });
        ok.addEventListener("click", () => {
          ok.remove();
          finish(true);
        });
        zone.appendChild(ok);
        zone.appendChild(explainBox(n));
      });
      zone.appendChild(reveal);
      return;
    }

    const src = examItemOf(n);
    // 저장된 보기에 그림 자리 표시(@opt:)가 있으면 풀의 원본 보기로 바꿔 그린다
    const saved = n.type === "ox" ? ["O", "X"] : (n.opts ?? []);
    const opts = saved.map((o, i) => (o.startsWith("@opt:") ? (src?.options?.[i] ?? "그림을 찾을 수 없어요") : o));
    const answerSet = new Set(Array.isArray(n.answer) ? n.answer : []);
    if (src?.optHead?.length) zone.appendChild(el("div", { class: "ex-opt-head" }, ...src.optHead.map((h) => el("span", { html: h }))));
    const box = el("div", { class: "nb-opts" });
    const btns: HTMLButtonElement[] = [];
    const selected = new Set<number>();
    let locked = false;

    const gradeNow = (): void => {
      locked = true;
      let good = selected.size === answerSet.size;
      for (const s of selected) if (!answerSet.has(s)) good = false;
      btns.forEach((b, i) => {
        b.disabled = true;
        if (answerSet.has(i)) b.classList.add("good");
        else if (selected.has(i)) b.classList.add("bad");
        else b.classList.add("dim");
      });
      confirmBtn?.remove();
      finish(good);
    };

    opts.forEach((o, i) => {
      const b = el("button", { class: "nb-opt", html: o }) as HTMLButtonElement;
      b.addEventListener("click", () => {
        if (locked) return;
        haptic(HAPTIC.tap);
        if (n.type === "multi") {
          if (selected.has(i)) {
            selected.delete(i);
            b.classList.remove("sel");
          } else {
            selected.add(i);
            b.classList.add("sel");
          }
          if (confirmBtn) confirmBtn.disabled = selected.size === 0;
        } else {
          selected.add(i);
          gradeNow();
        }
      });
      btns.push(b);
      box.appendChild(b);
    });
    zone.appendChild(box);

    let confirmBtn: HTMLButtonElement | null = null;
    if (n.type === "multi") {
      confirmBtn = el("button", { class: "nb-retry", text: "확인하기" }) as HTMLButtonElement;
      confirmBtn.disabled = true;
      confirmBtn.addEventListener("click", () => {
        if (!locked && selected.size) gradeNow();
      });
      zone.appendChild(confirmBtn);
    }
  }

  const elm = el("section", { class: "screen nb-screen" }, head, body, tidyBar, snackEl);
  tidyStaleWrongNotes();
  render();
  if (tidiedSinceNotice > 0) {
    const n = tidiedSinceNotice;
    tidiedSinceNotice = 0;
    window.setTimeout(() => snack(`문제가 새로 바뀌어 옛 문제 ${n}개를 정리했어요.`), 500);
  }
  return { el: elm };
}
