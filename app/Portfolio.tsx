"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Grid2X2,
  List,
  X,
  ZoomIn,
} from "lucide-react";
import {
  projects,
  categories,
  imagePath,
  thumbnail,
  photoProps,
  dimensions,
  plates,
  type Project,
} from "./projects";
import { samples } from "./BoardArt";
import { Poster } from "./Poster";
import { Cinema } from "./Cinema";
import { Profile } from "./Studio";
import { Reel, WorkTile } from "./Showcase";
import { useBrief, SimilarProject, SaveProject } from "./Brief";
import { Header } from "./Header";
import { services, serviceNames, study } from "./directory";
import { Services } from "./Services";
import { Contact } from "./Contact";
import { limit, ease, useScrollScene } from "./Motion";

type Local = { es: boolean };
function Hero({ es }: Local) {
  return (
    <div className="intro">
      <Poster es={es} />
    </div>
  );
}
function Work({ es }: Local) {
  const [list, setList] = useState(false);
  const [filter, setFilter] = useState(-1);
  const { saved, openBoard, services: selected, change } = useBrief();
  const [restored, ready] = useState(false);
  const returned = useRef(false);
  useEffect(() => {
    // Wait until the saved references have hydrated before restoring the
    // saved-only filter. A back/forward cache restore can also change them.
    function restoreArchive() {
      try {
        const prefs = JSON.parse(sessionStorage.getItem("ds-archive") || "{}");
        setList(prefs.list === true);
        const id = prefs.version !== 2 && prefs.filter === 3 ? -2 : prefs.filter;
        if (Number.isInteger(id) && id >= -2 && id < categories.length) setFilter(id);
      } catch {}
      ready(true);
    }
    const frame = requestAnimationFrame(restoreArchive);
    function onShow(e: PageTransitionEvent) {
      if (e.persisted) restoreArchive();
    }
    window.addEventListener("pageshow", onShow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  if (restored && filter === -2 && !saved.length) setFilter(-1);
  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem("ds-archive", JSON.stringify({ list, filter, version: 2 }));
    } catch {}
  }, [filter, list, restored]);
  useEffect(() => {
    if (!restored || returned.current) return;
    const hash = location.hash;
    const piece = hash.startsWith("#piece-");
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    // Restoring a compact index changes the height above deep links. Adjust
    // once on entry, preserving the browser's own back/forward scroll position.
    if (
      !piece &&
      (nav?.type !== "navigate" ||
        (!list && filter === -1) ||
        !["#about", "#studio-films", "#services", "#contact"].includes(hash))
    ) {
      returned.current = true;
      return;
    }
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (!target) {
        if (piece && filter !== -1) setFilter(-1);
        return;
      }
      returned.current = true;
      if (location.hash === hash)
        target.scrollIntoView({
          behavior: "instant",
          block: piece ? "center" : "start",
        });
    });
    return () => cancelAnimationFrame(frame);
  }, [restored, filter, list]);
  const l = es ? 1 : 0;
  const shown = projects.filter((p) =>
    filter === -2
      ? saved.includes(p.slug)
      : filter < 0 || p.categories.includes(filter),
  );
  return (
    <>
    <section id="work" className="work">
      <Reel es={es} />
    </section>
    <Services es={es} selected={selected} change={change} showWork={setFilter} />
    <section className="work archive">
      <div className="work-header" id="archive">
        <h2>
          {filter >= 0 ? categories[filter][l] : es ? "Proyectos" : "Project archive"}
          <sup>({shown.length})</sup>
        </h2>
        <div className="gallery-controls">
          <div className="views">
            <button aria-pressed={!list} onClick={() => setList(false)}>
              <Grid2X2 size={17} strokeWidth={2.2} />
              {es ? "Galería" : "Grid"}
            </button>
            <button aria-pressed={list} onClick={() => setList(true)}>
              <List size={19} strokeWidth={2.2} />
              {es ? "Lista" : "Index"}
            </button>
          </div>
        </div>
      </div>
      <div className="archive-bar">
        <div className="filters">
          {[es ? "Todos" : "All", ...categories.map((c) => c[l])].map(
            (label, i) => (
              <button
                key={label}
                aria-pressed={filter === i - 1}
                onClick={() => setFilter(i - 1)}
              >
                {label}
              </button>
            ),
          )}
          {saved.length > 0 && (
            <button
              aria-pressed={filter === -2}
              onClick={() => setFilter(filter === -2 ? -1 : -2)}
            >
              {es ? "Guardados" : "Saved"} ({saved.length})
            </button>
          )}
        </div>
        <button className="board-open" type="button" onClick={openBoard}>
          <span className="mini-prints" aria-hidden="true">
            {(saved.length ? saved : samples).slice(-3).map(slug=>{
              const p=projects.find(p=>p.slug===slug)!;
              return <img key={slug} {...thumbnail(p.cover||p.slug)} alt=""/>;
            })}
          </span>
          {saved.length
            ? (es?"Mi moodboard":"My moodboard")+" ("+saved.length+")"
            : es?"Crear moodboard":"Build a moodboard"}
        </button>
      </div>
      <div
        className={list ? "work-index" : "work-grid"}
        key={String(list) + filter}
      >
        {shown.map((p) => (
          <WorkTile key={p.slug} project={p} list={list} es={es} />
        ))}
      </div>
    </section>
    </>
  );
}

