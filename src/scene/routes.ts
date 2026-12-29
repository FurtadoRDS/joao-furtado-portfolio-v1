import { MathUtils } from 'three';
import { PLUG_REACH } from './cable';
import type { Point } from './cable';
import type { CableClip } from './cableClip';
import type { ContactBlock } from './contactBlock';
import type { Layout, Rect } from './layout';
import type { Monitor } from './monitor';
import type { ThreadedLetter } from './title';

// Por onde o cabo passa. Os pontos saem da posição das peças, então o caminho acompanha a página.
// Existem dois desenhos: tela larga, com o cabo cruzando de um lado para o outro, e uma coluna,
// com o cabo dando a volta por fora da tela para não cobrir o texto.

export interface Timeline {
  x: number;
  bottom: number;
  clips: CableClip[];
}

export interface HeroAnchors {
  /** Espaço entre o nome e o menu, por onde o cabo desce. */
  gap: { left: number; right: number };
  first: ThreadedLetter;
  second: ThreadedLetter;
  portrait: Rect;
  screen: Monitor;
}

/** Entra pela frente da primeira letra, passa por trás das duas e sai pela frente da segunda. */
function throughTitle({ depth, cableRadius, scale }: Layout, first: ThreadedLetter, second: ThreadedLetter): Point[] {
  const front = depth.titleFront + cableRadius + 3;
  const middle = (front + depth.cable) / 2;
  const center = ({ hole }: ThreadedLetter) => (hole.top + hole.bottom) / 2;

  return [
    [first.outer.x, (first.outer.top + first.hole.top) / 2, front],
    [first.hole.x, center(first), middle],
    [first.hole.x + 2 * scale, (first.hole.bottom + first.outer.bottom) / 2, depth.cable],
    [second.hole.x, (second.outer.top + second.hole.top) / 2, depth.cable],
    [second.hole.x, center(second), middle],
    [second.hole.x, second.hole.bottom + (second.hole.top - second.outer.top) * 0.55, front],
  ];
}

/** Do alto da página, pelo título e pelo retrato, até a primeira tela. */
export function heroRoute(layout: Layout, { gap, first, second, portrait, screen }: HeroAnchors): Point[] {
  const { width, scale: s, unit, depth, cableRadius, compact } = layout;
  const front = depth.titleFront + cableRadius + 3;
  const overPortrait = depth.portraitPanel + cableRadius + 1.5;
  const entry = first.outer;
  const exitX = second.hole.x;
  const exitY = second.outer.bottom;
  const portraitRight = portrait.x + portrait.width;
  const portraitBottom = portrait.y + portrait.height;
  const intoScreen: Point[] = [
    [screen.socketX, screen.top - 170 * unit, 26],
    [screen.socketX, screen.top - 100 * unit, depth.screen],
    [screen.socketX, screen.top - PLUG_REACH * unit, depth.screen],
  ];

  if (compact) {
    const outside = width + 26;
    const door = MathUtils.clamp(entry.x - 98 * s, gap.left + 12, gap.right - 12);
    return [
      [door - 14 * s, -110, 90],
      [door - 8 * s, 6, 60],
      [door + 6 * s, 58, front + 10],
      [entry.x - 40 * s, entry.top - 26 * s, front + 8],
      [entry.x - 7 * s, entry.top - 10 * s, front + 3],
      ...throughTitle(layout, first, second),
      [exitX + 2, exitY - 1, front - 6],
      [exitX + 14 * s, exitY + 16, depth.cable + 3],
      [exitX + 54 * s, exitY + 20, depth.cable],
      [outside, exitY + 22, depth.cable],
      [outside + 26, exitY + 120, depth.cable],
      [outside + 20, portrait.y - 150, depth.cable],
      [outside - 26, portrait.y - 74, depth.cable],
      [portraitRight - 26 * s, portrait.y - 34, 26],
      [portraitRight - 40 * s, portrait.y + 26, overPortrait],
      [portraitRight - 60 * s, portrait.y + portrait.height * 0.4, overPortrait],
      [portrait.x + portrait.width * 0.6, portrait.y + portrait.height * 0.75, overPortrait],
      [portrait.x + portrait.width * 0.66, portraitBottom - 8, overPortrait],
      [portrait.x + portrait.width * 0.68, portraitBottom + 34, depth.cable + 4],
      [portrait.x + portrait.width * 0.74, portraitBottom + 90, depth.cable],
      [screen.socketX - 6, (portraitBottom + screen.top) / 2, depth.cable],
      ...intoScreen,
    ];
  }

  const left = portrait.x;
  const loopX = portraitRight - 128 * s;
  // Em telas menores o menu fica em cima da letra: o cabo desce antes dele e corre por baixo.
  const door = Math.max(Math.min(entry.x - 66 * s, gap.right - 48), gap.left + 24);
  const underMenu: Point[] = entry.x - 66 * s - door > 30 ? [[door + 40, 118, 84]] : [];
  return [
    [door - 60 * s, -190, 190],
    [door - 52 * s, -30, 118],
    [door, 66 * s, 84],
    ...underMenu,
    [entry.x - 16 * s, entry.top - 70 * s, front + 6],
    ...throughTitle(layout, first, second),
    [exitX + 3 * s, exitY - 4 * s, front - 4],
    [exitX + 20 * s, exitY + 34 * s, depth.cable + 6],
    [exitX + 78 * s, exitY + 52 * s, depth.cable],
    [left - 110 * s, portrait.y + portrait.height * 0.8, depth.cable],
    [left - 34 * s, portrait.y + portrait.height * 0.69, overPortrait - 12],
    // Entre o quadro e a foto
    [left + 14 * s, portrait.y + portrait.height * 0.655, overPortrait],
    [left + 84 * s, portrait.y + portrait.height * 0.64, overPortrait],
    [left + 180 * s, portrait.y + portrait.height * 0.76, overPortrait],
    [loopX, portraitBottom - 40 * s, overPortrait],
    // Volta completa embaixo do retrato
    [loopX + 4 * s, portraitBottom + 26 * s, overPortrait - 10],
    [loopX - 4 * s, portraitBottom + 96 * s, depth.cable],
    [loopX - 46 * s, portraitBottom + 184 * s, depth.cable],
    [loopX - 128 * s, portraitBottom + 222 * s, depth.cable],
    [loopX - 206 * s, portraitBottom + 178 * s, depth.cable],
    [loopX - 226 * s, portraitBottom + 112 * s, depth.cable],
    [loopX - 178 * s, portraitBottom + 58 * s, depth.cable + 6],
    [loopX - 104 * s, portraitBottom + 66 * s, depth.cable + 14],
    [loopX - 30 * s, portraitBottom + 138 * s, 3 * cableRadius + 4],
    [loopX + 22 * s, portraitBottom + 238 * s, depth.cable + 6],
    [screen.socketX - 8 * s, (portraitBottom + 330 * s + screen.top - 170 * s) / 2, 18],
    ...intoScreen,
  ];
}

