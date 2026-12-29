import { CylinderGeometry, Group } from 'three';
import type { Step } from './animation';
import type { Layout } from './layout';
import { materials } from './materials';
import { roundedBox, solid } from './parts';

/** Presilha que prende o cabo na parede quando ele chega. */
export class CableClip {
  readonly group = new Group();
  readonly y: number;

  private readonly x: number;
  private readonly unit: number;
  /** De 0, solta, até 1, no lugar. */
  private closed = 0;

  constructor({ unit }: Layout, x: number, y: number) {
    this.x = x;
    this.y = y;
    this.unit = unit;

    const nail = solid(new CylinderGeometry(4.6, 4.6, 5, 18), materials.steel, 28, 0, 9);
    nail.rotation.x = Math.PI / 2;
    this.group.add(
      solid(roundedBox(36, 20, 21, 3, 6), materials.whitePlastic, 0, 0, 10.5),
      solid(roundedBox(24, 15, 8, 2, 3), materials.whitePlastic, 26, 0, 4),
      nail,
    );
    this.group.scale.setScalar(unit);
    this.group.position.y = -y;
    this.place();
  }

  /** Devolve true se a presilha se mexeu. */
  update(cableArrived: boolean, step: Step) {
    const closed = step.approach(this.closed, Number(cableArrived), 14);
    if (closed === this.closed) return false;
    this.closed = closed;
    this.place();
    return true;
  }

  private place() {
    const open = 1 - this.closed;
    this.group.position.x = this.x - open * 40 * this.unit;
    this.group.position.z = open * 26;
    this.group.rotation.z = open * 0.5;
  }
}
