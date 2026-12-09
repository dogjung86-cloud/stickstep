// 부모님께 소개하기 보내기 시트(.pss-, 2026-12-10 사용자 지시: "누르면 아래에서 카카오톡으로 보내기, 문자로 보내기가 앱 아이콘과 함께 뜨게").
// 여는 곳은 페이월의 "부모님께 소개하기" 단추와 마이 탭의 같은 이름 줄이다. 무엇을 어디로 보내는지는 core/parentShare.ts 가 안다.
// 줄은 넷: 카카오톡 / 문자(폰과 태블릿만) / 링크 복사 / 다른 앱(공유 창이 있는 기기만). 글은 제목과 한 줄뿐이다
// (같은 날 사용자 지시 "멘트가 간단하면 좋겠다". 보낼 글의 미리 보기와 링크 설명은 뺐다).
// · 카카오톡 줄은 카카오 키가 있는 빌드에서 카카오톡 공유 창을 바로 연다. 키가 없거나 SDK 를 못 받으면 폰의 공유 창으로,
//   그것도 없으면 복사로 물러나고 그 사실을 시트 안에서 말한다(눌러도 아무 일 없는 줄을 두지 않는다).
// · 문자는 받는 사람을 비운 문자 쓰기 화면을 연다(보내기는 아이가 누른다).
// · 안내는 시트 안의 한 줄(.pss-msg)에 띄운다. 화면의 스낵은 시트에 가려 보이지 않는다.
// 바깥(어두운 막), 닫기, Esc 로 닫는다. 틀은 영상 걸음 시트(ui/videoGate.ts)와 같다.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import {
  canSms,
  canSystemShare,
  copyParentShare,
  kakaoReady,
  loadKakao,
  parentShareLead,
  sendKakao,
  smsHref,
  systemShare,
} from "../core/parentShare";
import "../styles/parentShare.css";

// 카카오톡 말풍선(로그인 화면의 카카오 단추와 같은 모양). 색은 카카오 브랜드 색이라 시트(parentShare.css)에서 준다.
const KAKAO_MARK = `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 4C7 4 3 7.2 3 11.2c0 2.6 1.7 4.8 4.3 6.1l-1 3.7 4-2.4c.6.1 1.1.1 1.7.1 5 0 9-3.2 9-7.2S17 4 12 4z"/></svg>`;

export function openParentShareSheet(host: HTMLElement, subjectIds: readonly string[]): void {
  host.querySelectorAll(".pss, .pss-scrim").forEach((n) => n.remove());
  const ids = [...subjectIds];
  void loadKakao(); // 누르는 순간 바로 열리게 미리 받는다(키가 없으면 아무것도 하지 않는다)

  const scrim = el("div", { class: "scrim pss-scrim" });
  const x = el("button", { class: "pss-x", attrs: { "aria-label": "닫기" }, html: icon("x", 15) });
  const msg = el("p", { class: "pss-msg", attrs: { role: "status", "aria-live": "polite" } });
  let msgTimer = 0;
  const say = (text: string): void => {
    msg.textContent = text;
    msg.classList.add("on");
    window.clearTimeout(msgTimer);
    msgTimer = window.setTimeout(() => msg.classList.remove("on"), 4200);
  };

  const rowOf = (kind: string, art: string, label: string, onTap: () => void): HTMLElement => {
    const b = el(
      "button",
      { class: `pss-row ${kind}`, attrs: { "data-pss": kind } },
      el("span", { class: "pss-app", attrs: { "aria-hidden": "true" }, html: art }),
      el("span", { class: "pss-lb", text: label }),
      el("span", { class: "pss-go", attrs: { "aria-hidden": "true" }, html: icon("chevron", 15) }),
    );
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      onTap();
    });
    return b;
  };

  const copy = async (done: string): Promise<void> => {
    say((await copyParentShare(ids)) ? done : "복사하지 못했어요. 잠시 뒤 다시 해 보세요.");
  };
  // 폰의 공유 창으로 물러나기(카카오톡 줄의 대신 길과 "다른 앱" 줄이 함께 쓴다). 창이 없거나 못 열면 복사한다.
  const viaSystem = async (copiedNote: string): Promise<void> => {
    const r = await systemShare(ids);
    if (r === "failed") await copy(copiedNote);
  };

  const rows: HTMLElement[] = [
    rowOf("kakao", KAKAO_MARK, "카카오톡으로 보내기", () => {
      if (!kakaoReady()) return void viaSystem("글과 링크를 복사했어요. 카카오톡을 열어 붙여 넣어 보내세요.");
      void sendKakao(ids).then((ok) => {
        if (!ok) void copy("카카오톡을 열지 못해 글과 링크를 복사했어요. 카카오톡에 붙여 넣어 보내세요.");
      });
    }),
  ];
  if (canSms()) {
    rows.push(
      rowOf("sms", icon("chat", 22), "문자로 보내기", () => {
        location.href = smsHref(ids);
      }),
    );
  }
  rows.push(rowOf("copy", icon("link", 22), "링크 복사하기", () => void copy("글과 링크를 복사했어요. 보낼 곳에 붙여 넣으세요.")));
  if (canSystemShare()) {
    rows.push(rowOf("more", icon("share", 22), "다른 앱으로 보내기", () => void viaSystem("글과 링크를 복사했어요. 보낼 곳에 붙여 넣으세요.")));
  }

  const sheet = el(
    "div",
    { class: "sheet pss", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "부모님께 소개하기" } },
    el(
      "div",
      { class: "pss-card" },
      el("div", { class: "pss-grip", attrs: { "aria-hidden": "true" } }),
      x,
      el("b", { class: "pss-title", text: "부모님께 소개하기" }),
      el("p", { class: "pss-sub", text: parentShareLead(ids) }),
      el("div", { class: "pss-rows" }, ...rows),
      msg,
    ),
  );
  host.append(scrim, sheet);

  let closed = false;
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") close();
  };
  function close(): void {
    if (closed) return;
    closed = true;
    sheet.classList.remove("open");
    scrim.classList.remove("open");
    document.removeEventListener("keydown", onKey);
    window.clearTimeout(msgTimer);
    window.setTimeout(() => {
      sheet.remove();
      scrim.remove();
    }, 280);
  }
  document.addEventListener("keydown", onKey);
  scrim.addEventListener("click", () => close());
  x.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    close();
  });
  void sheet.offsetWidth; // 닫힌 자리에서 한 번 그린 뒤 열어야 올라오는 움직임이 보인다
  scrim.classList.add("open");
  sheet.classList.add("open");
  rows[0]!.focus({ preventScroll: true });
}
