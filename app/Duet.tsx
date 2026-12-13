"use client";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, ZoomIn, ZoomOut } from "lucide-react";
import { projects, photoProps } from "./projects";
import { useScrollScene, ease } from "./Motion";

const frames = [
  {
    title: ["Identity", "Identidad"],
    shots: ["amazu-plum", "frutiva"],
    focus: ["50% 40%", "48% 48%"],
    captions: [
      [
        "I paired soft serifs with a sprig of açaí. The line beneath the name tells buyers where the fruit comes from.",
        "Una ramita de açaí corona las letras con serifas suaves. Debajo del nombre, destaqué el origen boliviano.",
      ],
      [
        "I drew a name you can read from across the street. Three pink berries dot the i.",
        "Dibujé letras que se leen desde la otra vereda. Tres frutos rosados forman el punto de la i.",
      ],
    ],
  },
  {
    title: ["Cups", "Vasos"],
    shots: ["amazu-cup", "frutiva-hand"],
    focus: ["50% 52%", "50% 63%"],
    captions: [
      [
        "Fine gold leaves wrap around a plum cup. As you turn it, the illustration unfolds.",
        "Sobre el fondo ciruela, las hojas doradas se descubren al girar el vaso.",
      ],
      [
        "The clear cup lets the fruit supply the color. I stacked the white lettering to keep it legible on the narrow base.",
        "Dejé que el açaí pusiera el color. Apilé las letras blancas para que se lean incluso donde el vaso se angosta.",
      ],
    ],
  },
  {
    title: ["Bags", "Bolsas"],
    shots: ["amazu-bag", "frutiva-bag"],
    focus: ["57% 64%", "50% 61%"],
    captions: [
      [
        "I carried the leaf drawing from the cup to the olive bag. It appears again as a print on the tissue inside.",
        "Llevé las hojas del vaso a la bolsa verde oliva y las repetí en el papel de seda del interior.",
      ],
      [
        "The name spans the front in purple. The three berries from the logo reappear at the bottom, large enough to spot in a crowd.",
        "El nombre ocupa el frente en morado. En la esquina, amplié los tres frutos del logo para reconocer la bolsa a distancia.",
      ],
    ],
  },
];
const brands = ["amazu", "frutiva"].map((slug) =>
  projects.find((p) => p.slug === slug)!,
);

export function Duet({ es }: { es: boolean }) {
  const l = es ? 1 : 0;
  const wrap = useRef<HTMLElement>(null);
  const [at, show] = useState(0);
  const [auto, run] = useState(false);
  const [manual, takeOver] = useState(false);
  const [close, zoom] = useState(false);
  const scene = frames[at];
  useScrollScene(
    wrap,
    (el, r, h, quiet) => {
      const visible = r.top < h * 0.76 && r.bottom > h * 0.22;
      el.style.setProperty(
        "--arrive",
        quiet
          ? "0"
          : String(1 - ease((h - r.top) / (Math.min(h, r.height) * 0.48))),
      );
      run(visible && !quiet && !document.hidden);
      if (r.bottom < 0 || r.top > h) {
        takeOver(false);
        zoom(false);
      }
    },
    "measure",
  );
  useEffect(() => {
    if (!auto || manual) return;
    const next = window.setTimeout(
      () => show((i) => (i + 1) % frames.length),
      7800,
    );
    return () => clearTimeout(next);
  }, [at, auto, manual]);
  const zoomLabel = close
    ? es
      ? "Vista general"
      : "Full view"
    : es
      ? "Ver detalles"
      : "See details";
  function inspect() {
    takeOver(true);
    zoom(!close);
  }
  return (
    <section
      id="origins"
      aria-labelledby="origins-title"
      ref={wrap}
      className="duet"
      data-auto={auto && !manual}
      data-frame={at}
      data-detail={close}
      onKeyDown={(e) => {
        if (e.key === "Escape") zoom(false);
      }}
    >
      <div className="duet-heading">
        <div>
          <h2 id="origins-title">
            {es ? "Una fruta." : "One fruit."}{" "}
            <em>{es ? "Dos marcas." : "Two brands."}</em>
          </h2>
          <p>
            {es
              ? "Diseñé dos identidades para el açaí boliviano. Amazu se dirige al mercado internacional y Frutiva, al público local."
              : "The same Bolivian açaí needed two identities. I designed Amazu for export and Frutiva for local shops."}
          </p>
        </div>
        <div
          className="steps"
          role="group"
          aria-label={es ? "Comparar diseños" : "Compare designs"}
        >
          {frames.map((f, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={at === i}
              onClick={() => {
                takeOver(true);
                show(i);
              }}
            >
              {f.title[l]}
              <i key={at + "-" + auto} />
            </button>
          ))}
        </div>
      </div>
      <div className="duet-stage">
        {brands.map((p, i) => (
          <button
            type="button"
            className="duet-panel"
            key={p.slug}
            onClick={inspect}
            aria-pressed={close}
            aria-label={
              p.name +
              " · " +
              zoomLabel +
              (es
                ? close
                  ? " de ambas marcas"
                  : " en ambas marcas"
                : " for both brands")
            }
          >
            <span className="duet-visual">
              {frames.map((frame, j) => (
                <span
                  key={j}
                  className={
                    "exposure shot-" + j + (at === j ? " visible" : "")
                  }
                >
                  {j > 0 && (
                    <img
                      className="backplate"
                      {...photoProps(i ? "frutiva-texture" : "amazu-berry")}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  <img
                    className="duet-object"
                    {...photoProps(
                      frame.shots[i],
                      "(max-width:620px) 97vw,55vw",
                    )}
                    style={{ transformOrigin: frame.focus[i] }}
                    alt={
                      at === j
                        ? p.images.find(
                            (photo) => photo[0] === frame.shots[i],
                          )?.[l + 1] || p.alt[l]
                        : ""
                    }
                    loading="lazy"
                  />
                </span>
              ))}
            </span>
            <span className="strip-colors">
              {p.palette.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
            {i === 1 && (
              <span className="detail-hint">
                {close ? <ZoomOut size={17} /> : <ZoomIn size={17} />}{" "}
                {zoomLabel}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="duet-captions">
        {brands.map((p, i) => (
          <div key={p.slug}>
            <a
              data-project={p.slug}
              href={(es ? "/es" : "") + "/work/" + p.slug}
            >
              {p.name}
              <ArrowUpRight size={20} strokeWidth={1.65} />
            </a>
            <p key={at}>{scene.captions[i][l]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
