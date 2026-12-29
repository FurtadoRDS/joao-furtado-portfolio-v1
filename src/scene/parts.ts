import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import type { BufferGeometry, Material } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './materials';

/** Peça que faz e recebe sombra. */
export function solid(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export const roundedBox = (width: number, height: number, depth: number, segments: number, radius: number) =>
  new RoundedBoxGeometry(width, height, depth, segments, radius);

export const merge = (geometries: BufferGeometry[]) =>
  mergeGeometries(geometries.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry)));

/** Entrada onde o conector do cabo encaixa, em cima das telas e do bloco de contato. */
export const createSocket = (unit: number, x: number, y: number, z: number) =>
  solid(roundedBox(58 * unit, 11, 34, 2, 2.4), materials.gear, x, y, z);

export type Led = Mesh<SphereGeometry, MeshBasicMaterial>;

export function createLed(radius: number, x: number, y: number, z: number): Led {
  const led = new Mesh(new SphereGeometry(radius, 16, 12), new MeshBasicMaterial({ toneMapped: false }));
  led.position.set(x, y, z);
  setLed(led, false);
  return led;
}

export function setLed(led: Led, on: boolean) {
  led.material.color.set(on ? '#35d07f' : '#4b534f');
}
