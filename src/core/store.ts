// 진행 상태 — localStorage에 저장. 스트릭·XP·레슨 완료·온보딩 결과.

export interface LessonProgress {
  done: boolean;
  acc: number | null; // 최고 정확도(%)
  bestXp: number;
}

/** 단원 종합 평가 기록 — 응시(제출 완료 기준)·최고 점수·정복 인증. */
export interface ExamRecord {
  attempts: number; // 제출 완료 횟수 — 1회 무료, 재응시는 프리미엄
  best: number; // 최고 점수(100점 만점)
  conquered: boolean; // 단원 100% 정복 상태로 응시해 얻은 인증 배지
  // 무중복 순환 출제 이력(2026-08-22) — 제출 완료한 시험지의 문항 id를 출제 순서대로 누적.
  // drawFreshExamItems가 이걸 빼고 뽑아 재응시마다 새 문제를 보장하고, 은행을 한 바퀴 돌면
  // 직전 응시분만 남기고 리셋한다. 구버전 저장분엔 없다(없으면 빈 이력으로 취급).
  seen?: string[];
}

/** 오답노트 한 항목 — 채점 순간의 문항 스냅샷(콘텐츠가 수정·삭제돼도 노트는 스스로 렌더 가능). */
export interface WrongNote {
  key: string; // "l:<lessonId>:<q해시>"(레슨 퀴즈) | "e:<examId>:<문항id>"(단원 평가)
  kind: "lesson" | "exam";
  srcId: string; // lessonId | examId
  lessonId: string; // "레슨 복습하기" 바로가기의 근거(시험 문항도 lessonId를 가짐)
  type: "mcq" | "ox" | "multi" | "num" | "word";
  q: string; // 문항 프롬프트(HTML 허용)
  bogi?: string[]; // ㄱㄴㄷ 보기 상자(합답형)
  opts?: string[]; // 보기 텍스트(mcq/multi, ox는 ["O","X"])
  answer: number[] | string; // 정답 — 저작 인덱스 배열(mcq/ox/multi) 또는 정규화 문자열(num/word)
  explain?: string; // 해설 HTML(리뷰용)
  core?: string; // 핵심 한 줄(시험 문항)
  hasFigure: boolean; // 그림 문항 — 그림 자체는 스냅샷에 없고(용량), 오답노트가 원본 콘텐츠에서 역추적해 보여준다
  wrongCount: number;
  overcome: boolean; // 다시 풀어 맞힘(또는 스스로 확인)
  ts: number; // 마지막 갱신 시각
  // 지운 자리 표시(2026-12-03). 오답노트에서 지운 문제는 항목을 없애지 않고 내용을 비운 채 이 표시만 남긴다.
  // 기기끼리 합칠 때(sync.ts mergeWrongNotes는 합집합에 더 최근 것 우선) 다른 기기에 남아 있던 같은 문제가 되살아나지 않게
  // 하려는 것이다. 같은 문제를 나중에 또 틀리면 새 기록이 더 최근이라 다시 나타난다. 목록과 개수에서는 빠진다(wrongNoteList).
  gone?: boolean;
}

/** 파츠 조합형 스틱맨 아바타(ui/stickParts) — 슬롯별 선택 인덱스. */
export interface StickAvatarCfg {
  face: number;
  hair: number;
  eyes: number;
  mouth: number;
  glasses: number;
  acc: number;
  // v2(2026-11) 슬롯: 색·볼·옷·손에 든 것·배경. 구버전 저장분에는 없어서 선택형이고,
  // stickParts.normStick이 0으로 채운다(0번 = 예전 모습이라 예전 조합이 그대로 보인다).
  skin?: number;
  hairColor?: number;
  cheek?: number;
  top?: number;
  topColor?: number;
  accColor?: number;
  prop?: number;
  bg?: number;
}

