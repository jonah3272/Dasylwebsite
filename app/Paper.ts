import { inks, makePress, type PressFrame } from "./PaperMesh";
import type { Spin } from "./Spin";

// The interaction clock can run ahead of the ink renderer. Keep at most one
// frame in flight, and rotate it by the remaining angle between fresh poses.
export function paperRenderer(canvas: HTMLCanvasElement, changed: (id: number) => void) {
  const ctx = canvas.getContext("2d", { alpha: true })!;
  let worker: Worker | undefined;
  let local: ReturnType<typeof makePress> | undefined;
  let latest: PressFrame | undefined;
  let busy = false, disposed = false, started = 0;
  let lastDraw = 0;
  let quality = 1, samples = 0, late = 0, early = 0;
  let displayed = 0, painted = false, palette = 0, lastSeed = -1;

  function measure(ms: number) {
    if (++samples <= 1) return;
    if (ms > 24) late++;
    if (ms < 17.6) early++;
    if (samples === 12) {
      if (late > 3) quality = Math.max(0, quality - .5);
      else if (early >= 10) quality = Math.min(1, quality + .125);
      samples = late = early = 0;
    }
  }
  function record() {
    const now = performance.now();
    if (lastDraw && now - lastDraw < 240) measure(now - lastDraw);
    lastDraw = now;
  }
  function startLocal() {
    worker?.terminate();
    worker = undefined;
    busy = false;
    if (!disposed) local = makePress(canvas);
  }
  function show(angle: number) {
    displayed = angle;
    canvas.style.transform = "rotate(" + (displayed - (latest?.bank ?? angle)) + "rad)";
    if (!painted) {
      canvas.parentElement?.classList.add("paper-ready");
      painted = true;
    }
  }

  try {
    if (typeof OffscreenCanvas === "undefined") startLocal();
    else {
      worker = new Worker(new URL("./PressWorker.ts", import.meta.url), { type: "module" });
      worker.onerror = startLocal;
      worker.onmessageerror = startLocal;
      worker.onmessage = ({ data }: MessageEvent<{ image: ImageBitmap; bank: number }>) => {
        const { image, bank } = data;
        if (!disposed && worker) {
          record();
          if (canvas.width !== image.width) canvas.width = canvas.height = image.width;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image, 0, 0);
          show(bank);
          busy = false;
        }
        image.close();
      };
    }
  } catch {
    startLocal();
  }
  function draw(spin: Spin, width: number, dpr: number, time: number, pitch: number,
    yaw: number, bank: number, energy: number, quiet: boolean) {
    const hit = spin.impacts[0];
    if (hit && hit.seed !== lastSeed) {
      lastSeed = hit.seed;
      palette = (palette + 1) % inks.length;
      changed(palette);
    }
    const floor = Math.min(880, width * Math.min(2, Math.max(1.1, dpr)));
    const full = Math.min(1450, width * Math.min(3, Math.max(1.8, dpr)));
    latest = {
      time, pitch, yaw, bank, palette, energy, quiet, hit,
      size: Math.round(floor + (full - floor) * quality),
      pointerX: spin.smoothX - spin.offsetX, pointerY: spin.smoothY - spin.offsetY,
      proximity: spin.proximity,
    };
    if (painted) canvas.style.transform = "rotate(" + (displayed - bank) + "rad)";
    if (busy) {
      if (performance.now() - started < 2000) return;
      startLocal();
    }
    started = performance.now();
    if (worker) {
      busy = true;
      worker.postMessage(latest);
    } else if (local) {
      local(latest);
      show(bank);
      record();
    }
  }
  return {
    draw,
    dispose() {
      disposed = true;
      worker?.terminate();
    },
  };
}
