// 커리큘럼 — 교과서 대단원 순서 그대로. 단원 = 데이터.
// 학년별 트랙: 중1(CURRICULUM)·중2(CURRICULUM_G2). 홈이 getViewGrade()로 전환한다.
import type { Lesson } from "../lessons/types";
import { isDone, isPremium, isReviewMode } from "../core/store";
import { hasPass } from "../core/purchase";
// 과학 단원은 단원 파일 하나가 정본이다(중1 unitN.ts, 중2 g2/unitN.ts). 옛 판과 병행 토글은 2026-11-12에 모두 지웠다.
// 단원의 글을 고칠 때는 그 단원 파일과 그 파일이 가져다 쓰는 부품 파일(unitNv5parts.ts 등)을 고친다.
import { UNIT1 } from "./unit1";
import { UNIT2 } from "./unit2";
import { UNIT3 } from "./unit3";
import { UNIT4 } from "./unit4";
import { UNIT5 } from "./unit5";
import { UNIT6 } from "./unit6";
import { UNIT7 } from "./unit7";
import { G2_UNIT1 } from "./g2/unit1";
import { G2_UNIT2 } from "./g2/unit2";
import { G2_UNIT3 } from "./g2/unit3";
import { G2_UNIT4 } from "./g2/unit4";
import { G2_UNIT5 } from "./g2/unit5";
import { G2_UNIT6 } from "./g2/unit6";
import { G2_UNIT7 } from "./g2/unit7";
import { G2_UNIT8 } from "./g2/unit8";
import { MATH_CURRICULA } from "./math/curriculum";
import { SOC_CURRICULA } from "./soc/curriculum";
import { HIS_CURRICULA } from "./his/curriculum";

export interface Unit {
  id: string;
  roman: string; // 'I', 'II'
  title: string;
  subtitle: string;
  color: string; // 단원 대표색
  icon: string; // 아이콘 이름
  standard?: string;
  comingSoon?: boolean; // 준비 중 단원 — 지도 대신 안내 카드를 보여준다
  lessons: Lesson[];
}

export type GradeId = "g1" | "g2";
export const GRADE_LABEL: Record<GradeId, string> = { g1: "중1", g2: "중2" };

export const CURRICULUM: Unit[] = [UNIT1, UNIT2, UNIT3, UNIT4, UNIT5, UNIT6, UNIT7];

// 중2 — 대단원 8개.
export const CURRICULUM_G2: Unit[] = [G2_UNIT1, G2_UNIT2, G2_UNIT3, G2_UNIT4, G2_UNIT5, G2_UNIT6, G2_UNIT7, G2_UNIT8];

export const CURRICULA: Record<GradeId, Unit[]> = { g1: CURRICULUM, g2: CURRICULUM_G2 };

// ── 과목 트랙 — 과학(CURRICULA)·수학(MATH_CURRICULA)·사회(SOC_CURRICULA) ──
export type SubjectId = "sci" | "math" | "soc" | "his";
export const SUBJECT_LABEL: Record<SubjectId, string> = { sci: "과학", math: "수학", soc: "사회", his: "역사" };
export const CURRICULA_OF: Record<SubjectId, Record<GradeId, Unit[]>> = {
  sci: CURRICULA,
  math: MATH_CURRICULA,
  soc: SOC_CURRICULA,
  his: HIS_CURRICULA,
};

/** 단원이 속한 과목 — 수학 단원 id는 m(m1uN·m2uN), 사회는 s(s1uN·s2uN), 역사는 h(h1uN·h2uN)로 시작. */
export function subjectOfUnit(unitId: string): SubjectId {
  if (unitId.startsWith("m")) return "math";
  if (unitId.startsWith("s")) return "soc";
  if (unitId.startsWith("h")) return "his";
  return "sci";
}

// 퀴즈 스텝 자동 번호 — "문제 n / of" 헤더용. 이미 n/of를 명시한 스텝은 그대로 둔다.
for (const u of [...CURRICULUM, ...CURRICULUM_G2]) {
  for (const les of u.lessons) {
    const qs = les.steps.filter((st) => (st as { type?: string }).type === "quiz") as { n?: number; of?: number }[];
    qs.forEach((st, i) => {
      if (st.n == null) st.n = i + 1;
      if (st.of == null) st.of = qs.length;
    });
  }
}