export interface AppState {
  version: number;
  onboarded: boolean;
  grade: string | null;
  viewGrade: string | null; // 홈이 보여주는 학년 커리큘럼("g1"|"g2") — 온보딩 학년과 별개로 전환 가능
  viewSubject: string | null; // 홈이 보여주는 과목("sci"|"math"|"soc"|"his") — 과목 허브에서 전환·저장
  premium: boolean; // 프리미엄 구매 여부 — premium 레슨 잠금 해제
  // 구매한 이용권(학년×과목) id. 결제 백엔드가 열리기 전까지는 기기 안 표시용이며,
  // 구버전의 premium=true에는 값이 없으므로 화면에서 현재 판매 과목 전체로 폴백한다.
  premiumSubjectIds?: string[];
  reviewMode: boolean; // 검토 모드(브랜드 7연타) — 순차·프리미엄 잠금 전부 해제(콘텐츠 검수용)
  desktopMode: boolean; // 데스크톱 셸 옵트인(마이 탭 토글) — 기본 false = 넓은 화면에서도 폰 프레임. 기기 설정이라 동기화 제외
  wideOff?: boolean; // 넓은 화면 자동 전환 끄기(마이 탭 스위치). 기기 설정, 동기화 제외
  goalMin: number;
  streak: number;
  lastStudyDay: string | null; // 'YYYY-MM-DD'
  totalXp: number;
  lifeXp: number; // 누적 획득 스텝 — 소비(spendXp)로 줄지 않는다. 장화 레벨·랭킹의 기준(core/level.ts)
  lessons: Record<string, LessonProgress>;
  minigame: Record<string, number>; // gameId -> 최고 점수
  exams: Record<string, ExamRecord>; // examId -> 단원 종합 평가 기록
  wrongNotes: Record<string, WrongNote>; // key -> 오답노트(마이페이지에서 복습)
  avatarId: number | null; // 발주 래스터 아바타 선택(ui/avatar 인덱스) — 구버전 저장 호환용, null이면 기본
  // 직접 꾸민 스틱맨(마이 탭 '직접 꾸미기'). 기기 저장 — progress 테이블에
  // avatar_custom 컬럼을 추가하기 전까지 동기화에서 의도적으로 제외(없는 컬럼을 upsert에
  // 넣으면 push 전체가 400으로 죽는다). 활성화 절차는 sync.ts 주석 참조.
  avatarCustom: StickAvatarCfg | null;
  // 캐릭터 프리셋 선택(ui/stickParts STICK_PRESETS 인덱스, 마이 탭 '캐릭터 고르기').
  // null = 프리셋 아님. 직접 꾸미기와 완전 분리: 프리셋을 골라도 avatarCustom은 남고,
  // 파츠를 만지면(setAvatarCustom) 프리셋이 풀린다. avatarCustom과 같은 이유로 동기화 제외.
  avatarPreset: number | null;
  // 닉네임(마이 탭 '닉네임 바꾸기') — null이면 기본 이름(게스트 스틱/스틱스텝 친구/소셜 이름).
  // progress 테이블 컬럼이 아니라 profiles.nickname에 실린다(sync.ts fullSync가 채택·푸시 —
  // rowOf에 넣으면 400으로 push 전체가 죽는 avatarCustom과 같은 함정 주의).
  nickname: string | null;
  // 내 학교(마이 탭 '내 학교' 시트, 선택 입력). 최소 항목만 담는다. null·없음 = 등록 안 함.
  // 게스트는 기기에만, 로그인 상태면 profiles.school_*에도 실린다(닉네임과 같은 결, rowOf 금지).
  school?: SchoolInfo | null;
  // 최근에 연 단원("<과목>:<학년>" → unitId, 2026-07-21) — 재접속·과목 전환 시 홈 지도가 이
  // 단원부터 열린다(구 방식 = 첫 미완료 단원뿐이라 건너뛰며 학습하면 "최근"이 아니었음).
  // viewGrade처럼 기기 화면 상태라 동기화 제외. 구버전 저장분엔 없어서 optional.
  lastUnits?: Record<string, string>;
  // 모든 과목·학년을 통틀어 가장 최근에 연 대단원 — 스플래시의 "학습 이어가기"가 과목·학년까지
  // 정확히 복원하는 기준. lastUnits와 같은 기기 내 탐색 상태라 서버 동기화에서는 제외한다.
  recentUnitId?: string | null;
  // 이 기기 데이터의 주인 = 마지막으로 동기화한 계정 user id(2026-07-21 계정 전환 누출 수정).
  // 다른 계정이 로그인하면 sync.ts가 병합 대신 서버 상태로 교체하기 위한 소유 표식 —
  // 로그아웃해도 지우지 않는다(그래야 다음 로그인 때 주인을 판별). 기기 메타라 동기화 제외.
  syncedUserId?: string | null;
  // 개념 영상 시청 기록(영상 id → 어디까지 봤는지, 다 봤는지). 기기 저장이고 동기화에서 뺀다
  // (progress 표에 컬럼이 없다. rowOf에 넣으면 push 전체가 400으로 죽는다).
  videos?: Record<string, VideoProgress>;
  // 유료 콘텐츠 첫 입장 확인(이용권 id → 확인한 시각 ISO). 결제한 과목의 유료 콘텐츠에 처음 들어갈 때
  // "입장하면 환불이 불가능합니다"를 묻고, "입장할게요"를 누른 과목을 적는다(core/paidUse.ts, 2026-12-03).
  // 기기 저장이고 동기화에서 뺀다(progress 표에 컬럼이 없다). 이용권이 사라지면 purchase.ts가 지운다.
  paidUse?: Record<string, string>;
}

