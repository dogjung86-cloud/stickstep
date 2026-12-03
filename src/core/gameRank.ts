// 게임 점수 랭킹 자료 창구(2026-12-03 사용자 지시): 게임마다 최고 기록으로 겨루는 순위. "전체"와 "우리 학교" 두 범위.
// 서버는 표를 직접 읽게 하지 않고 함수 하나(game_rank_board)가 집계만 돌려준다(supabase/migrations/2026-12-03-game-rank.sql).
// 남에게 보이는 것은 닉네임과 그 게임의 최고 기록뿐이다. 순위에는 로그인해 기록이 서버에 올라간 사람만 나온다.
// 점수는 기기가 보고하는 값이라 조작할 수 있다. 서버가 게임마다 상한(아래 GAMES의 cap과 같은 값)을 넘는 기록을 순위에서 뺀다.
// 스텁 문법은 core/schoolRank.ts와 같다: DEV 기본은 고정 자료, sessionStorage "ss.schoolreal"="1"이면 실호출,
// "ss.schoolstub"="fail"이면 실패 화면.
import { currentUser, getSupabase, isAuthConfigured } from "./auth";
import { RANK_DEFAULT_NAME, nickBlocked } from "./nickFilter";
import { bestScore, getState } from "./store";

export type GameRankScope = "all" | "school";

/** 순위를 매기는 게임들. id는 store.minigame의 열쇠(각 게임의 *_ID)와 같고, cap은 서버 함수의 상한과 같다. */
export const RANK_GAMES = [
  { id: "cosmo", title: "태양 만들기", unit: "점", cap: 2000000 },
  { id: "steprush", title: "스텝 러시", unit: "계단", cap: 100000 },
  { id: "lasermaze", title: "레이저 미로", unit: "판", cap: 5000 },
  { id: "onestroke", title: "네온 한붓그리기", unit: "판", cap: 5000 },
] as const;
export type RankGameId = (typeof RANK_GAMES)[number]["id"];

export interface GameRankRow {
  name: string;
  score: number;
  rank: number;
  me: boolean;
}
export interface GameBoard {
  /** 우리 학교 범위일 때의 학교 이름 */
  school: string | null;
  /** 순위에 오른 사람 수 */
  players: number;
  top: GameRankRow[];
  me: { name: string; score: number; hidden: boolean; rank: number | null } | null;
}

const env = import.meta.env;
const useStub = (): boolean => env.DEV && sessionStorage.getItem("ss.schoolreal") !== "1";
const stubFail = (): boolean => sessionStorage.getItem("ss.schoolstub") === "fail";
const wait = (ms: number): Promise<void> => new Promise((r) => window.setTimeout(r, ms));
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);
const str = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max) : "");

const STUB_NAMES = ["별똥별", "과학왕", RANK_DEFAULT_NAME, "초록장화", "새벽공부", RANK_DEFAULT_NAME, "물리천재", "한걸음", "두걸음", "세걸음", "네걸음", "궤도이탈"];
const STUB_TOP: Record<RankGameId, number> = { cosmo: 4200, steprush: 310, lasermaze: 42, onestroke: 37 };

/** 그 게임의 순위. 우리 학교 범위는 로그인과 학교 등록이 돼 있어야 한다. 실패하면 null. */
export async function fetchGameBoard(game: RankGameId, scope: GameRankScope): Promise<GameBoard | null> {
  if (useStub()) {
    await wait(120);
    const st = getState();
    if (stubFail() || (scope === "school" && !st.school)) return null;
    const hidden = sessionStorage.getItem("ss.rankhidden") === "1";
    const nick = st.nickname && !nickBlocked(st.nickname) ? st.nickname : RANK_DEFAULT_NAME;
    const mine = bestScore(game);
    const n = scope === "school" ? 6 : STUB_NAMES.length;
    const others = STUB_NAMES.slice(0, n).map((name, i) => ({ name, score: Math.max(1, Math.round(STUB_TOP[game] * (1 - i * 0.075))), me: false }));
    const all = mine > 0 && !hidden ? [...others, { name: nick, score: mine, me: true }] : others;
    all.sort((a, b) => b.score - a.score);
    const ranked = all.map((r, i) => ({ ...r, rank: i + 1 }));
    return {
      school: scope === "school" ? (st.school?.name ?? null) : null,
      players: ranked.length,
      top: ranked.slice(0, 20),
      me: mine > 0 ? { name: nick, score: mine, hidden, rank: ranked.find((r) => r.me)?.rank ?? null } : null,
    };
  }
  if (!isAuthConfigured()) return null;
  if (scope === "school" && !currentUser()) return null;
  try {
    const c = await getSupabase();
    const { data, error } = await c.rpc("game_rank_board", { p_game: game, p_scope: scope });
    if (error || !data || typeof data !== "object") return null;
    const o = data as { school?: unknown; players?: unknown; top?: unknown; me?: unknown };
    const top = (Array.isArray(o.top) ? o.top : [])
      .map((v): GameRankRow | null => {
        if (!v || typeof v !== "object") return null;
        const r = v as Record<string, unknown>;
        return { name: str(r.name, 12) || RANK_DEFAULT_NAME, score: num(r.score), rank: num(r.rank), me: r.me === true };
      })
      .filter((r): r is GameRankRow => !!r);
    const m = o.me && typeof o.me === "object" ? (o.me as Record<string, unknown>) : null;
    return {
      school: str(o.school, 40) || null,
      players: num(o.players),
      top,
      me: m ? { name: str(m.name, 12) || RANK_DEFAULT_NAME, score: num(m.score), hidden: m.hidden === true, rank: m.rank == null ? null : num(m.rank) } : null,
    };
  } catch {
    return null;
  }
}
