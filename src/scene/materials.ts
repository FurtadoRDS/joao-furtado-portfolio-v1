import { LineBasicMaterial, MeshPhysicalMaterial, ShadowMaterial } from 'three';
import type { MeshPhysicalMaterialParameters } from 'three';

/**
 * Todas as peças usam o mesmo tipo de material, com verniz. Assim a placa de vídeo prepara um programa só,
 * e a página abre mais rápido. Nas peças sem brilho, o verniz é fraco demais para aparecer.
 */
const surface = (options: MeshPhysicalMaterialParameters) => new MeshPhysicalMaterial({ clearcoat: 0.0001, ...options });

export const materials = {
  /** O fundo é o da página: aqui só aparece a sombra. */
  floor: new ShadowMaterial({ color: '#17211c', opacity: 0.46 }),
  letters: surface({ color: '#080a09', roughness: 0.55, clearcoat: 0.55, clearcoatRoughness: 0.26, envMapIntensity: 0.75 }),
  gear: surface({ color: '#141716', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.8 }),
  hollow: surface({ color: '#040505', roughness: 0.9, envMapIntensity: 0.25 }),
  cable: surface({ color: '#c0160e', roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.2, envMapIntensity: 0.95 }),
  boot: surface({ color: '#a9130c', roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.7 }),
  clearPlastic: surface({ color: '#f6faf8', transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, depthWrite: false }),
  plasticEdge: new LineBasicMaterial({ color: '#7f8984', transparent: true, opacity: 0.75 }),
  whitePlastic: surface({ color: '#f1f4f2', roughness: 0.45, envMapIntensity: 0.8 }),
  paper: surface({ color: '#b4bbb7', roughness: 0.85, envMapIntensity: 0.55 }),
  gold: surface({ color: '#d9a21b', roughness: 0.28, metalness: 0.9, envMapIntensity: 1.4 }),
  steel: surface({ color: '#9aa39e', roughness: 0.35, metalness: 0.7 }),
};

/** Cores dos oito fios no padrão T568B, da esquerda para a direita. */
export const wireMaterials = ['#f0b27a', '#e8741c', '#9bd3a8', '#2b5fc7', '#a9c1ee', '#1f8a45', '#cdaa8e', '#7a4a26'].map(
  (color) => surface({ color, roughness: 0.5 }),
);
