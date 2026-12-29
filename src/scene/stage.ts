import {
  BasicShadowMap, BoxGeometry, Color, DirectionalLight, MathUtils, Mesh, MeshBasicMaterial,
  NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer,
} from 'three';
import type { Vector2 } from 'three';
import { CAMERA_DISTANCE, LIGHT_DIRECTION } from './layout';
import type { Layout } from './layout';
import './softShadows';

const SHADOW_MAP_SIZE = 2048;
const LIGHT_AXIS_X = new Vector3(0, 1, 0).cross(LIGHT_DIRECTION).normalize();
const LIGHT_AXIS_Y = LIGHT_DIRECTION.clone().cross(LIGHT_AXIS_X);

/** Renderizador, câmera e luz. O canvas anda junto com a rolagem e cobre só a parte visível da página. */
export class Stage {
  readonly scene = new Scene();

  private readonly renderer: WebGLRenderer;
  private readonly camera = new PerspectiveCamera();
  private readonly sun = new DirectionalLight('#ffffff', 2.35);
  /** Sobra acima e abaixo da tela, para a rolagem não alcançar a borda do canvas. */
  private margin = 0;
  private quality = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = BasicShadowMap;

    this.sun.castShadow = true;
    this.sun.shadow.bias = -0.0007;
    this.sun.shadow.normalBias = 1.2;
    this.sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    this.scene.add(this.sun, this.sun.target);
    this.scene.environment = createStudio(this.renderer);
  }

  resize(layout: Layout) {
    const { width, viewportHeight, compact } = layout;
    this.margin = compact ? 90 : 170;
    const height = viewportHeight + this.margin * 2;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.renderer.setPixelRatio(MathUtils.clamp(window.devicePixelRatio, 1.4, compact ? 2 : 1.75) * this.quality);
    this.renderer.setSize(width, height, false);

    const { shadow } = this.sun;
    const halfWidth = width / 2 + 260;
    const halfHeight = height / 2 + 220;
    Object.assign(shadow.camera, { left: -halfWidth, right: halfWidth, top: halfHeight, bottom: -halfHeight, near: 200, far: 2600 });
    shadow.camera.updateProjectionMatrix();
    // Tamanho da fonte de luz, medido em pontos do mapa de sombra
    shadow.radius = (2400 * 0.34) / ((halfWidth * 2) / SHADOW_MAP_SIZE);
  }

  /** Prepara os shaders antes do primeiro desenho, para a página não travar ao abrir. */
  async compile() {
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  /** Diminui a resolução em um passo. Devolve false quando já está no mínimo. */
  lowerQuality() {
    if (this.quality <= 0.6) return false;
    this.quality *= 0.8;
    return true;
  }

  render(layout: Layout, scroll: number, pointer: Vector2, beforeRender: (cameraPosition: Vector3) => void) {
    this.placeCamera(layout, scroll, pointer);
    this.placeSun(layout, scroll);
    beforeRender(this.camera.position);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  /**
   * A câmera acompanha a rolagem e se desloca com o mouse. A janela dela se desloca no sentido
   * contrário, então o fundo fica parado e só o que tem altura parece mudar de ângulo.
   */
  private placeCamera({ width, viewportHeight, pageHeight }: Layout, scroll: number, pointer: Vector2) {
    const height = viewportHeight + this.margin * 2;
    // No fim da página o canvas não passa do conteúdo, para não aumentar a rolagem.
    const top = Math.min(scroll - this.margin, pageHeight - height);
    const x = width / 2 + pointer.x * 150;
    const y = -(scroll + viewportHeight / 2) - pointer.y * 95;
    const near = 60;
    const scale = near / CAMERA_DISTANCE;

    this.camera.position.set(x, y, CAMERA_DISTANCE);
    this.camera.projectionMatrix.makePerspective(
      -x * scale, (width - x) * scale, (-top - y) * scale, (-top - height - y) * scale, near, CAMERA_DISTANCE + 400,
    );
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.updateMatrixWorld(true);
    this.canvas.style.transform = `translate3d(0, ${top}px, 0)`;
  }

  /** A luz também acompanha a tela, em passos de um ponto do mapa de sombra para a borda não tremer. */
  private placeSun({ width, viewportHeight }: Layout, scroll: number) {
    const center = new Vector3(width / 2 + 30, -(scroll + viewportHeight / 2) - 20, 0);
    const texel = (this.sun.shadow.camera.right * 2) / SHADOW_MAP_SIZE;
    const snap = (axis: Vector3) => Math.round(center.dot(axis) / texel) * texel;

    this.sun.target.position
      .copy(LIGHT_AXIS_X).multiplyScalar(snap(LIGHT_AXIS_X))
      .addScaledVector(LIGHT_AXIS_Y, snap(LIGHT_AXIS_Y))
      .addScaledVector(LIGHT_DIRECTION, center.dot(LIGHT_DIRECTION));
    this.sun.position.copy(this.sun.target.position).addScaledVector(LIGHT_DIRECTION, 1500);
  }
}

/** Estúdio com caixas de luz, que aparecem como brilho no cabo e na quina das letras. */
function createStudio(renderer: WebGLRenderer) {
  const studio = new Scene();
  studio.background = new Color('#ffffff').multiplyScalar(0.2);
  const addLightBox = (intensity: number, position: [number, number, number], size: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color: new Color(intensity, intensity, intensity) });
    const box = new Mesh(new BoxGeometry(...size), material);
    box.position.set(...position);
    studio.add(box);
  };
  addLightBox(20, [-6.5, 8, 6.5], [8, 1.5, 0.6]);
  addLightBox(4, [9, 2, 5], [1, 9, 5]);
  addLightBox(1.6, [0, -9, 4], [10, 1, 3]);
  addLightBox(0.03, [0, 0, 11], [10, 9, 0.5]);

  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(studio, 0.03);
  generator.dispose();
  return texture;
}