/** 개념 영상 한 편의 시청 기록. sec = 마지막으로 본 위치(초), done = 끝까지(9할 넘게) 본 적이 있다,
 *  skipped = 지도에서 "건너뛰고 레슨 시작"을 골랐다(영상 걸음을 지나간 것으로 친다, 2026-11-15). */
export interface VideoProgress {
  sec: number;
  done: boolean;
  skipped?: boolean;
}

/** 등록한 학교. code = 나이스 표준학교코드, region = 시도 + 시군구(동명 학교 구분용), kind = 학교급. */
export interface SchoolInfo {
  code: string;
  name: string;
  region: string;
  kind: string;
}

const KEY = "science-app.v1";

const DEFAULT_STATE: AppState = {
  version: 1,
  onboarded: false,
  grade: null,
  viewGrade: null,
  viewSubject: null,
  premium: false,
  premiumSubjectIds: [],
  reviewMode: false,
  desktopMode: false,
  wideOff: false,
  goalMin: 10,
  streak: 0,
  lastStudyDay: null,
  totalXp: 0,
  lifeXp: 0,
  lessons: {},
  minigame: {},
  exams: {},
  wrongNotes: {},
  avatarId: null,
  avatarCustom: null,
  avatarPreset: null,
  nickname: null,
  lastUnits: {},
  recentUnitId: null,
  syncedUserId: null,
};

function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T00:00:00");
  const db = new Date(b + "T00:00:00");
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}

let state: AppState = load();

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = { ...DEFAULT_STATE, ...JSON.parse(raw) } as AppState;
      // lifeXp 도입(2026-07-12) 전 저장분 마이그레이션 — 누적은 최소한 현 보유만큼은 쌓였다.
      if (s.lifeXp < s.totalXp) s.lifeXp = s.totalXp;
      return s;
    }
  } catch {
    /* 손상된 저장소는 무시하고 기본값 */
  }
  return structuredClone(DEFAULT_STATE);
}

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 용량 초과 등은 무시 */
  }
  onStateSaved?.(); // 동기화 훅(core/sync.ts) — 파일 끝 "동기화 훅" 섹션 참조
}

export function getState(): Readonly<AppState> {
  return state;
}

export function setOnboarding(grade: string, goalMin: number): void {
  state.onboarded = true;
  state.grade = grade;
  state.goalMin = goalMin;
  save();
}

