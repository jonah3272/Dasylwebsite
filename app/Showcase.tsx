"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { projects, categories, photoProps, type Project } from "./projects";
import { SaveProject } from "./Brief";
import { limit, ease, useScrollScene } from "./Motion";
// Full-size artwork paired with individual print and digital applications.
const programme = [
  ["frutiva", "frutiva", "frutiva-bowl", "frutiva-hand", "frutiva-drink"],
  [
    "epicurean",
    "epicurean",
    "epicurean-tote",
    "epicurean-dark",
    "epicurean-salt",
  ],
  ["amazu", "amazu-plum", "amazu-cup", "amazu-berry", "amazu-box"],
  ["tomate", "tomate", "tomate-coffee", "tomate-bread", "tomate-story"],
  [
    "colossus",
    "colossus-pool",
    "colossus-drink",
    "colossus-sport",
    "colossus-line",
  ],
].map(([slug, primary, ...details]) => ({
  project: projects.find((p) => p.slug === slug)!,
  primary,
  details,
}));
const count = programme.length;
const pad = (n: number) => String(n).padStart(2, "0");

export function Reel({ es }: { es: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ at, was, reverse }, setFrame] = useState({
    at: 0,
    was: -1,
    reverse: false,
  });
  const [active, setActive] = useState(false);
  // Drive the print pair in opposite directions as it enters the viewport.
  // No scroll capture, fixed stage, or wheel handler.
  useScrollScene(ref, (node, rect, height, reduce) => {
    const entry = reduce
      ? 1
      : ease((height - rect.top) / Math.min(rect.height * 0.72, height * 0.65));
    node.style.setProperty("--arrival", String(1 - entry));
  });
  const inFrame = useRef(false);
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
    const element = ref.current!;
    const visibility = () => {
      setActive(inFrame.current && !document.hidden);
    };
    const intersection = new IntersectionObserver(([entry]) => {
      inFrame.current = entry.isIntersecting;
      visibility();
    });
    intersection.observe(element);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      intersection.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    const tick = window.setTimeout(() => advance(1), 5600);
    return () => window.clearTimeout(tick);
  }, [active, at]);
  return (
    <div ref={ref} className={"reel-scroll" + (active ? " rolling" : "")}>
      <div
        className="stage"
        role="region"
        aria-label={es ? "Proyectos seleccionados" : "Selected work"}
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
          draggable={false}
        >
          {programme.map(({ primary, project, details }, i) => (
            <div
              aria-hidden={i !== at}
              key={project.slug}
              className={
                "spread spread-" +
                project.slug +
                (i === at ? " current" : i === was ? " previous" : "")
              }
            >
              <div className="negative primary">
                <div className="film">
                  <img
                    {...photoProps(primary, "(max-width: 620px) 95vw, 68vw")}
                    loading={i === 0 ? "eager" : "lazy"}
                    alt={
                      project.images.find((img) => img[0] === primary)?.[
                        1 + l
                      ] || project.alt[l]
                    }
                    decoding="async"
                  />
                </div>
              </div>
              <div className="negative secondary">
                <div className="film">
                  {details.map((src, k) => (
                    <div className="study" key={k}>
                      <img
                        {...photoProps(src, "(max-width: 620px) 90vw, 35vw")}
                        alt=""
                        loading={i === 0 && k === 0 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </a>
        <div className="film-controls">
          <span className="counter">
            {pad(at + 1)} <span>/ {pad(count)}</span>
          </span>
          <div className="caption">
            <a key={at} data-project={target.slug} href={prefix + target.slug}>
              {target.name}
            </a>
            <span>
              {target.categories.map((c) => categories[c][l]).join(" · ")}
            </span>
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
        <div className="track" aria-hidden="true">
          <span
            key={at + (active ? "a" : "i")}
            style={{ transform: "scaleX(" + (at + 1) / count + ")" }}
          />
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
