"use client";
import { useEffect, useState, useRef, type CSSProperties } from "react";
import { useBrief } from "./Brief";
import { workPath } from "./directory";
import { projects, photoProps } from "./projects";
import { useScrollScene, limit, quietMode, motionPreference } from "./Motion";

export function Commission({
  id,
  children,
}: {
  id: number;
  children: React.ReactNode;
}) {
  const { services, change } = useBrief();
  return (
    <a
      className="pill"
      href="#contact"
      onClick={() => {
        change([...services, id]);
        requestAnimationFrame(() =>
          document.getElementById("contact")?.focus({ preventScroll: true }),
        );
      }}
    >
      {children}
    </a>
  );
}

export function PrintRack({ es, prints }: { es: boolean; prints: string[][] }) {
  const ref = useRef<HTMLDivElement>(null),
    start = useRef<[number, number] | null>(null);
  const [at, pick] = useState(0),
    [stop, setStop] = useState(false),
    [auto, run] = useState(false);
  const current = projects.find((p) => p.slug === prints[at][0])!;
  const l = es ? 1 : 0;
  useScrollScene(ref, (el, r, h, quiet) => {
    el.style.setProperty(
      "--recede",
      String(quiet ? 0 : limit(-r.top / Math.min(h, r.height))),
    );
  });
  useEffect(() => {
    let visible = false;
    function sync() {
      run(visible && !document.hidden && !quietMode());
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(ref.current!);
    document.addEventListener("visibilitychange", sync);
    motionPreference().addEventListener("change", sync);
    return () => {
      io.disconnect();
      motionPreference().removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    if (stop || !auto) return;
    const t = setTimeout(() => pick((i) => (i + 1) % prints.length), 5600);
    return () => clearTimeout(t);
  }, [at, auto, stop, prints.length]);
  function choose(i: number) {
    setStop(true);
    pick((i + prints.length) % prints.length);
  }
  return (
    <div className="rack" ref={ref}>
      <div
        className="proof-stage"
        data-playing={auto && !stop}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current =
            e.touches.length === 1 ? [t.clientX, t.clientY] : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const t = e.changedTouches[0],
            dx = t.clientX - start.current[0],
            dy = t.clientY - start.current[1];
          start.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            choose(at + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {prints.map(([slug, photo, inset], i) => {
          const p = projects.find((p) => p.slug === slug)!;
          return (
            <div
              className="print-scene"
              data-current={at === i}
              key={slug}
              aria-hidden={at !== i}
              style={
                {
                  "--dark": p.palette[0],
                  "--tint": p.palette[1],
                } as CSSProperties
              }
            >
              <div className="print-rig">
                <div className="plate">
                  <img
                    {...photoProps(photo, "(max-width: 760px) 82vw, 47vw")}
                    fetchPriority={i === 0 ? "high" : "low"}
                    alt={
                      p.images.find((im) => im[0] === photo)?.[1 + l] ||
                      p.alt[l]
                    }
                  />
                </div>
                <div className="plate-detail">
                  <img
                    {...photoProps(inset, "(max-width: 760px) 26vw, 14vw")}
                    alt=""
                  />
                </div>
                <div className="ink-test">
                  {p.palette.map((c) => (
                    <i key={c} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="rack-index">
        <a data-project={current.slug} href={workPath(current.slug, es)}>
          {es ? "Ver proyecto" : "View project"} <b>{current.name}</b>
        </a>
        <div role="group" aria-label={es ? "Ejemplos" : "Examples"}>
          {prints.map(([slug], i) => (
            <button
              type="button"
              key={slug}
              aria-label={projects.find((p) => p.slug === slug)!.name}
              aria-pressed={at === i}
              data-playing={at === i && auto && !stop}
              onClick={() => choose(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
