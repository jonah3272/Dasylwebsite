"use client";
import { useEffect, useRef, useState } from "react";
import { useScrollScene, limit } from "./Motion";
import {
  imagePath,
  photoProps,
  projects,
  plates,
  type Project,
} from "./projects";

const process = [
  {
    title: ["The brief", "El brief"],
    headline: ["What should people remember?", "¿Qué quieres que recuerden?"],
    body: [
      "We look at who buys from you, what else they could choose and why they might pick you. You get a brief that sets the creative direction, deliverables and timeline.",
      "Revisamos quién te compra, qué otras opciones tiene y por qué te elegiría. Te propongo una dirección creativa y acordamos las piezas, los plazos y el presupuesto.",
    ],
  },
  {
    title: ["Direction", "Dirección"],
    headline: ["See the idea in context.", "La idea, puesta a prueba."],
    body: [
      "I present visual directions on the pieces your audience will actually see. If you’re launching a drink, we compare labels on a shelf and in a launch post before you choose a direction.",
      "Te presento propuestas aplicadas a tu producto. Si lanzas una bebida, comparamos cómo se ve cada etiqueta en el estante y en el anuncio de lanzamiento antes de elegir una dirección.",
    ],
  },
  {
    title: ["Design", "Diseño"],
    headline: [
      "What stays consistent as you grow?",
      "¿Qué se mantiene al crecer?",
    ],
    body: [
      "I build out the chosen direction across formats and variants. We review the whole range together, down to the smallest type on a label or the first frame of a story.",
      "Desarrollo la propuesta elegida para cada formato y variedad. Revisamos la línea completa, desde la letra más pequeña de la etiqueta hasta la primera imagen de una historia.",
    ],
  },
  {
    title: ["Handoff", "Entrega"],
    headline: ["Ready for your team to use.", "Todo listo para tu equipo."],
    body: [
      "You get the files we agreed on, organized by use. Your printer can pick up the production artwork, and your team has the templates and guidelines to keep the next launch consistent.",
      "Recibes los archivos acordados, organizados por uso. La imprenta tiene los artes finales y tu equipo cuenta con plantillas y una guía para mantener la identidad en el próximo lanzamiento.",
    ],
  },
];
const stills = [
  ["frutiva-hand", "frutiva"],
  ["epicurean-tote", "epicurean"],
  ["amazu-berry", "amazu"],
  ["tomate-coffee", "tomate"],
  ["apego", "apego"],
  ["hera-cards", "hera"],
  ["colossus-pool", "colossus"],
  ["amazu-plum", "amazu"],
];
function Process({ es }: { es: boolean }) {
  const l = es ? 1 : 0;
  const [at, change] = useState(0);
  const [pause, stay] = useState(false);
  const [live, on] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let visible = false;
    const update = () => on(visible && !document.hidden);
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        update();
      },
      { threshold: 0.36 },
    );
    io.observe(host.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (!live) return;
    if (pause) {
      const resume = setTimeout(() => stay(false), 6500);
      return () => clearTimeout(resume);
    }
    const id = window.setTimeout(() => change((at + 1) % process.length), 8500);
    return () => window.clearTimeout(id);
  }, [pause, live, at]);
  return (
    <div
      className="process"
      ref={host}
      role="region"
      aria-label={es ? "Cómo trabajo" : "How I work"}
    >
      <div className="chapter-tabs">
        {process.map((p, i) => (
          <button
            key={i}
            aria-pressed={i === at}
            onClick={() => {
              change(i);
              stay(true);
            }}
          >
            {p.title[l]}
            {i === at && (
              <i
                key={String(pause) + String(live)}
                className={live && !pause ? "advancing" : ""}
              />
            )}
          </button>
        ))}
      </div>
      <div className="chapter-print" aria-live={pause ? "polite" : "off"}>
        {process.map((p, i) => (
          <div
            key={i}
            aria-hidden={i !== at}
            className={"chapter" + (at === i ? " reading" : "")}
          >
            <h4>{p.headline[l]}</h4>
            <p>{p.body[l]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Profile({ es }: { es: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref, (node, box, h, reduce) => {
    const y = limit((h - box.top) / (box.height + h));
    node.style.setProperty("--pass", String(reduce ? 0.5 : y));
  });
  const path = es ? "/es/work/" : "/work/";
  return (
    <section ref={ref} className="biography" id="about">
      <div className="bio-side">
        <h2>{es ? "Sobre mí" : "About"}</h2>
        <div className="profile-image">
          <img
            src={imagePath("dasyl")}
            width="170"
            height="169"
            loading="lazy"
            alt="Dasyl Suman"
          />
        </div>
        <p>
          Santa Cruz de la Sierra
          <br />
          Bolivia
        </p>
      </div>
      <div className="story">
        <h3 className="thought">
          {es ? (
            <>
              ¿Reconocerías tu marca <em className="emphasis">sin el logo?</em>
            </>
          ) : (
            <>
              Would people recognize your brand{" "}
              <em className="emphasis">without the logo?</em>
            </>
          )}
        </h3>
        <div className="bio-copy">
          <p>
            {es ? (
              <>
                Soy Dasyl Suman, directora de arte y diseñadora industrial.
                Trabajo con marcas que están por lanzar un producto o renovar su
                identidad. Me encargo del concepto, el packaging y la campaña en
                redes sociales.
              </>
            ) : (
              <>
                I’m Dasyl Suman, an art director and industrial designer in
                Bolivia. I work with brands launching a product or rethinking
                their identity. I lead the creative direction, from packaging
                design to the social campaign.
              </>
            )}
          </p>
          <p>
            {es ? (
              <>
                Para <a href={path + "amazu"}>Amazu</a> y{" "}
                <a href={path + "frutiva"}>Frutiva</a> partí del mismo fruto, el
                açaí boliviano. A la primera le di tonos ciruela y detalles
                botánicos para exportación. A la segunda, letras gruesas y
                colores cítricos para que se leyera desde la otra vereda.
              </>
            ) : (
              <>
                For <a href={path + "amazu"}>Amazu</a> and{" "}
                <a href={path + "frutiva"}>Frutiva</a>, I started with the same
                fruit, Bolivian açaí. I gave the export brand a plum palette and
                fine botanical details. For the local shops, I drew bold
                lettering you could read from across the street.
              </>
            )}
          </p>
        </div>
        <p className="partners">
          {es ? "Experiencia en agencias" : "Agency experience"}{" "}
          <strong>Icónica · Santé · SAMY LATAM</strong>
        </p>
      </div>
      <h3 className="method-heading">{es ? "Cómo trabajo" : "How I work"}</h3>
      <Process es={es} />
      <div className="conveyor">
        <div className="contact-sheet">
          {[0, 1].map((n) => (
            <div className="proofs" key={n} aria-hidden={n === 1}>
              {stills.map(([pic, slug]) => {
                const p = projects.find((p) => p.slug === slug)!;
                return (
                  <a
                    href={path + slug}
                    key={pic}
                    tabIndex={n === 1 ? -1 : 0}
                    aria-label={p.name}
                  >
                    <img
                      {...photoProps(pic, "(max-width:800px) 46vw,22vw")}
                      alt=""
                      loading="lazy"
                    />
                    <span>{p.name}</span>
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const frames: Record<string, string[]> = {
  frutiva: [
    "frutiva-hand",
    "frutiva-bowl",
    "frutiva-social",
    "frutiva-drink",
    "frutiva-bag",
  ],
  amazu: ["amazu-berry", "amazu-plum", "amazu-cup", "amazu-box", "amazu"],
  epicurean: ["epicurean-dark", "epicurean-tote", "epicurean-salt"],
  tomate: ["tomate-coffee", "tomate-story", "tomate-bread"],
  colossus: ["colossus-sport", "colossus-pool", "colossus-drink"],
  hera: ["hera-logo", "hera-desk", "hera-cards"],
};
export function DetailsSequence({
  project: p,
  es,
  open,
}: {
  open: (index: number) => void;
  project: Project;
  es: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shots = frames[p.slug] || [p.slug, p.cover || p.slug, p.slug];
  const closeups = !frames[p.slug];
  const roll = plates(p);
  useScrollScene(ref, (node, b, h, reduce) => {
    const phase = reduce ? 0.5 : limit((h - b.top) / (h + b.height));
    node.style.setProperty("--traverse", String(phase));
  });
  return (
    <div
      className="detail-scope"
      ref={ref}
      style={{ backgroundColor: p.palette[0] }}
    >
      <div
        className={"moving-details " + (closeups ? "magnified" : "")}
        style={{ width: shots.length === 5 ? "152%" : "120%" }}
      >
        {shots.map((src, i) => {
          const pos = roll.findIndex(([id]) => id === src);
          const label = roll[Math.max(0, pos)][es ? 2 : 1];
          return (
            <button
              key={i}
              type="button"
              className="detail-piece"
              aria-label={(es ? "Ampliar " : "Enlarge ") + label}
              onClick={() => open(Math.max(0, pos))}
            >
              <img
                alt={closeups ? "" : label}
                loading="lazy"
                {...photoProps(src, "(max-width:620px) 78vw, 39vw")}
                style={{
                  objectPosition:
                    (closeups ? [14, 50, 86][i] : 50) + "% center",
                }}
              />
            </button>
          );
        })}
      </div>
      <span className="sr-only">
        {es ? "Detalles de " : "Details of "}
        {p.name}
      </span>
    </div>
  );
}
