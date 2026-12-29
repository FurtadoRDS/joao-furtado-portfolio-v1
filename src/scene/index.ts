import { ImageBitmapLoader, MathUtils, Mesh, PlaneGeometry, SRGBColorSpace, Texture, Vector2 } from 'three';
import { profile, projects } from '../content/profile';
import { createStep, easeInOut } from './animation';
import type { Step } from './animation';
import { buildParts, disposeParts } from './build';
import type { CableRun, Parts } from './build';
import { measureLayout } from './layout';
import type { Layout } from './layout';
import { materials } from './materials';
import { Stage } from './stage';

export interface SceneState {
  /** Ferramentas usadas no projeto escolhido, uma posição por porta do painel. */
  usedPorts: boolean[];
  /** Porta escolhida no contato, ou null enquanto a ponta do cabo está solta. */
  contactPort: number | null;
  /** Quantas mensagens já saíram pelo formulário. */
  messagesSent: number;
}

export interface SceneControls {
  update(state: SceneState): void;
  dispose(): void;
}

const INTRO_SECONDS = 2.3;

/**
 * Cena 3D do cabo de rede. A página continua sendo HTML: a cena lê a posição dos elementos marcados
 * com data-scene e desenha por cima só o que tem volume.
 */
export async function createScene(context: WebGL2RenderingContext, initial: SceneState): Promise<SceneControls> {
  const stage = new Stage(context);
  // O material do cabo e das letras é o que mais demora. A placa de vídeo já começa por ele, enquanto o resto chega.
  void stage.compile(new Mesh(new PlaneGeometry(), materials.cable));

  // As letras em 3D ficam em cima das da página, então a fonte precisa ter chegado.
  await document.fonts.load('650 80px "Mona Sans Variable"');

  const photo = createTexture();
  const photoReady = loadImage(photo, profile.portrait);
  const screenshots = projects.map(() => createTexture());
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let { usedPorts, contactPort, messagesSent } = initial;
  let layout = measureLayout();
  let parts = mount(null);
  let redraw = true;
  let scroll = window.scrollY;
  let intro = scroll > 40 ? 1 : 0;
  let clock = 0;
  let portsChangedAt = 0;
  const pointer = new Vector2();
  const pointerTarget = new Vector2();

  function mount(previous: Parts | null) {
    stage.resize(layout);
    const next = buildParts(layout, { photo, screenshots }, usedPorts, contactPort, previous);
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

    if (moveContactTip(step)) changed = true;
    if (growCables(step)) changed = true;
    parts.monitors.forEach((monitor, index) => {
      if (monitor.update(isConnected(parts.runs[index]!), step)) changed = true;
    });
    const contactRun = parts.runs.at(-1)!;
    parts.contact.light(isConnected(contactRun) ? contactPort : null);
    if (parts.message.update(contactRun.cable, step)) changed = true;
    for (const clip of parts.clips) {
      const arrived = contactRun.cable.shown > 10 && contactRun.cable.tipY > clip.y + 6;
      if (clip.update(arrived, step)) changed = true;
    }
    if (parts.panel.update(usedPorts, clock - portsChangedAt, step)) changed = true;
    return changed;
  }

  /** Quando a porta escolhida no contato muda, a ponta do cabo solta, anda e encaixa na outra. */
  function moveContactTip(step: Step) {
    const { cable, slack } = parts.runs.at(-1)!;
    const left = cable.length - cable.shown;
    if (!step.still && left < slack * 0.6) return false;
    if (!parts.contact.moveTip(contactPort, step)) return false;
    parts.routeContact();
    cable.shown = cable.length - left;
    cable.update();
    return true;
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
        const end = isLast && !parts.contact.isAt(contactPort) ? cable.length - slack : cable.length;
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
  // Sem a placa de vídeo, a página volta para a versão simples.
  stage.canvas.addEventListener('webglcontextlost', dispose, { signal });

  function dispose() {
    document.documentElement.classList.remove('has-scene');
    listeners.abort();
    pageObserver.disconnect();
    window.clearTimeout(rebuildTimer);
    cancelAnimationFrame(frame);
    disposeParts(parts);
    stage.dispose();
  }

  // A cena aparece assim que o topo da página fica pronto.
  update(0);
  await Promise.all([stage.compile(parts.top), photoReady]);
  draw();
  document.documentElement.classList.add('has-scene');

  // O cabo entra quando o conector dele também está pronto, e o resto termina enquanto ele anda.
  await stage.compile(parts.runs[0]!.cable.group);
  frame = requestAnimationFrame(tick);
  void stage.compile(parts.root);
  projects.forEach(({ screenshot }, index) => {
    loadImage(screenshots[index]!, screenshot)
      .then(() => { redraw = true; })
      .catch((error: unknown) => console.warn('Uma tela ficou sem a captura:', error));
  });

  return {
    update(next) {
      if (next.usedPorts !== usedPorts) portsChangedAt = clock;
      if (next.messagesSent > messagesSent) parts.message.send();
      ({ usedPorts, contactPort, messagesSent } = next);
    },
    dispose,
  };
}

// O navegador abre as imagens em segundo plano, e elas entram na cena sem travar a página.
const imageLoader = new ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });

async function loadImage(texture: Texture, url: string) {
  texture.image = await imageLoader.loadAsync(url);
  texture.needsUpdate = true;
}

function createTexture() {
  const texture = new Texture();
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** No celular, a barra do navegador some e volta com a rolagem: essa diferença de altura não conta. */
function hasChanged(current: Layout, next: Layout) {
  return next.width !== current.width
    || next.pageHeight !== current.pageHeight
    || Math.abs(next.viewportHeight - current.viewportHeight) > 130;
}

/** O conector já encaixou: falta menos de 1,2 px de cabo. */
const isConnected = ({ cable }: CableRun) => cable.length - cable.shown < 1.2;
