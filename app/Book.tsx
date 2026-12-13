"use client";
import { useRef, type CSSProperties } from "react";
import { covers, guides, guideNames, serviceNames } from "./directory";
import { photoProps } from "./projects";
import { useScrollScene, limit, ease } from "./Motion";

export function Book({ id, es }: { id: number; es: boolean }) {
  const { art, paper, ink, shape, mark } = covers[id];
  return (
    <div
      className={"monograph mono-" + id}
      aria-hidden="true"
      style={{ "--binding": paper, "--letter": ink } as CSSProperties}
    >
      <div className="book-block">
        <div className="page-print">
          <img {...photoProps(shape, "28vw")} alt="" loading="lazy" />
          <i>DS</i>
        </div>
        <div className="jacket">
          <div className="bind-shade" />
          <div className="jacket-type">{mark[es ? 1 : 0]}</div>
          <div className="jacket-art">
            <img
              {...photoProps(art, "(max-width: 700px) 30vw, 25vw")}
              alt=""
              loading="lazy"
            />
          </div>
          <div className="jacket-credit">
            Dasyl Suman <i>DS</i>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Books({ es }: { es: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const l = es ? 1 : 0;
  useScrollScene(ref, (node, r, h, calm) => {
    node.style.setProperty(
      "--pages-in",
      String(calm ? 0 : 1 - ease((h - r.top) / (Math.min(r.height, h) * 0.72))),
    );
    node.style.setProperty(
      "--lean",
      String(calm ? 0 : limit((r.top + r.height / 2 - h / 2) / h, -0.6, 0.6)),
    );
  });
  return (
    <section ref={ref} id="guides" className="bookshop">
      <div className="book-heading">
        <h2>
          {es ? "Guías de " : "Studio "}
          <em>{es ? "diseño" : "guides"}</em>
        </h2>
        <p>
          {es
            ? "Tres guías para preparar tu proyecto. Cada una incluye un ejemplo y una lista para imprimir."
            : "Planning a project? Each guide includes a worked example and a checklist you can take to your team."}
        </p>
      </div>
      <div className="shelf">
        {guides.map((g, i) => (
          <a key={i} className="publication" href={g.paths[l]}>
            <div className="still-life">
              <Book id={i} es={es} />
            </div>
            <div className="pub-title">
              <span>{serviceNames[i][l]}</span>
              <h3>{guideNames[i][l]}</h3>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
