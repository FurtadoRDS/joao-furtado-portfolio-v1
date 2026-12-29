import { MathUtils, Vector3 } from 'three';

// Na cena, 1 unidade é 1 px da página: x vai para a direita, y é negativo para baixo
// e z vem na direção de quem olha.

/** Distância da câmera até a página. Menor dá mais perspectiva. */
export const CAMERA_DISTANCE = 1350;

/** De onde vem a luz: do alto, à esquerda e na frente da página. */
export const LIGHT_DIRECTION = new Vector3(-0.5, 0.66, 1.05).normalize();

/** Altura de cada peça em relação ao fundo, com o cabo no tamanho cheio. */
const DEPTHS = {
  titleBack: 22,
  titleFront: 48,
  portraitPanel: 36,
  portrait: 74,
  screen: 44,
  block: 24,
};

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Layout {
  width: number;
  viewportHeight: number;
  pageHeight: number;
  /** Página em uma coluna só, como no celular. */
  compact: boolean;
  /** Escala das distâncias no caminho do cabo. */
  scale: number;
  cableRadius: number;
  /** Tamanho das peças presas ao cabo. Vale 1 quando ele tem 8 px de raio. */
  unit: number;
  /** Altura das peças. `cable` é a do cabo encostado no fundo. */
  depth: typeof DEPTHS & { cable: number };
}

export function measureLayout(): Layout {
  const width = document.documentElement.clientWidth;
  const compact = !window.matchMedia('(min-width: 900px)').matches;
  const scale = compact ? width / 390 : Math.min(width / 1440, 1);
  const cableRadius = compact ? MathUtils.clamp(4.6 * scale, 4.4, 7) : Math.max(8 * scale, 6);
  const unit = cableRadius / 8;
  const depthScale = Math.max(unit, 0.62);

  return {
    width,
    viewportHeight: window.innerHeight,
    pageHeight: document.body.offsetHeight,
    compact,
    scale,
    cableRadius,
    unit,
    depth: {
      titleBack: DEPTHS.titleBack * depthScale,
      titleFront: DEPTHS.titleFront * depthScale,
      portraitPanel: DEPTHS.portraitPanel * depthScale,
      portrait: DEPTHS.portrait * depthScale,
      screen: DEPTHS.screen * depthScale,
      block: DEPTHS.block * depthScale,
      cable: cableRadius + 0.6,
    },
  };
}

/** Elemento da página que a cena acompanha, marcado com data-scene. */
export function sceneElement(name: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-scene="${name}"]`);
  if (!element) throw new Error(`Falta o elemento data-scene="${name}" na página`);
  return element;
}

export function pageRect(element: Element): Rect {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left, y: top + window.scrollY, width, height };
}

/** Quanto encolher uma peça na altura z para ela aparecer no tamanho que tem na página. */
export const depthRatio = (z: number) => (CAMERA_DISTANCE - z) / CAMERA_DISTANCE;

/** Onde desenhar, na altura z, uma peça que precisa aparecer em cima de rect. */
export function raisedRect(layout: Layout, rect: Rect, z: number): Rect {
  const ratio = depthRatio(z);
  const centerX = layout.width / 2;
  // No topo a câmera ainda não desceu. Dali para baixo, vale quando a peça está no meio da tela.
  const atTop = rect.y < layout.viewportHeight * 0.8;
  const centerY = atTop ? layout.viewportHeight / 2 : rect.y + rect.height / 2;

  return {
    x: centerX + (rect.x - centerX) * ratio,
    y: centerY + (rect.y - centerY) * ratio,
    width: rect.width * ratio,
    height: rect.height * ratio,
  };
}
