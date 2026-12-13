"use client";
import { useState, useRef, useEffect, type MouseEvent } from "react";
import { ArrowUpRight, ZoomIn, ZoomOut } from "lucide-react";
import { projects, photoProps, plates } from "./projects";
import { useScrollScene } from "./Motion";
import { study, workPath } from "./directory";
import { Header } from "./Header";
import { Contact } from "./Contact";
import { SaveProject } from "./Brief";

const chapters = [
  {
    id: "identity",
    title: ["Identity", "Identidad"],
    shots: ["amazu-plum", "frutiva"],
    copy: [
      [
        "I drew a sprig of açaí above the soft serifs. The line below the name tells buyers where the fruit comes from.",
        "Una ramita de açaí corona las letras de serifas suaves. Debajo del nombre destaqué el origen boliviano.",
      ],
      [
        "The short, stacked name reads from across the street. Three pink berries take the place of the dot above the i.",
        "El nombre en dos líneas se lee desde la otra vereda. Tres frutos rosados forman el punto de la i.",
      ],
    ],
  },
  {
    id: "color",
    title: ["Color", "Color"],
    shots: ["amazu-berry", "frutiva-texture"],
    copy: [
      [
        "I took the plum and deep green from the skin of the fruit and its leaves. Gold catches the fine lines of the drawings.",
        "El ciruela y el verde profundo vienen de la cáscara y las hojas. El dorado resalta las líneas finas de las ilustraciones.",
      ],
      [
        "I chose violet for the fruit, then paired it with lime, pink and orange, the colors of the toppings at the counter.",
        "Elegí el violeta del açaí y lo combiné con los tonos de las frutas que lo acompañan en el mostrador.",
      ],
    ],
  },
  {
    id: "cups",
    title: ["Cups", "Vasos"],
    shots: ["amazu-cup", "frutiva-hand"],
    copy: [
      [
        "The cup is a canvas for the botanical drawing. As you turn it, gold leaves unfold against the plum background.",
        "Al girar el vaso, las hojas doradas se van descubriendo sobre el fondo ciruela.",
      ],
      [
        "I left the cup clear so the fruit supplies the color. White letters stay legible against the dark açaí.",
        "Dejé que la fruta pusiera el color. El logo blanco se lee sobre el açaí a través del vaso transparente.",
      ],
    ],
  },
  {
    id: "bags",
    title: ["Bags", "Bolsas"],
    shots: ["amazu-bag", "frutiva-bag"],
    copy: [
      [
        "The leaves from the cup return on the olive bag. Open it and the pattern continues on the tissue inside.",
        "Llevé las hojas del vaso a la bolsa verde oliva. Al abrirla, el dibujo continúa en el papel de seda.",
      ],
      [
        "I enlarged the three berries from the logo and placed them in one corner so you can spot the bag in a crowd.",
        "Amplié los tres frutos del logo y los llevé a una esquina para que se reconozca la bolsa a distancia.",
      ],
    ],
  },
];
const brands = ["amazu", "frutiva"].map((slug) =>
  projects.find((p) => p.slug === slug)!,
);
const timing = 9600;
export function Duet({ es }: { es: boolean }) {
  const l = es ? 1 : 0;
  const [at, show] = useState(0);
  const [zoomed, zoom] = useState(false);
  const [selected, select] = useState(false);
  const [ink, tint] = useState(0);
  const [visible, run] = useState(false);
  const wrap = useRef<HTMLElement>(null);
  const sweep = useRef<{ x: number; y: number } | null>(null);
  const chapter = chapters[at],
    color = chapter.id === "color";
  const autoplay = visible && !selected;
  useScrollScene(
    wrap,
    (_, r, h, quiet) =>
      run(
        !quiet && !document.hidden && r.top < h * 0.77 && r.bottom > h * 0.35,
      ),
    "measure",
  );
  useEffect(() => {
    function restore() {
      const id = location.hash.slice(1);
      const found = chapters.findIndex((c) => c.id === id);
      if (found !== -1) {
        show(found);
        select(true);
        zoom(false);
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => {
      show((at + 1) % chapters.length);
      tint(0);
    }, timing);
    const colors = color
      ? window.setInterval(() => tint((c) => (c + 1) % 6), timing / 6)
      : undefined;
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(colors);
    };
  }, [autoplay, at, color]);
  function take(i: number) {
    const n = (i + chapters.length) % chapters.length;
    select(true);
    show(n);
    if (n !== at) {
      zoom(false);
      tint(0);
    }
    history.replaceState(history.state, "", "#" + chapters[n].id);
  }
  function inspect(e: MouseEvent) {
    // A horizontal swipe already changed chapters.
    if (e.detail && sweep.current) return;
    take(at);
    if (color) {
      const swatch = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-ink]",
      );
      tint(
        swatch
          ? Number(swatch.dataset.ink)
          : (ink + 1) % brands[0].palette.length,
      );
    } else zoom(!zoomed);
  }
  const label = color
    ? es
      ? "Siguiente color"
      : "Next color"
    : zoomed
      ? es
        ? "Vista general"
        : "Full view"
      : es
        ? "Ver detalles"
        : "See details";
  const suffix = selected ? "#" + chapter.id : "";
  return (
    <main id="top" lang={es ? "es" : "en"}>
      <Header
        es={es}
        paths={[study.paths[0] + suffix, study.paths[1] + suffix]}
      />
      <article
        className="duet"
        ref={wrap}
        data-chapter={chapter.id}
        data-auto={autoplay}
        data-zoom={zoomed}
        onKeyDown={(e) => {
          if (e.key === "Escape") zoom(false);
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const n =
            (at + (e.key === "ArrowRight" ? 1 : -1) + chapters.length) %
            chapters.length;
          take(n);
          if ((e.target as Element).closest(".duet-chapters"))
            wrap.current
              ?.querySelectorAll<HTMLButtonElement>(".duet-chapters button")
              [n].focus({ preventScroll: true });
        }}
      >
        <div className="crumb">
          <a href={es ? "/es" : "/"}>Dasyl Design Studio</a>
          <span>/</span>
          <a href={(es ? "/es" : "/") + "#archive"}>
            {es ? "Proyectos" : "Work"}
          </a>
          <span>/</span>
          Amazu &amp; Frutiva
        </div>
        <div className="duet-heading">
          <h1>
            {es ? "Una fruta." : "One fruit."}{" "}
            <em>{es ? "Dos marcas." : "Two brands."}</em>
          </h1>
          <p>
            {es
              ? "Diseñé dos identidades para el açaí boliviano. Amazu se dirige al mercado internacional y Frutiva, a las tiendas locales."
              : "Two identities for the same Bolivian açaí. I designed Amazu for export and Frutiva for local shops."}
          </p>
        </div>
        <div className="duet-tools">
          <div
            className="duet-chapters"
            role="group"
            aria-label={es ? "Comparar diseños" : "Compare designs"}
          >
            {chapters.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={at === i}
                onClick={() => take(i)}
              >
                <small aria-hidden="true">0{i + 1}</small>
                {item.title[l]}
                <i key={String(autoplay)} />
              </button>
            ))}
          </div>
          <button
            className="duet-zoom"
            onClick={(e) => {
              sweep.current = null;
              inspect(e);
            }}
          >
            {color ? (
              <span
                style={{
                  background:
                    "linear-gradient(90deg," +
                    brands[0].palette[ink] +
                    " 50%," +
                    brands[1].palette[ink] +
                    " 50%)",
                }}
              />
            ) : zoomed ? (
              <ZoomOut size={18} />
            ) : (
              <ZoomIn size={18} />
            )}
            {label}
          </button>
        </div>
        <div
          className="duet-stage"
          onTouchStart={(e) => {
            const t = e.touches[0];
            sweep.current =
              e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchCancel={() => (sweep.current = null)}
          onTouchEnd={(e) => {
            const p = sweep.current;
            if (!p) return;
            const dx = e.changedTouches[0].clientX - p.x,
              dy = e.changedTouches[0].clientY - p.y;
            if (Math.abs(dx) > 36 && Math.abs(dx) > 1.5 * Math.abs(dy))
              take(at + (dx < 0 ? 1 : -1));
            else sweep.current = null;
          }}
          onPointerDown={(e) => {
            if (e.pointerType !== "touch") sweep.current = null;
          }}
        >
          {brands.map((p, i) => (
            <button
              type="button"
              key={p.slug}
              className="duet-panel"
              data-panel={p.slug}
              aria-label={
                p.name +
                " · " +
                label +
                (es ? " en ambas marcas" : " for both brands")
              }
              aria-pressed={color ? undefined : zoomed}
              onClick={inspect}
            >
              <span className="duet-visual">
                {chapters.map((c, j) => {
                  const photo = c.shots[i];
                  const alt =
                    plates(p).find((image) => image[0] === photo)?.[l + 1] ??
                    (es
                      ? "Textura de la pulpa del açaí"
                      : "Detail of puréed açaí");
                  return (
                    <span
                      key={c.id}
                      aria-hidden={at !== j}
                      className={
                        "pair-frame pair-" + c.id + (at === j ? " current" : "")
                      }
                    >
                      {j > 1 && (
                        <img
                          className="duet-ground"
                          {...photoProps(chapters[1].shots[i])}
                          alt=""
                          fetchPriority="low"
                        />
                      )}
                      <img
                        className="duet-object"
                        {...photoProps(photo, "(max-width:620px) 91vw, 55vw")}
                        alt={alt}
                        fetchPriority={j === 0 ? "high" : "low"}
                      />
                      {j === 1 && (
                        <span className="color-proof">
                          <i style={{ backgroundColor: p.palette[ink] }} />
                          <strong>{p.palette[ink]}</strong>
                        </span>
                      )}
                    </span>
                  );
                })}
              </span>
              <span className="duet-strip">
                {p.palette.map((hex, j) => (
                  <i
                    key={hex}
                    data-ink={j}
                    style={{ backgroundColor: hex }}
                    data-current={color && ink === j}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
        <div className="duet-captions" aria-live={autoplay ? "off" : "polite"}>
          {brands.map((p, i) => (
            <section key={p.slug}>
              <div className="duet-byline">
                <h2>
                  <a data-project={p.slug} href={workPath(p.slug, es)}>
                    {p.name}
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.65} />
                  </a>
                </h2>
                <SaveProject p={p} es={es} />
              </div>
              <p key={at}>{chapter.copy[i][l]}</p>
            </section>
          ))}
        </div>
      </article>
      <Contact es={es} />
    </main>
  );
}
