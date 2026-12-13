"use client";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

export const limit = (n: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, n));
export function ease(n: number) {
  const t = limit(n);
  return t * t * (3 - 2 * t);
}

// Measure each visible scene once per frame. Values go to the elements, never through scroll-driven React renders.
type Update = (
  node: HTMLElement,
  rect: DOMRect,
  height: number,
  reduce: boolean,
) => void;
const scenes = new Map<HTMLElement, Update>();
let pending = 0,
  users = 0;
let query: MediaQueryList | undefined;
export function motionPreference() {
  return (query ??= window.matchMedia("(prefers-reduced-motion: reduce)"));
}
export function quietMode() {
  return motionPreference().matches;
}
function paint() {
  pending = 0;
  const height = window.innerHeight,
    reduced = quietMode();
  const reads = Array.from(scenes, ([el, apply]) => ({
    el,
    apply,
    rect: el.getBoundingClientRect(),
  }));
  reads.forEach(({ el, rect, apply }) => apply(el, rect, height, reduced));
}
export function sync() {
  if (!pending) pending = requestAnimationFrame(paint);
}
export function useScrollScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  apply: Update,
  mode: "observe" | "measure" = "observe",
) {
  const current = useRef(apply);
  useLayoutEffect(() => {
    current.current = apply;
  }, [apply]);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    users++;
    const update: Update = (...args) => current.current(...args);
    // Transformed canvases can receive a stale exit event during a resize
    // or a fast scroll. Keep critical scenes in the shared read pass and
    // use their actual bounds. A change of intersection just requests a read.
    const measured = mode === "measure";
    if (measured) {
      scenes.set(node, update);
      sync();
    }
    const active = new IntersectionObserver(
      (entries) => {
        if (measured) {
          sync();
          return;
        }
        const entry = entries[entries.length - 1];
        if (entry.isIntersecting) {
          scenes.set(node, update);
          node.classList.add("in-view");
          sync();
        } else {
          scenes.delete(node);
          node.classList.remove("in-view");
        }
      },
      { rootMargin: measured ? "0px" : "220px 0px" },
    );
    const resize = new ResizeObserver(sync);
    resize.observe(node);
    active.observe(node);
    const motion = motionPreference();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      scenes.delete(node);
      active.disconnect();
      resize.disconnect();
      if (--users === 0) {
        window.removeEventListener("scroll", sync);
        window.removeEventListener("resize", sync);
        window.removeEventListener("pageshow", sync);
        document.removeEventListener("visibilitychange", sync);
        motion.removeEventListener("change", sync);
      }
    };
  }, [ref, mode]);
}
