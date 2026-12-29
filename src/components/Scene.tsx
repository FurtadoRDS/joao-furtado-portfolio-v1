import { useEffect, useRef } from 'react';
import type { SceneControls, SceneState } from '../scene';

/** O 3D só entra em aparelho com placa de vídeo. Nos outros, a página fica na versão simples. */
function supports3D() {
  if (window.matchMedia('(forced-colors: active)').matches) return false;
  const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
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
    if (!supports3D()) return;
    let active = true;

    async function start() {
      const { createScene } = await import('../scene');
      if (!active || !canvas.current) return;
      const created = await createScene(canvas.current, latest.current);
      if (!active) return created.dispose();
      created.update(latest.current);
      scene.current = created;
    }
    start().catch((error: unknown) => console.warn('A página ficou sem o 3D:', error));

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
