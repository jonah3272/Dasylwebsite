"use client";
import {
  useRef,
  useMemo,
  useState,
  useEffect,
  type CSSProperties,
} from "react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { type Project, plates, photoProps } from "./projects";
import { stories, type Take } from "./storyboards";

function Drawing({ slug }: { slug: string }) {
  // Line studies sit alongside, never over, the original artwork.
  const lines: Record<string, string> = {
    amazu: "M5 81 Q62 3 111 14 Q94 88 5 81 M5 81 Q41 39 111 14",
    epicurean: "M-20 68 Q4 78 29 44 T76 32 T109 29 T157 55",
    apego: "M-10 46 Q20 15 58 46 T130 46",
    hera: "M21 86 V37 A39 35 0 1 1 99 37 V86",
    tomate: "M15 38 A45 23 0 1 1 105 38 A45 23 0 1 1 15 38",
    colossus: "M-20 50 Q17 -5 62 40 T140 32",
    vitalia:
      "M32 80 V17 Q32 9 40 9 H80 Q88 9 88 17 V80 Q88 88 80 88 H40 Q32 88 32 80",
    apex: "M-10 100 Q24 23 135 12 Q58 10 -10 100",
  };
  return (
    <svg className="line-study" viewBox="0 0 120 95" aria-hidden="true">
      {slug === "frutiva" ? (
        <g fill="#3a0058">
          <path
            d="M54 21 Q33 19 33 1 Q53 2 54 21 M58 21 Q59 1 83 2 Q83 18 58 21"
            fill="#adcf1a"
          />
          <circle cx="56" cy="38" r="15" />
          <circle cx="38" cy="66" r="15" />
          <circle cx="73" cy="66" r="15" />
        </g>
      ) : slug === "aperta" ? (
        ["#ff5395", "#ffae06", "#05a463", "#00b4d1"].map((color, i) => (
          <path
            key={color}
            fill={color}
            transform={`rotate(${i * 90} 60 48)`}
            d="M60 48 V19 A12 12 0 0 1 84 19 Q84 31 60 48"
          />
        ))
      ) : (
        Array.from({ length: 11 }, (_, i) => {
          const concentric = ["vitalia", "hera", "tomate", "amazu"].includes(
            slug,
          );
          return (
            <path
              key={i}
              d={lines[slug]}
              fill="none"
              stroke="currentColor"
              strokeWidth=".47"
              pathLength={1}
              transform={
                concentric
                  ? `translate(60 45) scale(${1 - i * 0.072}) translate(-60 -45)`
                  : `translate(0 ${i * 3.3 - 15})`
              }
              style={{ animationDelay: i * 0.084 + "s" }}
            />
          );
        })
      )}
    </svg>
  );
}
type Props = {
  project: Project;
  es: boolean;
  open: (index: number) => void;
  viewing: boolean;
};
function sizeFor(which: number, take: Take, finishCount: number) {
  if (typeof take !== "string") return "145vw";
  return which === 0 || (which === 3 && finishCount === 1)
    ? "95vw"
    : "(max-width:700px) 90vw, 49vw";
}
export function Cinema({ project: p, es, open, viewing }: Props) {
  const l = es ? 1 : 0,
    story = stories[p.slug],
    images = plates(p),
    count = story.chapters.length;
  const [scene, set] = useState({ index: 0, prev: -1, run: 0 });
  const [visible, show] = useState(false),
    [held, hold] = useState(false);
  const ref = useRef<HTMLDivElement>(null),
    gesture = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const at = scene.index;

  function cut(n: number) {
    set((s) => ({ index: (n + count) % count, prev: s.index, run: s.run + 1 }));
  }
  useEffect(() => {
    let onscreen = false;
    const sync = () => show(onscreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    });
    observer.observe(ref.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const frames = useMemo(() => {
    const frames: Take[][] = [
      p.slug === "amazu"
        ? [p.cover || p.slug, "amazu-plum"]
        : [p.cover || p.slug],
      [story.poster],
      story.detail,
      story.finish,
    ];
    return frames;
  }, [p, story]);
  function indexOf(take: Take) {
    return images.findIndex(
      ([id]) => id === (typeof take === "string" ? take : take[0]),
    );
  }
  // Give close crops enough resolution to fill the frame. Only prefetch
  // the next scene, selecting the same source as the visible image.
  const next = (at + 1) % count;
  useEffect(() => {
    if (!visible || viewing) return;
    const requested = new Set<string>();
    for (const take of frames[next]) {
      const id = typeof take === "string" ? take : take[0];
      if (requested.has(id)) continue;
      requested.add(id);
      const width = sizeFor(next, take, story.finish.length);
      const img = new Image();
      img.fetchPriority = "low";
      const { src, srcSet, sizes } = photoProps(id, width);
      if (srcSet && sizes) {
        img.sizes = sizes;
        img.srcset = srcSet;
      }
      img.src = src;
      void img.decode().catch(() => {});
    }
  }, [next, frames, story, visible, viewing]);
  function renderShot(which: number, key: number, active: boolean) {
    const shots = frames[which];
    return (
      <div
        key={key}
        className={
          "film-scene shot-" +
          which +
          (active ? " current" : " previous") +
          (key > 0 ? " enter" : "")
        }
        aria-hidden={!active}
        inert={!active}
        data-views={shots.length}
      >
        {which === 1 && (
          <div className="film-type">
            <Drawing slug={p.slug} />
            <span>
              {story.line[0][l]}
              <em>{story.line[1][l]}</em>
            </span>
          </div>
        )}
        {shots.map((take, i) => {
          const index = indexOf(take),
            [id, en, spanish] = images[index];
          const [x, y, z] =
            typeof take === "string"
              ? [50, 50, 1]
              : (take.slice(1) as number[]);
          return (
            <button
              key={i}
              className="film-frame"
              tabIndex={-1}
              aria-label={(es ? "Ampliar " : "Enlarge ") + (es ? spanish : en)}
              onClick={() => {
                if (!swiped.current) open(index);
              }}
              style={
                { "--fx": x + "%", "--fy": y + "%", "--fz": z } as CSSProperties
              }
            >
              <img
                {...photoProps(id, sizeFor(which, take, story.finish.length))}
                alt={es ? spanish : en}
                fetchPriority={key === 0 && i === 0 ? "high" : "auto"}
              />
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <section
      aria-label={es ? "Secuencia del proyecto" : "Project sequence"}
      aria-roledescription={es ? "carrusel" : "carousel"}
      className="cinema"
      data-brand={p.slug}
      data-still={!visible || viewing || held}
      style={
        {
          "--paper-film": story.paper,
          "--ink-film": story.ink,
        } as CSSProperties
      }
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          cut(at + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div
        className="case-cover film-stage"
        ref={ref}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          swiped.current = false;
          gesture.current = { x: e.clientX, y: e.clientY };
          hold(true);
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          if (!gesture.current || !e.isPrimary) return;
          const dx = e.clientX - gesture.current.x,
            dy = e.clientY - gesture.current.y;
          gesture.current = null;
          hold(false);
          if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            swiped.current = true;
            cut(at + (dx < 0 ? 1 : -1));
          }
        }}
        onLostPointerCapture={() => {
          gesture.current = null;
          hold(false);
        }}
      >
        {scene.prev >= 0 && renderShot(scene.prev, scene.run - 1, false)}
        {renderShot(at, scene.run, true)}
      </div>
      <div className="film-desk">
        <div className="film-title">
          <span>
            0{at + 1} / 0{count}
          </span>
          {story.chapters[at][l]}
        </div>
        <div className="film-cues">
          {story.chapters.map((name, i) => (
            <button
              key={i}
              aria-label={
                (es ? "Escena " : "Scene ") + (i + 1) + " · " + name[l]
              }
              aria-current={i === at ? "step" : undefined}
              className={i < at ? "past" : ""}
              onClick={() => cut(i)}
            >
              {i === at && (
                <i key={scene.run} onAnimationEnd={() => cut(at + 1)} />
              )}
            </button>
          ))}
        </div>
        <div className="film-transport">
          <button
            aria-label={es ? "Escena anterior" : "Previous scene"}
            onClick={() => cut(at - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label={es ? "Escena siguiente" : "Next scene"}
            onClick={() => cut(at + 1)}
          >
            <ArrowRight />
          </button>
          <button
            aria-label={es ? "Ampliar obra" : "Enlarge artwork"}
            onClick={() => open(indexOf(frames[at][0]))}
          >
            <Maximize2 />
          </button>
        </div>
      </div>
    </section>
  );
}
