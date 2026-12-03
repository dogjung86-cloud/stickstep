// 게임 랭킹 시트(.grk, 2026-12-03 사용자 지시): 게임마다 최고 기록으로 겨루는 순위. "전체"와 "우리 학교" 두 쪽.
// 도전 탭의 "게임 랭킹" 버튼(게임을 골라 볼 수 있다)과 네 게임의 끝난 화면("랭킹 보기", 그 게임 하나)에서 연다.
// 화면(section.screen) 안에 스크림과 시트를 얹었다가 닫으면 치운다. 껍데기와 줄 모양은 학교 랭킹 시트(.srk-, styles/school.css)를 그대로 쓴다.
// 자료는 core/gameRank.ts(서버 집계 함수, DEV는 스텁). 보이는 것은 닉네임과 최고 기록뿐이고, 로그인해 기록이 올라간 사람만 순위에 나온다.
import { el } from "../core/dom";
import { icon } from "../core/icons";
import { haptic, HAPTIC } from "../core/haptics";
import { currentUser } from "../core/auth";
import { bestScore, getState } from "../core/store";
import { schoolAllowed } from "../core/school";
import { RANK_GAMES, fetchGameBoard, type GameBoard, type GameRankScope, type RankGameId } from "../core/gameRank";

export interface GameRankOpts {
  /** 처음 보여 줄 게임 */
  game: RankGameId;
  /** 게임을 골라 볼 수 있게 할지(도전 탭에서 열 때). 게임 안에서 열 때는 그 게임 하나만 보인다 */
  pickGame?: boolean;
  /** 로그인이나 학교 등록이 필요할 때 누르는 버튼의 동작(마이 탭으로 보내기 등). 없으면 안내 글만 보인다(게임 도중) */
  onNeedSchool?: () => void;
  /** 닫은 뒤 포커스를 돌려줄 곳 */
  from?: HTMLElement;
}

const fmt = (n: number): string => Math.max(0, Math.round(n)).toLocaleString();

/** 게임이 끝난 화면에 다는 "랭킹 보기" 버튼(네 게임이 같은 모양을 쓴다). */
export function gameRankLink(): HTMLButtonElement {
  return el("button", { class: "grk-link", attrs: { type: "button", "aria-haspopup": "dialog" }, html: `${icon("trophy", 14)}<span>랭킹 보기</span>` }) as HTMLButtonElement;
}

