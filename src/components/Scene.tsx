import { useEffect, useRef } from 'react';
import type { SceneControls, SceneState } from '../scene';

/** O 3D só é baixado em aparelho com placa de vídeo. Nos outros, a página fica na versão simples. */
function openGraphics(canvas: HTMLCanvasElement) {
  if (window.matchMedia('(forced-colors: active)').matches) return null;
  return canvas.getContext('webgl2', { powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
}

export function Scene({ usedPorts, contactPort, messagesSent }: SceneState) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SceneControls | null>(null);
  const latest = useRef<SceneState>({ usedPorts, contactPort, messagesSent });

  useEffect(() => {
    latest.current = { usedPorts, contactPort, messagesSent };
    scene.current?.update(latest.current);
  }, [usedPorts, contactPort, messagesSent]);

  useEffect(() => {
    const graphics = openGraphics(canvas.current!);
    if (!graphics) return;
    let active = true;

    async function start(context: WebGL2RenderingContext) {
      const { createScene } = await import('../scene');
      if (!active) return;
      const created = await createScene(context, latest.current);
      if (!active) return created.dispose();
      created.update(latest.current);
      scene.current = created;
    }
    start(graphics).catch((error: unknown) => console.warn('A página ficou sem o 3D:', error));

    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300 scene:opacity-100"
    />
  );
}
