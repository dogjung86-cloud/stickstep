// 개념 영상: 영상 한 편과 그 영상이 맡는 레슨(발자국) 묶음의 짝.
//
// 영상은 레슨과 일대일이 아니다. 한 편이 이어진 레슨 하나에서 셋까지를 아우른다(중1 일곱 단원: 28편이 레슨 44개를
// 빠짐없이 덮는다). 짝의 출처는 output/video-scripts/uN/uN-plan.md의 "아우르는 스텝" 열이다.
//
// 보이는 조건: 영상이 있는 곳(src)이 적힌 영상만 지도와 레슨에 나타난다. 2026-11-15부터 Ⅰ단원 두 편과 Ⅱ단원 다섯 편이,
// 2026-12-03부터 Ⅲ~Ⅶ단원 스물한 편이 R2(Cloudflare)에 올라가 있다(아래 PUBLISHED, 중1 스물여덟 편 전부). 2026-12-07 밤부터는
// 스물여덟 편 모두 로토스코핑 화풍 판(R2 v9, 글자가 깜빡임 없이 나타나는 판, 그 앞 v8은 지웠다)이다. 검수할 때는 주소 끝에 ?vid=1을 붙이면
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