/** host(화면 section) 위에 게임 랭킹 시트를 연다. 돌려주는 함수를 부르면 닫힌다. */
export function openGameRank(host: HTMLElement, opts: GameRankOpts): () => void {
  host.querySelectorAll(".grk, .grk-scrim").forEach((n) => n.remove());
  const scrim = el("div", { class: "scrim srk-scrim grk-scrim" });
  const x = el("button", { class: "mysheet-x", attrs: { "aria-label": "닫기" }, html: icon("x", 15) });
  const title = el("div", { class: "mysheet-title", text: "게임 랭킹" });
  const games = el("div", { class: "srk-kinds grk-games", attrs: { "aria-label": "게임 고르기" } });
  const tabs = el("div", { class: "seg srk-tabs", attrs: { role: "tablist", "aria-label": "랭킹 범위" } });
  const body = el("div", { class: "mysheet-body srk-body" });
  const sheet = el(
    "div",
    { class: "sheet mysheet srk grk", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "게임 랭킹" } },
    el(
      "div",
      { class: "mysheet-card" },
      el("div", { class: "mysheet-grip", attrs: { "aria-hidden": "true" } }),
      el("div", { class: "mysheet-head" }, title, x),
      opts.pickGame ? games : null,
      tabs,
      body,
    ),
  );

  let closed = false;
  let seq = 0;
  let game: RankGameId = opts.game;
  let scope: GameRankScope = "all";
  const meta = (): (typeof RANK_GAMES)[number] => RANK_GAMES.find((g) => g.id === game) ?? RANK_GAMES[0];
  const mySchool = (): boolean => schoolAllowed() && !!getState().school;

  function close(): void {
    if (closed) return;
    closed = true;
    seq += 1;
    document.removeEventListener("keydown", onKey, true);
    sheet.classList.remove("open");
    scrim.classList.remove("open");
    window.setTimeout(() => {
      sheet.remove();
      scrim.remove();
    }, 260);
    opts.from?.focus({ preventScroll: true });
  }
  const onKey = (e: KeyboardEvent): void => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    close();
  };
  scrim.addEventListener("click", close);
  x.addEventListener("click", () => {
    haptic(HAPTIC.tap);
    close();
  });

  const note = (state: string, msg: string): HTMLElement => {
    body.dataset.state = state;
    return el("div", { class: `sch-note srk-note ${state}`, text: msg });
  };
  const goBtn = (label: string): HTMLElement | null => {
    if (!opts.onNeedSchool) return null;
    const b = el("button", { class: "sch-retry srk-go", text: label });
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      close();
      opts.onNeedSchool?.();
    });
    return b;
  };
  const retryBtn = (): HTMLElement => {
    const b = el("button", { class: "sch-retry", text: "다시 시도" });
    b.addEventListener("click", () => {
      haptic(HAPTIC.tap);
      void render();
    });
    return b;
  };
  const put = (...nodes: (HTMLElement | null)[]): void => body.replaceChildren(...nodes.filter((n): n is HTMLElement => !!n));

  function renderBoard(b: GameBoard): void {
    const g = meta();
    const out: (HTMLElement | null)[] = [];
    const local = bestScore(g.id);
    // 내 한 줄: 서버에 오른 기록이 있으면 그 순위를, 없으면 이 기기의 최고 기록과 순위에 오르는 법을 알린다.
    const myStat = b.me
      ? b.me.hidden
        ? `최고 ${fmt(b.me.score)}${g.unit} · 지금은 내 이름이 순위에 보이지 않아요`
        : b.me.rank != null
          ? `${fmt(b.me.rank)}위 · 최고 ${fmt(b.me.score)}${g.unit}`
          : `최고 ${fmt(b.me.score)}${g.unit}`
      : local > 0
        ? currentUser()
          ? `최고 ${fmt(local)}${g.unit} · 기록이 올라가면 순위에 나와요(조금 걸릴 수 있어요)`
          : `최고 ${fmt(local)}${g.unit} · 로그인하면 내 기록이 순위에 올라요`
        : "아직 기록이 없어요. 한 판 해 보고 순위에 올라 봐요!";
    out.push(
      el(
        "div",
        { class: "srk-mine" },
        el("div", { class: "srk-mine-cap", text: scope === "school" && b.school ? `${b.school} · ${g.title}` : g.title }),
        el("div", { class: "srk-mine-name", text: "내 기록" }),
        el("div", { class: "srk-mine-stat", text: myStat }),
      ),
    );
    if (!b.top.length) {
      out.push(note("empty", scope === "school" ? "우리 학교에는 아직 기록이 없어요. 첫 기록을 남겨 봐요!" : "아직 순위에 오른 기록이 없어요. 첫 기록의 주인공이 돼 봐요!"));
    } else {
      body.dataset.state = "games";
      out.push(
        el(
          "div",
          { class: "srk-list" },
          ...b.top.map((r) =>
            el(
              "div",
              { class: `srk-row ${r.me ? "me" : ""}` },
              el("span", { class: `srk-rank ${r.rank <= 3 ? `top${r.rank}` : ""}`, text: String(r.rank) }),
              el("span", { class: "srk-who" }, el("span", { class: "srk-name" }, el("span", { class: "srk-name-t", text: r.name }), r.me ? el("i", { class: "srk-pill", text: "나" }) : null)),
              el("span", { class: "srk-steps" }, el("b", { text: fmt(r.score) }), el("span", { text: g.unit })),
            ),
          ),
        ),
      );
    }
    out.push(
      el("div", {
        class: "srk-foot",
        text:
          scope === "school"
            ? "같은 학교 친구들의 최고 기록 순위예요. 닉네임과 기록만 보이고, 위에서 20명까지 나와요."
            : "모든 친구들의 최고 기록 순위예요. 닉네임과 기록만 보이고, 위에서 20명까지 나와요. 이름을 숨기려면 마이 탭의 학교 랭킹에서 끌 수 있어요.",
      }),
    );
    put(...out);
  }

  async function render(): Promise<void> {
    const mySeq = ++seq;
    title.textContent = opts.pickGame ? "게임 랭킹" : `${meta().title} 랭킹`;
    games.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.getAttribute("data-game") === game));
    tabs.querySelectorAll("button").forEach((b) => {
      const on = b.getAttribute("data-tab") === scope;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (scope === "school" && !mySchool()) {
      const msg = schoolAllowed() ? "학교를 등록하면 같은 학교 친구들과 게임 기록을 겨룰 수 있어요." : "로그인하고 학교를 등록하면 같은 학교 친구들과 게임 기록을 겨룰 수 있어요.";
      put(
        note("need", opts.onNeedSchool ? msg : `${msg} 마이 탭에서 등록할 수 있어요.`),
        goBtn(schoolAllowed() ? "우리 학교 등록하기" : "로그인하고 학교 등록하기"),
      );
      return;
    }
    put(note("loading", "순위를 불러오는 중이에요"));
    const b = await fetchGameBoard(game, scope);
    if (closed || mySeq !== seq) return;
    if (!b) put(note("error", "순위를 불러오지 못했어요. 인터넷 연결을 확인해 주세요."), retryBtn());
    else renderBoard(b);
  }

  RANK_GAMES.forEach((g) => {
    const b = el("button", { text: g.title, attrs: { "data-game": g.id, type: "button" } });
    b.addEventListener("click", () => {
      if (game === g.id) return;
      haptic(HAPTIC.tap);
      game = g.id;
      void render();
    });
    games.appendChild(b);
  });
  (
    [
      ["all", "전체"],
      ["school", "우리 학교"],
    ] as const
  ).forEach(([k, label]) => {
    const b = el("button", { text: label, attrs: { "data-tab": k, role: "tab", type: "button" } });
    b.addEventListener("click", () => {
      if (scope === k) return;
      haptic(HAPTIC.tap);
      scope = k;
      void render();
    });
    tabs.appendChild(b);
  });

  host.append(scrim, sheet);
  document.addEventListener("keydown", onKey, true);
  void render();
  void sheet.offsetWidth; // 닫힌 자리에서 한 번 그린 뒤 열어야 올라오는 움직임이 보인다(rAF는 숨은 탭에서 멈춘다)
  scrim.classList.add("open");
  sheet.classList.add("open");
  x.focus({ preventScroll: true });
  return close;
}
