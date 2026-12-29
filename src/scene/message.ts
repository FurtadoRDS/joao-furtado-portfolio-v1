import { SphereGeometry } from 'three';
import type { Step } from './animation';
import type { Cable } from './cable';
import { materials } from './materials';
import { solid } from './parts';

const SPEED = 520;
const DISTANCE = 1000;

/** Mensagem enviada: um volume que sobe por dentro do cabo, a partir da porta. */
export class Message {
  readonly mesh = solid(new SphereGeometry(1, 24, 16), materials.cable);
  private traveled = DISTANCE;

  constructor(private readonly radius: number) {
    this.mesh.visible = false;
  }

  send() {
    this.traveled = 0;
  }

  /** Devolve true enquanto a mensagem está a caminho. */
  update(cable: Cable, { seconds, still }: Step) {
    if (this.traveled >= DISTANCE) return false;
    this.traveled = still ? DISTANCE : this.traveled + SPEED * seconds;
    this.mesh.visible = this.traveled < DISTANCE;
    // Cresce ao sair da porta e some dentro do cabo no fim do caminho.
    const size = Math.min(1, this.traveled / 60, (DISTANCE - this.traveled) / 160);
    const width = this.radius * (0.9 + 1.05 * size);
    this.mesh.scale.set(width, this.radius * 5, width);
    cable.place(this.mesh, cable.shown - this.traveled);
    return true;
  }
}