/** 홈 지도가 보여줄 학년 — 직접 전환한 적이 없으면 온보딩 학년에서 유도한다. */
export function getViewGrade(): "g1" | "g2" {
  if (state.viewGrade === "g1" || state.viewGrade === "g2") return state.viewGrade;
  return state.grade === "g2" || state.grade === "g3" ? "g2" : "g1";
}

export function setViewGrade(g: "g1" | "g2"): void {
  state.viewGrade = g;
  save();
}

/** 홈 지도가 보여줄 과목 — 전환한 적이 없으면 과학(기존 사용자 그대로).
 *  과목 공개 게이트가 닫혀 있으면 항상 과학(저장값은 보존 — 운영 계정 재로그인 시 복원). */
export function getViewSubject(): "sci" | "math" | "soc" | "his" {
  if (!canSeeAllSubjects()) return "sci";
  return state.viewSubject === "math" ? "math" : state.viewSubject === "soc" ? "soc" : state.viewSubject === "his" ? "his" : "sci";
}

export function setViewSubject(s: "sci" | "math" | "soc" | "his"): void {
  state.viewSubject = s;
  save();
}

// 프리미엄 권한 겹층(운영 계정) — main.ts가 로그인 이메일에서 유도해 주입한다.
// state.premium(결제)과 분리: 저장·동기화되지 않고, 로그아웃하면 자동으로 사라진다.
let premiumOverride = false;

export function setPremiumOverride(v: boolean): void {
  premiumOverride = v;
}

export function isPremium(): boolean {
  return state.premium || premiumOverride;
}

/** 운영 계정 겹층이 켜져 있는가. 겹층은 과목을 가리지 않고 전 과목을 연다(core/purchase.ts hasPass가 본다). */
export function hasPremiumOverride(): boolean {
  return premiumOverride;
}

// 과목 공개 게이트(2026-08-11 사용자 확정) — 일반 사용자에게는 과학 트랙만 공개한다.
// 수학·사회·역사는 운영 계정(auth.ts PRIVILEGED_EMAILS) 로그인·검토 모드(7연타)·로컬 dev
// (e2e 전 스크립트가 dev 서버로 돌므로 QA 계약 불변)에서만 노출된다. adminOverride는
// premiumOverride와 같은 결 — 런타임 전용(저장·동기화 없음, 로그아웃하면 자동 해제),
// main.ts가 onAuthChange로 주입한다.
let adminOverride = false;

export function setAdminOverride(v: boolean): void {
  adminOverride = v;
}

/** 전 과목(수학·사회·역사) 노출 여부 — 과목을 열거하는 화면(허브·페이월·취약 드릴)과
 *  getViewSubject가 이 게이트를 지난다. sessionStorage "ss.pub"="1"이면 어디서든 실사용자
 *  시점을 강제한다(ss.eb 문법 — dev·운영 계정에서 공개 뷰를 검수하는 용도, 열리는 방향 없음). */
export function canSeeAllSubjects(): boolean {
  try {
    if (sessionStorage.getItem("ss.pub") === "1") return false;
  } catch {
    /* 사생활 보호 모드 등 — 무시 */
  }
  return adminOverride || reviewOrDev();
}

/** 검수·개발 환경 신호: 검토 모드(브랜드 7연타)이거나 로컬 dev. 운영 계정 여부와는 무관하다. */
function reviewOrDev(): boolean {
  return state.reviewMode || !!import.meta.env.DEV;
}

/** 과목 탭(과목 허브)을 세우는 조건. 지금은 검토 모드와 로컬 dev에서만 선다(2026-11-11 사용자 확정).
 *  일반 사용자에게 공개된 과목이 과학 하나라 고를 것이 없어 탭을 닫았고, 운영 계정도 일반 사용자와
 *  같은 화면을 보도록 함께 닫았다(전 과목이 보인다는 이유만으로는 탭이 서지 않는다).
 *  운영 계정이 다른 과목을 보려면 검토 모드를 켜거나 주소 #/subject/<과목>으로 간다.
 *  dev는 QA 스크립트가 이 탭으로 수학·사회·역사에 들어가므로 열어 둔다. "ss.pub"="1"에서는 닫힌다.
 *  과목을 추가로 공개하는 날에는 이 함수가 "공개된 과목이 둘 이상"을 돌려주게 고치면 탭이 다시 선다.
 *  탭바(ui/gnav.ts)·탭 전환(main.ts goTab)·주소(#/subjects)가 전부 이 함수 하나를 본다. */