export function findLesson(id: string): { unit: Unit; lesson: Lesson; index: number } | null {
  for (const cur of [CURRICULUM, CURRICULUM_G2, MATH_CURRICULA.g1, MATH_CURRICULA.g2, SOC_CURRICULA.g1, SOC_CURRICULA.g2, HIS_CURRICULA.g1, HIS_CURRICULA.g2]) {
    for (const unit of cur) {
      const index = unit.lessons.findIndex((l) => l.id === id);
      if (index >= 0) return { unit, lesson: unit.lessons[index], index };
    }
  }
  return null;
}

/** 단원 찾기 — 단원 종합 평가 화면 등 unitId만 아는 곳에서 쓴다. */
export function findUnit(unitId: string): Unit | null {
  for (const cur of [CURRICULUM, CURRICULUM_G2, MATH_CURRICULA.g1, MATH_CURRICULA.g2, SOC_CURRICULA.g1, SOC_CURRICULA.g2, HIS_CURRICULA.g1, HIS_CURRICULA.g2]) {
    const u = cur.find((x) => x.id === unitId);
    if (u) return u;
  }
  return null;
}

/** 단원이 속한 학년 — 레슨 완료 후 홈이 올바른 학년 지도로 복귀할 때 쓴다. */
export function gradeOfUnit(unitId: string): GradeId {
  const subj = subjectOfUnit(unitId);
  if (subj === "math") return MATH_CURRICULA.g2.some((u) => u.id === unitId) ? "g2" : "g1";
  if (subj === "soc") return SOC_CURRICULA.g2.some((u) => u.id === unitId) ? "g2" : "g1";
  if (subj === "his") return HIS_CURRICULA.g2.some((u) => u.id === unitId) ? "g2" : "g1";
  return CURRICULUM_G2.some((u) => u.id === unitId) ? "g2" : "g1";
}

/** 단원 내 순차 잠금 해제: 첫 레슨 또는 직전 레슨 완료 시 열림. 검토 모드는 전부 개방. */
export function isUnlocked(unit: Unit, index: number): boolean {
  if (isReviewMode()) return true;
  if (index === 0) return true;
  return isDone(unit.lessons[index - 1].id);
}

/** 단원이 속한 이용권 id(학년×과목, core/purchase.ts SELLABLE_SUBJECTS의 id). 예: u3 → "sci-g1", g2u7 → "sci-g2". */
export function passIdOfUnit(unitId: string): string {
  return `${subjectOfUnit(unitId)}-${gradeOfUnit(unitId)}`;
}

/** 그 단원의 유료 콘텐츠(유료 레슨, 유료 개념 영상, 단원 평가 재응시)를 열 수 있는가.
 *  그 단원이 속한 이용권을 가졌을 때만 열린다(판정 규칙은 core/purchase.ts hasPass). 검토 모드는 전부 연다. */
export function hasPassForUnit(unitId: string): boolean {
  return isReviewMode() || hasPass(passIdOfUnit(unitId));
}

// 레슨 id → 단원 id. 잠금 판정이 지도의 노드마다 불려서 처음 한 번만 훑어 둔다(단원과 레슨 목록은 실행 중에 바뀌지 않는다).
let unitOfLesson: Map<string, string> | null = null;
function unitIdOfLesson(lessonId: string): string | null {
  if (!unitOfLesson) {
    unitOfLesson = new Map();
    for (const grades of Object.values(CURRICULA_OF)) {
      for (const units of Object.values(grades)) {
        for (const u of units) for (const l of u.lessons) unitOfLesson.set(l.id, u.id);
      }
    }
  }
  return unitOfLesson.get(lessonId) ?? null;
}

/** 프리미엄 잠금: 유료 레슨인데 그 레슨의 단원이 속한 이용권(학년×과목)이 없다. 순차 잠금과 별개의 겹층. 검토 모드는 해제.
 *  2026-12-03에 과목별로 바꿨다(그전에는 이용권이 하나라도 있으면 전 과목의 유료 레슨이 열렸다).
 *  개념 영상의 잠금(content/videos.ts isVideoLocked)도 이 함수를 지나므로 함께 과목별이 된다. */
export function isPremiumLocked(lesson: Lesson): boolean {
  if (!lesson.premium) return false;
  const unitId = unitIdOfLesson(lesson.id);
  // 커리큘럼에 없는 레슨은 단원을 알 수 없어 예전 판정(이용권이 하나라도 있으면 열림)을 따른다.
  return unitId ? !hasPassForUnit(unitId) : !isPremium() && !isReviewMode();
}

export function unitProgress(unit: Unit): number {
  if (!unit.lessons.length) return 0;
  const done = unit.lessons.filter((l) => isDone(l.id)).length;
  return Math.round((done / unit.lessons.length) * 100);
}
