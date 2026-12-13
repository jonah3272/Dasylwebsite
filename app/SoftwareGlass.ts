import { FrameBudget } from "./FrameBudget";
import type { Field } from "./glass";
// Reuse the same transferable buffer between frames, and never queue a
// second draw while the software renderer is still preparing the first.
export function softwareGlass(
  canvas: HTMLCanvasElement,
  ready: () => void,
  fail: () => void,
  hero: boolean,
) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || typeof Worker === "undefined") return null;
  const worker = new Worker("/chrome-worker.js?v=3", {
    name: hero ? "bloom" : "playground",
  });
  // On machines with slower software rasterization, keep the rotation
  // in sync with the display while the next set of reflections is drawn.
  let requestedRoll = 0,
    displayedRoll = 0,
    pendingRoll = 0;
  function syncRoll() {
    if (hero)
      canvas.style.transform =
        "rotate(" + (displayedRoll - requestedRoll) + "rad)";
  }
  const resolution = new FrameBudget();
  let pending: (() => void) | undefined;
  function flush() {
    if (!pending || busy || closed) return;
    const run = pending;
    pending = undefined;
    run();
  }
  let busy = false,
    buffer: ArrayBuffer | undefined,
    closed = false;
  let started = 0,
    count = 0;
  worker.onmessage = ({
    data,
  }: {
    data: { width: number; buffer: ArrayBuffer };
  }) => {
    if (closed) return;
    busy = false;
    const { width } = data;
    buffer = data.buffer;
    if (canvas.width !== width) canvas.width = canvas.height = width;
    ctx.putImageData(
      new ImageData(new Uint8ClampedArray(buffer), width, width),
      0,
      0,
    );
    displayedRoll = pendingRoll;
    syncRoll();
    ready();
    // Adapt to sustained device speed, ignoring shader setup and tab suspension.
    const ms = performance.now() - started;
    if (count++ > 2) resolution.sample(ms, false);
    flush();
  };
  worker.onerror = () => {
    if (!closed) fail();
  };
  return {
    draw(
      time: number,
      x: number,
      y: number,
      z: number,
      form: number,
      hue: number[],
      cssWidth: number,
      ratio: number,
      local: number,
      // Euler roll can jump by π when a drag crosses a pole. Only compensate
      // for the underlying continuous roll between completed worker frames.
      roll = z,
      field?: Field,
    ) {
      if (closed) return;
      requestedRoll = roll;
      syncRoll();
      resolution.setSize(cssWidth, ratio, false);
      pending = () => {
        pendingRoll = roll;
        busy = true;
        const width = resolution.size;
        started = performance.now();
        worker.postMessage(
          { width, time, x, y, z, form, hue, buffer, local, field },
          buffer ? [buffer] : [],
        );
        buffer = undefined;
      };
      flush();
    },
    dispose() {
      closed = true;
      worker.terminate();
    },
  };
}
