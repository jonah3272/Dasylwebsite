"use client";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { createGlass, palettes } from "./glass";
import {
  useScrollScene,
  limit,
  ease,
  quietMode,
  motionPreference,
} from "./Motion";
import { softwareGlass } from "./SoftwareGlass";
import { Spin, pose as spinPose } from "./Spin";
import { surfaces } from "./Surfaces";
import { bindBloom } from "./BloomInput";
import { RotateCcw } from "lucide-react";

type Studio = {
  chosen: number;
  serial: number;
  finish: number;
  dx: number;
  dy: number;
  twist: number;
  dragging: boolean;
};
function settings(): Studio {
  return {
    chosen: 0,
    serial: 0,
    finish: 0,
    dx: 0,
    dy: 0,
    twist: 0,
    dragging: false,
  };
}
const names = [
  ["Knot", "Nudo"],
  ["Bloom", "Flor"],
  ["Infinity", "Infinito"],
];

export function Sculpture({
  studio,
  es = false,
  material,
  onForm,
}: {
  es?: boolean;
  material?: MutableRefObject<number>;
  studio?: MutableRefObject<Studio>;
  onForm?: (i: number) => void;
}) {
  const grip = useRef<HTMLButtonElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const wake = useRef<((visible: boolean) => void) | null>(null);

  const hero = !studio;
  useScrollScene(
    host,
    (_, rect, height, quiet) => {
      progress.current = quiet
        ? 0
        : hero
          ? limit((rect.height * 0.18 - rect.top) / height, 0, 1)
          : limit(
              (height * 0.5 - rect.top - rect.height * 0.5) / height,
              -1,
              1,
            );
      wake.current?.(rect.bottom > 0 && rect.top < height);
    },
    "measure",
  );
  useEffect(() => {
    const el = host.current!;
    const spin = new Spin();
    const layer = hero ? surfaces(el) : null;
    let energy = 0,
      materialTime = 0;
    const detach = grip.current ? bindBloom(grip.current, spin, resume) : null;
    const canvas = el.querySelector("canvas")!;
    const fallbackEl = el.querySelector<HTMLElement>(".offline")!;
    let gl: ReturnType<typeof createGlass> = null;
    let cpu: ReturnType<typeof softwareGlass> = null;
    const backup = el.querySelector<HTMLCanvasElement>(".software")!;
    let size = 1024;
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
      scroll = 0,
      twist = 0;
    let form = hero ? 1 : 0,
      from = form,
      to = form,
      elapsed = 0,
      revision = 0;
    let finish = 0;
    const color = [...palettes[0]];
    let quiet = quietMode();
    function preference() {
      quiet = quietMode();
      if (quiet && hero) xTo = yTo = 0;
      resume();
    }
    const resize = new ResizeObserver(([entry]) => {
      const measured = Math.min(
        hero ? 2160 : 1536,
        Math.round(
          entry.contentRect.width *
            (hero
              ? Math.min(4.5, Math.max(2.25, devicePixelRatio * 1.75))
              : Math.min(4, Math.max(1.85, devicePixelRatio * 1.25))),
        ),
      );
      if (measured > 0 && measured !== canvas.width) {
        size = measured;
        canvas.width = canvas.height = size;
        last = 0;
        resume();
      }
    });
    const pointer = (e: PointerEvent) => {
      if (!visible || !hero || spin.held || quiet || e.pointerType === "touch")
        return;
      xTo = (e.clientX / window.innerWidth - 0.5) * 0.48;
      yTo = (e.clientY / window.innerHeight - 0.5) * 0.42;
      resume();
    };
    function frameAt(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const calm = quiet,
        control = studio?.current;
      if (!control?.dragging && !spin.held) t += dt;
      if (spin.moving) {
        spin.step(dt, calm);
        el.style.translate = spin.moving
          ? 100 * spin.offsetX + "% " + 100 * spin.offsetY + "%"
          : "";
      }
      const blend = 1 - Math.exp(-dt * (control?.dragging ? 24 : 8.5));
      if (control) {
        xTo = control.dx;
        yTo = control.dy;
        twist += (control.twist - twist) * blend;
        if (!calm && !control.dragging) elapsed += dt;
        const manual = control.serial !== revision;
        if (manual || elapsed > 6.4) {
          revision = control.serial;
          from = form;
          to = manual ? control.chosen : (to + 1) % 3;
          elapsed = 0;
          onForm?.(to);
          fallbackEl.dataset.selected = String(to);
        }
        let delta = to - from;
        if (delta > 1.5) delta -= 3;
        if (delta < -1.5) delta += 3;
        form = calm ? to : (from + delta * ease(elapsed / 1.18) + 3) % 3;
        finish = control.finish;
      }
      scroll += (progress.current - scroll) * blend;
      x += (xTo - x) * blend;
      y += (yTo - y) * blend;
      // Spin in local space, then tilt the spin axis and precess it
      // around the viewer. The home page keeps a gentler, face-on pose.
      const clock = calm ? t * (hero ? 0.29 : 0.18) : t;
      const angle = hero
        ? 0.19 + (calm ? 0.08 : 0.397) * Math.sin(clock * 1.12)
        : (calm ? 0.38 : 0.82) + (calm ? 0.11 : 0.45) * Math.sin(clock * 0.92);
      const yaw = hero
        ? -0.18 * Math.cos(clock * 0.94) +
          (calm ? 0.065 : 0.258) * Math.sin(clock * 1.22)
        : 0.29 * Math.sin(clock * 0.69);
      const ax = angle + y + scroll * 0.56;
      const ay = yaw + x + twist * 0.46;
      const local = hero ? 0 : -clock * 1.93;
      const roll = hero
        ? clock * 0.366 + 0.062 * Math.sin(clock * 1.13)
        : clock * 0.74 + 0.14 * Math.sin(clock * 0.71);
      const az = 0.45 + roll + scroll * 1.48 + twist;
      const selected = material?.current || 0;
      if (gl || cpu || selected) {
        const rotated = spin.moving
          ? spinPose(spin.rotation, ax, ay, az)
          : null;
        const pitch = rotated?.[0] ?? ax,
          swivel = rotated?.[1] ?? ay,
          bank = rotated?.[2] ?? az;
        for (let i = 0; i < 3; i++) {
          const next = palettes[finish][i];
          color[i] += (next - color[i]) * blend;
          if (Math.abs(next - color[i]) < 0.002) color[i] = next;
        }
        energy +=
          ((spin.held ? 1 : 0) - energy) *
          (1 - Math.exp(-dt * (spin.held ? 8 : 2.5)));
        materialTime += dt * (calm ? 0.4 : 1);
        if (selected && layer) {
          layer.draw(
            selected,
            materialTime,
            pitch,
            swivel,
            bank,
            size,
            az,
            energy,
            spin.moving ? spin.css() : "",
          );
        } else {
          layer?.chrome();
          if (gl) {
            gl.draw(t, pitch, swivel, bank, form, color, local);
            ready();
          } else
            cpu?.draw(t, pitch, swivel, bank, form, color, size, local, az);
        }
      } else {
        layer?.chrome();
        // Continuous fallback roll runs on the compositor. Only update the
        // outer transform for scroll and pointer movement.
        const offset = hero
          ? -(scroll * 1.48 + (calm ? roll : 0))
          : 0.45 - az - local;
        const pose =
          "perspective(1700px) " +
          (spin.moving ? spin.css() : "") +
          "rotateX(" +
          ((hero ? y + 0.5 * (angle - 0.19) : 0.54 * Math.sin(ax)) +
            scroll * 0.28) +
          "rad) rotateY(" +
          (hero
            ? x + 0.5 * (yaw + 0.18)
            : 0.51 * Math.sin(ay) + 0.24 * Math.cos(clock)) +
          "rad) rotateZ(" +
          (offset +
            y * 0.35 +
            (hero ? 0 : x * 0.34) +
            (calm ? 0.026 * Math.sin(t * 0.43) : 0)) +
          "rad)";
        if (pose !== lastPose) {
          lastPose = pose;
          fallbackEl.style.transform = pose;
        }
        if (!hero)
          fallbackEl.style.filter =
            finish || Math.abs(twist) > 0.001
              ? "hue-rotate(" + (finish * 108 + twist * 12) + "deg)"
              : "none";
      }
      if (
        gl ||
        material ||
        cpu ||
        spin.moving ||
        !hero ||
        calm ||
        Math.abs(xTo - x) +
          Math.abs(yTo - y) +
          Math.abs(progress.current - scroll) >
          0.0001
      )
        frame = requestAnimationFrame(frameAt);
    }
    function resume() {
      if (!visible || document.hidden || frame) return;
      last = 0;
      frame = requestAnimationFrame(frameAt);
    }
    function failed() {
      gl = null;
      painted = false;
      el.classList.remove("live");
      el.dataset.renderer = "software";
      try {
        cpu = softwareGlass(backup, ready, still, hero);
      } catch {
        still();
      }
      resume();
    }
    function visibility() {
      if (document.hidden || !visible) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      if (!attempted) {
        attempted = true;
        el.dataset.started = "true";
        try {
          gl = createGlass(canvas, hero);
        } catch {
          gl = null;
        }
        if (!gl) failed();
        else el.dataset.renderer = "webgl";
      }
      resume();
    }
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
      detach?.();
      layer?.dispose();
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
  }, [hero, studio, onForm, material]);
  return (
    <>
      <div className="object" ref={host} aria-hidden="true">
        <div className="offline" data-selected={hero ? "1" : "0"}>
          {(hero ? [1] : [0, 1, 2]).map((id) => (
            <div key={id} className={"figure object-" + id}>
              <img
                src={id === 1 ? "/bloom-hd.webp" : "/glass" + id + ".webp"}
                alt=""
                loading={hero ? "eager" : "lazy"}
                fetchPriority={hero ? "high" : "auto"}
                className="base"
              />
            </div>
          ))}
        </div>
        <canvas className="hardware" width="560" height="560" />
        <canvas className="software" width="1" height="1" />
        {hero && (
          <>
            <canvas className="organic" width="1" height="1" />
            <img alt="" className="swatch-fallback" />
          </>
        )}
      </div>
      {hero && (
        <button
          type="button"
          ref={grip}
          className="bloom-grip"
          aria-label={
            es
              ? "Arrastra para girar la flor o toca para darle impulso"
              : "Drag to rotate the flower or tap to spin"
          }
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Escape"
        >
          <span aria-hidden="true">{es ? "Gira la flor" : "Drag to spin"}</span>
        </button>
      )}
    </>
  );
}