/** De uma tela para a próxima. */
export function screenRoute(layout: Layout, from: Monitor, to: Monitor): Point[] {
  const { width, scale: s, unit, depth, compact } = layout;
  const x = to.socketX;

  if (compact) {
    const outside = width + 26;
    return [
      ...aroundRight(layout, from),
      [outside + 16, to.top - 210, depth.cable],
      [outside - 16, to.top - 116, depth.cable],
      [(outside + x) / 2, to.top - 84, depth.cable],
      [x + 26, to.top - 76, depth.cable + 4],
      [x, to.top - 52, depth.screen - 8],
      [x, to.top - PLUG_REACH * unit, depth.screen],
    ];
  }

  // As telas alternam de lado, e o caminho é espelhado quando a próxima fica à direita.
  const side = to.left < from.left ? 1 : -1;
  const edge = side === 1 ? from.left : from.right;
  const inside = (fraction: number) => edge + side * (from.right - from.left) * fraction;
  const crossing = Math.max(from.bottom + 62 * s, from.textBottom + 34);
  return [
    [inside(0.153), from.bottom - 90, depth.cable],
    [inside(0.153), from.bottom + 14, depth.cable],
    [inside(0.12), crossing, depth.cable],
    [(edge + x) / 2 + side * 40 * s, crossing + 12 * s, depth.cable],
    [x + side * 74 * s, to.top - 132 * s, depth.cable + 6],
    [x + side * 12 * s, to.top - 114 * s, 34],
    [x, to.top - 86 * s, depth.screen],
    [x, to.top - PLUG_REACH * unit, depth.screen],
  ];
}

