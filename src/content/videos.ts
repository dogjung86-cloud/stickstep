// 개념 영상: 영상 한 편과 그 영상이 맡는 레슨(발자국) 묶음의 짝.
//
// 영상은 레슨과 일대일이 아니다. 한 편이 이어진 레슨 하나에서 셋까지를 아우른다(중1 일곱 단원: 28편이 레슨 44개를
// 빠짐없이 덮는다). 짝의 출처는 output/video-scripts/uN/uN-plan.md의 "아우르는 스텝" 열이다.
// 중2 여덟 단원은 59편이 레슨 60개를 빠짐없이 덮는다(Ⅰ단원 첫 편만 레슨 둘, 나머지는 한 편이 레슨 하나).
// 짝의 출처는 output/video-scripts/g2-carbon-전체목록.md와 g2-uN-carbon/의 원고다.
//
// 보이는 조건: 영상이 있는 곳(src)이 적힌 영상만 지도와 레슨에 나타난다. 2026-11-15부터 Ⅰ단원 두 편과 Ⅱ단원 다섯 편이,
// 2026-12-03부터 Ⅲ~Ⅶ단원 스물한 편이 R2(Cloudflare)에 올라가 있다(아래 PUBLISHED, 중1 스물여덟 편 전부). 2026-12-07 밤부터는
// 스물여덟 편 모두 로토스코핑 화풍 판(R2 v9, 글자가 깜빡임 없이 나타나는 판, 그 앞 v8은 지웠다)이다. 2026-12-08부터 중2 여덟 단원
// 쉰아홉 편(같은 로토스코핑 화풍, R2 v10)도 올라가 있다. 검수할 때는 주소 끝에 ?vid=1을 붙이면
// (또는 sessionStorage "ss.vid"="1") 주소가 없는 영상도 자리 표시 재생 화면과 함께 전부 보인다.

import { findLesson, isPremiumLocked } from "./curriculum";
import { isDone, isReviewMode, videoProgressOf } from "../core/store";

/**
 * 영상이 있는 곳. 영상 파일은 앱 번들에 싣지 않는다(2026-11-14 사용자 지시: 바깥에 올려 두고 주소로 튼다).
 *  - vimeo: Vimeo 영상 번호(id)와, 일부 공개 영상이면 주소의 h 값. 재생 화면이 Vimeo 플레이어를 iframe으로 싣는다.
 *  - file: 영상 파일 주소를 <video>로 그대로 튼다. 지금 올린 영상은 모두 이것이다(R2의 web.mp4, 표지 poster.jpg).
 */
export type VideoSource = { kind: "vimeo"; id: string; h?: string } | { kind: "file"; url: string; poster?: string; captions?: string };

export interface VideoEpisode {
  id: string; // "u3v1"
  unitId: string;
  no: number; // 단원 안에서 몇째 영상인지(1부터)
  title: string;
  label?: string; // 지도 이름표에 쓸 짧은 이름(없으면 title)
  lessons: string[]; // 이 영상이 맡는 레슨 id(이어진 순서). 첫 레슨의 발자국 앞에 영상 칸이 선다
  seconds: number; // 길이(초). 영상이 나오기 전에는 원고 어림값
  src?: VideoSource;
}

const ep = (unitId: string, no: number, title: string, lessonNos: number[], seconds: number, label?: string): VideoEpisode => ({
  id: `${unitId}v${no}`,
  unitId,
  no,
  title,
  label,
  lessons: lessonNos.map((n) => `${unitId}l${n}`),
  seconds,
});

