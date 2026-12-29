import { Group, MathUtils, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import type { Texture, Vector2 } from 'three';
import type { Step } from './animation';
import { LIGHT_DIRECTION, pageRect, raisedRect } from './layout';
import type { Layout } from './layout';
import { materials } from './materials';
import { createLed, createSocket, roundedBox, setLed, solid } from './parts';
import type { Led } from './parts';

export interface ProjectElements {
  screen: Element;
  text: Element;
}

/** Tela de um projeto. Acende de cima para baixo quando o cabo encaixa. */
export class Monitor {
  readonly group = new Group();
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** Posição da entrada do cabo. */
  readonly socketX: number;
  /** Fim do texto que fica ao lado, para o cabo não passar por cima. */
  readonly textBottom: number;
  /** De 0, apagada, até 1, acesa. */
  power: number;

  private readonly glass: ShaderMaterial;
  private readonly led: Led;

  /** @param socketAt posição da entrada na borda de cima, de 0 (esquerda) a 1 (direita) */
  constructor(layout: Layout, { screen, text }: ProjectElements, screenshot: Texture, socketAt: number, power: number) {
    this.power = power;
    const { unit, depth } = layout;
    const { x, y, width, height } = raisedRect(layout, pageRect(screen), depth.screen + 14);
    const textRect = pageRect(text);
    this.textBottom = textRect.y + textRect.height;
    this.left = x;
    this.right = x + width;
    this.top = y;
    this.bottom = y + height;
    this.socketX = x + width * socketAt;

    // A tela inclina em volta da entrada, para o conector não sair do lugar.
    this.group.position.set(this.socketX, -y, depth.screen);
    const centerX = width / 2 - width * socketAt;
    const border = width * 0.0163;
    const screenWidth = width - border * 2;
    const screenHeight = (screenWidth * 9) / 16;

    this.glass = createGlass(screenshot);
    const glass = new Mesh(new PlaneGeometry(screenWidth, screenHeight), this.glass);
    glass.position.set(centerX, -border - screenHeight / 2, 13.4);
    this.led = createLed(4.2 * Math.max(width / 860, 0.6), 50 * unit, 3, 13);

    this.group.add(
      solid(roundedBox(width, height, 26, 4, 12), materials.gear, centerX, -height / 2, 0),
      createSocket(unit, 0, 3.5, 0),
      glass,
      this.led,
    );
  }

  /** Acende ou apaga aos poucos. Devolve true se algo mudou. */
  update(connected: boolean, { seconds, still }: Step) {
    const change = connected ? seconds / 0.55 : -seconds / 0.25;
    const power = still ? Number(connected) : MathUtils.clamp(this.power + change, 0, 1);
    setLed(this.led, connected);
    if (power === this.power) return false;
    this.power = power;
    return true;
  }

  /** Inclina a tela conforme o mouse. Apagada, ela fica mais deitada. */
  tilt(pointer: Vector2) {
    const lit = 1 - (1 - this.power) ** 3;
    this.glass.uniforms.power!.value = lit;
    this.group.rotation.set(MathUtils.lerp(0.14, 0.045, lit) + pointer.y * 0.018, pointer.x * 0.03, 0);
  }
}

/** Mostra a captura até a altura `power`, com uma linha clara na borda e o reflexo da luz por cima. */
function createGlass(screenshot: Texture) {
  return new ShaderMaterial({
    uniforms: { screenshot: { value: screenshot }, power: { value: 0 }, light: { value: LIGHT_DIRECTION } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vPosition;
      varying vec3 vNormalWorld;

      void main() {
        vec4 world = modelMatrix * vec4( position, 1.0 );
        vUv = uv;
        vPosition = world.xyz;
        vNormalWorld = normalize( mat3( modelMatrix ) * normal );
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D screenshot;
      uniform float power;
      uniform vec3 light;
      varying vec2 vUv;
      varying vec3 vPosition;
      varying vec3 vNormalWorld;

      void main() {
        float y = 1.0 - vUv.y;
        float edge = power * 1.02;
        float lit = 1.0 - smoothstep( edge - 0.015, edge, y );
        float line = smoothstep( 0.05, 0.0, abs( y - edge ) ) * step( 0.001, power ) * step( power, 0.995 );
        vec3 halfway = normalize( normalize( cameraPosition - vPosition ) + light );
        float shine = pow( max( dot( vNormalWorld, halfway ), 0.0 ), 60.0 ) * 0.07;
        float streak = smoothstep( 0.0, 0.5, vUv.x + vUv.y * 0.55 - 0.72 ) * 0.01;

        vec3 color = mix( vec3( 0.006, 0.008, 0.007 ), texture2D( screenshot, vUv ).rgb, lit );
        gl_FragColor = vec4( color + line * 0.7 + shine + streak, 1.0 );
        #include <colorspace_fragment>
      }
    `,
  });
}
