// Render the living finishes off the main thread. Recycle the last pixel
// buffer and discard obsolete material requests during a quick change.
import type { Impact } from "./Spin";
export function surfaces(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>(".organic")!;
  const still = host.querySelector<HTMLImageElement>(".swatch-fallback")!;
  let ctx: CanvasRenderingContext2D | null = null;
  let worker: Worker | undefined;
  let busy = false,
    offline = false,
    disposed = false;
  let requested = 0,
    displaying = 0;
  let lastRoll = 0,
    latestRoll = 0,
    pendingRoll = 0;
  let buffer: ArrayBuffer | undefined;
  let changed: Animation | undefined;
  let target = 1120,
    frames = 0,
    start = 0,
    total = 0;
  // Retain exactly one requested pose. Start it as soon as the worker
  // returns, without incurring another display interval or building a queue.
  let pending: (() => void) | undefined;
  function flush() {
    if (busy || !pending || disposed || offline) return;
    const send = pending;
    pending = undefined;
    send();
  }
  function reveal(id: number) {
    if (displaying === id) return;
    displaying = id;
    if (id) host.dataset.surface = offline ? "still" : "living";
    else delete host.dataset.surface;
    changed?.cancel();
    changed = host.animate(
      [
        { scale: 0.92, opacity: 0.66 },
        { scale: 1.022, opacity: 1, offset: 0.58 },
        { scale: 1, opacity: 1 },
      ],
      { duration: 510, easing: "cubic-bezier(.16,.82,.31,1)" },
    );
  }
  function fail() {
    offline = true;
    worker?.terminate();
    worker = undefined;
    if (requested) {
      still.src = "/cards/finish-" + requested + ".webp";
      still.onload = () => {
        if (!disposed && requested) {
          displaying = 0;
          reveal(requested);
        }
      };
    }
  }
  function align() {
    canvas.style.transform = "rotate(" + (lastRoll - latestRoll) + "rad)";
  }
  function init() {
    try {
      ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        fail();
        return;
      }
      worker = new Worker("/flower.mjs?v=4", {
        type: "module",
        name: "materials",
      });
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        busy = false;
        if (disposed) return;
        buffer = data.buffer;
        if (data.id !== requested) return flush();
        if (canvas.width !== data.width)
          canvas.width = canvas.height = data.width;
        ctx!.putImageData(
          new ImageData(
            new Uint8ClampedArray(data.buffer),
            data.width,
            data.width,
          ),
          0,
          0,
        );
        lastRoll = pendingRoll;
        align();
        reveal(data.id);
        const ms = performance.now() - start;
        if (ms < 300) {
          total += ms;
          if (++frames >= (requested === 3 ? 16 : 10)) {
            // Reserve sharp blades and points. The continuous water surface
            // can use a slightly smaller buffer on a busy device.
            const floor = requested === 2 ? 688 : 800;
            if (total / frames > (requested === 3 ? 38 : 28))
              target = Math.max(floor, target - 160);
            else if (total / frames < 19) target = Math.min(1440, target + 160);
            total = frames = 0;
          }
        }
        flush();
      };
    } catch {
      fail();
    }
  }
  return {
    chrome() {
      if (requested) {
        pending = undefined;
        requested = 0;
        reveal(0);
      }
    },
    draw(
      id: number,
      time: number,
      x: number,
      y: number,
      z: number,
      size: number,
      roll: number,
      energy: number,
      input: {
        bloom: number;
        mx: number;
        my: number;
        proximity: number;
        pulse: number;
        impacts: Impact[];
      },
      rotation: string,
    ) {
      latestRoll = roll;
      if (id !== requested) {
        requested = id;
        frames = total = 0;
        target = Math.max(target, 800);
        if (offline) fail();
      }
      if (!worker && !offline) init();
      if (offline) {
        still.style.transform =
          "perspective(1600px) " +
          rotation +
          "rotateZ(" +
          (0.45 - roll) +
          "rad)";
        return;
      }
      align();
      pending = () => {
        if (!worker) return;
        pendingRoll = roll;
        busy = true;
        start = performance.now();
        worker.postMessage(
          {
            width: Math.min(target, size),
            id,
            time,
            x,
            y,
            z,
            energy,
            ...input,
            buffer,
          },
          buffer ? [buffer] : [],
        );
        buffer = undefined;
      };
      flush();
    },
    dispose() {
      disposed = true;
      still.onload = null;
      changed?.cancel();
      worker?.terminate();
    },
  };
}
