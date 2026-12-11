// 결제 내역 · 환불(2026-12-10 사용자 요청 "환불 버튼"). 진입: 마이 탭 메뉴의 "결제 내역 · 환불" 줄(main.ts openOrders).
// 결제마다 과목별 상태(이용 전 = 환불 가능, 이용 시작, 기간 지남, 환불 완료)를 보여 주고, 환불할 수 있는 과목이 있으면
// "환불하기" 단추 → 과목과 금액을 확인하는 시트 → 서버(pay-refund 엣지 함수)가 결제를 취소하고 이용권을 회수한다.
// 자격과 금액은 전부 서버가 정한다(core/purchase.ts listOrders, requestRefund). 이 화면은 받은 답을 그릴 뿐이다.
// 여기서 바로 되는 것은 환불 정책(public/refund.html)의 단순 변심 환불뿐이고, 그 밖의 환불은 아래 안내의 메일로 받는다.
// 화면 문구는 refund.html 8절과 짝이다(메뉴 이름 "결제 내역 · 환불", 단추 "환불하기"를 문서가 인용한다).
// 결제사가 취소를 거절한 환불(취소 한도 초과 등)은 서버가 접수해 둔다(2026-12-11): 카드에 "환불 접수"와 3영업일 안내를 보이고,
// 운영 계정에는 맨 위에 "처리할 환불" 목록을 보인다(상점관리자에서 취소할 주문 번호와 금액). 취소되면 서버가 저절로 원장에 적는다.
// 스타일: styles/refund.css(접두 .rfd-. ".ord-"는 순서 맞추기 스텝이 쓰고 있다).
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import type { Screen } from "../core/router";
import {
  isRefundOperator,
  listHeldRefunds,
  listOrders,
  requestRefund,
  won,
  type HeldOutcome,
  type HeldRefund,
  type OrderView,
  type RefundState,
} from "../core/purchase";

const MAIL = "support@stickstep.com";
const HELD_NOTE = "3영업일 안에 결제했던 수단으로 돌려 드려요. 카드 결제는 카드사에 따라 반영까지 며칠 더 걸릴 수 있어요.";

