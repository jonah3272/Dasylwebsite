"use client";
import { useRef, useState, useEffect } from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { services } from "./directory";
import { categories, thumbnail } from "./projects";
import { Mark } from "./Monogram";
import { Sculpture } from "./Sculpture";
import { limit, useScrollScene } from "./Motion";
import { inks } from "./PaperMesh";

const materials = [
  ["Chrome", "Cromo"],
  ["Meadow", "Jardín"],
  ["Water", "Agua"],
  ["Particles", "Partículas"],
  ["DDS", "DDS"],
  ["Paper", "Papel"],
];
export function Poster({ es }: { es: boolean }) {
  const [ink, setInk] = useState(0);
  const palette = inks[ink];
  const hero = useRef<HTMLDivElement>(null);
  const material = useRef(5);
  const [active, show] = useState(5);
  useEffect(() => {
    function restore(event?: PageTransitionEvent) {
      const requested = new URLSearchParams(location.search).get("finish");
      if (requested && !event?.persisted) {
        const id = materials.findIndex(
          ([name]) => name.toLowerCase() === requested.toLowerCase(),
        );
        if (id >= 0) {
          material.current = id;
          show(id);
          return;
        }
      }
      try {
        const id = Number(sessionStorage.getItem("ds-finish") ?? 5);
        if (materials[id]) {
          material.current = id;
          show(id);
        }
      } catch {}
    }
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  function choose(id: number) {
    if (id === material.current) {
      // A repeat tap on a swatch plays its effect from the centre.
      hero.current?.querySelector<HTMLButtonElement>(".bloom-grip")?.click();
      return;
    }
    material.current = id;
    show(id);
    try {
      sessionStorage.setItem("ds-finish", String(id));
    } catch {}
  }
  useScrollScene(
    hero,
    (el, box, height, reduce) => {
      const p = reduce ? 0 : limit((0 - box.top) / height);
      el.style.setProperty("--drift", String(p));
    },
    "measure",
  );
  return (
    <div className="opening" ref={hero} data-finish={active}>
      <div className="atmosphere" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="identity">
        <h1 aria-label="Dasyl Design Studio">
          <span>
            <span>Dasyl</span>
          </span>{" "}
          <span>
            <span>Design <em className="emphasis">Studio</em></span>
          </span>
        </h1>
        <p>
          {es
            ? "Soy Dasyl Suman, directora de arte y diseñadora. Creo identidades de marca, packaging y campañas para redes sociales."
            : "I’m Dasyl Suman, an art director and designer. I create brand identities, packaging and social media campaigns."}
        </p>
        <div className="hero-intent">
          <a className="pill" href="#services">{es?"Ver servicios":"Explore services"} <ArrowDownRight size={18}/></a>
          <a href="#contact">{es?"Cuéntame tu idea":"Tell me your idea"} <ArrowRight size={17}/></a>
        </div>
      </div>
      <div className="chrome">
        <Sculpture es={es} active={active} material={material} onInk={setInk} />
        {active === 5 && palette.slug && (
          <a
            className="ink-credit"
            key={palette.slug}
            href={(es ? "/es" : "") + "/work/" + palette.slug}
            data-project={palette.slug}
            aria-label={(es ? "Ver proyecto " : "View project ") + palette.name}
          >
            <span aria-hidden="true">
              {palette.palette.map(c => <i key={c} style={{background:c}} />)}
            </span>
            {palette.name}
          </a>
        )}
      </div>
      <div
        className="samples"
        role="group"
        aria-label={es ? "Explora el logo" : "Explore the logo"}
      >
        {[5, 0, 1, 2, 3, 4].map((i) => (
          <button
            type="button"
            key={materials[i][0]}
            onClick={() => choose(i)}
            aria-pressed={active === i}
          >
            {i === 5 ? <i className="ink-swatch" /> : i === 4 ? (
              <i className="dds-swatch">
                <Mark />
              </i>
            ) : (
              <i
                style={{
                  backgroundImage: "url(/cards/material-" + i + ".webp)",
                }}
              />
            )}
            <span>{materials[i][es ? 1 : 0]}</span>
          </button>
        ))}
      </div>
      <div className="base-line">
        <a href="#work">
          {es ? "Proyectos seleccionados" : "Selected work"}
          <i aria-hidden="true" className="work-pulse" />
        </a>
        <div className="quick-services">
          {services.map((s, i) => (
            <a href={s.paths[es ? 1 : 0]} key={s.picture}>
              <i>
                <img
                  {...thumbnail(
                    ["hera-cards", "epicurean-tote", "tomate-coffee", "colossus-sport"][i],
                  )}
                  alt=""
                  loading="lazy"
                />
              </i>
              {categories[i][es ? 1 : 0]}
            </a>
          ))}
        </div>
        <span>
          {es
            ? "Bolivia · Proyectos internacionales"
            : "Bolivia · Working worldwide"}
        </span>
      </div>
    </div>
  );
}
