"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignJustify,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  List,
  X,
  ZoomIn,
} from "lucide-react";
import {
  projects,
  categories,
  imagePath,
  photoProps,
  dimensions,
  type Project,
} from "./projects";
import { Playground } from "./Sculpture";
import { Poster } from "./Poster";
import { Profile, DetailsSequence } from "./Studio";
import { Reel, WorkTile } from "./Showcase";
import { useBrief, SimilarProject, SaveProject } from "./Brief";
import { useProjectFlight } from "./Flight";
import { Duet } from "./Duet";
import { Contact } from "./Contact";
import { limit, ease, useScrollScene } from "./Motion";

type Local = { es: boolean };
function Header({ es, slug }: { es: boolean; slug?: string }) {
  useProjectFlight();
  const [open, toggle] = useState(false);
  const root = es ? "/es" : "/";
  const url = slug ? "/work/" + slug : "";
  const links = [
    ["work", es ? "Proyectos" : "Work"],
    ["services", es ? "Servicios" : "Services"],
    ["about", es ? "Sobre mí" : "About"],
    ["playground", "Playground"],
  ];
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [es]);
  return (
    <header id="top">
      <a
        className="logo"
        aria-label={es ? "Dasyl Suman · Inicio" : "Dasyl Suman · Home"}
        href={root}
        onClick={() => toggle(false)}
      >
        DS
      </a>
      <nav
        id="navigation"
        aria-label={es ? "Principal" : "Main"}
        className={open ? "open" : ""}
      >
        {links.map(([id, label]) => (
          <a
            key={id}
            aria-label={label}
            onClick={() => toggle(false)}
            href={(slug ? root : "") + "#" + id}
          >
            <span className="roller">
              <span data-label={label}>{label}</span>
            </span>
          </a>
        ))}
      </nav>
      <div className="tools">
        <div className="locale" aria-label={es ? "Idioma" : "Language"}>
          <a
            lang="en"
            href={url || "/"}
            aria-current={!es ? "page" : undefined}
            aria-label="English"
          >
            EN
          </a>
          <span>/</span>
          <a
            lang="es"
            href={"/es" + url}
            aria-current={es ? "page" : undefined}
            aria-label="Español"
          >
            ES
          </a>
        </div>
        <a
          className="pill"
          href={slug ? "#contact" : "#services"}
          onClick={() => toggle(false)}
        >
          {slug
            ? es
              ? "Hablemos"
              : "Let’s talk"
            : es
              ? "Crear proyecto"
              : "Start a project"}
        </a>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? (es ? "Cerrar" : "Close") : es ? "Menú" : "Menu"}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <AlignJustify />}
        </button>
      </div>
    </header>
  );
}

function Hero({ es }: Local) {
  return (
    <div className="intro">
      <Header es={es} />
      <Poster es={es} />
    </div>
  );
}
function Work({ es }: Local) {
  const [list, setList] = useState(false);
  const [filter, setFilter] = useState(-1);
  const { saved } = useBrief();
  const [restored, ready] = useState(false);
  const returned = useRef(false);
  useEffect(() => {
    try {
      const prefs = JSON.parse(sessionStorage.getItem("ds-archive") || "{}");
      setList(prefs.list === true);
      if ([-1, 0, 1, 2, 3].includes(prefs.filter)) {
        setFilter(prefs.filter);
      }
    } catch {}
    ready(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    if (filter === 3 && !saved.length) {
      setFilter(-1);
      return;
    }
    try {
      sessionStorage.setItem("ds-archive", JSON.stringify({ list, filter }));
    } catch {}
  }, [filter, list, saved.length, restored]);
  useEffect(() => {
    if (!restored || returned.current || !location.hash.startsWith("#piece-"))
      return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) {
      setFilter(-1);
      return;
    }
    const frame = requestAnimationFrame(() => {
      returned.current = true;
      target.scrollIntoView({ behavior: "instant", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [restored, filter]);
  const l = es ? 1 : 0;
  const shown = projects.filter((p) =>
    filter === 3
      ? saved.includes(p.slug)
      : filter < 0 || p.categories.includes(filter),
  );
  return (
    <section id="work" className="work">
      <Reel es={es} />
      <Duet es={es} />
      <div className="work-header" id="archive">
        <h2>
          {es ? "Proyectos" : "Project archive"}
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
              aria-pressed={filter === 3}
              onClick={() => setFilter(filter === 3 ? -1 : 3)}
            >
              {es ? "Guardados" : "Saved"} ({saved.length})
            </button>
          )}
        </div>
        {saved.length > 0 && (
          <a className="use-refs" href="#contact">
            {es ? "Ver mi brief" : "View my brief"}{" "}
            <ArrowDownRight aria-hidden="true" size={18} />
          </a>
        )}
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
  );
}

export function Home({ es }: Local) {
  return (
    <main lang={es ? "es" : "en"}>
      <Hero es={es} />
      <Work es={es} />
      <Profile es={es} />
      <Playground es={es} />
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
  cover,
}: {
  src: string;
  alt: string;
  label: string;
  open: () => void;
  cover: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useScrollScene(ref, (node, rect, h, reduce) => {
    const entry =
      reduce || cover
        ? 1
        : ease((h - rect.top) / Math.min(h * 0.39, rect.height * 0.62));
    const drift = reduce
      ? 0
      : cover
        ? limit(-rect.top / rect.height)
        : 1 - entry;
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
        {...photoProps(src, cover ? "96vw" : "(max-width:620px) 96vw, 65vw")}
        alt={alt}
        loading={cover ? "eager" : "lazy"}
      />
      <ZoomIn size={22} aria-hidden="true" />
    </button>
  );
}

function Artwork({ project: p, es }: { project: Project; es: boolean }) {
  const l = es ? 1 : 0;
  const images: [string, string, string][] = [
    [p.cover || p.slug, ...p.alt],
    ...p.images,
  ];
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
        cover={i === 0}
        open={() => {
          setActive(i);
          viewer.current?.showModal();
        }}
      />
    );
  }
  const credit = p.slug === "aperta" || p.slug === "epicurean";
  return (
    <>
      <div className="case-cover">{figure(0)}</div>
      <div className="case-info">
        <div className="credits">
          <div>
            <span>{es ? "Sector" : "Industry"}</span>
            {p.industry[l]}
          </div>
          <div>
            <span>{es ? "Trabajo" : "Scope"}</span>
            {p.categories.map((c) => categories[c][l]).join(" · ")}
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
      <DetailsSequence project={p} es={es} />
      <Palette colors={p.palette} es={es} />
      {p.images.length > 0 && (
        <div className={"case-images case-" + p.slug}>
          {p.images.map((img, i) => figure(i + 1))}
        </div>
      )}
      <dialog
        ref={viewer}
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
  return (
    <main lang={es ? "es" : "en"}>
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
        <div className="case-title">
          <h1>{p.name}</h1>
          <div className="case-actions">
            <SaveProject es={es} p={p} />
            <a href={(prefix || "/") + "#piece-" + p.slug}>
              <Grid2X2 size={18} />
              {es ? "Todos los proyectos" : "All work"}
            </a>
          </div>
        </div>
        <Artwork es={es} project={p} />
        {(index === 0 || index === 1) && (
          <a href={(prefix || "/") + "#origins"} className="return-duet">
            {es ? "Comparar Amazu y Frutiva" : "Compare Amazu and Frutiva"}{" "}
            <ArrowUpRight aria-hidden="true" size={18} />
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
