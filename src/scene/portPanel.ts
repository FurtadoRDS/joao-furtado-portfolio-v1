import {
  BoxGeometry, CanvasTexture, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, Path, PlaneGeometry, Shape, SRGBColorSpace,
} from 'three';
import type { Step } from './animation';
import { depthRatio, pageRect, raisedRect, sceneElement } from './layout';
import type { Layout, Rect } from './layout';
import { materials } from './materials';
import { merge, roundedBox, solid } from './parts';

/** O que a página mostra em cada porta, com as medidas a partir do canto do painel. */
interface Port {
  label: Rect;
  name: string;
  /** Nome do grupo, só na primeira porta dele e só em tela larga. */
  group: { text: string; x: number; middle: number } | null;
  hole: Rect;
}

/** Painel de rede com uma porta por ferramenta. Um conector entra nas que foram usadas. */
export class PortPanel {
  readonly group = new Group();
  readonly rect: Rect;
  /** Quanto cada conector já entrou, de 0 a 1. */
  readonly levels: number[];

  private readonly ports: Port[];
  private readonly plugs: InstancedMesh;

  constructor(layout: Layout, levels: number[]) {
    const list = sceneElement('ports');
    const panel = pageRect(list);
    const z = layout.depth.block + 32;
    this.rect = raisedRect(layout, panel, z);
    this.levels = levels;
    this.ports = readPorts(list, panel, layout.compact);

    this.plugs = createPlugs(this.ports);
    this.group.add(
      createFrontPlate(panel, this.ports, layout.compact),
      solid(new PlaneGeometry(panel.width - 60, panel.height - 30), materials.hollow, panel.width / 2, -panel.height / 2, -26),
      createLabels(panel, this.ports, layout.compact),
      createContacts(this.ports),
      this.plugs,
    );
    const ratio = depthRatio(z);
    this.group.scale.set(ratio, ratio, 1);
    this.group.position.set(this.rect.x, -this.rect.y, z);
    this.placePlugs();
  }

  /** Encaixa e solta os conectores, um pouco depois do outro. Devolve true se algo mudou. */
  update(used: boolean[], secondsSinceChange: number, step: Step) {
    let changed = false;
    this.levels.forEach((level, index) => {
      const target = Number(used[index]);
      const waiting = !step.still && secondsSinceChange < index * 0.02;
      if (level === target || waiting) return;
      this.levels[index] = step.approach(level, target, 13);
      changed = true;
    });
    if (changed) this.placePlugs();
    return changed;
  }

  private placePlugs() {
    const matrix = new Matrix4();
    this.ports.forEach(({ hole }, index) => {
      const level = this.levels[index] ?? 0;
      const size = Math.max(Math.min(level * 3, 1), 0.0001);
      const height = (1 - level) ** 2 * 150;
      matrix.makeScale(size, size, size).setPosition(hole.x + hole.width / 2, -(hole.y + hole.height / 2), height);
      this.plugs.setMatrixAt(index, matrix);
    });
    this.plugs.instanceMatrix.needsUpdate = true;
  }
}

function readPorts(list: HTMLElement, panel: Rect, compact: boolean): Port[] {
  return [...list.children].map((item) => {
    const cell = pageRect(item);
    const name = item.firstElementChild!;
    const group = compact ? null : item.querySelector('[data-group]');
    const groupRect = group && pageRect(group);
    const { x, y, width, height } = pageRect(name);
    const label = { x: x - panel.x, y: y - panel.y, width, height };

    const holeY = label.y + label.height + (compact ? 5 : 9);
    const holeWidth = compact ? 42 : 50;
    const holeHeight = Math.min(cell.y - panel.y + cell.height - holeY, holeWidth * 0.92);
    return {
      label,
      name: name.textContent ?? '',
      group: groupRect && {
        text: group.textContent ?? '',
        x: groupRect.x - panel.x,
        middle: groupRect.y - panel.y + groupRect.height / 2,
      },
      hole: { x: cell.x - panel.x + (cell.width - holeWidth) / 2, y: holeY, width: holeWidth, height: holeHeight },
    };
  });
}