export const VIDEO_EPISODES: VideoEpisode[] = [
  // Ⅰ. 과학과 인류의 지속가능한 삶
  ep("u1", 1, "과학적 탐구 방법", [1, 2], 200),
  ep("u1", 2, "과학의 발전과 지속가능한 삶", [3, 4, 5], 215, "과학의 발전"),
  // Ⅱ. 생물의 구성과 다양성
  ep("u2", 1, "세포", [1, 2, 3], 202),
  ep("u2", 2, "다양한 세포와 생물의 구성 단계", [4, 5], 199, "세포와 구성 단계"),
  ep("u2", 3, "생물다양성과 변이", [6, 7], 188),
  ep("u2", 4, "생물의 분류", [8, 9], 194),
  ep("u2", 5, "생물다양성 보전", [10], 185),
  // Ⅲ. 열
  ep("u3", 1, "온도와 열평형", [1, 2], 164),
  ep("u3", 2, "열의 이동", [3], 171),
  ep("u3", 3, "비열", [4], 160),
  ep("u3", 4, "열팽창", [5], 170),
  // Ⅳ. 물질의 상태 변화
  ep("u4", 1, "입자의 운동과 물질의 상태", [1, 2], 189, "입자 운동과 상태"),
  ep("u4", 2, "물질의 상태 변화", [3], 182),
  ep("u4", 3, "상태 변화와 입자 배열", [4], 176, "상태 변화와 입자"),
  ep("u4", 4, "열에너지를 흡수하는 상태 변화", [5], 168, "열에너지 흡수"),
  ep("u4", 5, "열에너지를 방출하는 상태 변화", [6], 169, "열에너지 방출"),
  // Ⅴ. 힘의 작용
  ep("u5", 1, "힘의 표현과 평형", [1, 2], 170),
  ep("u5", 2, "중력과 탄성력", [3, 4], 183),
  ep("u5", 3, "마찰력과 부력", [5, 6], 183),
  ep("u5", 4, "힘과 물체의 운동", [7], 163),
  // Ⅵ. 기체의 성질
  ep("u6", 1, "기체의 압력", [1], 157),
  ep("u6", 2, "보일 법칙", [2, 3], 164),
  ep("u6", 3, "샤를 법칙", [4, 5], 165),
  // Ⅶ. 태양계
  ep("u7", 1, "태양계 구성 천체와 행성 분류", [1, 2], 175, "태양계와 행성"),
  ep("u7", 2, "태양의 활동", [3], 167),
  ep("u7", 3, "지구의 자전과 공전", [4], 156),
  ep("u7", 4, "달의 위상 변화", [5], 211),
  ep("u7", 5, "일식과 월식", [6], 170),
  // 중2 Ⅰ. 물질의 특성
  ep("g2u1", 1, "물질의 특성과 밀도", [1, 2], 205),
  ep("g2u1", 2, "고체의 용해도", [3], 166),
  ep("g2u1", 3, "기체의 용해도", [4], 150),
  ep("g2u1", 4, "녹는점과 끓는점", [5], 181),
  ep("g2u1", 5, "순물질과 혼합물", [6], 148),
  ep("g2u1", 6, "밀도 차를 이용한 분리", [7], 149, "밀도 차 분리"),
  ep("g2u1", 7, "용해도 차를 이용한 분리", [8], 152, "용해도 차 분리"),
  ep("g2u1", 8, "끓는점 차를 이용한 분리", [9], 152, "끓는점 차 분리"),
  // 중2 Ⅱ. 지권의 변화
  ep("g2u2", 1, "지구계와 지구 내부", [1], 188),
  ep("g2u2", 2, "광물의 특성", [2], 165),
  ep("g2u2", 3, "화성암", [3], 176),
  ep("g2u2", 4, "퇴적암", [4], 158),
  ep("g2u2", 5, "변성암", [5], 158),
  ep("g2u2", 6, "암석의 순환과 활용", [6], 180),
  ep("g2u2", 7, "풍화와 토양", [7], 168),
  ep("g2u2", 8, "대륙 이동설", [8], 165),
  ep("g2u2", 9, "판의 경계", [9], 183),
  // 중2 Ⅲ. 빛과 파동
  ep("g2u3", 1, "빛의 반사", [1], 183),
  ep("g2u3", 2, "빛의 굴절", [2], 179),
  ep("g2u3", 3, "물체를 보는 과정", [3], 183),
  ep("g2u3", 4, "평면거울의 상", [4], 176),
  ep("g2u3", 5, "거울과 렌즈", [5], 184),
  ep("g2u3", 6, "빛의 합성과 물체의 색", [6], 174, "빛의 합성과 색"),
  ep("g2u3", 7, "파동의 발생과 전달", [7], 169),
  ep("g2u3", 8, "소리의 특성", [8], 182),
  // 중2 Ⅳ. 물질의 구성
  ep("g2u4", 1, "원소와 화합물", [1], 160),
  ep("g2u4", 2, "원소 기호와 화학식", [2], 190),
  ep("g2u4", 3, "원자의 구조", [3], 169),
  ep("g2u4", 4, "주기율표", [4], 187),
  ep("g2u4", 5, "물질을 이루는 원자, 분자, 이온", [5], 190, "원자, 분자, 이온"),
  ep("g2u4", 6, "이온의 이동", [6], 178),
  // 중2 Ⅴ. 식물과 에너지
  ep("g2u5", 1, "식물의 광합성", [1], 161),
  ep("g2u5", 2, "광합성에 필요한 물질과 산물 확인", [2], 166, "광합성 물질과 산물"),
  ep("g2u5", 3, "광합성에 영향을 미치는 환경 요인", [3], 172, "광합성과 환경 요인"),
  ep("g2u5", 4, "식물의 호흡", [4], 168),
  ep("g2u5", 5, "낮과 밤의 기체 출입", [5], 154),
  ep("g2u5", 6, "광합성 산물의 이동과 저장", [6], 180, "양분의 이동과 저장"),
  // 중2 Ⅵ. 동물과 에너지
  ep("g2u6", 1, "영양소의 종류와 검출", [1], 171, "영양소와 검출"),
  ep("g2u6", 2, "소화계의 구조와 소화효소", [2], 180, "소화계와 소화효소"),
  ep("g2u6", 3, "순환계의 구조와 혈액 순환", [3], 185, "순환계와 혈액 순환"),
  ep("g2u6", 4, "호흡운동의 원리와 기체 교환", [4], 175, "호흡운동"),
  ep("g2u6", 5, "배설계의 구조와 오줌 생성", [5], 182, "배설계와 오줌 생성"),
  ep("g2u6", 6, "세포호흡과 기관계의 통합 작용", [6], 176, "세포호흡과 기관계"),
  // 중2 Ⅶ. 전기와 자기
  ep("g2u7", 1, "마찰 전기와 전기력", [1], 168),
  ep("g2u7", 2, "정전기 유도", [2], 174),
  ep("g2u7", 3, "전류와 전압", [3], 168),
  ep("g2u7", 4, "전기 저항과 옴의 법칙", [4], 197, "옴의 법칙"),
  ep("g2u7", 5, "저항의 직렬연결과 병렬연결", [5], 176, "직렬과 병렬연결"),
  ep("g2u7", 6, "전기 에너지의 전환과 소비 전력", [6], 176, "전기 에너지의 전환"),
  ep("g2u7", 7, "전류가 만드는 자기장", [7], 172, "전류와 자기장"),
  ep("g2u7", 8, "자기장에서 코일이 받는 힘과 전동기", [8], 173, "코일이 받는 힘"),
  // 중2 Ⅷ. 별과 우주
  ep("g2u8", 1, "별까지의 거리와 연주 시차", [1], 176, "별까지의 거리"),
  ep("g2u8", 2, "별의 밝기와 거리의 관계", [2], 176, "별의 밝기와 거리"),
  ep("g2u8", 3, "별의 겉보기 등급과 절대 등급", [3], 191, "별의 등급"),
  ep("g2u8", 4, "별의 색과 표면 온도", [4], 175, "별의 색과 온도"),
  ep("g2u8", 5, "우리은하와 은하수", [5], 167),
  ep("g2u8", 6, "우리은하를 이루는 성단과 성운", [6], 171, "성단과 성운"),
  ep("g2u8", 7, "팽창하는 우주와 빅뱅 우주론", [7], 184, "팽창하는 우주"),
  ep("g2u8", 8, "인류의 우주 탐사와 우리의 삶", [8], 189, "우주 탐사"),
];

