// SVG 아이콘 — 이모지 금지 규칙에 따라 모든 픽토그램은 여기서 나온다.
// 전부 24x24 viewBox, currentColor 기반. stroke 아이콘이 기본, fill 아이콘은 fill:true.

interface IconDef { v: string; sw?: number; fill?: boolean; }

const ICONS: Record<string, IconDef> = {
  check: { v: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', sw: 3.2 },
  checkThick: { v: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', sw: 3.6 },
  x: { v: '<path d="M6 6l12 12M18 6L6 18"/>', sw: 2.4 },
  xThick: { v: '<path d="M7 7l10 10M17 7L7 17"/>', sw: 3.2 },
  lock: { v: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', sw: 2.1 },
  crown: { v: '<path d="M4.5 18.5L3 8l5 3.8L12 5l4 6.8L21 8l-1.5 10.5z"/><path d="M4.5 21h15" stroke-width="2.4"/>', fill: true },
  user: { v: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', sw: 2.1 },
  home: { v: '<path d="M3.5 11.2L12 4l8.5 7.2"/><path d="M5.5 10v10h13V10M9.5 20v-6h5v6"/>', sw: 2.1 },
  pencil: { v: '<path d="M16.2 4.6l3.2 3.2L7.9 19.3l-4.2.7.8-4.1z"/>', sw: 2.1 },
  grid: { v: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>', sw: 2 },
  ruler: { v: '<rect x="3" y="8.5" width="18" height="7" rx="2"/><path d="M7.5 8.5v3M12 8.5v3M16.5 8.5v3"/>', sw: 1.9 },
  drop: { v: '<path d="M12 3.5C15 8 18 11.2 18 14.6a6 6 0 0 1-12 0C6 11.2 9 8 12 3.5z"/>', sw: 2 },
  cloud: { v: '<path d="M7 18a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.7-1.1A4.3 4.3 0 0 1 16.8 18z"/>', sw: 2 },
  play: { v: '<path d="M8 5.5v13l11-6.5z"/>', fill: true },
  pause: { v: '<rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/>', fill: true },
  // 영상 10초 뒤로·앞으로: 위에서 시작해 돌아가는 화살표 안에 "10"
  skipBack: { v: '<path d="M12 5.2A7.8 7.8 0 1 1 5.25 9.1"/><path d="M14.6 2.6L12 5.2l2.6 2.6"/><text x="12" y="15.7" text-anchor="middle" font-size="7.4" font-weight="800" letter-spacing="-.2" fill="currentColor" stroke="none">10</text>', sw: 2 },
  skipFwd: { v: '<path d="M12 5.2A7.8 7.8 0 1 0 18.75 9.1"/><path d="M9.4 2.6L12 5.2 9.4 7.8"/><text x="12" y="15.7" text-anchor="middle" font-size="7.4" font-weight="800" letter-spacing="-.2" fill="currentColor" stroke="none">10</text>', sw: 2 },
  chevron: { v: '<path d="M9.5 6l6 6-6 6"/>', sw: 2.4 },
  back: { v: '<path d="M15 6l-6 6 6 6"/>', sw: 2.2 },
  chevronDown: { v: '<path d="M6 9.5l6 6 6-6"/>', sw: 2.4 },
  // 불꽃 — 또렷한 실루엣 + 밝은 심지 구멍(evenodd). 스트릭 칩이 15px로 쓰므로 소용돌이형 금지(사용자 확정 2026-07-16).
  flame: { v: '<path fill-rule="evenodd" d="M12 1.8c1.1 3.2 3.1 5.1 4.7 7.1 1.5 1.9 2.3 3.7 2.3 5.7 0 4-3.1 7.2-7 7.2s-7-3.2-7-7.2c0-2 .8-3.8 2.3-5.7C8.9 6.9 10.9 5 12 1.8z M12 11c.7 1.5 1.9 2.4 1.9 4 0 1.4-.85 2.4-1.9 2.4s-1.9-1-1.9-2.4c0-1.6 1.2-2.5 1.9-4z"/>', fill: true },
  thermo: { v: '<path d="M10 4.5a2 2 0 0 1 4 0v8.6a4.6 4.6 0 1 1-4 0z"/><path d="M12 10.5v6.5"/><circle cx="12" cy="17" r="1.2"/>', sw: 2 },
  expand: { v: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><path d="M4 4l5.5 5.5M20 4l-5.5 5.5M4 20l5.5-5.5M20 20l-5.5-5.5"/>', sw: 2 },
  monitor: { v: '<rect x="3" y="4.5" width="18" height="13" rx="2.5"/><path d="M9 20.5h6M12 17.5v3"/>', sw: 2 },
  clock: { v: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', sw: 2 },
  star: { v: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8-4.3-4.1 5.9-.9z"/>', fill: true },
  sparkle: { v: '<path d="M12 2l1.7 6.1L20 10l-6.3 1.9L12 18l-1.7-6.1L4 10l6.3-1.9z"/>', fill: true },
  bolt: { v: '<path d="M13 2L5 13h5l-1 9 8-11h-5z"/>', fill: true },
  // 스텝(발자국) — 홈 지도 밑창 노드·트레일 도장(soleMap #bsfp)과 같은 장화 밑창 실루엣(앞창+뒤꿈치).
  // '스텝' 수치 표시 전용(홈 칩·시험 신기록). 발끝 위 + 살짝 기울여 방금 찍은 도장 느낌.
  // 발자국 2개 지그재그(왼발 미러 + 좌우 스플레이) — 트레일 도장(#bsfp)의 아이콘판(사용자 확정 2026-07-16: 한 짝 금지).
  footstep: { v: '<g transform="translate(7.6 16.4) rotate(-8) scale(-1.3,1.3)"><path d="M0,-5.6 C1.8,-5.6 3.2,-4.4 3.2,-2.6 C3.2,-0.8 2.5,0.8 1.7,1.4 C1.2,1.8 -1.2,1.8 -1.7,1.4 C-2.5,0.8 -3.2,-0.8 -3.2,-2.6 C-3.2,-4.4 -1.8,-5.6 0,-5.6 Z"/><rect x="-2" y="2.9" width="4" height="2.7" rx="1.35"/></g><g transform="translate(16.4 7.6) rotate(8) scale(1.3)"><path d="M0,-5.6 C1.8,-5.6 3.2,-4.4 3.2,-2.6 C3.2,-0.8 2.5,0.8 1.7,1.4 C1.2,1.8 -1.2,1.8 -1.7,1.4 C-2.5,0.8 -3.2,-0.8 -3.2,-2.6 C-3.2,-4.4 -1.8,-5.6 0,-5.6 Z"/><rect x="-2" y="2.9" width="4" height="2.7" rx="1.35"/></g>', fill: true },
  target: { v: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>', sw: 2 },
  bulb: { v: '<path d="M9.5 18h5"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 1 4 10.5c-.7.7-1 1.5-1 2.5H9c0-1-.3-1.8-1-2.5A6 6 0 0 1 12 3z"/>', sw: 2 },
  camera: { v: '<rect x="3" y="6.5" width="18" height="13.5" rx="2.5"/><path d="M8.5 6.5L10 4h4l1.5 2.5"/><circle cx="12" cy="13" r="3.6"/>', sw: 2 },
  flask: { v: '<path d="M9 3h6"/><path d="M10 3v6.5l-4.6 8A2 2 0 0 0 7.2 20.5h9.6a2 2 0 0 0 1.8-3l-4.6-8V3"/><path d="M7.5 15h9"/>', sw: 2 },
  school: { v: '<path d="M3 10.5 12 5l9 5.5"/><path d="M5 9.6V20h14V9.6"/><path d="M10 20v-5h4v5"/><path d="M12 5V2.5h3"/>', sw: 2 },
  book: { v: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 1 7.5 18H19v3H7.5"/>', sw: 2 },
  trophy: { v: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5v1a3 3 0 0 0 3 3M16 6h2.5v1a3 3 0 0 1-3 3"/><path d="M10.5 13.5h3V17h-3z"/><path d="M8 20h8M9 20l.5-3M15 20l-.5-3"/>', sw: 2 },
  leaf: { v: '<path d="M4 20c0-9 7-15 16-15 0 9-6 16-16 15z"/><path d="M9 15c2.5-2.5 5.5-4 9-5"/>', sw: 2 },
  tree: { v: '<path d="M12 3l6 8h-3.5l3 5H7.5l3-5H6z"/><path d="M12 16v5"/>', sw: 2 },
  microscope: { v: '<path d="M6 21h11"/><path d="M9 21v-3"/><path d="M8 18a6 6 0 0 0 9-5"/><path d="M11.5 4.5l3 3-3.2 3.2-3-3z"/><path d="M12.8 8.8l1.8 1.8"/><path d="M9 18h3"/>', sw: 2 },
  cell: { v: '<circle cx="12" cy="12" r="9"/><circle cx="13" cy="11" r="3.2"/><circle cx="7.5" cy="14" r="1.1"/><circle cx="16" cy="16" r="1"/>', sw: 2 },
  dna: { v: '<path d="M8 3c0 5 8 6 8 9s-8 4-8 9"/><path d="M16 3c0 5-8 6-8 9s8 4 8 9"/><path d="M9 6h6M8.5 9h7M8.5 15h7M9 18h6"/>', sw: 2 },
  mushroom: { v: '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M10 11v6a2 2 0 0 0 4 0v-6"/>', sw: 2 },
  paw: { v: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="7" r="1.9"/><circle cx="17" cy="9" r="1.8"/><path d="M12 12c-3 0-5 2-5 4.5S9 20 12 20s5-1 5-3.5S15 12 12 12z"/>', fill: true },
  globe: { v: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>', sw: 1.8 },
  recycle: { v: '<path d="M7 8l-3 5 3 1.5"/><path d="M12 4l3 5-3 1.5"/><path d="M17 11l2.5 4a2 2 0 0 1-1.7 3H13"/><path d="M9 18H6a2 2 0 0 1-1.7-3"/><path d="M15 5l-3-2-2.5 2.5"/>', sw: 1.9 },
  swap: { v: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>', sw: 2.2 },
  undo: { v: '<path d="M8.5 13.5L4 9l4.5-4.5"/><path d="M4 9h10.2a5.3 5.3 0 0 1 0 10.6H10.5"/>', sw: 2.2 },
  plus: { v: '<path d="M12 6v12M6 12h12"/>', sw: 2.4 },
  route: { v: '<circle cx="6.5" cy="18.5" r="2.2"/><circle cx="17.5" cy="5.5" r="2.2"/><path d="M8.7 18.5H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h5.3"/>', sw: 2 },
  compass: { v: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', sw: 2 },
  layers: { v: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', sw: 2 },
  chat: { v: '<path d="M20 11.5c0 3.6-3.6 6.5-8 6.5-.9 0-1.8-.1-2.6-.3L5 19.5l1-3.4C4.8 14.9 4 13.3 4 11.5 4 7.9 7.6 5 12 5s8 2.9 8 6.5z"/>', sw: 2 },
  link: { v: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', sw: 2 },
  share: { v: '<path d="M12 15V4"/><path d="M8 7.5l4-4 4 4"/><path d="M7.5 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1.5"/>', sw: 2 },
  heart: { v: '<path d="M12 20S4 14.5 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 14.5 12 20 12 20z"/>', fill: true },
  handSparkle: { v: '<path d="M12 3l1.3 3.2L16.5 7l-3.2 1.3L12 11l-1.3-2.7L7.5 7l3.2-.8z"/><path d="M6 21v-6a2 2 0 0 1 4 0M10 15a2 2 0 0 1 4 0v6"/>', sw: 2 },
  // ── 중2 III 빛과 파동 ──
  reflect: { v: '<path d="M3 19h18"/><path d="M4.5 4.5L12 18.6 19.5 6"/><path d="M19.5 10.5V6h-4.4"/>', sw: 2.1 },
  prism: { v: '<path d="M12 4L21 19.5H3z"/><path d="M1.5 9.5l6.5 3M15.5 13.5l7 4.5"/>', sw: 2 },
  eye: { v: '<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="3.1"/>', sw: 2 },
  mirror: { v: '<ellipse cx="12" cy="9" rx="5.5" ry="7"/><path d="M12 16v4.5M8.5 20.5h7"/><path d="M9.8 5.8Q8.4 7.6 8.8 10"/>', sw: 2 },
  lens: { v: '<path d="M12 3.2c3.1 2.4 4.7 5.3 4.7 8.8s-1.6 6.4-4.7 8.8c-3.1-2.4-4.7-5.3-4.7-8.8S8.9 5.6 12 3.2z"/><path d="M2 12h3.4M18.6 12H22"/>', sw: 2 },
  rgb: { v: '<circle cx="12" cy="8.6" r="4.9"/><circle cx="8.6" cy="14.6" r="4.9"/><circle cx="15.4" cy="14.6" r="4.9"/>', sw: 1.9 },
  wave: { v: '<path d="M2 12c1.6-4.8 3.4-7.2 5-7.2S10.4 9 12 12s3.4 7.2 5 7.2 3.4-2.4 5-7.2"/>', sw: 2.1 },
  note: { v: '<path d="M9.2 17.5V5.2l10-2v11.5"/><ellipse cx="6.6" cy="17.6" rx="2.7" ry="2.2"/><ellipse cx="16.6" cy="14.8" rx="2.7" ry="2.2"/>', sw: 2 },
  // ── 중2 IV 물질의 구성 ──
  atom: { v: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-60 12 12)"/>', sw: 1.7 },
  ptable: { v: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.2h17M3.5 14.9h17M9.2 3.5v17M14.9 3.5v17"/>', sw: 1.8 },
  molecule: { v: '<circle cx="7.5" cy="15.5" r="3.4"/><circle cx="16.5" cy="15.5" r="3.4"/><circle cx="12" cy="7.2" r="3.8"/><path d="M9.6 10.3l-1 2.1M14.4 10.3l1 2.1"/>', sw: 1.9 },
  ionArrow: { v: '<circle cx="9" cy="13" r="6.2"/><path d="M9 10.4v5.2M6.4 13h5.2"/><path d="M16 4.5h4.5M18.25 2.25v4.5"/>', sw: 1.9 },
  // ── 수학 ──
  mathop: { v: '<path d="M4.5 7.5h6.5M7.75 4.25v6.5M13.5 4.5l5.5 5.5M19 4.5L13.5 10"/><path d="M4.5 16.5h6.5M13.5 16.5h5.5M16.25 13.5v.01M16.25 19.5v.01"/>', sw: 2.1 },
  dice: { v: '<rect x="4" y="4" width="16" height="16" rx="4.2"/><circle cx="8.7" cy="8.7" r="1.45" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.45" fill="currentColor" stroke="none"/><circle cx="15.3" cy="15.3" r="1.45" fill="currentColor" stroke="none"/>', sw: 2 },
  coin: { v: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v7.6M9.4 10.1h5.2M9.4 13.9h5.2"/>', sw: 1.9 },
  divide: { v: '<path d="M5 12h14"/><circle cx="12" cy="6.6" r="1.5"/><circle cx="12" cy="17.4" r="1.5"/>', sw: 2.3 },
  scale: { v: '<path d="M12 4v15M8 19h8M12 6l-6 2.5M12 6l6 2.5"/><path d="M3.5 13a2.6 2.6 0 0 0 5 0L6 8.5z"/><path d="M15.5 13a2.6 2.6 0 0 0 5 0L18 8.5z"/>', sw: 1.9 },
};

export function icon(
  name: string,
  size = 24,
  opts: { sw?: number; cls?: string; style?: string } = {},
): string {
  const def = ICONS[name];
  if (!def) return "";
  const stroke = def.fill
    ? `fill="currentColor" stroke="none"`
    : `fill="none" stroke="currentColor" stroke-width="${opts.sw ?? def.sw ?? 2}" stroke-linecap="round" stroke-linejoin="round"`;
  const cls = opts.cls ? ` class="${opts.cls}"` : "";
  const style = opts.style ? ` style="${opts.style}"` : "";
  return `<svg${cls}${style} width="${size}" height="${size}" viewBox="0 0 24 24" ${stroke}>${def.v}</svg>`;
}

/** 도전 탭 게임 제목용 컬러 아이콘. 작은 크기에서도 소재가 바로 읽히도록 전용 실루엣을 쓴다. */
export type GameIconName = "sun" | "footsteps" | "laser" | "neonStar";

const GAME_ICONS: Record<GameIconName, string> = {
  sun: `
    <g class="gi-sun-rays" fill="none" stroke-linecap="round">
      <path d="M12 1.7V4M12 20v2.3M1.7 12H4M20 12h2.3M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M19.3 4.7l-1.6 1.6M6.3 17.7l-1.6 1.6"/>
    </g>
    <circle class="gi-sun-core" cx="12" cy="12" r="5.3"/>
    <circle class="gi-sun-shine" cx="10.2" cy="10.1" r="1.35"/>
  `,
  footsteps: `
    <g class="gi-step-one" transform="translate(7.6 16.4) rotate(-8) scale(-1.3,1.3)">
      <path d="M0-5.6c1.8 0 3.2 1.2 3.2 3s-.7 3.4-1.5 4C1.2 1.8-1.2 1.8-1.7 1.4c-.8-.6-1.5-2.2-1.5-4s1.4-3 3.2-3Z"/><rect x="-2" y="2.9" width="4" height="2.7" rx="1.35"/>
    </g>
    <g class="gi-step-two" transform="translate(16.4 7.6) rotate(8) scale(1.3)">
      <path d="M0-5.6c1.8 0 3.2 1.2 3.2 3s-.7 3.4-1.5 4C1.2 1.8-1.2 1.8-1.7 1.4c-.8-.6-1.5-2.2-1.5-4s1.4-3 3.2-3Z"/><rect x="-2" y="2.9" width="4" height="2.7" rx="1.35"/>
    </g>
  `,
  laser: `
    <path class="gi-laser-beam gi-laser-beam-a" d="M13.2 11.8 21.5 6.5"/>
    <path class="gi-laser-beam gi-laser-beam-b" d="M13.4 12h8.8"/>
    <path class="gi-laser-beam gi-laser-beam-c" d="m13.2 12.2 8.3 5.3"/>
    <path class="gi-laser-body" d="M3.1 8.5h7.2l3.4 3.5-3.4 3.5H3.1Z"/>
    <path class="gi-laser-grip" d="M6.1 15.5 5 20.7h4.2l1.1-5.2Z"/>
    <circle class="gi-laser-lens" cx="13" cy="12" r="1.7"/>
  `,
  neonStar: `
    <defs>
      <linearGradient id="game-neon-star-gradient" x1="3" y1="4" x2="21" y2="20" gradientUnits="userSpaceOnUse">
        <stop class="gi-neon-start" offset="0"/><stop class="gi-neon-mid" offset=".52"/><stop class="gi-neon-end" offset="1"/>
      </linearGradient>
    </defs>
    <path class="gi-neon-glow" d="m12 2.8 2.8 5.7 6.3.9-4.55 4.44 1.08 6.28L12 17.15 6.37 20.1l1.08-6.28L2.9 9.38l6.3-.88Z"/>
    <path class="gi-neon-line" d="m12 2.8 2.8 5.7 6.3.9-4.55 4.44 1.08 6.28L12 17.15 6.37 20.1l1.08-6.28L2.9 9.38l6.3-.88Z"/>
  `,
};

export function gameIcon(name: GameIconName, size = 22): string {
  return `<svg class="game-title-art game-title-art-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${GAME_ICONS[name]}</svg>`;
}
