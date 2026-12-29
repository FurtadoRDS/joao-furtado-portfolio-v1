import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, EdgesGeometry, Group,
  LineSegments, MathUtils, Matrix4, SphereGeometry, TubeGeometry, Vector3,
} from 'three';
import type { Mesh, Object3D } from 'three';
import { materials, wireMaterials } from './materials';
import { merge, roundedBox, solid } from './parts';

export type Point = [x: number, y: number, z: number];

/** Quanto falta entre o fim do cabo e a porta para o conector encaixar, com o cabo no tamanho cheio. */
export const PLUG_REACH = 54;

const RING_GAP = 5;
const SIDES = 14;

/** Curva que passa pelos pontos sem deixar o cabo entrar no fundo. */
class CablePath extends CatmullRomCurve3 {
  private readonly floor: number;

  constructor(points: Point[], radius: number) {
    super(points.map(([x, y, z]) => new Vector3(x, -y, z)), false, 'centripetal');
    this.floor = radius + 0.5;
    this.arcLengthDivisions = 1600;
  }

  override getPoint(t: number, target?: Vector3) {
    const point = super.getPoint(t, target);
    point.z = Math.max(point.z, this.floor);
    return point;
  }
}

/** Cabo que cresce: mudar `shown` e chamar `update` mostra só o começo dele, com o conector na ponta. */
export class Cable {
  readonly group = new Group();
  length = 0;
  shown = 0;

  private path!: CablePath;
  private rings = 0;
  private readonly tube: Mesh;
  private readonly tip: Mesh;
  private readonly plug: Group | null;

  constructor(points: Point[], private readonly radius: number, withPlug: boolean) {
    this.tube = solid(new BufferGeometry(), materials.cable);
    this.tube.frustumCulled = false;
    this.route(points);
    this.tip = solid(new SphereGeometry(radius * 0.99, 16, 12), materials.cable);
    this.plug = withPlug ? createPlug(radius / 8) : null;
    this.group.add(this.tube, this.tip);
    if (this.plug) this.group.add(this.plug);
  }

  /** Passa o cabo por outro caminho. */
  route(points: Point[]) {
    this.path = new CablePath(points, this.radius);
    this.length = this.path.getLength();
    this.rings = Math.ceil(this.length / RING_GAP);
    this.tube.geometry.dispose();
    this.tube.geometry = new TubeGeometry(this.path, this.rings, this.radius, SIDES);
  }

  /** Até onde o cabo já chegou, medido do topo da página. */
  get tipY() {
    return -this.tip.position.y;
  }

  /** Comprimento do cabo até passar da altura y da página. */
  lengthAt(y: number) {
    let last = 0;
    for (let ring = 0; ring <= this.rings; ring++) {
      if (-this.path.getPointAt(ring / this.rings).y <= y) last = ring;
    }
    return (last / this.rings) * this.length;
  }

  update() {
    const progress = MathUtils.clamp(this.shown / this.length, 0, 1);
    this.group.visible = this.shown > 1;
    this.tube.geometry.setDrawRange(0, Math.ceil(progress * this.rings) * SIDES * 6);
    this.place(this.tip, this.shown);
    if (this.plug) this.place(this.plug, this.shown);
  }

  /** Põe uma peça no cabo, virada para onde ele vai, a `distance` do começo. */
  place(piece: Object3D, distance: number) {
    const progress = MathUtils.clamp(distance / this.length, 0, 1);
    const forward = this.path.getTangentAt(progress);
    const up = new Vector3(0, 0, 1).projectOnPlane(forward).normalize();
    const side = forward.clone().cross(up);
    this.path.getPointAt(progress, piece.position);
    piece.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(side, forward, up));
  }
}

/** Conector RJ45: capa vermelha, corpo transparente, oito fios e contatos dourados. */
function createPlug(scale: number) {
  const plug = new Group();

  const boot = [roundedBox(24, 32, 20, 2, 4).translate(0, 12, 0)];
  for (const y of [2, 9, 16, 23]) boot.push(roundedBox(27.5, 3.4, 23, 1, 1.4).translate(0, y, 0));
  plug.add(solid(merge(boot), materials.boot));
  plug.add(solid(new CapsuleGeometry(7, 10, 4, 12), materials.cable, 0, 34, 0));

  wireMaterials.forEach((material, index) => {
    const x = -12.25 + index * 3.5;
    const wire = solid(new CylinderGeometry(1.45, 1.45, 24, 8), material, x, 51, 2);
    const contact = solid(new BoxGeometry(1.9, 12, 5), materials.gold, x, 63, 7);
    wire.castShadow = false;
    contact.castShadow = false;
    plug.add(wire, contact);
  });

  const body = solid(roundedBox(37, 44, 23, 2, 2.4), materials.clearPlastic, 0, 49, 0);
  body.renderOrder = 2;
  body.receiveShadow = false;
  const edges = new LineSegments(new EdgesGeometry(new BoxGeometry(36.6, 43.6, 22.6)), materials.plasticEdge);
  edges.position.y = 49;
  const latch = solid(roundedBox(12, 34, 2.4, 1, 1), materials.clearPlastic, 0, 40, -14);
  latch.rotation.x = -0.12;

  plug.add(body, edges, latch);
  plug.scale.setScalar(scale);
  return plug;
}
