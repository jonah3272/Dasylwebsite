"use client";
import { useRef, useState, useEffect } from "react";
import { services } from "./directory";
import { categories, thumbnail } from "./projects";
import { Mark } from "./Monogram";
import { Sculpture } from "./Sculpture";
import { limit, useScrollScene } from "./Motion";
import { ArrowDown } from "lucide-react";

const materials = [
  ["Chrome", "Cromo"],
  ["Meadow", "Jardín"],
  ["Water", "Agua"],
  ["Particles", "Partículas"],
  ["DDS", "DDS"],
];
export function Poster({ es }: { es: boolean }) {
  const hero = useRef<HTMLDivElement>(null);
  const material = useRef(0);
  const [active, show] = useState(0);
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
        const id = Number(sessionStorage.getItem("ds-finish"));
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
            <span>Design Studio</span>
          </span>
        </h1>
        <p>
          {es ? "Identidad de marca, packaging" : "Brand identity, packaging"}
          <br />
          {es ? "y diseño para redes sociales" : "& social media design"}
        </p>
      </div>
      <div className="chrome">
        <Sculpture es={es} active={active} material={material} />
      </div>
      <div
        className="samples"
        role="group"
        aria-label={es ? "Explora el logo" : "Explore the logo"}
      >
        {materials.map((item, i) => (
          <button
            type="button"
            key={item[0]}
            onClick={() => choose(i)}
            aria-pressed={active === i}
          >
            {i === 4 ? (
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
            <span>{item[es ? 1 : 0]}</span>
          </button>
        ))}
      </div>
      <div className="base-line">
        <a href="#work">
          {es ? "Proyectos seleccionados" : "Selected work"}
          <ArrowDown size={20} strokeWidth={1.7} />
        </a>
        <div className="quick-services">
          {services.map((s, i) => (
            <a href={s.paths[es ? 1 : 0]} key={s.picture}>
              <i>
                <img
                  {...thumbnail(
                    ["hera-cards", "epicurean-tote", "tomate-coffee"][i],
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
            ? "Desde Bolivia para el mundo"
            : "Based in Bolivia, working worldwide"}
        </span>
      </div>
    </div>
  );
}
