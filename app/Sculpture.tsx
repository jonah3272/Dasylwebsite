"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { FrameBudget, TurnClock } from "./FrameBudget";
import { createGlass, palettes } from "./glass";
import { useScrollScene, limit, quietMode, motionPreference } from "./Motion";
import { softwareGlass } from "./SoftwareGlass";
import { Spin, pose as spinPose } from "./Spin";
import { surfaces } from "./Surfaces";
import { sprayLayer } from "./Spray";
import { Monogram, letterpress } from "./Monogram";
import { paperRenderer } from "./Paper";
import { bindBloom } from "./BloomInput";
const cues = [
  [
    "Tap to ripple · Drag to spin",
    "Toca para crear ondas · Arrastra para girar",
  ],
  [
    "← Shrink · Tap to bloom · Grow →",
    "← Reducir · Toca para florecer · Ampliar →",
  ],
  ["Tap to splash", "Toca para salpicar"],
  ["Tap to scatter", "Toca para dispersar"],
  [
    "Tap to recolor · Drag to unfold",
    "Toca para cambiar el color · Arrastra para abrir",
  ],
  ["Tap to change inks · Drag to turn", "Toca para cambiar de tinta · Arrastra para girar"],
];
export function Sculpture({
  active,
  es,
  material,
  onInk,
}: {
  onInk: (id: number) => void;
  es: boolean;
  active: number;
  material: MutableRefObject<number>;
}) {
  const grip = useRef<HTMLButtonElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const wake = useRef<((visible: boolean) => void) | null>(null);

  useScrollScene(
    host,
    (_, rect, height, quiet) => {
      progress.current = quiet
        ? 0
        : limit((rect.height * 0.18 - rect.top) / height);
      wake.current?.(rect.bottom > 0 && rect.top < height);
    },
    "measure",
  );
  useEffect(() => {
    const el = host.current!;
    const spin = new Spin();
    const layer = surfaces(el);
    let paper: ReturnType<typeof paperRenderer> | undefined;
    const letters = letterpress(el);
    const spray = sprayLayer(el.querySelector<HTMLCanvasElement>(".spray")!);
    let finish = material.current;
    let revealGarden = 1;
    let energy = 0,
      materialTime = 0;
    const detach = grip.current
      ? bindBloom(grip.current, spin, resume, material, el)
      : null;
    const canvas = el.querySelector("canvas")!;
    const fallbackEl = el.querySelector<HTMLElement>(".offline")!;
    let gl: ReturnType<typeof createGlass> = null;
    let cpu: ReturnType<typeof softwareGlass> = null;
    const backup = el.querySelector<HTMLCanvasElement>(".software")!;
    const gpuSize = new FrameBudget(),
      turnClock = new TurnClock();
    let cssWidth = 450,
      ratio = window.devicePixelRatio || 1,
      size = 1024;
    gpuSize.setSize(cssWidth, ratio, true);
    let warmup = 0;
    function matchCanvas() {
      const pixels = gpuSize.size;
      if (canvas.width !== pixels) {
        canvas.width = canvas.height = pixels;
      }
    }
    function ready() {
      if (!painted) {
        painted = true;
        el.classList.add("live");
      }
    }
    function still() {
      cpu?.dispose();
      cpu = null;
      painted = false;
      el.classList.remove("live");
    }
    let covered = false;
    let visible = false,
      attempted = false,
      painted = false,
      frame = 0,
      last = 0,
      t = 0;
    let lastPose = "";
    let x = 0,
      y = 0,
      xTo = 0,
      yTo = 0,
      scroll = 0;
    const form = 1,
      local = 0;
    const color = [...palettes[0]];
    let quiet = quietMode();
    function preference() {
      quiet = quietMode();
      if (quiet) xTo = yTo = 0;
      resume();
    }
    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width <= 0) return;
      cssWidth = width;
      ratio = window.devicePixelRatio || 1;
      gpuSize.setSize(width, ratio, true);
      size = Math.min(
        1520,
        Math.round(width * Math.min(3, Math.max(1.5, ratio))),
      );
      if (gl && material.current === 0) matchCanvas();
      resume();
    });
    const pointer = (e: PointerEvent) => {
      if (!visible || spin.held || quiet || e.pointerType === "touch") return;
      xTo = (e.clientX / window.innerWidth - 0.5) * 0.48;
      yTo = (e.clientY / window.innerHeight - 0.5) * 0.42;
      resume();
    };
    function frameAt(now: number) {
      // Keep the current frame token during setup. A synchronous renderer
      // fallback may call resume(), which must not schedule a second loop.
      if (!visible || document.hidden || covered) {
        frame = 0;
        return;
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const calm = quiet;
      const step = turnClock.advance(dt);
      if (!spin.held) t += step;
      if (spin.moving) {
        spin.step(dt, calm);
        el.style.translate = spin.moving
          ? 100 * spin.offsetX + "% " + 100 * spin.offsetY + "%"
          : "";
      }
      const blend = 1 - Math.exp(-dt * 8.5);
      scroll += (progress.current - scroll) * blend;
      x += (xTo - x) * blend;
      y += (yTo - y) * blend;
      // Tilt the axis while keeping the flower face-on during its idle roll.
      const clock = calm ? t * 0.29 : t;
      const angle = 0.19 + (calm ? 0.08 : 0.397) * Math.sin(clock * 1.12);
      const yaw =
        -0.18 * Math.cos(clock * 0.94) +
        (calm ? 0.065 : 0.258) * Math.sin(clock * 1.22);
      const ax = angle + y + scroll * 0.56;
      const ay = yaw + x;
      const roll = clock * 0.366 + 0.062 * Math.sin(clock * 1.13);
      const az = 0.45 + roll + scroll * 1.48;
      const selected = material.current;
      if (selected !== finish) {
        spin.clearWaves();
        finish = selected;
        warmup = 0;
        if (selected === 1 && !calm) revealGarden = 0;
      }
      if (selected === 0 && !attempted) startGlass();
      spin.follow(dt);
      spray.paint(selected, spin.impacts, size, calm);
      const mx = (spin.smoothX - spin.offsetX) * 6.75;
      const my = (spin.smoothY - spin.offsetY) * 6.75;
      if (gl || cpu || selected) {
        const rotated = spin.moving
          ? spinPose(spin.rotation, ax, ay, az)
          : null;
        const pitch = rotated?.[0] ?? ax,
          swivel = rotated?.[1] ?? ay,
          bank = rotated?.[2] ?? az;
        energy +=
          ((spin.held ? 1 : 0) - energy) *
          (1 - Math.exp(-dt * (spin.held ? 8 : 2.5)));
        materialTime += step * (calm ? 0.4 : 1);
        if (selected === 5) {
          layer.chrome();
          paper ??= paperRenderer(el.querySelector<HTMLCanvasElement>(".paper-form")!, onInk);
          paper.draw(spin, cssWidth, ratio, materialTime, pitch, swivel, bank, energy, calm);
        } else if (selected === 4) {
          layer.chrome();
          letters(spin, materialTime, dt, calm);
        } else if (selected) {
          if (selected === 1)
            revealGarden = spin.held
              ? 1
              : Math.min(1, revealGarden + dt * 1.27);
          layer.draw(
            selected,
            materialTime,
            pitch,
            swivel,
            bank,
            cssWidth,
            ratio,
            az,
            energy,
            {
              bloom: spin.bloom * (1 - 0.84 * (1 - revealGarden) ** 2),
              mx,
              my,
              impacts: spin.impacts,
              proximity: spin.proximity,
              pulse: spin.pulse,
            },
            spin.moving ? spin.css() : "",
          );
        } else {
          layer.chrome();
          const hit = spin.impacts[0];
          const field = {
            x: mx,
            y: -my,
            pull: 0.44 * spin.proximity + energy * 0.56,
            ax: hit?.x ?? 0,
            ay: -(hit?.y ?? 0),
            age: hit?.age ?? 3,
          };
          if (gl) {
            if (++warmup > 8) gpuSize.sample(dt * 1000, true);
            matchCanvas();
            gl.draw(t, pitch, swivel, bank, form, color, local, field);
            ready();
          } else
            cpu?.draw(
              t,
              pitch,
              swivel,
              bank,
              form,
              color,
              cssWidth,
              ratio,
              local,
              az,
              field,
            );
        }
      } else {
        layer.chrome();
        // Continuous fallback roll runs on the compositor. Only update the
        // outer transform for scroll and pointer movement.
        const offset = -(scroll * 1.48 + (calm ? roll : 0));
        const pose =
          "perspective(1700px) " +
          (spin.moving ? spin.css() : "") +
          "rotateX(" +
          (y + 0.5 * (angle - 0.19) + scroll * 0.28) +
          "rad) rotateY(" +
          (x + 0.5 * (yaw + 0.18)) +
          "rad) rotateZ(" +
          (offset + y * 0.35 + (calm ? 0.026 * Math.sin(t * 0.43) : 0)) +
          "rad)";
        if (pose !== lastPose) {
          lastPose = pose;
          fallbackEl.style.transform = pose;
        }
      }
      frame = requestAnimationFrame(frameAt);
    }
    function resume() {
      if (!visible || document.hidden || covered || frame) return;
      last = 0;
      frame = requestAnimationFrame(frameAt);
    }
    function failed() {
      gl = null;
      painted = false;
      el.classList.remove("live");
      el.dataset.renderer = "software";
      try {
        cpu = softwareGlass(backup, ready, still, true);
      } catch {
        still();
      }
      resume();
    }
    function startGlass() {
      attempted = true;
      try {
        gl = createGlass(canvas, true);
      } catch {
        gl = null;
      }
      if (!gl) failed();
      else el.dataset.renderer = "webgl";
    }
    function visibility() {
      if (document.hidden || !visible || covered) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        return;
      }
      el.dataset.started = "true";
      resume();
    }
    const coverChanged = () => {
      covered = !!document.querySelector("dialog[open]");
      visibility();
    };
    document.addEventListener("studio-overlay", coverChanged);
    coverChanged();
    wake.current = (inFrame) => {
      visible = inFrame;
      el.classList.toggle("in-view", visible);
      visibility();
    };
    preference();
    resize.observe(el);

    canvas.addEventListener("webglcontextlost", failed);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    motionPreference().addEventListener("change", preference);
    return () => {
      document.removeEventListener("studio-overlay", coverChanged);
      detach?.();
      layer.dispose();
      paper?.dispose();
      wake.current = null;
      cancelAnimationFrame(frame);
      gl?.dispose();
      cpu?.dispose();
      resize.disconnect();

      canvas.removeEventListener("webglcontextlost", failed);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", visibility);
      motionPreference().removeEventListener("change", preference);
    };
  }, [material, onInk]);
  return (
    <>
      <div className="object" ref={host} aria-hidden="true">
        <div className="offline" data-selected="1">
          <div className="figure object-1">
            <img
              src="/bloom-hd.webp"
              alt=""
              loading="eager"
              fetchPriority={active === 0 ? "high" : "low"}
              className="base"
            />
          </div>
        </div>
        <canvas className="hardware" width="560" height="560" />
        <canvas className="software" width="1" height="1" />
        <canvas className="organic" width="1" height="1" />
        <img alt="" className="swatch-fallback" />
        <canvas className="paper-form" width="1" height="1" />
        <Monogram />
        <canvas className="spray" width="1" height="1" />
      </div>
      <button
        type="button"
        ref={grip}
        className="bloom-grip"
        aria-label={
          active === 1
            ? es
              ? "Toca para hacer florecer el jardín. Arrastra a la derecha para agrandar las flores y a la izquierda para reducirlas. También puedes usar las flechas."
              : "Tap to bloom. Drag right to grow the flowers, left to shrink them. You can also use the arrow keys."
            : (active === 4 || active === 5)
              ? cues[4][es ? 1 : 0]
              : active
                ? cues[active][es ? 1 : 0] +
                  (es ? " · Arrastra para girar" : " · Drag to spin")
                : es
                  ? "Toca el cromo para crear ondas o arrastra para girar la flor"
                  : "Tap to send a ripple through the chrome or drag to spin"
        }
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Escape"
      >
        <span key={active} aria-hidden="true">
          {cues[active][es ? 1 : 0]}
        </span>
      </button>
    </>
  );
}