export function hasSubjectChoice(): boolean {
  return canSeeAllSubjects() && reviewOrDev();
}

export function isReviewMode(): boolean {
  return state.reviewMode;
}

/** 검토 모드 토글(홈 브랜드 7연타). 켜면 모든 잠금이 풀린다 — 콘텐츠 검수용. */
export function toggleReviewMode(): boolean {
  state.reviewMode = !state.reviewMode;
  save();
  return state.reviewMode;
}

/** 데스크톱 셸(넓은 화면 레이아웃) 옵트인 — 기본은 폰 프레임(사용자 확정 2026-07-20).
 *  styles/desktop.css가 html.dt 클래스에만 반응하고, ≥1024px 미디어 쿼리가 이중 게이트라
 *  폰에선 켜도 효력이 없다. 클래스 부착은 main.ts(부트)·마이 탭 토글이 수행. */
export function isDesktopMode(): boolean {
  return state.desktopMode;
}

export function setDesktopMode(v: boolean): void {
  state.desktopMode = v;
  save();
}

/** 넓은 화면 자동 전환을 끄는 스위치(2026-11-14). 기본은 꺼지지 않음 = 넓은 화면이면 넓은 배치(core/wide.ts).
 *  마이 탭의 "넓은 화면 레이아웃" 줄이 바꾼다. 기기 설정이라 동기화하지 않는다. 옛 desktopMode 값은 이제 아무도 읽지 않는다. */
export function isWideOff(): boolean {
  return !!state.wideOff;
}

export function setWideOff(v: boolean): void {
  state.wideOff = v;
  save();
}

/** 결제 성공/복원 시 core/purchase.ts가 호출한다. 선택 과목은 마이 탭 이용권 표시에 쓴다. */
export function setPremium(v: boolean, subjectIds?: string[]): void {
  state.premium = v;
  if (!v) state.premiumSubjectIds = [];
  else if (subjectIds) state.premiumSubjectIds = [...new Set([...(state.premiumSubjectIds ?? []), ...subjectIds])];
  save();
}

/** 실제로 결제한 이용권이 있는가(운영 계정 겹층과 검토 모드는 결제가 아니라서 치지 않는다). */
export function hasPaidPremium(): boolean {
  return state.premium;
}

/** 유료 콘텐츠 첫 입장을 확인한 과목들을 적는다(이용 시작 고지를 본 시각). */
export function markPaidUse(subjectIds: string[]): void {
  const at = new Date().toISOString();
  const next = { ...(state.paidUse ?? {}) };
  for (const id of subjectIds) if (!next[id]) next[id] = at;
  state.paidUse = next;
  save();
}

export function lessonOf(id: string): LessonProgress {
  return state.lessons[id] ?? { done: false, acc: null, bestXp: 0 };
}

export function isDone(id: string): boolean {
  return !!state.lessons[id]?.done;
}

/** 오늘/어제 학습했으면 유지, 아니면 끊긴 것으로 0을 반환한다. */
export function currentStreak(): number {
  if (!state.lastStudyDay) return 0;
  const gap = daysBetween(state.lastStudyDay, dayKey());
  return gap <= 1 ? state.streak : 0;
}

/** 오늘을 학습일로 기록(스트릭 갱신) — 레슨 완료·시험 제출 공용. */
function touchStudyDay(): void {
  const today = dayKey();
  if (state.lastStudyDay !== today) {
    const gap = state.lastStudyDay ? daysBetween(state.lastStudyDay, today) : 999;
    state.streak = gap === 1 ? state.streak + 1 : 1;
    state.lastStudyDay = today;
  } else if (state.streak === 0) {
    state.streak = 1;
    state.lastStudyDay = today;
  }
}

