import { MathUtils, SRGBColorSpace, TextureLoader, Vector2 } from 'three';
import { profile, projects } from '../content/profile';
import { createStep, easeInOut } from './animation';
import type { Step } from './animation';
import { buildParts, disposeParts } from './build';
import type { Assets, CableRun, Parts } from './build';
import { measureLayout, sceneElement } from './layout';
import type { Layout } from './layout';
import { setLed } from './parts';
import { Stage } from './stage';

export interface SceneControls {
  setUsedPorts(used: boolean[]): void;
  dispose(): void;
}

const INTRO_SECONDS = 2.3;

/**
 * Cena 3D do cabo de rede. A página continua sendo HTML: a cena lê a posição dos elementos marcados
 * com data-scene e desenha por cima só o que tem volume.
 */
export async function createScene(canvas: HTMLCanvasElement, initialPorts: boolean[]): Promise<SceneControls> {
  const assets = await loadAssets();
  const stage = new Stage(canvas);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const contact = sceneElement('contact');

  let usedPorts = initialPorts;
  let layout = measureLayout();
  let parts = mount(null);
  let redraw = true;
  let scroll = window.scrollY;
  let intro = scroll > 40 ? 1 : 0;
  let clock = 0;
  let portsChangedAt = 0;
  let atContact = false;
  const pointer = new Vector2();
  const pointerTarget = new Vector2();

  function mount(previous: Parts | null) {
    stage.resize(layout);
    const next = buildParts(layout, assets, usedPorts, previous);
    if (previous) {
      stage.scene.remove(previous.root);
      disposeParts(previous);
    }
    stage.scene.add(next.root);
    return next;
  }

  function draw() {
    for (const monitor of parts.monitors) monitor.tilt(pointer);
    stage.render(layout, scroll, pointer, (camera) => parts.portrait.clipFrom(camera));
  }

  /** Avança as animações. Devolve false quando nada mudou e não é preciso desenhar de novo. */
  function update(seconds: number) {
    const step = createStep(seconds, reducedMotion.matches);
    let changed = redraw;
    redraw = false;
    clock += seconds;

    const nextScroll = Math.max(0, window.scrollY);
    if (nextScroll !== scroll) {
      scroll = nextScroll;
      changed = true;
    }
    for (const axis of ['x', 'y'] as const) {
      const next = step.approach(pointer[axis], step.still ? 0 : pointerTarget[axis], 6);
      if (next === pointer[axis]) continue;
      pointer[axis] = next;
      changed = true;
    }

    if (growCables(step)) changed = true;
    parts.monitors.forEach((monitor, index) => {
      if (monitor.update(isConnected(parts.runs[index]!), step)) changed = true;
    });
    const contactRun = parts.runs.at(-1)!;
    setLed(parts.contactLed, isConnected(contactRun));
    for (const clip of parts.clips) {
      const arrived = contactRun.cable.shown > 10 && contactRun.cable.tipY > clip.y + 6;
      if (clip.update(arrived, step)) changed = true;
    }
    if (parts.panel.update(usedPorts, clock - portsChangedAt, step)) changed = true;
    return changed;
  }

  /** O primeiro cabo se desenha sozinho ao abrir a página. Os outros crescem com a rolagem. */
  function growCables(step: Step) {
    let changed = false;
    intro = step.still ? 1 : Math.min(1, intro + step.seconds / INTRO_SECONDS);

    parts.runs.forEach(({ cable, start, from, to, slack }, index) => {
      const isFirst = index === 0;
      const isLast = index === parts.runs.length - 1;
      const progress = step.still ? 1 : MathUtils.clamp((scroll - from) / (to - from), 0, 1);

      let shown: number;
      if (isFirst && intro < 1 && scroll <= 4) {
        shown = start * easeInOut(intro);
      } else {
        const end = isLast && !atContact ? cable.length - slack : cable.length;
        const target = isFirst ? MathUtils.lerp(start, end, progress) : end * progress;
        shown = step.approach(cable.shown, target, isLast && progress === 1 ? 14 : 9);
      }
      if (shown === cable.shown) return;
      cable.shown = shown;
      cable.update();
      changed = true;
    });
    return changed;
  }

  // Laço de desenho
  let frame = 0;
  let before = performance.now();
  let slowFrames = 0;
  function tick(now: number) {
    const elapsed = now - before;
    before = now;
    if (update(MathUtils.clamp(elapsed / 1000, 0, 0.05))) {
      // Se muitos quadros demoram, a resolução cai um pouco para o movimento continuar liso.
      slowFrames = elapsed > 30 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 24 && stage.lowerQuality()) {
        slowFrames = 0;
        stage.resize(layout);
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  // Quando a página muda de tamanho, a cena é remontada na posição nova.
  let rebuildTimer = 0;
  const checkLayout = () => {
    window.clearTimeout(rebuildTimer);
    rebuildTimer = window.setTimeout(() => {
      const next = measureLayout();
      if (!hasChanged(layout, next)) return;
      layout = next;
      parts = mount(parts);
      redraw = true;
    }, 160);
  };
  const pageObserver = new ResizeObserver(checkLayout);
  pageObserver.observe(document.body);

  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener('resize', checkLayout, { signal });
  window.addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType !== 'mouse') return;
    pointerTarget.set((clientX / layout.width - 0.5) * 2, (clientY / layout.viewportHeight - 0.5) * 2);
  }, { signal, passive: true });
  for (const [event, inside] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]] as const) {
    contact.addEventListener(event, () => { atContact = inside; }, { signal });
  }
  // Sem a placa de vídeo, a página volta para a versão simples.
  canvas.addEventListener('webglcontextlost', dispose, { signal });

  function dispose() {
    document.documentElement.classList.remove('has-scene');
    listeners.abort();
    pageObserver.disconnect();
    window.clearTimeout(rebuildTimer);
    cancelAnimationFrame(frame);
    disposeParts(parts);
    stage.dispose();
  }

  update(0);
  await stage.compile();
  draw();
  document.documentElement.classList.add('has-scene');
  frame = requestAnimationFrame(tick);

  return {
    setUsedPorts(used) {
      usedPorts = used;
      portsChangedAt = clock;
    },
    dispose,
  };
}

async function loadAssets(): Promise<Assets> {
  const loader = new TextureLoader();
  const load = async (url: string) => {
    const texture = await loader.loadAsync(url);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  };
  const [photo, screenshots] = await Promise.all([
    load(profile.portrait),
    Promise.all(projects.map(({ screenshot }) => load(screenshot))),
    // As letras em 3D ficam em cima das da página, então a fonte precisa ter chegado.
    document.fonts.load('650 80px "Mona Sans Variable"'),
  ]);
  return { photo, screenshots };
}

/** No celular, a barra do navegador some e volta com a rolagem: essa diferença de altura não conta. */
function hasChanged(current: Layout, next: Layout) {
  return next.width !== current.width
    || next.pageHeight !== current.pageHeight
    || Math.abs(next.viewportHeight - current.viewportHeight) > 130;
}

/** O conector já encaixou: falta menos de 1,2 px de cabo. */
const isConnected = ({ cable }: CableRun) => cable.length - cable.shown < 1.2;