const dayOf = (iso: string | null, withYear: boolean): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${withYear ? `${d.getFullYear()}년 ` : ""}${d.getMonth() + 1}월 ${d.getDate()}일`;
};
const WEEK = "일월화수목금토";
const two = (n: number): string => String(n).padStart(2, "0");
const timeOf = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : `${d.getMonth() + 1}월 ${d.getDate()}일 ${two(d.getHours())}:${two(d.getMinutes())}`;
};
/** 환불 정책 8절의 처리 기한: 접수한 날 다음 날부터 주말을 빼고 세어 3영업일째 날(공휴일은 세지 않으니 끼면 그만큼 미룬다). */
function dueOf(sinceIso: string): string {
  const d = new Date(sinceIso);
  if (Number.isNaN(d.getTime())) return "";
  d.setHours(12, 0, 0, 0);
  for (let n = 0; n < 3; ) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) n++;
  }
  return `${d.getMonth() + 1}월 ${d.getDate()}일(${WEEK[d.getDay()]})`;
}
/** 결제사 거절 코드를 운영자가 읽을 말로. */
function reasonOf(h: HeldRefund): string {
  if (!h.held) return "결제사 응답 확인 중";
  if (h.code === "EXCEED_CANCEL_LIMIT") return "결제사 취소 한도 초과(정산 예정 금액이 환불 금액보다 적어요)";
  if (h.code === "NOT_CANCELABLE_PAYMENT") return "결제사가 취소할 수 없는 결제라고 답했어요";
  return `결제사 거절(${h.code ?? "코드 없음"}${h.message ? `: ${h.message}` : ""})`;
}

/** 받침에 맞춘 목적격 조사("중1 과학을", "중1 역사를"). 한글로 끝나지 않으면 "을(를)". */
function eul(word: string): string {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return `${word}을(를)`;
  return `${word}${c % 28 === 0 ? "를" : "을"}`;
}

function stateText(state: RefundState, o: OrderView): string {
  if (state === "refundable") return `이용 전 · ${dayOf(o.deadline, false)}까지 환불 가능`;
  if (state === "used") return "이용 시작 · 환불 불가";
  if (state === "expired") return "이용 전 · 환불 기간 지남";
  if (state === "refunded") return "환불 완료";
  if (state === "requested") return "환불 접수 · 처리 중";
  return "메일로 문의해 주세요";
}

export function ordersScreen(o: {
  onClose: () => void;
  onLogin: () => void;
  onOpenRefund: () => void;
  onChanged?: () => void;
  /** 운영 계정: 처리할 환불의 수를 알게 될 때마다 부른다(마이 탭 메뉴 줄의 표시를 맞춘다). */
  onHeldCount?: (n: number) => void;
}): Screen {
  const back = el("button", { class: "backbtn", attrs: { "aria-label": "뒤로" }, html: icon("back", 22) });
  back.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    o.onClose();
  });
  const head = el("div", { class: "obhead" }, back, el("div", { class: "pol-htitle", text: "결제 내역 · 환불" }), el("div", { style: "width:38px" }));
  const list = el("div", { class: "rfd-list" });
  const body = el("div", { class: "scroll pad rfd" }, list);
  const scrim = el("div", { class: "scrim rfd-scrim" });
  const sheet = el("div", { class: "sheet rfd-sheet", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "환불 확인" } });
  const snackEl = el("div", { class: "snack" });
  const root = el("section", { class: "screen", attrs: { id: "sc-orders" } }, head, body, scrim, sheet, snackEl);

  let snackTimer = 0;
  function snack(msg: string, ms = 3200): void {
    snackEl.textContent = msg;
    snackEl.classList.add("show");
    window.clearTimeout(snackTimer);
    snackTimer = window.setTimeout(() => snackEl.classList.remove("show"), ms);
  }

  const note = (text: string): HTMLElement => el("div", { class: "rfd-empty", text });

  function foot(): HTMLElement {
    const link = el("button", { class: "rfd-link", text: "환불 정책 보기" });
    link.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      o.onOpenRefund();
    });
    return el(
      "div",
      { class: "rfd-foot" },
      el("p", { text: "결제 후 7일 이내이고 이용을 시작하지 않은 과목은 여기서 바로 환불할 수 있어요." }),
      el("p", {}, "그 밖의 환불(보호자 동의 없는 미성년자 결제, 잘못 결제된 금액 등)은 ", el("a", { text: MAIL, attrs: { href: `mailto:${MAIL}` } }), "으로 알려 주세요."),
      link,
    );
  }

  function card(v: OrderView): HTMLElement {
    const first = v.subjects[0]?.name ?? "스틱스텝 프리미엄";
    const planLabel = v.plan === "pass30" ? "30일 패스" : "소장";
    const title = v.subjects.length > 1 ? `${first} 외 ${v.subjects.length - 1}과목 ${planLabel}` : `${first} ${planLabel}`;
    const pill =
      v.status === "canceled"
        ? { t: "환불 완료", c: "done" }
        : v.held
          ? { t: "환불 접수", c: "req" }
          : v.refundedAmount > 0
            ? { t: "일부 환불", c: "part" }
            : { t: "결제 완료", c: "paid" };
    const rows = v.subjects.map((s) =>
      el(
        "li",
        { class: `rfd-sub ${s.state}`, dataset: { subject: s.id, state: s.state } },
        el("b", { text: s.name }),
        el("span", { text: stateText(s.state, v) }),
      ),
    );
    const can = v.subjects.filter((s) => s.state === "refundable");
    const actions = el("div", { class: "rfd-actions" });
    // 접수해 둔 환불: 금액과 처리 안내. 한 결제에는 환불을 하나씩 처리하므로 그동안 이 결제의 다른 과목은 메일로 받는다.
    const held = v.held
      ? el(
          "div",
          { class: "rfd-held" },
          el("div", { class: "rfd-held-top" }, el("b", { text: "환불 요청을 받았어요" }), el("span", { text: won(v.held.amount) })),
          el("p", { text: HELD_NOTE }),
          can.length > 0 ? el("p", {}, "이 결제의 다른 과목도 환불하려면 ", el("a", { text: MAIL, attrs: { href: `mailto:${MAIL}` } }), "으로 알려 주세요.") : null,
        )
      : null;
    if (v.busy) actions.appendChild(el("div", { class: "rfd-busy", text: "환불을 처리하고 있어요. 잠시 뒤 다시 열어 주세요." }));
    else if (can.length > 0 && !v.held) {
      const btn = el("button", { class: "rfd-go", text: "환불하기" });
      btn.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        openSheet(v, btn);
      });
      actions.appendChild(btn);
    }
    if (v.receiptUrl && /^https:\/\//.test(v.receiptUrl))
      actions.appendChild(el("a", { class: "rfd-receipt", text: "영수증", attrs: { href: v.receiptUrl, target: "_blank", rel: "noopener" } }));
    return el(
      "article",
      { class: "rfd-card", dataset: { order: v.orderId } },
      el("div", { class: "rfd-top" }, el("span", { class: "rfd-date", text: `${dayOf(v.approvedAt, true)} 결제` }), el("span", { class: `rfd-pill ${pill.c}`, text: pill.t })),
      el("div", { class: "rfd-title" }, el("b", { text: title }), el("span", { text: won(v.amount) })),
      el("ul", { class: "rfd-subs" }, ...rows),
      v.refundedAmount > 0 ? el("div", { class: "rfd-back" }, el("span", { text: "환불한 금액" }), el("b", { text: won(v.refundedAmount) })) : null,
      held,
      actions.childElementCount > 0 ? actions : null,
    );
  }

  // ---- 처리할 환불(운영 계정) ----
  function opItem(h: HeldRefund): HTMLElement {
    const copy = el("button", { class: "rfd-op-copy", text: "복사" });
    copy.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      const done = (): void => snack("주문 번호를 복사했어요.");
      const fail = (): void => snack("복사하지 못했어요. 번호를 길게 눌러 복사해 주세요.");
      if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(h.orderId).then(done, fail);
      else fail();
    });
    const meta = [
      h.held ? `접수 ${timeOf(h.since)} · ${dueOf(h.since)}까지 처리` : `요청 ${timeOf(h.since)}`,
      `사유: ${reasonOf(h)}`,
      h.tries > 0 ? `자동으로 다시 시도 ${h.tries}번(마지막 ${timeOf(h.triedAt)})` : "",
      h.held ? "" : "몇 분 안에 저절로 맞춰져요. 계속 남아 있으면 상점관리자에서 이 결제가 취소됐는지 확인해 주세요.",
    ].filter(Boolean);
    return el(
      "li",
      { class: `rfd-op ${h.held ? "held" : "wait"}`, dataset: { order: h.orderId } },
      el(
        "div",
        { class: "rfd-op-top" },
        el("b", { text: `${h.subjects.join(", ")}${h.testMode ? " (테스트 결제)" : ""}` }),
        el("span", { text: won(h.amount) }),
      ),
      el("div", { class: "rfd-op-id" }, el("code", { text: h.orderId }), copy),
      ...meta.map((t) => el("p", { class: "rfd-op-meta", text: t })),
    );
  }
  function opsSection(res: HeldOutcome): HTMLElement | null {
    if (res.r === "fail")
      return el("section", { class: "rfd-ops" }, el("div", { class: "rfd-ops-head" }, el("b", { text: "처리할 환불" })), el("p", { class: "rfd-ops-guide", text: res.msg }));
    if (res.items.length === 0) return null;
    return el(
      "section",
      { class: "rfd-ops", attrs: { "aria-label": "처리할 환불" } },
      el("div", { class: "rfd-ops-head" }, el("b", { text: "처리할 환불" }), el("span", { text: `${res.items.length}건` })),
      el("p", {
        class: "rfd-ops-guide",
        text:
          "토스페이먼츠 상점관리자의 결제 조회에서 주문 번호로 결제를 찾아 [취소하기]로 아래 금액만큼 취소해 주세요. " +
          "\"취소 한도 초과\" 창이 뜨면 [취소액 입금]에서 계좌이체를 고르면 바로 취소돼요. 취소하면 이 목록과 고객의 결제 내역이 저절로 정리돼요.",
      }),
      el("ul", { class: "rfd-op-list" }, ...res.items.map(opItem)),
    );
  }

  let alive = true;
  let loadSeq = 0;
  async function load(): Promise<void> {
    const seq = ++loadSeq;
    if (list.childElementCount === 0) list.replaceChildren(note("불러오는 중…"));
    const ops = isRefundOperator() ? listHeldRefunds() : null;
    const [res, opsRes] = await Promise.all([listOrders(), ops]);
    if (!alive || seq !== loadSeq) return;
    if (opsRes?.r === "ok") o.onHeldCount?.(opsRes.items.length);
    // 운영 계정이면 처리할 환불을 맨 위에 두고 그 아래에 내 결제 내역을 그린다.
    const opsEl = opsRes ? opsSection(opsRes) : null;
    const put = (...nodes: HTMLElement[]): void => list.replaceChildren(...(opsEl ? [opsEl] : []), ...nodes);
    if (res.r === "login") {
      const go = el("button", { class: "btn rfd-login", text: "로그인하기" });
      go.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        o.onLogin();
      });
      put(note("로그인하면 결제 내역을 볼 수 있어요."), go, foot());
      return;
    }
    if (res.r === "unavailable") {
      put(note("지금은 결제 내역을 볼 수 없어요."), foot());
      return;
    }
    if (res.r === "fail") {
      const again = el("button", { class: "rfd-link", text: "다시 불러오기" });
      again.addEventListener("click", () => {
        haptic(HAPTIC.tap);
        list.replaceChildren();
        void load();
      });
      put(note(res.msg), again, foot());
      return;
    }
    if (res.orders.length === 0) {
      put(note("결제 내역이 없어요."), foot());
      return;
    }
    put(...res.orders.map(card), foot());
  }

  // ---- 환불 확인 시트 ----
  let sheetOpen = false;
  let busy = false;
  let opener: HTMLElement | null = null;
  function closeSheet(): void {
    if (!sheetOpen || busy) return;
    sheetOpen = false;
    sheet.classList.remove("open");
    scrim.classList.remove("open");
    opener?.focus({ preventScroll: true });
  }
  scrim.addEventListener("click", closeSheet);
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") closeSheet();
  };
  document.addEventListener("keydown", onKey);

  function openSheet(v: OrderView, from: HTMLElement): void {
    opener = from;
    const can = v.subjects.filter((s) => s.state === "refundable");
    const picked = new Set<string>(can.length === 1 ? [can[0].id] : []);
    const amountEl = el("b", { class: "rfd-amt", text: won(0) });
    const msg = el("div", { class: "rfd-msg", attrs: { role: "alert" } });
    const go = el("button", { class: "btn bad rfd-confirm", text: "환불하기" }) as HTMLButtonElement;
    const cancel = el("button", { class: "rfd-cancel", text: "취소" }) as HTMLButtonElement;

    const picks = can.map((s) => {
      const b = el(
        "button",
        { class: "rfd-pick", attrs: { role: "checkbox", "aria-checked": "false" }, dataset: { subject: s.id } },
        el("span", { class: "rfd-box", attrs: { "aria-hidden": "true" }, html: icon("check", 13) }),
        el("span", { text: s.name }),
      );
      b.addEventListener("click", () => {
        if (busy) return;
        haptic(HAPTIC.tap);
        if (picked.has(s.id)) picked.delete(s.id);
        else picked.add(s.id);
        paint();
      });
      return b;
    });

    function paint(): void {
      for (const b of picks) {
        const on = picked.has(b.dataset.subject ?? "");
        b.classList.toggle("on", on);
        b.setAttribute("aria-checked", String(on));
      }
      const amount = picked.size > 0 ? v.refundByCount[picked.size] : 0;
      if (amount === null || amount === undefined) {
        amountEl.textContent = "계산할 수 없어요";
        msg.textContent = `이 조합은 환불 금액을 자동으로 계산할 수 없어요. ${MAIL}으로 알려 주시면 도와드릴게요.`;
        go.disabled = true;
        return;
      }
      amountEl.textContent = won(amount);
      msg.textContent = "";
      go.disabled = picked.size === 0;
    }

    go.addEventListener("click", () => {
      const amount = v.refundByCount[picked.size];
      if (busy || picked.size === 0 || typeof amount !== "number") return;
      haptic(HAPTIC.tap);
      busy = true;
      go.disabled = true;
      cancel.disabled = true;
      go.textContent = "환불하는 중…";
      msg.textContent = "";
      void requestRefund(v.orderId, [...picked], amount).then((r) => {
        busy = false;
        if (!alive) return;
        cancel.disabled = false;
        go.textContent = "환불하기";
        if (r.r === "ok") {
          closeSheet();
          // held: 결제사가 바로 취소하지 않아 요청을 접수했다(이용권은 이미 잠겼고, 운영자가 3영업일 안에 마무리한다).
          if (r.held) snack("환불 요청을 받았어요. 3영업일 안에 결제했던 수단으로 돌려 드려요.", 4600);
          else snack(`환불했어요. ${won(r.amount)}을 결제했던 수단으로 돌려 드려요.`);
          o.onChanged?.();
          void load();
          return;
        }
        if (r.r === "login") {
          closeSheet();
          o.onLogin();
          return;
        }
        msg.textContent = r.msg;
        go.disabled = false;
        void load(); // 상태가 바뀌었을 수 있다(그사이 이용 시작, 기간 경과, 다른 창에서 환불)
      });
    });
    cancel.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      closeSheet();
    });

    const only = can.length === 1;
    sheet.replaceChildren(
      el(
        "div",
        { class: "sheet-card rfd-sheet-card" },
        el("div", { class: "rfd-sheet-title", text: only ? `${eul(can[0].name)} 환불할까요?` : "환불할 과목을 골라 주세요" }),
        only ? null : el("div", { class: "rfd-picks" }, ...picks),
        el("div", { class: "rfd-sum" }, el("span", { text: "환불 금액" }), amountEl),
        el("p", { class: "rfd-fine", text: "결제했던 수단으로 돌려 드려요. 카드 결제는 승인 취소 방식이라 카드사에 따라 며칠 걸릴 수 있어요." }),
        el("p", { class: "rfd-fine", text: "환불하면 이 과목의 프리미엄 콘텐츠는 바로 잠겨요. 환불은 되돌릴 수 없어요." }),
        msg,
        go,
        cancel,
      ),
    );
    paint();
    sheetOpen = true;
    void sheet.offsetWidth;
    scrim.classList.add("open");
    sheet.classList.add("open");
    cancel.focus({ preventScroll: true }); // 되돌릴 수 없는 선택이라 처음 초점은 안전한 쪽에
  }

  void load();
  return {
    el: root,
    onExit: () => {
      alive = false;
      window.clearTimeout(snackTimer);
      document.removeEventListener("keydown", onKey);
    },
  };
}