/** 레슨 완료 처리. 스트릭·XP 갱신 후 획득 XP를 반환. */
/** 최근에 연 단원 기억("<과목>:<학년>" 키) — 홈 지도의 재접속·과목 전환 초기 포커스(main.ts openLesson/openExam이 기록). */
export function setLastUnit(key: string, unitId: string): void {
  if (state.lastUnits?.[key] === unitId && state.recentUnitId === unitId) return;
  state.lastUnits = { ...(state.lastUnits ?? {}), [key]: unitId };
  state.recentUnitId = unitId;
  save();
}

/** 개념 영상 시청 기록. 본 적이 없으면 null. */
export function videoProgressOf(id: string): VideoProgress | null {
  return state.videos?.[id] ?? null;
}

/** 시청 위치를 적는다. done은 한 번 켜지면 꺼지지 않는다(다시 보다가 중간에 나가도 "봤어요"는 남는다). */
export function setVideoProgress(id: string, sec: number, done: boolean): void {
  const prev = state.videos?.[id];
  const next: VideoProgress = { sec: Math.max(0, Math.round(sec)), done: done || !!prev?.done };
  if (prev?.skipped) next.skipped = true; // 건너뛴 표시는 그대로 둔다
  if (prev && prev.sec === next.sec && prev.done === next.done) return;
  state.videos = { ...(state.videos ?? {}), [id]: next };
  save();
}

/** 영상 걸음을 건너뛴다(지도의 "건너뛰고 레슨 시작"). 본 위치는 그대로 두고, 이미 다 본 영상이면 아무것도 하지 않는다. */
export function skipVideo(id: string): void {
  const prev = state.videos?.[id];
  if (prev?.done || prev?.skipped) return;
  state.videos = { ...(state.videos ?? {}), [id]: { sec: prev?.sec ?? 0, done: false, skipped: true } };
  save();
}

export function lastUnitOf(key: string): string | null {
  return state.lastUnits?.[key] ?? null;
}

export function recentUnit(): string | null {
  return state.recentUnitId ?? null;
}

export function completeLesson(id: string, acc: number, xp: number): number {
  const prev = lessonOf(id);
  const firstClear = !prev.done;
  state.lessons[id] = {
    done: true,
    acc: prev.acc == null ? acc : Math.max(prev.acc, acc),
    bestXp: Math.max(prev.bestXp, xp),
  };

  touchStudyDay();

  const gained = firstClear ? xp : Math.round(xp * 0.3); // 복습은 30%
  state.totalXp += gained;
  state.lifeXp += gained;
  save();
  return gained;
}

/** XP를 소모(입장료 등). 부족하면 false를 반환하고 차감하지 않는다.
 *  잔액(totalXp)만 줄어든다 — 누적(lifeXp)·장화 레벨은 소비와 무관. */
export function spendXp(n: number): boolean {
  if (state.totalXp < n) return false;
  state.totalXp -= n;
  save();
  return true;
}

/** XP 지급(미니게임 보상 등). */
export function awardXp(n: number): void {
  const v = Math.max(0, Math.round(n));
  state.totalXp += v;
  state.lifeXp += v;
  save();
}

/** 발주 래스터 아바타 선택 — 구버전 픽커 호환용(현 픽커는 프리셋·커스텀만 쓴다). */
export function setAvatarId(i: number): void {
  state.avatarId = i;
  save();
}

/** 캐릭터 프리셋 선택(마이 탭 '캐릭터 고르기') — 내가 꾸민 조합(avatarCustom)은 건드리지 않는다. */
export function setAvatarPreset(i: number | null): void {
  state.avatarPreset = i;
  save();
}

