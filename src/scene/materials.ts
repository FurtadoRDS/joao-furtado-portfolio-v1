import { LineBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, ShadowMaterial } from 'three';

export const materials = {
  /** O fundo é o da página: aqui só aparece a sombra. */
  floor: new ShadowMaterial({ color: '#17211c', opacity: 0.46 }),
  letters: new MeshPhysicalMaterial({ color: '#080a09', roughness: 0.55, clearcoat: 0.55, clearcoatRoughness: 0.26, envMapIntensity: 0.75 }),
  gear: new MeshPhysicalMaterial({ color: '#141716', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.8 }),
  hollow: new MeshStandardMaterial({ color: '#040505', roughness: 0.9, envMapIntensity: 0.25 }),
  cable: new MeshPhysicalMaterial({ color: '#c0160e', roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.2, envMapIntensity: 0.95 }),
  boot: new MeshPhysicalMaterial({ color: '#a9130c', roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.7 }),
  clearPlastic: new MeshPhysicalMaterial({ color: '#f6faf8', transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, depthWrite: false }),
  plasticEdge: new LineBasicMaterial({ color: '#7f8984', transparent: true, opacity: 0.75 }),
  whitePlastic: new MeshStandardMaterial({ color: '#f1f4f2', roughness: 0.45, envMapIntensity: 0.8 }),
  paper: new MeshStandardMaterial({ color: '#b4bbb7', roughness: 0.85, envMapIntensity: 0.55 }),
  gold: new MeshStandardMaterial({ color: '#d9a21b', roughness: 0.28, metalness: 0.9, envMapIntensity: 1.4 }),
  steel: new MeshStandardMaterial({ color: '#9aa39e', roughness: 0.35, metalness: 0.7 }),
};

/** Cores dos oito fios no padrão T568B, da esquerda para a direita. */
export const wireMaterials = ['#f0b27a', '#e8741c', '#9bd3a8', '#2b5fc7', '#a9c1ee', '#1f8a45', '#cdaa8e', '#7a4a26'].map(
  (color) => new MeshStandardMaterial({ color, roughness: 0.5 }),
);
