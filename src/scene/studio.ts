import { CompressedCubeTexture, DataUtils, HalfFloatType } from 'three';
import type { CompressedTextureMipmap } from 'three';
import studio from './studio.json';

const { sizes, darkest, brightest, light } = studio;

/** Estúdio com caixas de luz, que aparecem como brilho no cabo e na quina das letras. */
export function createStudio() {
  const faces = Array.from({ length: 6 }, () => ({ width: sizes[0]!, height: sizes[0]!, mipmaps: [] as CompressedTextureMipmap[] }));
  const bytes = atob(light);
  let next = 0;
  for (const width of sizes) {
    for (const { mipmaps } of faces) {
      const data = new Uint16Array(width * width * 4);
      for (let pixel = 0; pixel < data.length; pixel += 4) {
        const value = darkest * (brightest / darkest) ** (bytes.charCodeAt(next++) / 255);
        data.fill(DataUtils.toHalfFloat(value), pixel, pixel + 4);
      }
      mipmaps.push({ data, width, height: width });
    }
  }
  const texture = new CompressedCubeTexture(faces, undefined, HalfFloatType);
  texture.isPMREMTexture = true;
  texture.needsUpdate = true;
  return texture;
}