/** 파츠 조합 커스텀 아바타 저장(마이 탭 '직접 꾸미기') — 만지는 순간 커스텀이 대표(프리셋 해제). */
export function setAvatarCustom(v: StickAvatarCfg | null): void {
  state.avatarCustom = v;
  if (v) state.avatarPreset = null;
  save();
}

/** 닉네임 저장(마이 탭) — 공백 정리 + 12자 컷, 비우면 null(기본 이름으로 복귀). */
export function setNickname(v: string | null): void {
  const t = v?.replace(/\s+/g, " ").trim().slice(0, 12) ?? "";
  state.nickname = t || null;
  save();
}

/** 내 학교 등록·변경·해제(null). 문자열은 길이를 잘라 저장한다. */
export function setSchool(v: SchoolInfo | null): void {
  const cut = (s: unknown, n: number): string => (typeof s === "string" ? s.trim().slice(0, n) : "");
  state.school =
    v && cut(v.code, 12) && cut(v.name, 40)
      ? { code: cut(v.code, 12), name: cut(v.name, 40), region: cut(v.region, 30), kind: cut(v.kind, 12) }
      : null;
  save();
}

// ── 단원 종합 평가 ──────────────────────────────────────────
export function examRecordOf(examId: string): ExamRecord {
  return state.exams?.[examId] ?? { attempts: 0, best: 0, conquered: false };
}

// 재응시 잠금 판정(isExamRetakeLocked)은 screens/exam.ts로 옮겼다(2026-12-03). 잠금이 이용권(학년×과목)별이라
// 시험이 속한 단원을 알아야 하는데, 이 파일은 커리큘럼을 모른다.

/** 시험 제출 처리 — 응시 횟수·최고 점수·정복 인증·출제 이력 기록.
 *  XP는 스타 게임 문법: 신기록 갱신분(새 최고점 − 이전 최고점)만 지급해 파밍을 막는다.
 *  seenIds = drawFreshExamItems가 응시 시작 때 계산한 새 출제 이력 전문(누적분 포함) —
 *  제출 시점에 통째로 교체 저장한다(append가 아님 — 리셋 트림도 이 값에 이미 반영돼 있다). */
export function recordExamResult(
  examId: string,
  score: number,
  conqueredNow: boolean,
  seenIds?: string[],
): { gained: number; newBest: boolean } {
  if (!state.exams) state.exams = {};
  const prev = examRecordOf(examId);
  const newBest = score > prev.best;
  const gained = newBest ? score - prev.best : 0;
  state.exams[examId] = {
    attempts: prev.attempts + 1,
    best: Math.max(prev.best, score),
    conquered: prev.conquered || conqueredNow,
    seen: seenIds ?? prev.seen,
  };
  touchStudyDay();
  state.totalXp += gained;
  state.lifeXp += gained;
  save();
  return { gained, newBest };
}

/** 학습일(스트릭)만 집계 — 취약 단원 문제 뽑기 완주 등 XP 없는 학습 활동용. */
export function touchStudyActivity(): void {
  touchStudyDay();
  save();
}

export function bestScore(gameId: string): number {
  return state.minigame?.[gameId] ?? 0;
}

/** 점수 제출. 최고 기록 갱신 여부를 반환한다. */
export function submitScore(gameId: string, score: number): boolean {
  if (!state.minigame) state.minigame = {};
  const prev = state.minigame[gameId] ?? 0;
  if (score > prev) {
    state.minigame[gameId] = score;
    save();
    return true;
  }
  return false;
}

export function resetAll(): void {
  state = structuredClone(DEFAULT_STATE);
  save();
}

// ── 오답노트 ────────────────────────────────────────────────
const WRONG_NOTE_CAP = 200; // 저장 상한 — 넘치면 극복한 것 → 오래된 것 순으로 정리
const GONE_KEEP_MS = 180 * 24 * 3600 * 1000; // 지운 자리 표시를 두는 기간
const GONE_CAP = 400; // 지운 자리 표시 상한

export function wrongNoteList(): WrongNote[] {
  return Object.values(state.wrongNotes ?? {}).filter((n) => !n.gone);
}

