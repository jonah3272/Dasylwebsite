"use client";
import { useRef } from "react";
import { services } from "./directory";
import { categories, thumbnail } from "./projects";
import { Sculpture } from "./Sculpture";
import { limit, useScrollScene } from "./Motion";
import { ArrowDown } from "lucide-react";

export function Poster({ es }: { es: boolean }) {
  const hero = useRef<HTMLDivElement>(null);
  useScrollScene(
    hero,
    (el, box, height, reduce) => {
      const p = reduce ? 0 : limit((0 - box.top) / height);
      el.style.setProperty("--drift", String(p));
    },
    "measure",
  );
  return (
    <div className="opening" ref={hero}>
      <div className="atmosphere" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="identity">
        <h1 aria-label="Dasyl Suman">
          <span>
            <span>Dasyl</span>
          </span>{" "}
          <span>
            <span>Suman</span>
          </span>
        </h1>
        <p>
          {es ? "Directora de arte independiente" : "Independent Art Director"}
          <br />
          {es
            ? "y diseñadora multidisciplinaria"
            : "& Multidisciplinary Designer"}
        </p>
      </div>
      <div className="chrome">
        <Sculpture es={es} />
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
