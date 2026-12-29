import { CanvasTexture, Group, InstancedMesh, LineSegments, Mesh, PlaneGeometry } from 'three';
import type { Material, Texture } from 'three';
import { Cable } from './cable';
import type { Point } from './cable';
import { CableClip } from './cableClip';
import { ContactBlock } from './contactBlock';
import { pageRect, sceneElement } from './layout';
import type { Layout } from './layout';
import { materials, wireMaterials } from './materials';
import { Message } from './message';
import { Monitor } from './monitor';
import { PortPanel } from './portPanel';
import { Portrait } from './portrait';
import { contactRoute, heroRoute, panelRoute, screenRoute } from './routes';
import type { Timeline } from './routes';
import { createTitle } from './title';

interface Assets {
  photo: Texture;
  screenshots: Texture[];
}

/** Um trecho de cabo e a parte da rolagem em que ele cresce. */
export interface CableRun {
  cable: Cable;
  /** Comprimento que já aparece ao abrir a página. */
  start: number;
  from: number;
  to: number;
  /** Quanto a ponta fica longe da porta enquanto está solta. */
  slack: number;
}

export interface Parts {
  root: Group;
  /** O que aparece ao abrir a página, antes de o cabo entrar. */
  top: Group;
  /** Um cabo por tela, um para o painel e um para o contato, nesta ordem. */
  runs: CableRun[];
  monitors: Monitor[];
  portrait: Portrait;
  panel: PortPanel;
  clips: CableClip[];
  contact: ContactBlock;
  message: Message;
  /** Refaz o último trecho quando a ponta do cabo anda pelas portas do contato. */
  routeContact(): void;
}

/** Monta a cena a partir da posição dos elementos da página. Ao remontar, mantém o andamento das animações. */
export function buildParts(
  layout: Layout, assets: Assets, usedPorts: boolean[], contactPort: number | null, previous: Parts | null,
): Parts {
  const { width, viewportHeight, pageHeight, compact, scale, unit } = layout;
  const root = new Group();

  const floor = new Mesh(new PlaneGeometry(width + 800, pageHeight + 1600), materials.floor);
  floor.position.set(width / 2, -pageHeight / 2, 0);
  floor.receiveShadow = true;

  const title = createTitle(layout);
  const portrait = new Portrait(layout, assets.photo);
  const panel = new PortPanel(layout, previous?.panel.levels ?? usedPorts.map(Number));

  const monitors = [...document.querySelectorAll('[data-scene="project"]')].map((project, index) => {
    const elements = { screen: project.querySelector('[data-screen]')!, text: project.querySelector('[data-text]')! };
    const power = previous?.monitors[index]?.power ?? 0;
    return new Monitor(layout, elements, assets.screenshots[index]!, socketPosition(index, compact), power);
  });
  const [firstScreen] = monitors;
  const lastScreen = monitors.at(-1);
  if (!firstScreen || !lastScreen) throw new Error('A cena precisa de pelo menos um projeto');

  const timeline = createTimeline(layout);
  const contact = new ContactBlock(layout, contactPort);
  const message = new Message(layout.cableRadius);
  const contactPath = () => contactRoute(layout, panel.rect, timeline, contact);

  // Fim de cada trecho: quando a peça de destino chega em uma altura confortável da tela.
  const lastScroll = Math.max(1, pageHeight - viewportHeight - 6);
  const scrollAt = (y: number, height: number) => Math.min(y - viewportHeight * height, lastScroll);
  const addRun = (points: Point[], withPlug: boolean, from: number, to: number, slack = 0): CableRun =>
    ({ cable: new Cable(points, layout.cableRadius, withPlug), start: 0, from, to, slack });

  const hero = addRun(
    heroRoute(layout, { gap: headerGap(), first: title.first, second: title.second, portrait: portrait.rect, screen: firstScreen }), true,
    0, Math.max(60, scrollAt(firstScreen.top, 0.6)),
  );
  hero.start = hero.cable.lengthAt(Math.min(viewportHeight * 0.9, firstScreen.top - 190 * scale));

  const runs = [
    hero,
    ...monitors.slice(1).map((monitor, index) => {
      const from = monitors[index]!;
      return addRun(screenRoute(layout, from, monitor), true, scrollAt(from.bottom, 0.86), scrollAt(monitor.top, 0.56));
    }),
    addRun(panelRoute(layout, lastScreen, panel.rect), false, scrollAt(lastScreen.bottom, 0.86), scrollAt(panel.rect.y, 0.6)),
    addRun(
      contactPath(), true,
      scrollAt(panel.rect.y + panel.rect.height, 0.86), scrollAt(contact.rect.y, 0.62), 62 * unit,
    ),
  ];
  runs.forEach(({ cable }, index) => {
    const before = previous?.runs[index]?.cable;
    if (before) cable.shown = (before.shown / before.length) * cable.length;
    cable.update();
  });

  const top = new Group().add(floor, title.group, portrait.group, firstScreen.group);
  root.add(
    top, panel.group, contact.group, message.mesh, ...monitors.slice(1).map(({ group }) => group),
    ...timeline.clips.map(({ group }) => group), ...runs.map(({ cable }) => cable.group),
  );
  const routeContact = () => runs.at(-1)!.cable.route(contactPath());
  return { root, top, runs, monitors, portrait, panel, clips: timeline.clips, contact, message, routeContact };
}

/** Solta a memória de vídeo de uma montagem. Os materiais comuns ficam para a próxima. */
export function disposeParts({ root }: Parts) {
  const shared = new Set<Material>([...Object.values(materials), ...wireMaterials]);
  root.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof LineSegments)) return;
    object.geometry.dispose();
    if (object instanceof InstancedMesh) object.dispose();
    const material = object.material as Material & { map?: Texture | null };
    if (shared.has(material)) return;
    if (material.map instanceof CanvasTexture) material.map.dispose();
    material.dispose();
  });
}

/** O cabo entra na primeira tela pela direita, porque vem do retrato. Nas outras, pelo lado de dentro da página. */
function socketPosition(index: number, compact: boolean) {
  if (compact) return index === 0 ? 0.84 : 0.2;
  if (index === 0) return 0.909;
  return index % 2 === 1 ? 0.265 : 0.735;
}

function headerGap() {
  const name = pageRect(sceneElement('name'));
  return { left: name.x + name.width, right: pageRect(sceneElement('menu')).x };
}

function createTimeline(layout: Layout): Timeline {
  const list = sceneElement('timeline');
  const { y, height } = pageRect(list);
  const titles = [...list.querySelectorAll('h3')].map(pageRect);
  const textX = titles[0]?.x ?? 0;
  const x = textX - (layout.compact ? 32 : 60 * layout.scale);
  // A presilha fica na altura da primeira linha do título.
  const clips = titles.map((title) => new CableClip(layout, x, title.y + Math.min(title.height / 2, 20)));
  return { x, bottom: y + height, clips };
}