/**
 * 올린 영상: 영상 id → R2 폴더("판/영상"). 여기에 적힌 영상만 지도와 레슨에 나타난다(길이 seconds도 실제 영상 길이로 고친다).
 * 영상은 video/r2/encode-web.sh로 output/r2-test/web-vN/<영상>/에 변환해 R2의 t13edcb467bf1/vN/에 올리고, 앱은 그 폴더의 web.mp4(1080 한 파일, 앞머리 정보가
 * 맨 앞이라 받으면서 바로 재생)와 poster.jpg를 쓴다. .mp4는 1년 캐시라 고친 영상은 같은 자리에 덮어쓰지 않고 새 판 폴더(v5/ 등)에
 * 올린 뒤 여기 그 영상의 판만 바꾼다. 만드는 법과 기록은 output/r2-test/README.md.
 */
const R2_BASE = "https://v.stickstep-media.com/t13edcb467bf1/";
const PUBLISHED: Record<string, string> = {
  u1v1: "v9/u1-ep01",
  u1v2: "v9/u1-ep02",
  u2v1: "v9/u2-ep01",
  u2v2: "v9/u2-ep02",
  u2v3: "v9/u2-ep03",
  u2v4: "v9/u2-ep04",
  u2v5: "v9/u2-ep05",
  u3v1: "v9/u3-ep01",
  u3v2: "v9/u3-ep02",
  u3v3: "v9/u3-ep03",
  u3v4: "v9/u3-ep04",
  u4v1: "v9/u4-ep01",
  u4v2: "v9/u4-ep02",
  u4v3: "v9/u4-ep03",
  u4v4: "v9/u4-ep04",
  u4v5: "v9/u4-ep05",
  u5v1: "v9/u5-ep01",
  u5v2: "v9/u5-ep02",
  u5v3: "v9/u5-ep03",
  u5v4: "v9/u5-ep04",
  u6v1: "v9/u6-ep01",
  u6v2: "v9/u6-ep02",
  u6v3: "v9/u6-ep03",
  u7v1: "v9/u7-ep01",
  u7v2: "v9/u7-ep02",
  u7v3: "v9/u7-ep03",
  u7v4: "v9/u7-ep04",
  u7v5: "v9/u7-ep05",
  // 중2 여덟 단원 쉰아홉 편(2026-12-08, 로토스코핑 화풍 판)
  g2u1v1: "v10/g2u1-ep01",
  g2u1v2: "v10/g2u1-ep02",
  g2u1v3: "v10/g2u1-ep03",
  g2u1v4: "v10/g2u1-ep04",
  g2u1v5: "v10/g2u1-ep05",
  g2u1v6: "v10/g2u1-ep06",
  g2u1v7: "v10/g2u1-ep07",
  g2u1v8: "v10/g2u1-ep08",
  g2u2v1: "v10/g2u2-ep01",
  g2u2v2: "v10/g2u2-ep02",
  g2u2v3: "v10/g2u2-ep03",
  g2u2v4: "v10/g2u2-ep04",
  g2u2v5: "v10/g2u2-ep05",
  g2u2v6: "v10/g2u2-ep06",
  g2u2v7: "v10/g2u2-ep07",
  g2u2v8: "v10/g2u2-ep08",
  g2u2v9: "v10/g2u2-ep09",
  g2u3v1: "v10/g2u3-ep01",
  g2u3v2: "v10/g2u3-ep02",
  g2u3v3: "v10/g2u3-ep03",
  g2u3v4: "v10/g2u3-ep04",
  g2u3v5: "v10/g2u3-ep05",
  g2u3v6: "v10/g2u3-ep06",
  g2u3v7: "v10/g2u3-ep07",
  g2u3v8: "v10/g2u3-ep08",
  g2u4v1: "v10/g2u4-ep01",
  g2u4v2: "v10/g2u4-ep02",
  g2u4v3: "v10/g2u4-ep03",
  g2u4v4: "v10/g2u4-ep04",
  g2u4v5: "v10/g2u4-ep05",
  g2u4v6: "v10/g2u4-ep06",
  g2u5v1: "v10/g2u5-ep01",
  g2u5v2: "v10/g2u5-ep02",
  g2u5v3: "v10/g2u5-ep03",
  g2u5v4: "v10/g2u5-ep04",
  g2u5v5: "v10/g2u5-ep05",
  g2u5v6: "v10/g2u5-ep06",
  g2u6v1: "v10/g2u6-ep01",
  g2u6v2: "v10/g2u6-ep02",
  g2u6v3: "v10/g2u6-ep03",
  g2u6v4: "v10/g2u6-ep04",
  g2u6v5: "v10/g2u6-ep05",
  g2u6v6: "v10/g2u6-ep06",
  g2u7v1: "v10/g2u7-ep01",
  g2u7v2: "v10/g2u7-ep02",
  g2u7v3: "v10/g2u7-ep03",
  g2u7v4: "v10/g2u7-ep04",
  g2u7v5: "v10/g2u7-ep05",
  g2u7v6: "v10/g2u7-ep06",
  g2u7v7: "v10/g2u7-ep07",
  g2u7v8: "v10/g2u7-ep08",
  g2u8v1: "v10/g2u8-ep01",
  g2u8v2: "v10/g2u8-ep02",
  g2u8v3: "v10/g2u8-ep03",
  g2u8v4: "v10/g2u8-ep04",
  g2u8v5: "v10/g2u8-ep05",
  g2u8v6: "v10/g2u8-ep06",
  g2u8v7: "v10/g2u8-ep07",
  g2u8v8: "v10/g2u8-ep08",
};
for (const e of VIDEO_EPISODES) {
  const dir = PUBLISHED[e.id];
  if (dir) e.src = { kind: "file", url: `${R2_BASE}${dir}/web.mp4`, poster: `${R2_BASE}${dir}/poster.jpg` };
}

