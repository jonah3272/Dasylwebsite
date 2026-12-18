"use client";
import { useState, useEffect, useRef, type PointerEvent, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import {
  projects,
  categories,
  thumbnail,
  photoProps,
  plates,
  type Project,
} from "./projects";
import { SaveProject, useBrief } from "./Brief";
import { limit, ease, useScrollScene, quietMode } from "./Motion";
// Each story shows the finished work at three scales. The central image is
// framed independently so the product stays in view on narrow screens.
const programme = [
  {
    slug: "frutiva",
    title: ["Frutiva", "Açaí"],
    details: ["frutiva-bag", "frutiva-hand", "frutiva-bowl"],
    colors: ["#260040", "#74049a", "#ff4994", "#fff2e9"],
    line: [
      "I drew three berries in place of the dot on the i, then carried that mark from the storefront to the cup.",
      "Dibujé tres bayas en lugar del punto de la i y llevé ese detalle del letrero de la tienda al vaso.",
    ],
  },
  {
    slug: "epicurean",
    title: ["Epicurean", "Andes"],
    details: ["epicurean-tote", "epicurean", "epicurean-dark"],
    colors: ["#f9d8d1", "#e99280", "#fdecdb", "#391910"],
    line: [
      "The pink comes from the salt itself. The illustration wraps around the grinder like a mountain range.",
      "El rosado viene de la propia sal. La ilustración de la cordillera rodea el molinillo.",
    ],
  },
  {
    slug: "amazu",
    title: ["Amazu"],
    details: ["amazu-paper", "amazu-cup", "amazu-berry"],
    colors: ["#210f17", "#542139", "#bf8458", "#ffe8ca"],
    line: [
      "The skin of açaí became the color of the ink. Its leaves became a pattern you can feel on the paper.",
      "La cáscara del açaí le dio su color a la tinta. Las hojas se volvieron un relieve que se siente al tocar el papel.",
    ],
  },
  {
    slug: "tomate",
    title: ["Tomate", "Nota"],
    details: ["tomate-coffee", "tomate-story", "tomate-bread"],
    colors: ["#002c20", "#006954", "#91cc7f", "#fffacc"],
    line: [
      "Bread breaks through a headline. A glass of juice answers a question. Each post starts with the food.",
      "Un pan se cruza con el titular. Un vaso de jugo responde a una pregunta. Cada publicación empieza por el alimento.",
    ],
  },
  {
    slug: "colossus",
    title: ["Colossus"],
    details: ["colossus-sport", "colossus-drink", "colossus-pool"],
    colors: ["#062139", "#056187", "#ffd298", "#ffe4bf"],
    line: [
      "Six flavors, one illustration. Each can’s band of color carries into the fruit, clothing and props in the campaign.",
      "Seis sabores, una ilustración. La franja de color de cada lata se repite en las frutas, la ropa y la utilería de la campaña.",
    ],
  },
].map(entry => ({
  ...entry,
  project: projects.find(p => p.slug === entry.slug)!,
  primary: entry.details[1],
}));
const count = programme.length;
const pad = (n: number) => String(n).padStart(2, "0");

export function Reel({ es }: { es: boolean }) {
  const {start} = useBrief();
  const ref = useRef<HTMLDivElement>(null);
  const [{ at, was, reverse }, setFrame] = useState({
    at: 0,
    was: -1,
    reverse: false,
  });
  const [active, setActive] = useState(false);
  const [holding, hold] = useState(false);
  const [focused, setFocused] = useState(false);
  const touch = useRef<{
    id: number;
    x: number;
    y: number;
    width: number;
    start: number;
    moved: boolean;
    distance: number;
  } | null>(null);
  const blockClick = useRef(false);
  function grab(e: PointerEvent<HTMLAnchorElement>) {
    if (!e.isPrimary || e.button !== 0 || touch.current) return;
    blockClick.current = false;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    touch.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: e.timeStamp,
      width: el.getBoundingClientRect().width,
      moved: false,
      distance: 0,
    };
    hold(true);
  }
  function lean(el: HTMLAnchorElement, x = 0, y = 0) {
    el.style.setProperty("--tilt-x", String(x));
    el.style.setProperty("--tilt-y", String(y));
  }
  function pull(e: PointerEvent<HTMLAnchorElement>) {
    if (!touch.current && e.pointerType === "mouse" && !quietMode()) {
      const {width, height, left, top} = e.currentTarget.getBoundingClientRect();
      lean(e.currentTarget, (e.clientX - left) / width - 0.5, (e.clientY - top) / height - 0.5);
    }
    const g = touch.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < 7) return;
      blockClick.current = true;
      if (Math.abs(dx) < Math.abs(dy)) {
        drop(e, true);
        return;
      }
      g.moved = true;
      if (was !== -1) setFrame({ at, was: -1, reverse: false });
      // A second swipe may start before the first one finishes settling.
      e.currentTarget.querySelectorAll(".spread").forEach((frame) => {
        frame.getAnimations().forEach((animation) => animation.cancel());
      });
    }
    g.distance = limit(dx / g.width, -1, 1);
    const el = e.currentTarget;
    el.style.setProperty("--pull", 100 * g.distance + "%");
    const next =
      programme[(at + count + (dx < 0 ? 1 : -1)) % count].project.slug;
    if (el.dataset.peeking === next) return;
    el.dataset.peeking = next;
    el.style.setProperty("--edge-in", dx < 0 ? "100%" : "-100%");
    el.querySelectorAll<HTMLElement>(".spread").forEach((frame) => {
      frame.toggleAttribute(
        "data-incoming",
        frame.dataset.slug === el.dataset.peeking,
      );
    });
  }
  function drop(e: PointerEvent<HTMLAnchorElement>, cancel = false) {
    const g = touch.current;
    if (!g || g.id !== e.pointerId) return;
    touch.current = null;
    hold(false);
    const el = e.currentTarget;
    if (el.hasPointerCapture(g.id)) el.releasePointerCapture(g.id);
    if (!g.moved) return;
    const step = g.distance < 0 ? 1 : -1;
    const speed =
      Math.abs(g.distance * g.width) / Math.max(1, e.timeStamp - g.start);
    const commit =
      !cancel &&
      (Math.abs(g.distance) > 0.15 ||
        (speed > 0.34 && Math.abs(g.distance * g.width) > 22));
    const incoming = el.querySelector<HTMLElement>("[data-incoming]")!;
    const outgoing = el.querySelector<HTMLElement>(".current")!;
    // Continue from the actual release position. Keep the browser in charge of
    // vertical scrolling, even on a full-height spread.
    const settle = (frame: HTMLElement, from: number, to: number) => {
      const pos = (n: number) => "translate3d(" + 100 * n + "%,0,0)";
      frame.animate(
        [
          { transform: pos(from), visibility: "visible" },
          { transform: pos(to), visibility: "visible" },
        ],
        {
          duration: Math.max(180, Math.abs(to - from) * 470),
          easing: "cubic-bezier(.18,.72,.22,1)",
        },
      );
    };
    settle(outgoing, g.distance, commit ? -step : 0);
    settle(incoming, g.distance + step, commit ? 0 : step);
    incoming.removeAttribute("data-incoming");
    delete el.dataset.peeking;
    if (commit)
      setFrame({ at: (at + step + count) % count, was: -1, reverse: step < 0 });
  }
  const inFrame = useRef(false);
  // Drive the print pair in opposite directions as it enters the viewport.
  // No scroll capture, fixed stage, or wheel handler.
  useScrollScene(
    ref,
    (node, rect, height, reduce) => {
      const entry = reduce
        ? 1
        : ease(
            (height - rect.top) / Math.min(rect.height * 0.79, height * 0.74),
          );
      node.style.setProperty("--arrival", String(1 - entry));
      // Don't advance a project while only the top edge peeks below the hero.
      const coverage = Math.min(rect.bottom, height) - Math.max(rect.top, 0);
      const visible =
        coverage > 0.36 * Math.min(rect.height, height) && !document.hidden;
      if (visible !== inFrame.current) {
        inFrame.current = visible;
        setActive(visible);
      }
    },
    "measure",
  );
  const l = es ? 1 : 0,
    target = programme[at].project;
  const prefix = (es ? "/es" : "") + "/work/";
  function advance(step: number) {
    setFrame((s) => ({
      at: (s.at + count + step) % count,
      was: s.at,
      reverse: step < 0,
    }));
  }
  useEffect(() => {
    if (!active || holding || focused || quietMode()) return;
    const tick = window.setTimeout(() => {
      if (!touch.current) advance(1);
    }, 7400);
    return () => window.clearTimeout(tick);
  }, [active, at, holding, focused]);
  return (
    <div
      ref={ref}
      className={"reel-scroll" + (active && !holding && !focused ? " rolling" : "")}
    >
      <div
        className="stage"
        role="region"
        aria-label={es ? "Proyectos seleccionados" : "Selected work"}
        onFocus={e=>setFocused(e.target.matches(":focus-visible"))}
        onBlur={()=>setFocused(false)}
        onPointerOver={e=>{
          if (e.pointerType === "mouse" && (e.target as Element).closest(".save-project,.visit-study")) hold(true);
        }}
        onPointerOut={e=>{
          if (e.pointerType === "mouse" && (e.target as Element).closest(".save-project,.visit-study")) hold(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            advance(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <a
          className={"projection" + (reverse ? " reverse" : "")}
          data-project={target.slug}
          href={prefix + target.slug}
          aria-label={
            (es ? "Ver proyecto · " : "View project · ") + target.name
          }
          onPointerLeave={(e) => lean(e.currentTarget)}
          onPointerDown={grab}
          onPointerMove={pull}
          onPointerUp={(e) => drop(e)}
          onPointerCancel={(e) => drop(e, true)}
          onLostPointerCapture={(e) => drop(e, true)}
          onClick={(e) => {
            if (blockClick.current && e.detail) { e.preventDefault(); blockClick.current = false; }
          }}
          draggable={false}
        >
          {programme.map(({ project, details, colors, title, line }, i) => (
            <div
              aria-hidden={i !== at}
              key={project.slug}
              data-slug={project.slug}
              style={{
                "--night":colors[0], "--glow":colors[1],
                "--light":colors[2], "--print":colors[3],
              } as CSSProperties}
              className={
                "spread spread-" +
                project.slug +
                (i === at ? " current" : i === was ? " previous" : "")
              }
            >
              <div className="room-light" />
              <div className="wall-label">
                <span>{project.categories.map(c => categories[c][l]).join(" · ")}</span>
                <strong>{title[0]} {title[1] && <em className="emphasis">{title[1]}</em>}</strong>
                <p>{line[l]}</p>
                <span className="visit-study">{es ? "Ver proyecto" : "View project"}</span>
              </div>
              <div className="prints">
                {details.map((src, k) => (
                  <div key={src} className={"print-frame print-" + k + (k === 1 ? " primary" : "")}>
                    <div className="print-surface">
                      <img
                        {...photoProps(src, "(max-width:680px) 90vw, 56vw")}
                        alt={plates(project).find(img => img[0] === src)?.[1+l] || ""}
                        loading={i === 0 ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority="low"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </a>
        <SaveProject compact p={target} es={es} />
        <div className="film-controls">

          <div className="caption">
            <span className="wall-count">{pad(at + 1)} / {pad(count)}</span>
            <a className="similar-link" href="#contact" onClick={()=>start(target)}>
              {es?"Quiero algo similar":"Start a similar project"} <ArrowUpRight size={16}/>
            </a>
          </div>
          <div
            className="film-index"
            role="group"
            aria-label={es ? "Elegir proyecto" : "Choose project"}
          >
            {programme.map(({ project, primary }, i) => (
              <button
                key={project.slug}
                type="button"
                aria-current={i === at ? "true" : undefined}
                aria-label={(es ? "Mostrar " : "Show ") + project.name}
                title={project.name}
                onClick={() => {
                  if (i !== at) advance(i - at);
                }}
              >
                <img {...thumbnail(primary)} alt="" loading="lazy" />
                {i === at && <span key={active && !holding && !focused ? "run" : "idle"} />}
              </button>
            ))}
          </div>
          <div className="transport">
            <a href="#archive">{es ? "Todo el archivo" : "All projects"}</a>
            <button
              aria-label={es ? "Proyecto anterior" : "Previous project"}
              onClick={() => advance(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label={es ? "Proyecto siguiente" : "Next project"}
              onClick={() => advance(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const previews: Record<string, string> = {
  amazu: "amazu-plum",
  frutiva: "frutiva-social",
  epicurean: "epicurean-line",
  hera: "hera",
  aperta: "aperta",
  apex: "apex",
  colossus: "colossus-line",
};

export function WorkTile({
  project: p,
  es,
  list,
}: {
  project: Project;
  es: boolean;
  list: boolean;
}) {
  const l = es ? 1 : 0,
    alt = previews[p.slug];
  const project = useRef<HTMLAnchorElement>(null);
  useScrollScene(project, (el, rect, h, reduced) => {
    if (list || reduced) {
      el.style.removeProperty("--pan");
      el.style.removeProperty("--lift");
      return;
    }
    if (rect.top < h * 0.955 && rect.bottom > 0) {
      if (!el.dataset.exposed) el.dataset.exposed = "true";
    } else if (rect.top > h + 60) {
      delete el.dataset.exposed;
    }
    const pct = limit((h - rect.top) / (h + rect.height));
    el.style.setProperty("--lift", String(1 - ease(pct * 3.7)));
    el.style.setProperty("--pan", String(0.5 - pct));
  });
  return (
    <div className="folio-piece" id={"piece-" + p.slug}>
      <a
        data-project={p.slug}
        className="project"
        ref={project}
        href={(es ? "/es" : "") + "/work/" + p.slug}
      >
        <div
          className="cover"
          data-frame={p.slug}
          style={{
            background: p.palette[0],
          }}
        >
          {!list && (
            <div className="ink-reveal" aria-hidden="true">
              {p.palette.map((color, i) => (
                <i
                  key={i}
                  style={{
                    backgroundColor: color,
                    animationDelay: i * 48 + "ms",
                  }}
                />
              ))}
            </div>
          )}
          <div className="composite">
            <div className={!list && alt ? "top-print paired" : "top-print"}>
              <img
                className="art"
                {...photoProps(
                  p.cover || p.slug,
                  list ? "24vw" : "(max-width:620px) 94vw, 49vw",
                )}
                alt={p.alt[l]}
                loading="lazy"
                decoding="async"
              />
            </div>
            {!list && alt && (
              <img
                className="alternate"
                {...photoProps(alt, "(max-width:620px) 94vw, 49vw")}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
          {!list && (
            <div className="palette-fan" aria-hidden="true">
              {p.palette.slice(0, 5).map((color, i) => (
                <i
                  key={i}
                  style={
                    {
                      background: color,
                      "--swatch-index": i,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}
        </div>
        <div className="title-group">
          <h3>
            {p.name} <ArrowUpRight strokeWidth={1.7} />
          </h3>
          <span>{p.categories.map((c) => categories[c][l]).join(" · ")}</span>
        </div>
      </a>
      <SaveProject p={p} es={es} compact />
    </div>
  );
}
