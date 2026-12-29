import { Box2, ExtrudeGeometry, Group, ShapePath } from 'three';
import type { Path } from 'three';
import letters from './letters.json';
import { depthRatio, sceneElement } from './layout';
import type { Layout } from './layout';
import { materials } from './materials';
import { solid } from './parts';

/** Contorno de cada letra na Mona Sans larga (125%, peso 650), no formato de um path de SVG. */
const outlines: Record<string, string | undefined> = letters.outlines;

/** Altura, na página, das bordas de uma letra ou do furo dela. */
interface Span {
  x: number;
  top: number;
  bottom: number;
}

/** Letra por dentro da qual o cabo passa. */
export interface ThreadedLetter {
  outer: Span;
  hole: Span;
}

/** Desenha as letras do título com volume, exatamente em cima das letras da página. */
export function createTitle(layout: Layout) {
  const heading = sceneElement('title');
  const fontSize = parseFloat(getComputedStyle(heading).fontSize);
  const ascent = fontAscent(heading);
  const { titleBack, titleFront } = layout.depth;
  const bevel = Math.max(1, fontSize * 0.012);
  const ratio = depthRatio(titleFront);
  const centerX = layout.width / 2;
  const centerY = layout.viewportHeight / 2;

  const group = new Group();
  const threaded: { char: string; line: number; letter: ThreadedLetter }[] = [];
  const geometries = new Map<string, ExtrudeGeometry>();
  const range = document.createRange();
  const lines = [...heading.childNodes].filter((node) => node instanceof Text);

  lines.forEach((text, line) => {
    [...text.data].forEach((char, index) => {
      if (char.trim() === '') return;
      const outline = outlines[char];
      if (!outline) throw new Error(`Falta o contorno da letra "${char}" em letters.json`);

      range.setStart(text, index);
      range.setEnd(text, index + 1);
      const box = range.getBoundingClientRect();
      const x = box.left;
      const baseline = box.top + window.scrollY + ascent;

      const shapes = parseOutline(outline, fontSize / letters.unitsPerEm);
      const geometry = geometries.get(char) ?? new ExtrudeGeometry(shapes, {
        depth: titleFront - titleBack - bevel * 2,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 4,
        curveSegments: Math.ceil(fontSize / 20),
      });
      geometries.set(char, geometry);
      group.add(solid(geometry, materials.letters, x, -baseline, titleBack + bevel));

      const span = (path: Path): Span => {
        const { min, max } = new Box2().setFromPoints(path.getPoints(8));
        return {
          x: centerX + (x + (min.x + max.x) / 2 - centerX) * ratio,
          top: centerY + (baseline - max.y - centerY) * ratio,
          bottom: centerY + (baseline - min.y - centerY) * ratio,
        };
      };
      const [shape] = shapes;
      const hole = shape?.holes[0];
      if (shape && hole) threaded.push({ char, line, letter: { outer: span(shape), hole: span(hole) } });
    });
  });

  group.scale.set(ratio, ratio, 1);
  group.position.set(centerX * (1 - ratio), -centerY * (1 - ratio), 0);

  // O cabo entra pelo último "o" de "cabo" e sai pelo "g" de "código".
  const first = threaded.filter(({ char, line }) => char === 'o' && line === 0).at(-1)?.letter;
  const second = threaded.find(({ char }) => char === 'g')?.letter;
  if (!first || !second) throw new Error('O título mudou: escolher em title.ts por quais letras o cabo passa');
  return { group, first, second };
}

/** Distância do topo da linha até a base das letras. */
function fontAscent(element: Element) {
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(element);
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  return context.measureText('d').fontBoundingBoxAscent;
}

/** Devolve as formas da letra, com a maior primeiro (o acento e o pingo do i vêm depois). */
function parseOutline(outline: string, scale: number) {
  const path = new ShapePath();
  for (const [, command, values = ''] of outline.matchAll(/([MLQ])([^MLQ]*)/g)) {
    const [a = 0, b = 0, c = 0, d = 0] = values.split(' ').map((value) => Number(value) * scale);
    if (command === 'M') path.moveTo(a, b);
    else if (command === 'L') path.lineTo(a, b);
    else path.quadraticCurveTo(a, b, c, d);
  }
  return path.toShapes().sort((one, other) => other.getLength() - one.getLength());
}
