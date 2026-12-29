// Gera src/scene/studio.json, o reflexo do estúdio de luz que brilha no cabo e nas letras.
// Calculado na página, ele atrasava a abertura em até 1 segundo. Depois de mudar uma luz, rodar: npm run studio
import { writeFileSync } from 'node:fs';

/** Tamanho das faces do cubo em cada nível, do reflexo nítido ao mais espalhado. */
const SIZES = [64, 32, 16, 8];
const BACKGROUND = 0.2;
/** Desvio dos raios que amaciam a borda das caixas de luz. */
const NEARBY = [-0.04, -0.0135, 0.0135, 0.04];
const LIGHT_BOXES = [
  { light: 20, position: [-6.5, 8, 6.5], size: [8, 1.5, 0.6] },
  { light: 4, position: [9, 2, 5], size: [1, 9, 5] },
  { light: 1.6, position: [0, -9, 4], size: [10, 1, 3] },
  { light: 0.03, position: [0, 0, 11], size: [10, 9, 0.5] },
];

/** Para onde aponta cada ponto das seis faces, na ordem que o WebGL usa. */
const FACES = [
  (u, v) => [-1, -v, -u], (u, v) => [1, -v, u],
  (u, v) => [-u, 1, v], (u, v) => [-u, -1, -v],
  (u, v) => [-u, -v, 1], (u, v) => [u, -v, -1],
];

const cubePoints = (size) => FACES.flatMap((face) => Array.from({ length: size * size }, (_, index) => {
  const u = (((index % size) + 0.5) / size) * 2 - 1;
  const v = ((Math.floor(index / size) + 0.5) / size) * 2 - 1;
  const distance = Math.hypot(u, v, 1);
  return { direction: face(u, v).map((value) => value / distance), area: distance ** -3 };
}));

/** Luz que chega de uma direção: a da caixa mais próxima ou a do fundo. */
function lightFrom(direction) {
  let nearest = Infinity;
  let light = BACKGROUND;
  for (const box of LIGHT_BOXES) {
    let enter = 0;
    let leave = Infinity;
    direction.forEach((step, axis) => {
      const sides = [-0.5, 0.5].map((side) => (box.position[axis] + side * box.size[axis]) / step);
      enter = Math.max(enter, Math.min(...sides));
      leave = Math.min(leave, Math.max(...sides));
    });
    if (enter < leave && enter < nearest) {
      nearest = enter;
      light = box.light;
    }
  }
  return light;
}

function softLight([x, y, z]) {
  let sum = 0;
  for (const dx of NEARBY) for (const dy of NEARBY) for (const dz of NEARBY) sum += lightFrom([x + dx, y + dy, z + dz]);
  return sum / NEARBY.length ** 3;
}

const source = cubePoints(SIZES[0]).map((point) => ({ ...point, light: softLight(point.direction) }));

/** Média da luz em volta de uma direção, com o espalhamento GGX que o Three.js usa. */
function reflection([x, y, z], roughness) {
  const alpha2 = roughness ** 4;
  let sum = 0;
  let total = 0;
  for (const { direction, area, light } of source) {
    const facing = x * direction[0] + y * direction[1] + z * direction[2];
    if (facing <= 0) continue;
    const weight = (facing * area) / (1 + alpha2 + (alpha2 - 1) * facing) ** 2;
    sum += weight * light;
    total += weight;
  }
  return sum / total;
}

const levels = SIZES.map((size, level) => {
  if (level === 0) return source.map(({ light }) => light);
  const roughness = 1 - Math.sqrt(1 - level / (SIZES.length - 1));
  return cubePoints(size).map(({ direction }) => reflection(direction, roughness));
});

// Guarda cada ponto em um byte. A escala é logarítmica porque a caixa mais forte brilha 600 vezes mais que a mais fraca.
const lights = [BACKGROUND, ...LIGHT_BOXES.map(({ light }) => light)];
const darkest = Math.min(...lights);
const brightest = Math.max(...lights);
const bytes = levels.flat().map((light) => Math.round((Math.log(light / darkest) / Math.log(brightest / darkest)) * 255));
const studio = { sizes: SIZES, darkest, brightest, light: Buffer.from(bytes).toString('base64') };
writeFileSync(new URL('../src/scene/studio.json', import.meta.url), `${JSON.stringify(studio, null, 2)}\n`);