/** Chapa da frente, com um buraco por porta e os furos dos parafusos do rack. */
function createFrontPlate({ width, height }: Rect, ports: Port[], compact: boolean) {
  const radius = 9;
  const plate = new Shape();
  plate.moveTo(radius, 0);
  plate.lineTo(width - radius, 0).quadraticCurveTo(width, 0, width, -radius);
  plate.lineTo(width, radius - height).quadraticCurveTo(width, -height, width - radius, -height);
  plate.lineTo(radius, -height).quadraticCurveTo(0, -height, 0, radius - height);
  plate.lineTo(0, -radius).quadraticCurveTo(0, 0, radius, 0);

  // Os furos giram no sentido contrário ao da chapa. No mesmo sentido, o Three.js some com as paredes deles.
  for (const { hole } of ports) {
    const right = hole.x + hole.width;
    const bottom = hole.y + hole.height;
    const opening = new Path();
    opening.moveTo(hole.x, -hole.y).lineTo(hole.x, -bottom).lineTo(right, -bottom).lineTo(right, -hole.y).closePath();
    plate.holes.push(opening);
  }
  if (!compact) {
    for (const x of [20, width - 20]) {
      for (const y of [47, height - 47]) plate.holes.push(new Path().absarc(x, -y, 6.5, 0, Math.PI * 2, false));
    }
  }
  const geometry = new ExtrudeGeometry(plate, {
    depth: 28, bevelThickness: 2, bevelSize: 2, bevelOffset: -2, bevelSegments: 3, curveSegments: 10,
  });
  return solid(geometry, materials.gear, 0, 0, -30);
}

/** Etiquetas com os nomes, desenhadas em uma textura só. */
function createLabels({ width, height }: Rect, ports: Port[], compact: boolean) {
  const density = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * density;
  canvas.height = height * density;
  const context = canvas.getContext('2d')!;
  context.scale(density, density);
  context.textBaseline = 'middle';
  const font = (weight: number, size: number) => `${weight} ${size}px "Mona Sans Variable"`;

  for (const { label, name, group } of ports) {
    context.fillStyle = '#edf0ee';
    context.beginPath();
    context.roundRect(label.x, label.y, label.width, label.height, 3);
    context.fill();

    // No celular, nome comprido quebra em duas linhas.
    const breakAt = compact && name.length > 12 ? name.lastIndexOf(' ') : -1;
    const lines = breakAt > 0 ? [name.slice(0, breakAt), name.slice(breakAt + 1)] : [name];
    context.fillStyle = '#0b0d0c';
    context.font = font(650, compact ? 13.5 : 15);
    context.textAlign = 'center';
    lines.forEach((line, index) => {
      const squeeze = Math.min(0.86, (label.width - 10) / context.measureText(line).width);
      context.save();
      context.translate(label.x + label.width / 2, label.y + label.height / 2 + (index - (lines.length - 1) / 2) * 14);
      context.scale(squeeze, 1);
      context.fillText(line, 0, 0.5);
      context.restore();
    });

    if (!group) continue;
    context.fillStyle = '#c9cfcb';
    context.font = font(500, 14);
    context.textAlign = 'left';
    context.fillText(group.text, group.x, group.middle);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const labels = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }));
  labels.position.set(width / 2, -height / 2, 0.6);
  labels.renderOrder = 1;
  return labels;
}

/** Oito contatos dourados no fundo de cada porta. */
function createContacts(ports: Port[]) {
  const contacts = new InstancedMesh(new BoxGeometry(1.8, 9, 3), materials.gold, ports.length * 8);
  const matrix = new Matrix4();
  ports.forEach(({ hole }, port) => {
    for (let pin = 0; pin < 8; pin++) {
      matrix.makeTranslation(hole.x + hole.width / 2 - 12.25 + pin * 3.5, -(hole.y + 7), -22);
      contacts.setMatrixAt(port * 8 + pin, matrix);
    }
  });
  return contacts;
}

function createPlugs(ports: Port[]) {
  const width = (ports[0]?.hole.width ?? 0) - 8;
  const height = (ports[0]?.hole.height ?? 0) - 6;
  const pieces = [roundedBox(width, height, 30, 2, 3).translate(0, 0, -8)];
  // Capa em degraus, cada vez mais estreita, como a de um cabo de verdade.
  for (const [size, z] of [[1.05, 9], [0.93, 16], [0.81, 23], [0.69, 30]] as const) {
    pieces.push(roundedBox(width * size, height * size, 4.4, 2, 1.9).translate(0, 0, z));
    pieces.push(roundedBox(width * size * 0.86, height * size * 0.86, 5, 1, 1.5).translate(0, 0, z + 3.4));
  }
  const plugs = new InstancedMesh(merge(pieces), materials.boot, ports.length);
  plugs.castShadow = true;
  plugs.receiveShadow = true;
  plugs.frustumCulled = false;
  return plugs;
}
