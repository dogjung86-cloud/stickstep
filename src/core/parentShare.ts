// 부모님께 소개하기 (2026-12-10 사용자 요청, 1단계: 소개 링크 보내기)
//
// 카드는 부모 손에 있고 이용권은 아이 계정에 붙는다. 1단계는 그 사이를 "소개 링크"로만 잇는다:
// 아이가 보내기 시트(ui/parentShareSheet.ts: 카카오톡, 문자, 링크 복사, 다른 앱)에서 소개 페이지(public/about.html) 주소를 보내고,
// 그 페이지가 부모용 머리말(어떤 과목을 보고 싶어 하는지, 결제하는 방법)을 맨 위에 보여 준다. 우리 서버는 쓰지 않는다.
// 결제는 여전히 아이 기기의 페이월에서 한다. 부모 폰에서 바로 결제하는 것은 2단계(요청 번호, 서버 함수, 방침 수정)다.
//
// 지키는 것:
// · 주소에는 고른 과목 id 만 싣는다(?ask=sci-g1.sci-g2). 이름, 계정, 학습 기록은 싣지 않는다(미성년자 정보가
//   주소와 대화방에 남지 않게). 과목이 없으면 ?ask=1 이고 머리말은 과목 이름 없이 나온다.
// · 절대 주소는 지금 페이지 주소에서 만든다(location.origin + BASE_URL 은 운영에서 깨진다. CLAUDE.md 결제 절).
// · 이 파일은 "무엇을 어디로 보내는가"만 안다. 화면(시트, 안내 문구)은 ui/parentShareSheet.ts 가 맡는다.
//
// 카카오톡으로 바로 보내기: 카카오 JavaScript SDK 의 카카오톡 공유(Kakao.Share.sendDefault)를 쓴다. 환경 변수
// VITE_KAKAO_JS_KEY(카카오 디벨로퍼스 앱의 JavaScript 키. 공개용 키라 번들에 실려도 된다)가 있을 때만 켜진다. 운영 빌드의 값은
// 저장소의 .env.production 에 있다(개발 서버는 이 파일을 읽지 않아 키 없이 돈다. localhost 는 카카오에 등록한 주소가 아니다). 키가 없으면
// kakaoReady() 가 false 이고, 시트는 그 줄을 폰의 공유 창(없으면 복사)으로 대신한다. 키를 넣으려면 카카오 디벨로퍼스에서
// JavaScript SDK 도메인과 공유 링크의 웹 도메인에 운영 주소를 등록해야 한다(등록 안 한 주소에서는 SDK 가 거절한다).
// SDK 는 시트를 열 때 처음 받는다(로그인 안 한 기기가 supabase-js 를 받지 않는 것과 같은 결).
import { SELLABLE_SUBJECTS } from "./purchase";

const KAKAO_JS_KEY = String(import.meta.env.VITE_KAKAO_JS_KEY ?? "").trim();
// 판 번호와 무결성 값은 카카오 공식 내려받기 문서(developers.kakao.com/docs/latest/ko/javascript/download)의 것이다.
// 판을 올릴 때는 두 값을 함께 바꾼다(값이 어긋나면 브라우저가 스크립트를 버린다).
const KAKAO_SDK_SRC = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";
const KAKAO_SDK_INTEGRITY = "sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj";

type KakaoLink = { mobileWebUrl: string; webUrl: string };
type KakaoSdk = {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share: {
    sendDefault: (o: {
      objectType: "feed";
      content: { title: string; description: string; imageUrl: string; link: KakaoLink };
      buttons: { title: string; link: KakaoLink }[];
    }) => void;
  };
};
declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

function validSubjects(subjectIds: readonly string[]): { id: string; name: string }[] {
  return SELLABLE_SUBJECTS.filter((s) => subjectIds.includes(s.id));
}

/** 부모에게 보낼 소개 페이지 주소. 과목 id 말고는 아무것도 싣지 않는다. */
export function parentShareUrl(subjectIds: readonly string[]): string {
  const url = new URL("about.html", location.origin + location.pathname);
  const ids = validSubjects(subjectIds).map((s) => s.id);
  url.search = `?ask=${ids.length ? ids.join(".") : "1"}`;
  return url.href;
}

/** 아이가 부모에게 보내는 글의 앞 문장. 과목 이름은 판매 목록의 이름 그대로다("중1 과학과 중2 과학"). */
function wishLine(subjectIds: readonly string[]): string {
  const names = validSubjects(subjectIds).map((s) => s.name);
  const what = names.length === 0 ? "" : names.length <= 2 ? `${names.join("과 ")}을 ` : `${names.length}과목을 `;
  return `스틱스텝에서 ${what}공부해 보고 싶어요.`;
}
const ASK_LINE = "어떤 앱인지 한번 봐 주세요.";

