import { Group, MeshBasicMaterial, Plane, PlaneGeometry, Vector3 } from 'three';
import type { Texture } from 'three';
import { pageRect, raisedRect, sceneElement } from './layout';
import type { Layout, Rect } from './layout';
import { materials } from './materials';
import { roundedBox, solid } from './parts';

/** Retrato em duas camadas: um quadro atrás e a foto recortada na frente. O cabo passa no meio. */
export class Portrait {
  readonly group = new Group();
  readonly rect: Rect;

  private readonly depth: number;
  /** Cortam a foto na esquerda, na direita e embaixo. Por cima ela sai do quadro. */
  private readonly clips = [new Plane(), new Plane(), new Plane()];

  constructor(layout: Layout, photo: Texture) {
    const { portraitPanel, portrait } = layout.depth;
    this.depth = portraitPanel;
    this.rect = raisedRect(layout, pageRect(sceneElement('portrait')), portraitPanel);

    const { x, y, width, height } = this.rect;
    const centerX = x + width / 2;
    const thickness = (portraitPanel * 2) / 3;
    const photoSize = height * 1.254;
    const material = new MeshBasicMaterial({
      map: photo,
      transparent: true,
      alphaTest: 0.04,
      toneMapped: false,
      clippingPlanes: this.clips,
      clipShadows: true,
    });
    const cutout = solid(
      new PlaneGeometry(photoSize, photoSize),
      material,
      centerX,
      -(y + height * 1.094) + photoSize / 2,
      portrait,
    );
    cutout.receiveShadow = false;
    cutout.renderOrder = 3;

    this.group.add(
      solid(roundedBox(width, height, thickness, 4, 7), materials.paper, centerX, -(y + height / 2), portraitPanel - thickness / 2),
      cutout,
    );
  }

  /** O corte passa pelas quinas do quadro e pela câmera, então a foto acompanha o quadro de qualquer ângulo. */
  clipFrom(camera: Vector3) {
    const { x, y, width, height } = this.rect;
    const left = x + 1;
    const right = x + width - 1;
    const bottom = -(y + height);
    const corner = (cornerX: number, cornerY: number) => new Vector3(cornerX, cornerY, this.depth);
    const inside = corner(x + width / 2, bottom + 60);

    const edges = [
      [corner(left, bottom), corner(left, -y)],
      [corner(right, bottom), corner(right, -y)],
      [corner(left, bottom + 1), corner(right, bottom + 1)],
    ] as const;
    edges.forEach(([start, end], index) => {
      const plane = this.clips[index]!;
      plane.setFromCoplanarPoints(camera, start, end);
      if (plane.distanceToPoint(inside) < 0) plane.negate();
    });
  }
}