/** 검수용 미리 보기(주소가 없는 영상도 자리 표시와 함께 보인다). ?vid=1 로 켜고 ?vid=0 으로 끈다. */
export function videoPreviewOn(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("vid");
    if (q === "1") sessionStorage.setItem("ss.vid", "1");
    else if (q === "0") sessionStorage.removeItem("ss.vid");
    return sessionStorage.getItem("ss.vid") === "1";
  } catch {
    return false;
  }
}

/** 지도와 레슨에 나타나는 영상인가(파일 주소가 있거나 미리 보기가 켜져 있다). */
export function isVideoVisible(e: VideoEpisode): boolean {
  return !!e.src || videoPreviewOn();
}

/** 그 단원에서 지금 보이는 영상들(영상 순서). */
export function visibleEpisodesOf(unitId: string): VideoEpisode[] {
  return VIDEO_EPISODES.filter((e) => e.unitId === unitId && isVideoVisible(e));
}

export function findEpisode(id: string): VideoEpisode | null {
  return VIDEO_EPISODES.find((e) => e.id === id) ?? null;
}

/** 그 레슨을 맡는 영상(보이는 것만). 한 묶음의 레슨은 모두 같은 영상을 돌려받는다. */
export function episodeOfLesson(lessonId: string): VideoEpisode | null {
  const e = VIDEO_EPISODES.find((x) => x.lessons.includes(lessonId));
  return e && isVideoVisible(e) ? e : null;
}