/** 시트 제목 아래의 한 줄(2026-12-10 사용자가 정한 문구: "중1 과학을 공부해 보고 싶다면, 부모님께 스틱스텝을 소개해 보세요."). */
export function parentShareLead(subjectIds: readonly string[]): string {
  const names = validSubjects(subjectIds).map((s) => s.name);
  const what = names.length === 0 ? "더 " : names.length <= 2 ? `${names.join("과 ")}을 ` : `${names.length}과목을 `;
  return `${what}공부해 보고 싶다면, 부모님께 스틱스텝을 소개해 보세요.`;
}

/** 보내는 글 전체(문자, 복사, 공유 창이 같은 글을 쓴다). */
export function parentShareText(subjectIds: readonly string[]): string {
  return `${wishLine(subjectIds)} ${ASK_LINE}`;
}

// ── 카카오톡 ──
let kakaoLoad: Promise<boolean> | null = null;

/** 카카오톡으로 바로 보낼 수 있는 빌드인가(키가 있는가). */
export function kakaoReady(): boolean {
  return KAKAO_JS_KEY !== "";
}

/** 카카오 SDK 를 받아 초기화한다(한 번만). 시트를 열 때 미리 불러 두면 누르는 순간 바로 보낼 수 있다. */
export function loadKakao(): Promise<boolean> {
  if (!kakaoReady()) return Promise.resolve(false);
  if (kakaoLoad) return kakaoLoad;
  kakaoLoad = new Promise<boolean>((resolve) => {
    const init = (): boolean => {
      try {
        const k = window.Kakao;
        if (!k) return false;
        if (!k.isInitialized()) k.init(KAKAO_JS_KEY);
        return k.isInitialized();
      } catch {
        return false;
      }
    };
    if (window.Kakao) return resolve(init());
    const s = document.createElement("script");
    s.src = KAKAO_SDK_SRC;
    s.integrity = KAKAO_SDK_INTEGRITY;
    s.crossOrigin = "anonymous";
    s.async = true;
    s.onload = () => resolve(init());
    s.onerror = () => {
      s.remove();
      kakaoLoad = null; // 다음에 다시 받아 본다(잠깐 끊긴 것일 수 있다)
      resolve(false);
    };
    document.head.appendChild(s);
  });
  return kakaoLoad;
}

/** 카카오톡 공유 창을 연다. 열었으면 true(누가 받았는지, 정말 보냈는지는 알 수 없다). */
export async function sendKakao(subjectIds: readonly string[]): Promise<boolean> {
  if (!(await loadKakao())) return false;
  const url = parentShareUrl(subjectIds);
  const link: KakaoLink = { mobileWebUrl: url, webUrl: url };
  try {
    window.Kakao!.Share.sendDefault({
      objectType: "feed",
      content: {
        title: wishLine(subjectIds),
        description: ASK_LINE,
        // 공유 그림은 소개 페이지의 og:image 와 같은 파일이다(주소의 ?v= 숫자도 함께 올린다. CLAUDE.md 브랜드 절).
        imageUrl: new URL("og-image.png?v=2", location.origin + location.pathname).href,
        link,
      },
      buttons: [{ title: "소개 보기", link }],
    });
    return true;
  } catch {
    return false;
  }
}

// ── 문자 ──
/** 문자 앱이 있는 기기인가(폰과 태블릿). PC 에서는 문자 줄을 보이지 않는다. */
export function canSms(): boolean {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

/** 받는 사람을 비운 문자 쓰기 주소. 아이폰과 안드로이드는 본문을 잇는 기호가 다르다. */
export function smsHref(subjectIds: readonly string[]): string {
  const body = encodeURIComponent(`${parentShareText(subjectIds)}\n${parentShareUrl(subjectIds)}`);
  const ios = /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent);
  return ios ? `sms:&body=${body}` : `sms:?body=${body}`;
}

// ── 복사 ──
/** 글과 주소를 클립보드에 복사한다. */
export async function copyParentShare(subjectIds: readonly string[]): Promise<boolean> {
  const text = `${parentShareText(subjectIds)}\n${parentShareUrl(subjectIds)}`;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 권한이 없거나 보안 컨텍스트가 아닌 브라우저: 옛 방식으로 한 번 더 해 본다.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:0;top:0;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

// ── 폰의 공유 창(다른 앱) ──
export function canSystemShare(): boolean {
  return typeof navigator.share === "function";
}

/** 폰의 공유 창을 연다. shared = 보냄, cancel = 닫음, failed = 열지 못함. 누른 손길 안에서 불러야 한다. */
export async function systemShare(subjectIds: readonly string[]): Promise<"shared" | "cancel" | "failed"> {
  if (!canSystemShare()) return "failed";
  try {
    await navigator.share({ title: "스틱스텝 소개", text: parentShareText(subjectIds), url: parentShareUrl(subjectIds) });
    return "shared";
  } catch (e) {
    return (e as { name?: string } | null)?.name === "AbortError" ? "cancel" : "failed";
  }
}