export function Home({ es }: Local) {
  useEffect(() => {
    // Direct visitors with an old bookmark to the new home of that feature.
    function followOldLink() {
      if (location.hash === "#origins")
        location.replace(study.paths[es ? 1 : 0]);
      else if (location.hash === "#playground") location.replace("#top");
    }
    followOldLink();
    window.addEventListener("hashchange", followOldLink);
    return () => window.removeEventListener("hashchange", followOldLink);
  }, [es]);
  return (
    <main id="top" lang={es ? "es" : "en"}>
      <Header es={es} />
      <Hero es={es} />
      <Work es={es} />
      <Profile es={es} />
      <Contact es={es} builder />
    </main>
  );
}

function Palette({ colors, es }: { colors: string[]; es: boolean }) {
  const [message, announce] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy(color: string) {
    try {
      await navigator.clipboard.writeText(color);
      announce((es ? "Copiado · " : "Copied · ") + color);
    } catch {
      announce(color);
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => announce(""), 2300);
  }
  const row = useRef<HTMLDivElement>(null);
  useScrollScene(row, (node, rect, h, reduce) => {
    const t = reduce ? 1 : limit((h - rect.top) / (h * 0.255));
    node.style.setProperty("--lay", String(t));
  });
  return (
    <div className="swatch-book">
      <div className="swatch-top">
        <strong>{es ? "Paleta" : "Color palette"}</strong>
        <span role="status">
          {message ||
            (es
              ? "Toca un color para copiarlo"
              : "Select a color to copy its code")}
        </span>
      </div>
      <div ref={row} className="case-colors">
        {colors.map((color, i) => (
          <button
            type="button"
            aria-label={(es ? "Copiar " : "Copy ") + color}
            onClick={() => copy(color)}
            key={color}
            style={{
              background: color,
              transform:
                "translate3d(0,clamp(0%, calc(100% + " +
                (i * 80) / colors.length +
                "% - var(--lay,1) * 185%),100%),0)",
            }}
          >
            <span>{color}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Print({
  src,
  alt,
  label,
  open,
}: {
  src: string;
  alt: string;
  label: string;
  open: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useScrollScene(ref, (node, rect, h, reduce) => {
    const entry = reduce
      ? 1
      : ease((h - rect.top) / Math.min(h * 0.39, rect.height * 0.62));
    const drift = reduce ? 0 : 1 - entry;
    node.style.setProperty("--unveil", String(1 - entry));
    node.style.setProperty("--drift", String(drift));
  });
  return (
    <button
      ref={ref}
      className="artwork"
      style={
        {
          "--native-w": dimensions(src)[0] + "px",
          "--native-h": dimensions(src)[1] + "px",
        } as React.CSSProperties
      }
      aria-label={label}
      onClick={open}
    >
      <img
        {...photoProps(src, "(max-width:620px) 96vw, 65vw")}
        alt={alt}
        loading="lazy"
      />
      <ZoomIn size={22} aria-hidden="true" />
    </button>
  );
}

function Artwork({ project: p, es }: { project: Project; es: boolean }) {
  const l = es ? 1 : 0;
  const images = plates(p);
  const [viewing, setViewing] = useState(false);
  function inspect(index: number) {
    setViewing(true);
    setActive(index);
    viewer.current?.showModal();
  }
  const [active, setActive] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const advance = (step: number) =>
    setActive((current) => (current + step + images.length) % images.length);
  function figure(i: number) {
    const source = images[i];
    return (
      <Print
        key={source[0]}
        src={source[0]}
        label={(es ? "Ampliar " : "Enlarge ") + source[1 + l]}
        alt={source[l + 1]}
        open={() => inspect(i)}
      />
    );
  }
  const credit = p.slug === "aperta" || p.slug === "epicurean";
  return (
    <>
      <Cinema project={p} es={es} open={inspect} viewing={viewing} />
      <div className="case-info">
        <div className="credits">
          <div>
            <span>{es ? "Sector" : "Industry"}</span>
            {p.industry[l]}
          </div>
          <div>
            <span>{es ? "Trabajo" : "Scope"}</span>
            {p.categories.map((c, i) => (
              <span className="case-skill" key={c}>
                {i > 0 && " · "}
                <a href={services[c].paths[l]}>{serviceNames[c][l]}</a>
              </span>
            ))}
          </div>
          <div>
            <span>
              {credit
                ? es
                  ? "Dirección de arte y diseño"
                  : "Art direction & design"
                : es
                  ? "Diseño"
                  : "Design"}
            </span>
            Dasyl Suman
          </div>
          {credit && (
            <>
              <div>
                <span>{es ? "Agencia" : "Agency"}</span>Icónica
              </div>
              <div>
                <span>{es ? "Equipo creativo" : "Creative team"}</span>Pablo
                Miño R. & Francisco Saavedra Arana
              </div>
            </>
          )}
          {p.year && (
            <div>
              <span>{es ? "Año" : "Year"}</span>
              {p.year}
            </div>
          )}
          {p.year && (
            <div>
              <span>{es ? "Presentación" : "Applications"}</span>
              {es ? "Propuestas visuales" : "Design mockups"}
            </div>
          )}
        </div>
        <div>
          <h2>{p.concept[l]}</h2>
          <p>{p.approach[l]}</p>
        </div>
      </div>
      <Palette colors={p.palette} es={es} />
      {p.images.length > 0 && (
        <div className={"case-images case-" + p.slug}>
          {p.images.map((img, i) => figure(i + 1))}
        </div>
      )}
      <dialog
        className="full-art"
        ref={viewer}
        onClose={() => setViewing(false)}
        aria-label={p.name}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") advance(1);
          if (e.key === "ArrowLeft") advance(-1);
        }}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
      >
        <button
          className="viewer-close"
          aria-label={es ? "Cerrar" : "Close"}
          onClick={() => viewer.current?.close()}
        >
          <X />
        </button>
        <img
          key={active}
          alt={images[active][1 + l]}
          src={imagePath(images[active][0])}
          style={{
            maxWidth: "min(96vw," + dimensions(images[active][0])[0] + "px)",
            maxHeight: "min(82dvh," + dimensions(images[active][0])[1] + "px)",
          }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 60) advance(dx < 0 ? 1 : -1);
          }}
        />
        <p className="image-notes" aria-live="polite">
          {images[active][1 + l]}
        </p>
        {images.length > 1 && (
          <div className="viewer-nav">
            <button
              onClick={() => advance(-1)}
              aria-label={es ? "Anterior" : "Previous"}
            >
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {active + 1} / {images.length}
            </span>
            <button
              aria-label={es ? "Siguiente" : "Next"}
              onClick={() => advance(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

export function CaseStudy({ es, index }: { es: boolean; index: number }) {
  const p = projects[index];
  const { start } = useBrief();
  const next = projects[(index + 1) % projects.length];
  const bar = useRef<HTMLDivElement>(null);
  useScrollScene(bar, (node) => {
    const page = node.closest("main")?.querySelector("article");
    if (page)
      node.style.transform =
        "scaleX(" +
        limit(
          (innerHeight - page.getBoundingClientRect().top) / page.offsetHeight,
        ) +
        ")";
  });
  const prefix = es ? "/es" : "";
  const other =
    p.slug === "amazu" ? "Frutiva" : p.slug === "frutiva" ? "Amazu" : null;
  const compare = study.paths[es ? 1 : 0];
  return (
    <main id="top" lang={es ? "es" : "en"}>
      <div
        className="case-progress"
        aria-hidden="true"
        ref={bar}
        style={{
          background: "linear-gradient(to right," + p.palette.join(",") + ")",
        }}
      />
      <Header es={es} slug={p.slug} />
      <article className="case">
        <div className="crumb">
          <a href={(prefix || "/") + "#piece-" + p.slug}>
            <ArrowLeft size={18} />
            {es ? "Todos los proyectos" : "All work"}
          </a>
          <span>
            {String(index + 1).padStart(2, "0")} / {projects.length}
          </span>
        </div>
        <div className="case-title">
          <h1>{p.name}</h1>
          <div className="case-actions">
            <SaveProject es={es} p={p} />
            {other ? (
              <a className="pair-link" href={compare}>
                {es ? "Comparar con " : "Compare with "}
                {other} <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            ) : (
              <a href="#contact" onClick={() => start(p)}>
                {es ? "Proyecto similar" : "Start a similar project"}{" "}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <Artwork es={es} project={p} />
        {other && (
          <a className="pair-invite" href={compare}>
            <span className="pair-print" aria-hidden="true">
              <img
                {...photoProps("amazu-plum", "25vw")}
                alt=""
                loading="lazy"
              />
              <img {...photoProps("frutiva", "25vw")} alt="" loading="lazy" />
            </span>
            <span className="pair-prompt">
              <small>
                {es ? "Comparar Amazu y Frutiva" : "Compare Amazu and Frutiva"}
              </small>
              {es ? "Una fruta." : "One fruit."}{" "}
              <em>{es ? "Dos marcas." : "Two brands."}</em>
            </span>
            <ArrowUpRight aria-hidden="true" strokeWidth={1.45} />
          </a>
        )}
        <SimilarProject project={p} es={es} />
        <a
          className="next-case"
          data-project={next.slug}
          href={prefix + "/work/" + next.slug}
        >
          <span>{es ? "Siguiente proyecto" : "Next project"}</span>
          <strong>{next.name}</strong>
          <img
            className="next-image"
            {...photoProps(next.cover || next.slug, "26vw")}
            loading="lazy"
            alt=""
          />
        </a>
      </article>
      <Contact es={es} />
    </main>
  );
}