export function Playground({ es }: { es: boolean }) {
  const studio = useRef<Studio>(settings());
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(0);
  const start = useRef<{
    pointer: number;
    x: number;
    y: number;
    gain: number;
  } | null>(null);
  function release(e: React.PointerEvent<HTMLDivElement>) {
    if (start.current?.pointer !== e.pointerId) return;
    start.current = null;
    studio.current.dragging = false;
    drag(false);
  }
  const slider = useRef<HTMLInputElement>(null);
  const [dragging, drag] = useState(false);
  function choose(i: number) {
    studio.current.chosen = i;
    studio.current.serial++;
    setActive(i);
  }
  const l = es ? 1 : 0;
  return (
    <section className="lab" data-tone={color} id="playground">
      <div className="lab-head">
        <h2>Playground</h2>
        <button
          className="remix"
          onClick={() => {
            const form = (active + 1 + Math.floor(Math.random() * 2)) % 3;
            const shade = (color + 1 + Math.floor(Math.random() * 2)) % 3;
            const twist = Math.round(Math.random() * 568 - 284);
            studio.current.dx = (Math.random() - 0.5) * 0.94;
            studio.current.dy = (Math.random() - 0.5) * 1.27;
            studio.current.finish = shade;
            studio.current.twist = twist / 100;
            if (slider.current) slider.current.value = String(twist);
            setColor(shade);
            choose(form);
          }}
        >
          {es ? "Nueva mezcla" : "Remix"}
        </button>
      </div>
      <div className="lab-stage">
        <div
          className="orbital"
          tabIndex={0}
          role="group"
          aria-label={
            es
              ? "Arrastra o usa las flechas para girar la figura"
              : "Drag or use arrow keys to rotate the sculpture"
          }
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || start.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = {
              pointer: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              gain: Math.min(0.019, 5.3 / e.currentTarget.offsetWidth),
            };
            studio.current.dragging = true;
            drag(true);
          }}
          onPointerMove={(e) => {
            const prev = start.current;
            if (!prev || prev.pointer !== e.pointerId) return;
            studio.current.dx += (e.clientX - prev.x) * prev.gain;
            studio.current.dy += (e.clientY - prev.y) * prev.gain;
            prev.x = e.clientX;
            prev.y = e.clientY;
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={(e) => {
            if (
              !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
                e.key,
              )
            )
              return;
            e.preventDefault();
            if (e.key === "ArrowUp" || e.key === "ArrowDown")
              studio.current.dy += e.key === "ArrowDown" ? 0.26 : -0.26;
            else studio.current.dx += e.key === "ArrowRight" ? 0.26 : -0.26;
          }}
        >
          <Sculpture studio={studio} onForm={setActive} />
        </div>
        <div className={"drag-note" + (dragging ? " dragging" : "")}>
          {es ? "Arrastra para girar" : "Drag to rotate"}
          <span>
            {es
              ? " · Desliza por los bordes para seguir"
              : " · Scroll along the sides"}
          </span>
        </div>
      </div>
      <div className="lab-tools">
        <div className="forms">
          {names.map((n, i) => (
            <button
              key={i}
              onClick={() => choose(i)}
              aria-pressed={active === i}
            >
              {n[l]}
            </button>
          ))}
        </div>
        <label>
          {es ? "Giro" : "Twist"}
          <input
            type="range"
            ref={slider}
            min="-314"
            max="314"
            defaultValue="0"
            onChange={(e) =>
              (studio.current.twist = Number(e.target.value) / 100)
            }
          />
        </label>
        <div className="tones">
          {[
            ["Spectrum", "Espectro"],
            ["Aurora", "Aurora"],
            ["Sunset", "Atardecer"],
          ].map((n, i) => (
            <button
              key={i}
              className={"tone tone-" + i}
              aria-label={n[l]}
              title={n[l]}
              aria-pressed={i === color}
              onClick={() => {
                studio.current.finish = i;
                setColor(i);
              }}
            />
          ))}
          <button
            className="reset"
            aria-label={es ? "Restablecer" : "Reset"}
            onClick={() => {
              studio.current = {
                ...settings(),
                serial: studio.current.serial + 1,
              };
              setColor(0);
              setActive(0);
              if (slider.current) slider.current.value = "0";
            }}
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
