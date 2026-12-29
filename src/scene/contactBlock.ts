import { Group, MathUtils } from 'three';
import { easeInOut } from './animation';
import type { Step } from './animation';
import { pageRect, raisedRect, sceneElement } from './layout';
import type { Layout, Rect } from './layout';
import { materials } from './materials';
import { createLed, createSocket, roundedBox, setLed, solid } from './parts';
import type { Led } from './parts';

const MOVE_SECONDS = 0.55;

/** Bloco de contato, com uma porta por assunto na borda de cima. A ponta do cabo vai para a escolhida. */
export class ContactBlock {
  readonly group = new Group();
  readonly rect: Rect;
  /** Em cima de que ponto do bloco está a ponta do cabo. */
  tipX: number;
  /** O cabo logo acima da ponta, que vem um pouco atrás dela. */
  bodyX: number;

  private readonly sockets: number[];
  private readonly leds: Led[];
  private move: { from: number; to: number; progress: number };

  constructor(layout: Layout, port: number | null) {
    const { unit, depth } = layout;
    const element = sceneElement('contact');
    const front = depth.block + 26;
    this.rect = raisedRect(layout, pageRect(element), front);
    this.sockets = [...element.querySelectorAll('[data-port]')].map((label) => {
      const { x, width } = raisedRect(layout, pageRect(label), front);
      return x + width / 2;
    });
    this.tipX = this.bodyX = this.socketX(port);
    this.move = { from: this.tipX, to: this.tipX, progress: 1 };

    const { x, y, width, height } = this.rect;
    this.leds = this.sockets.map((socketX) => createLed(4, socketX + 50 * unit, -y + 3, front - 1));
    this.group.add(
      solid(roundedBox(width, height, 28, 4, 12), materials.gear, x + width / 2, -(y + height / 2), front - 14),
      ...this.sockets.map((socketX) => createSocket(unit, socketX, -y + 3.5, front - 14)),
      ...this.leds,
    );
  }

  /** A ponta está em cima da porta, pronta para encaixar. */
  isAt(port: number | null) {
    return port !== null && Math.abs(this.tipX - this.socketX(port)) < 1;
  }

  /** Leva a ponta para a porta. Devolve true se ela andou. */
  moveTip(port: number | null, step: Step) {
    const to = this.socketX(port);
    if (to !== this.move.to) this.move = { from: this.tipX, to, progress: 0 };
    if (this.move.progress === 1 && this.bodyX === to) return false;

    this.move.progress = step.still ? 1 : Math.min(1, this.move.progress + step.seconds / MOVE_SECONDS);
    this.tipX = MathUtils.lerp(this.move.from, to, easeInOut(this.move.progress));
    const bodyX = step.approach(this.bodyX, this.tipX, 11);
    this.bodyX = this.move.progress === 1 && Math.abs(to - bodyX) < 0.4 ? to : bodyX;
    return true;
  }

  light(port: number | null) {
    this.leds.forEach((led, index) => setLed(led, index === port));
  }

  /** Sem porta escolhida, a ponta espera em cima da porta do meio. */
  private socketX(port: number | null) {
    return this.sockets[port ?? Math.floor(this.sockets.length / 2)] ?? this.rect.x;
  }
}
