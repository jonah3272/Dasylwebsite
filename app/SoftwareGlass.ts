// Reuse the same transferable buffer between frames, and never queue a
// second draw while the software renderer is still preparing the first.
export function softwareGlass(
  canvas: HTMLCanvasElement,
  ready: () => void,
  fail: () => void,
) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx || typeof Worker === "undefined") return null;
  const worker = new Worker("/chrome-worker.js");
  let busy = false,
    buffer: ArrayBuffer | undefined,
    closed = false;
  let started = 0,
    target = 1280,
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
    ready();
    // Adapt to sustained device speed, ignoring shader setup and tab suspension.
    const ms = performance.now() - started;
    if (count++ > 3 && ms < 180) {
      average = average ? average * 0.9 + ms * 0.1 : ms;
      if (count % 36 === 0 && average > 34 && target > 880) target -= 100;
      else if (count % 90 === 0 && average < 16 && target < 1280) target += 100;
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
    ) {
      if (closed || busy) return;
      busy = true;
      const width = Math.min(size, target);
      started = performance.now();
      worker.postMessage(
        { width, time, x, y, z, form, hue, buffer, local },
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
