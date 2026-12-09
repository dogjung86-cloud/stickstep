// 유료 콘텐츠 첫 입장 확인(2026-12-03 사용자 지시).
// 환불 정책(public/refund.html 2절, 3절): 결제 후 7일 이내라도 이용을 시작한 과목은 환불이 되지 않고,
// 이용 시작 = 그 과목의 유료 콘텐츠(유료 레슨, 유료 개념 영상, 단원 평가 재응시, 오답노트 다시 풀기, 취약 단원 문제 뽑기)를 연 때다.
// 그래서 결제한 과목의 유료 콘텐츠에 처음 들어갈 때 한 번, "입장하면 환불이 불가능합니다"를 알리고 들어갈지 묻는다.
// 묻는 단위는 환불 단위와 같은 이용권(학년×과목, "sci-g1")이다. 두 과목을 함께 샀다면 과목마다 한 번씩 묻는다.
//
// 묻지 않는 경우: 결제하지 않은 사람(무료 사용자는 페이월이 먼저 막는다), 운영 계정 겹층, 검토 모드, 이미 확인한 과목,
// 이용권 목록에 없는 과목. 확인 기록은 기기에 남고(store.paidUse) 이용권이 사라지면 지워진다(purchase.ts applyEntitlements).
// 개발 서버에서는 기본으로 꺼 둔다(premium: true 시드로 유료 레슨을 바로 여는 기존 검사들의 계약을 지킨다).
// 켜려면 sessionStorage "ss.paiduse"="1"(운영 번들에서는 늘 켜져 있다).
import { getState, hasPaidPremium, isReviewMode, markPaidUse } from "./store";
import { ownedPremiumSubjectIds, reportPaidUse, SELLABLE_SUBJECTS, type SellableSubject } from "./purchase";
import { passIdOfUnit } from "../content/curriculum";

function gateOn(): boolean {
  if (!import.meta.env.DEV) return true;
  try {
    return sessionStorage.getItem("ss.paiduse") === "1";
  } catch {
    return false;
  }
}

/** 이 단원들의 유료 콘텐츠에 들어가기 전에 물어야 하는 이용권들(없으면 빈 배열 = 바로 들어간다). */
export function paidUsePending(unitIds: string[]): SellableSubject[] {
  if (!gateOn() || !hasPaidPremium() || isReviewMode()) return [];
  const want = new Set(unitIds.map(passIdOfUnit)); // 잠금 판정과 같은 이용권 id(content/curriculum.ts)
  const owned = new Set(ownedPremiumSubjectIds());
  const seen = getState().paidUse ?? {};
  return SELLABLE_SUBJECTS.filter((s) => want.has(s.id) && owned.has(s.id) && !seen[s.id]);
}

/** "입장할게요"를 눌렀다: 그 이용권들은 다시 묻지 않는다.
 *  이용 시작은 서버에도 적는다(환불 함수가 "이용 전"을 확인하는 근거, purchase.ts reportPaidUse). 기다리지 않고 바로 이어 간다:
 *  영상은 누른 손길 안에서 재생을 시작해야 해서 망 응답을 기다릴 수 없다. 닿지 않았으면 다음 이용권 재조회가 다시 보낸다. */
export function confirmPaidUse(subjects: SellableSubject[]): void {
  const ids = subjects.map((s) => s.id);
  markPaidUse(ids);
  void reportPaidUse(ids);
}