/** Da última tela para trás do painel de portas. */
export function panelRoute(layout: Layout, from: Monitor, panel: Rect): Point[] {
  const { width, scale: s, depth, compact } = layout;
  const x = panelExit(layout, panel);

  if (compact) {
    const outside = width + 26;
    return [
      ...aroundRight(layout, from),
      [outside + 16, panel.y - 210, depth.cable],
      [outside - 14, panel.y - 56, depth.cable],
      [x + 10, panel.y - 26, depth.cable],
      [x - 10, panel.y + 60, depth.cable],
    ];
  }

  // Sai do lado de dentro da tela, para passar longe do título "Ferramentas".
  const onLeft = (from.left + from.right) / 2 < width / 2;
  const start = from.left + (from.right - from.left) * (onLeft ? 0.846 : 0.153);
  const crossing = Math.max(from.bottom + 82 * s, from.textBottom + 40);
  return [
    [start, from.bottom - 90, depth.cable],
    [start, from.bottom + 20, depth.cable],
    [start + 40 * s, crossing, depth.cable],
    [(start + x) / 2, crossing + 48 * s, depth.cable],
    [x - 44 * s, crossing + 100 * s, depth.cable],
    [x, crossing + 180 * s, depth.cable],
    [x, panel.y + 90, depth.cable],
  ];
}

/** Do painel, pela linha do tempo, até o bloco de contato. */
export function contactRoute(layout: Layout, panel: Rect, timeline: Timeline, contact: ContactBlock): Point[] {
  const { width, scale: s, unit, depth, compact } = layout;
  const x = panelExit(layout, panel);
  const bottom = panel.y + panel.height;
  const { tipX, bodyX, rect: { y: top } } = contact;
  const { x: timelineX, clips } = timeline;
  const first = clips[0]?.y ?? bottom;
  const throughClips = clips.slice(1).map(({ y }): Point => [timelineX, y, depth.cable]);

  if (compact) {
    const right = width - 26;
    // Altura em cima das portas, em proporção à grossura do cabo.
    const above = (distance: number) => top - distance * unit;
    // Vale 1 com a porta quase embaixo da descida: ali a curva precisa ser mais aberta.
    const near = 1 - MathUtils.smoothstep((right - bodyX) / unit, 90, 300);
    return [
      [x, bottom - 60, depth.cable],
      [x + 6, bottom + 26, depth.cable],
      [x + 24, bottom + 84, depth.cable],
      [x + 6, first - 78, depth.cable],
      [(x + timelineX) / 2, first - 48, depth.cable],
      [timelineX + 18, first - 40, depth.cable],
      [timelineX, first - 6, depth.cable],
      ...throughClips,
      [timelineX, timeline.bottom - 28, depth.cable],
      [timelineX + 34, timeline.bottom + 24, depth.cable],
      [width * 0.6, timeline.bottom + 48, depth.cable],
      // Desce pela direita do título e corre por cima das portas.
      [width - 34, timeline.bottom + 82, depth.cable],
      [right, above(250 + 40 * near), depth.cable],
      [MathUtils.lerp(right, bodyX, 0.3 - 0.06 * near), above(194 + 44 * near), 20],
      [MathUtils.lerp(right, bodyX, 0.86 - 0.2 * near), above(174 + 14 * near), 32],
      [tipX, above(128), depth.block + 20],
      [tipX, above(PLUG_REACH), depth.block + 12],
    ];
  }

  return [
    [x, bottom - 90, depth.cable],
    [x, bottom + 16, depth.cable],
    [x - 60 * s, bottom + 74 * s, depth.cable],
    [(x + timelineX) / 2, bottom + 100 * s, depth.cable],
    [timelineX + 90 * s, first - 88 * s, depth.cable],
    [timelineX + 8 * s, first - 34 * s, depth.cable],
    [timelineX, first + 10, depth.cable],
    ...throughClips,
    [timelineX, timeline.bottom + 10 * s, depth.cable],
    [timelineX + 60 * s, timeline.bottom + 84 * s, depth.cable],
    [MathUtils.lerp(timelineX, bodyX, 0.5), timeline.bottom + 124 * s, depth.cable],
    [bodyX - 60 * s, timeline.bottom + 150 * s, 20],
    [(bodyX + tipX) / 2, top - 150 * s, 56],
    [tipX, top - 106 * unit, depth.block + 20],
    [tipX, top - PLUG_REACH * unit, depth.block + 12],
  ];
}

/** Sai de baixo da tela e dá a volta pela direita, por fora da página. */
function aroundRight({ width, depth }: Layout, from: Monitor): Point[] {
  const screenWidth = from.right - from.left;
  return [
    [from.left + screenWidth * 0.86, from.bottom - 40, depth.cable],
    [from.left + screenWidth * 0.91, from.bottom + 16, depth.cable],
    [width + 20, from.bottom + 52, depth.cable],
    [width + 42, from.bottom + 140, depth.cable],
  ];
}

const panelExit = ({ compact }: Layout, panel: Rect) => panel.x + panel.width * (compact ? 0.8 : 0.862);
