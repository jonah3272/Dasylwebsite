"use client";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { projects, photoProps } from "./projects";
import { quietMode, useScrollScene, limit, ease } from "./Motion";
const frames = [
  {
    title: ["Identity", "Identidad"],
    shots: ["amazu-plum", "frutiva"],
    captions: [
      [
        "For international shelves, I paired fine serifs with a single sprig of açaí to signal the fruit’s origin.",
        "Para el mercado internacional, combiné letras con serifas finas y una rama de açaí que evoca su origen.",
      ],
      [
        "For açaí shops in Bolivia, I drew a bolder wordmark you can read from across the street. Three berries dot the i.",
        "Para las tiendas de açaí en Bolivia, elegí letras gruesas que se leen desde la otra acera. Tres bayas forman el punto de la i.",
      ],
    ],
  },
  {
    title: ["Packaging", "Envases"],
    shots: ["amazu-cup", "frutiva-hand"],
    captions: [
      [
        "Plum and gold wrap around the cup. The botanical drawing rewards a closer look.",
        "El ciruela y el dorado envuelven el vaso. De cerca, se descubre el detalle de la ilustración botánica.",
      ],
      [
        "A clear cup puts the fruit on display. The white lettering stays legible against the deep purple açaí.",
        "En un vaso transparente, la fruta es la protagonista. Las letras blancas resaltan sobre el morado intenso del açaí.",
      ],
    ],
  },
  {
    title: ["Takeaway", "Para llevar"],
    shots: ["amazu-bag", "frutiva-bag"],
    captions: [
      [
        "On the olive bag, the berry emblem stands alone. The leaf pattern moves inside, onto the tissue paper.",
        "En la bolsa verde oliva, el emblema de las bayas va solo. El patrón de hojas pasa al papel de seda del interior.",
      ],
      [
        "The name takes up the whole front of the bag. The same hot pink berries travel from the storefront to the street.",
        "El nombre ocupa todo el frente de la bolsa. Las mismas bayas fucsias pasan de la fachada a la calle.",
      ],
    ],
  },
];
const brands = projects.slice(0, 2);
export function Duet({ es }: { es: boolean }) {
  const l = es ? 1 : 0;
  const wrap = useRef<HTMLElement>(null);
  const [at, show] = useState(0),
    [split, move] = useState(50);
  const [running, run] = useState(false);
  const [manual, takeOver] = useState(false);
  useScrollScene(wrap, (el, r, h, quiet) => {
    const progress = limit((h - r.top) / (h + r.height));
    el.style.setProperty("--pass", quiet ? "0" : String(0.5 - progress));
    el.style.setProperty(
      "--arrive",
      quiet
        ? "0"
        : String(1 - ease((h - r.top) / (Math.min(h, r.height) * 0.5))),
    );
  });
  useEffect(() => {
    let seen = false;
    const check = () => run(seen && !document.hidden && !quietMode());
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        check();
        if (!seen) takeOver(false);
      },
      { threshold: 0.2 },
    );
    io.observe(wrap.current!);
    document.addEventListener("visibilitychange", check);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.addEventListener("change", check);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", check);
      reduced.removeEventListener("change", check);
    };
  }, []);
  useEffect(() => {
    if (!running || manual) return;
    const timer = window.setTimeout(
      () => show((i) => (i + 1) % frames.length),
      7800,
    );
    return () => clearTimeout(timer);
  }, [running, manual, at]);
  const scene = frames[at];
  return (
    <section
      id="origins"
      aria-labelledby="origins-title"
      ref={wrap}
      className="duet"
      data-auto={running && !manual}
      data-frame={at}
    >
      <div className="duet-heading">
        <h2 id="origins-title">
          {es ? "Una fruta." : "One fruit."}{" "}
          <em>{es ? "Dos marcas." : "Two brands."}</em>
        </h2>
        <div
          className="steps"
          role="group"
          aria-label={es ? "Comparar aplicaciones" : "Compare applications"}
        >
          {frames.map((f, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={at === i}
              onClick={() => {
                takeOver(true);
                show(i);
                move(50);
              }}
            >
              {f.title[l]}
              <i key={at + "-" + running} />
            </button>
          ))}
        </div>
      </div>
      <div
        className="duet-stage"
        style={{ "--share": split + "%", "--split": split } as CSSProperties}
      >
        {brands.map((p, i) => (
          <a
            className="duet-panel"
            key={p.slug}
            data-project={p.slug}
            href={(es ? "/es" : "") + "/work/" + p.slug}
            aria-label={(es ? "Ver proyecto " : "View project ") + p.name}
          >
            <div className="duet-visual">
              {frames.map((frame, j) => (
                <div
                  key={j}
                  className={
                    "exposure shot-" + j + (at === j ? " visible" : "")
                  }
                >
                  {j > 0 && (
                    <img
                      className="backplate"
                      {...photoProps(i ? "frutiva-texture" : "amazu-berry")}
                      loading="lazy"
                      alt=""
                    />
                  )}
                  <img
                    className="duet-object"
                    {...photoProps(
                      frame.shots[i],
                      "(max-width: 620px) 65vw, 55vw",
                    )}
                    alt=""
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
            <div className="strip-colors">
              {p.palette.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </div>
          </a>
        ))}
        <label className="seam">
          <span>
            <MoveHorizontal size={21} />
          </span>
          <input
            type="range"
            min="33"
            max="67"
            aria-label={
              es ? "Comparar Amazu y Frutiva" : "Compare Amazu and Frutiva"
            }
            aria-valuetext={
              "Amazu " + split + "%, Frutiva " + (100 - split) + "%"
            }
            value={split}
            onPointerDown={() => takeOver(true)}
            onChange={(e) => {
              move(+e.target.value);
              takeOver(true);
            }}
          />
        </label>
      </div>
      <div className="duet-captions">
        {brands.map((p, i) => (
          <div key={p.slug}>
            <a
              data-project={p.slug}
              href={(es ? "/es" : "") + "/work/" + p.slug}
            >
              {p.name}
              <ArrowUpRight size={20} strokeWidth={1.7} />
            </a>
            <p key={at}>{scene.captions[i][l]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
