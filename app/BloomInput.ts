import { gesture, Spin } from "./Spin";

type Point = { clientX: number; clientY: number };
export function bindBloom(
  button: HTMLButtonElement,
  spin: Spin,
  render: () => void,
  material: { current: number },
  sculpture: HTMLElement,
) {
  const events = new AbortController();
  const { signal } = events;
  const touchSupported = "ontouchstart" in window;
  let grab: {
    id: number;
    touch: boolean;
    at: number;
    last: number;
    x: number;
    y: number;
    rect: DOMRect;
  } | null = null;
  let suppressedUntil = 0;

  function locate(point: Point, rect: DOMRect) {
    const width = Math.max(1, rect.width);
    spin.pointerX = (point.clientX - rect.left) / width - 0.5;
    spin.pointerY = (point.clientY - rect.top) / width - 0.5;
    spin.hover = true;
  }
  function begin(point: Point, id: number, touch: boolean, now: number) {
    grab = {
      id,
      touch,
      at: now,
      last: now,
      x: point.clientX,
      y: point.clientY,
      rect: button.getBoundingClientRect(),
    };
    suppressedUntil = 0;
    if (!touch) locate(point, grab.rect);
    if (!touch) hold();
  }
  function hold() {
    spin.hold();
    button.dataset.held = "true";
    render();
  }
  function move(point: Point, now: number, event?: TouchEvent) {
    if (!grab) return;
    const { x, y, rect, last, at } = grab;
    const dx = point.clientX - x,
      dy = point.clientY - y;
    if (!spin.held) {
      const intent = gesture(dx, dy, now - at);
      if (intent === "pending") return;
      if (intent === "scroll" || (event && !event.cancelable)) {
        finish(now, true);
        return;
      }
      hold();
    }
    if (event?.cancelable) event.preventDefault();
    if (!button.dataset.dragged && Math.hypot(dx, dy) < 4) return;
    button.dataset.dragged = "true";
    const size = Math.max(rect.width, 1);
    locate(point, rect);
    const meadow = material.current === 1;
    if (meadow) spin.grow(dx / size);
    spin.drag(
      (dx / size) * (meadow ? 0.17 : 1),
      dy / size,
      (x - rect.left) / size - 0.5,
      (y - rect.top) / size - 0.5,
      now - last,
    );
    grab.x = point.clientX;
    grab.y = point.clientY;
    grab.last = now;
    render();
  }
  function finish(now: number, cancelled = false) {
    if (!grab) return;
    const { id, touch, last } = grab;
    grab = null;
    if (touch || cancelled) spin.hover = false;
    if (button.dataset.dragged || cancelled)
      suppressedUntil = performance.now() + 500;
    delete button.dataset.dragged;
    delete button.dataset.held;
    if (spin.held) spin.release(cancelled ? Infinity : now - last);
    if (!touch && button.hasPointerCapture(id))
      button.releasePointerCapture(id);
    render();
  }
  const abort = () => finish(0, true);
  button.addEventListener(
    "pointerdown",
    (e) => {
      if (
        grab ||
        e.button !== 0 ||
        !e.isPrimary ||
        (touchSupported && e.pointerType === "touch")
      )
        return;
      button.setPointerCapture(e.pointerId);
      begin(e, e.pointerId, e.pointerType === "touch", e.timeStamp);
    },
    { signal },
  );
  button.addEventListener(
    "pointermove",
    (e) => {
      if (grab?.id === e.pointerId) move(e, e.timeStamp);
      else if (!grab && e.pointerType !== "touch") {
        spin.pointerX = e.offsetX / Math.max(1, button.clientWidth) - 0.5;
        spin.pointerY = e.offsetY / Math.max(1, button.clientHeight) - 0.5;
        spin.hover = true;
      }
    },
    { signal },
  );
  button.addEventListener(
    "pointerleave",
    () => {
      if (!grab) spin.hover = false;
    },
    { signal },
  );
  for (const kind of [
    "pointercancel",
    "pointerup",
    "lostpointercapture",
  ] as const) {
    button.addEventListener(
      kind,
      (e) => {
        if (grab?.id === e.pointerId) finish(e.timeStamp, kind !== "pointerup");
      },
      { signal },
    );
  }

  // Decide once, on the first real movement. A vertical flick is ordinary page
  // scroll. A sideways drag or a held touch can then spin freely on both axes.
  // Only this circular target can claim a gesture, never the document.
  if (touchSupported) {
    button.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || grab) {
          abort();
          return;
        }
        begin(e.touches[0], -1, true, e.timeStamp);
      },
      { passive: true, signal },
    );
    button.addEventListener(
      "touchmove",
      (e) => {
        if (!grab?.touch) return;
        if (e.touches.length !== 1 || !e.cancelable) {
          abort();
          return;
        }
        move(e.touches[0], e.timeStamp, e);
      },
      { passive: false, signal },
    );
    button.addEventListener(
      "touchend",
      (e) => {
        if (grab?.touch) finish(e.timeStamp);
      },
      { passive: true, signal },
    );
    button.addEventListener("touchcancel", abort, { signal });
  }
  window.addEventListener("blur", abort, { signal });
  document.addEventListener("visibilitychange", abort, { signal });
  button.addEventListener(
    "click",
    (e) => {
      if (e.detail && performance.now() < suppressedUntil) return;
      const box = button.getBoundingClientRect();
      const x = e.detail ? (e.clientX - box.left) / box.width - 0.5 : 0;
      const y = e.detail ? (e.clientY - box.top) / box.height - 0.5 : 0;
      spin.pointerX = x;
      spin.pointerY = y;
      const frame = sculpture.getBoundingClientRect();
      spin.strike(
        e.detail ? ((e.clientX - frame.left) / frame.width - 0.5) * 8.04 : 0,
        e.detail ? ((e.clientY - frame.top) / frame.height - 0.5) * 8.04 : 0,
      );
      // Leave enough time for the splash to close at the point of contact.
      const impulse = [0.68, 0.24, 0.08, 0.32, 0.46, 0.36][material.current];
      spin.flick((x < -0.06 ? -1 : 1) * impulse, (y || -0.28) * impulse);
      render();
    },
    { signal },
  );
  button.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        abort();
        spin.reset();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const side = e.key === "ArrowLeft" ? -1 : 1;
        if (material.current === 1) spin.grow(side * 0.07);
        else spin.flick(side * 0.7, 0);
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown")
        spin.flick(0, e.key === "ArrowUp" ? -0.7 : 0.7);
      else return;
      e.preventDefault();
      render();
    },
    { signal },
  );
  return () => {
    abort();
    events.abort();
  };
}
