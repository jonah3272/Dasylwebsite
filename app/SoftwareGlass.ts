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
  const min = hero ? 1080 : 880,
    max = hero ? 1480 : 1280;
  let busy = false,
    buffer: ArrayBuffer | undefined,
    closed = false;
  let started = 0,
    target = hero ? 1280 : max,
    average = 0,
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
    if (count++ > 3 && ms < 350) {
      average = average ? average * 0.9 + ms * 0.1 : ms;
      if (count % 36 === 0 && average > 34 && target > min) target -= 100;
      else if (count % 90 === 0 && average < 16 && target < max) target += 100;
    }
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
      size: number,
      local: number,
      // Euler roll can jump by π when a drag crosses a pole. Only compensate
      // for the underlying continuous roll between completed worker frames.
      roll = z,
      field?: Field,
    ) {
      if (closed) return;
      requestedRoll = roll;
      syncRoll();
      if (busy) return;
      pendingRoll = roll;
      busy = true;
      const width = Math.min(size, target);
      started = performance.now();
      worker.postMessage(
        { width, time, x, y, z, form, hue, buffer, local, field },
        buffer ? [buffer] : [],
      );
      buffer = undefined;
    },
    dispose() {
      closed = true;
      worker.terminate();
    },
  };
}
