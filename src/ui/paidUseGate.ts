// 유료 첫 입장 확인 시트(.pug): 결제한 과목의 유료 콘텐츠에 처음 들어갈 때 한 번 뜬다(core/paidUse.ts).
// "입장할게요"는 누른 손길 안에서 곧바로 이어 간다(영상은 누른 직후가 아니면 소리 있는 재생이 막힌다, ui/videoGate.ts와 같은 이유).
// "나중에 할게요", 바깥(어두운 막), 닫기, Esc는 아무것도 하지 않고 닫는다(이용을 시작하지 않는다).
// 틀과 모양은 영상 걸음 시트(.vgs-, styles/video.css)를 그대로 쓰고, 이 시트만의 것은 .pug- 로 덧입힌다.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";

const base = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/") || "/";

export function openPaidUseSheet(host: HTMLElement, subjectNames: string[], o: { onEnter: () => void }): void {
  host.querySelectorAll(".pug, .pug-scrim").forEach((n) => n.remove());
  const names = subjectNames.join(", ");
  const scrim = el("div", { class: "scrim vgs-scrim pug-scrim" });
  const x = el("button", { class: "vgs-x", attrs: { "aria-label": "닫기" }, html: icon("x", 15) });
  const enter = el("button", { class: "btn pug-enter", text: "입장할게요" });
  const later = el("button", { class: "vgs-skip pug-later", text: "나중에 할게요" });
  const link = el("a", { class: "pug-link", text: "환불 정책 보기", attrs: { href: `${base}refund.html`, target: "_blank", rel: "noopener" } });
  const sheet = el(
    "div",
    { class: "sheet vgs pug", attrs: { role: "alertdialog", "aria-modal": "true", "aria-label": "유료 콘텐츠 이용 시작 확인" } },
    el(
      "div",
      { class: "vgs-card" },
      el("div", { class: "vgs-grip", attrs: { "aria-hidden": "true" } }),
      x,
      el(
        "div",
        { class: "vgs-head" },
        el("span", { class: "pug-ic", attrs: { "aria-hidden": "true" }, html: icon("footstep", 20) }),
        el("div", { class: "vgs-tt" }, el("em", { text: `${names} · 유료 콘텐츠` }), el("b", { text: "입장하면 환불이 불가능합니다" })),
      ),
      el("p", {
        class: "vgs-p pug-p",
        text: "※결제 후 7일 이내여도 환불이 되지 않습니다. 입장할까요?",
      }),
      enter,
      later,
      link,
    ),
  );
  host.append(scrim, sheet);

  let closed = false;
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") close();
  };
  function close(then?: () => void): void {
    if (closed) return;
    closed = true;
    sheet.classList.remove("open");
    scrim.classList.remove("open");
    document.removeEventListener("keydown", onKey);
    window.setTimeout(() => {
      sheet.remove();
      scrim.remove();
    }, 280);
    then?.(); // 손길 안에서 바로
  }
  document.addEventListener("keydown", onKey);
  scrim.addEventListener("click", () => close());
  x.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    close();
  });
  later.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    close();
  });
  enter.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    close(o.onEnter);
  });
  void sheet.offsetWidth; // 닫힌 자리에서 한 번 그린 뒤 열어야 올라오는 움직임이 보인다
  scrim.classList.add("open");
  sheet.classList.add("open");
  later.focus({ preventScroll: true }); // 되돌릴 수 없는 선택이라 처음 초점은 안전한 쪽에 둔다(Enter를 잘못 눌러도 들어가지 않는다)
}