/**
 * 유료 잠금: 영상이 맡는 첫 레슨이 구매 전의 유료 레슨이면 영상도 잠긴다(2026-11-14 사용자 결정 "유료는 잠그자").
 * 레슨의 순차 잠금(앞 레슨을 마쳐야 열림)과는 무관하다. 영상은 앞 레슨을 마치지 않아도 볼 수 있다.
 */
export function isVideoLocked(e: VideoEpisode): boolean {
  const first = findLesson(e.lessons[0]);
  return !!first && isPremiumLocked(first.lesson);
}

/** "3분", "4분"처럼 반올림한 길이. */
export function videoMinutes(e: VideoEpisode): string {
  return `${Math.max(1, Math.round(e.seconds / 60))}분`;
}

/** 영상 칸을 지나갔나: 끝까지(9할 넘게) 봤거나, 지도에서 건너뛰었다. */
export function isVideoPassed(e: VideoEpisode): boolean {
  const p = videoProgressOf(e.id);
  return !!p && (p.done || !!p.skipped);
}

/**
 * 영상 걸음(2026-11-15 사용자 확정 "보거나 건너뛰면"): 영상 칸도 지도의 한 걸음이다. 묶음의 첫 레슨은 앞 레슨을 마치고,
 * 그 묶음의 영상을 다 보거나 건너뛰어야 열린다. 걷는 캐릭터는 그동안 영상 칸에 선다.
 * 운영 번들에서는 늘 켜져 있다. 개발 서버에서는 기존 지도 검사들의 계약(첫 발자국을 바로 연다, .gm-node.now)을 지키려고
 * 미리 보기(?vid=1)이거나 sessionStorage "ss.vidstep"="1"일 때만 켠다("0"이면 운영 번들에서도 끈다). 검토 모드는 끈다.
 */
export function videoStepsOn(): boolean {
  if (isReviewMode()) return false;
  try {
    const f = sessionStorage.getItem("ss.vidstep");
    if (f === "0") return false;
    if (f === "1") return true;
  } catch {
    /* 저장소를 못 쓰면 기본값 */
  }
  return !import.meta.env.DEV || videoPreviewOn();
}

/**
 * 영상 관문: 이 레슨이 아직 지나가지 않은 영상의 묶음 첫 레슨이면 그 영상을, 아니면 null.
 * 순차 잠금(앞 레슨을 마쳐야 열림), 유료 잠금과 따로 겹치는 층이다. 이미 마친 레슨은 막지 않는다(다른 기기에서 마친 진도 포함.
 * 시청 기록은 기기에만 있어서 기기를 바꾸면 지금 할 레슨 앞의 영상 하나만 다시 묻는다).
 */
export function videoGateOf(lessonId: string): VideoEpisode | null {
  if (!videoStepsOn() || isDone(lessonId)) return null;
  const e = VIDEO_EPISODES.find((x) => x.lessons[0] === lessonId);
  return e && isVideoVisible(e) && !isVideoPassed(e) ? e : null;
}