/** 오답노트에서 지운다(해결했든 아니든). 지운 자리 표시만 남기므로 다른 기기와 합쳐도 되살아나지 않는다. 지운 개수를 돌려준다. */
export function removeWrongNotes(keys: string[]): number {
  if (!state.wrongNotes) return 0;
  const now = Date.now();
  let n = 0;
  for (const key of keys) {
    const prev = state.wrongNotes[key];
    if (!prev || prev.gone) continue;
    state.wrongNotes[key] = {
      key,
      kind: prev.kind,
      srcId: prev.srcId,
      lessonId: prev.lessonId,
      type: prev.type,
      q: "",
      answer: [],
      hasFigure: false,
      wrongCount: 0,
      overcome: true,
      ts: now,
      gone: true,
    };
    n += 1;
  }
  if (n) {
    capWrongNotes();
    save();
  }
  return n;
}

export function wrongNoteCount(): { open: number; overcome: number } {
  let open = 0;
  let overcome = 0;
  for (const n of wrongNoteList()) {
    if (n.overcome) overcome += 1;
    else open += 1;
  }
  return { open, overcome };
}

/** 오답 기록(채점 지점에서 호출) — 같은 문항을 또 틀리면 횟수만 쌓이고 극복이 풀린다. */
export function recordWrongNote(data: Omit<WrongNote, "wrongCount" | "overcome" | "ts">): void {
  if (!state.wrongNotes) state.wrongNotes = {};
  const prev = state.wrongNotes[data.key];
  state.wrongNotes[data.key] = {
    ...data,
    wrongCount: (prev && !prev.gone ? prev.wrongCount : 0) + 1, // 지웠던 문제를 또 틀리면 처음부터 다시 센다
    overcome: false,
    ts: Date.now(),
  };
  capWrongNotes();
  save();
}

/** 같은 문항을 다시 맞혔을 때 — 노트가 있으면 극복 처리(없으면 조용히 무시). */
export function resolveWrongNote(key: string): boolean {
  const n = state.wrongNotes?.[key];
  if (!n || n.gone || n.overcome) return false;
  n.overcome = true;
  n.ts = Date.now();
  save();
  return true;
}

function capWrongNotes(): void {
  // 지운 자리 표시는 반년이 지나면 치우고, 그래도 많으면 오래된 것부터 치운다(다른 기기가 그사이 한 번은 합쳤다고 본다).
  const gone = Object.values(state.wrongNotes).filter((n) => n.gone).sort((a, b) => a.ts - b.ts);
  const old = Date.now() - GONE_KEEP_MS;
  gone.forEach((n, i) => {
    if (n.ts < old || i < gone.length - GONE_CAP) delete state.wrongNotes[n.key];
  });
  const keys = Object.keys(state.wrongNotes).filter((k) => !state.wrongNotes[k].gone);
  if (keys.length <= WRONG_NOTE_CAP) return;
  const sorted = wrongNoteList().sort((a, b) => {
    if (a.overcome !== b.overcome) return a.overcome ? -1 : 1; // 극복한 것부터 정리
    return a.ts - b.ts; // 그다음 오래된 것부터
  });
  for (const n of sorted.slice(0, keys.length - WRONG_NOTE_CAP)) delete state.wrongNotes[n.key];
}

// ── 동기화 훅(core/sync.ts 전용) ─────────────────────────────
// store는 sync를 모른다(의존 방향: sync → store 단방향). save마다 알림만 쏜다.
let onStateSaved: (() => void) | null = null;

export function setOnStateSaved(fn: (() => void) | null): void {
  onStateSaved = fn;
}

/** 서버와 병합된 상태를 반영(core/sync.ts 전용). reviewMode·viewGrade·viewSubject 같은
 *  기기 설정은 patch에 포함하지 않는 것이 규약 — 병합 규칙은 sync.ts가 소유한다. */
export function applySyncedState(patch: Partial<AppState>): void {
  state = { ...state, ...patch };
  save();
}
