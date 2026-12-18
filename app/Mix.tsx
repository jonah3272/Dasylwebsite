"use client";
import { useBrief } from "./Brief";
import { categories, projects, photoProps } from "./projects";
import type { CSSProperties } from "react";

const copy = [
  ["", ""],
  ["A new identity", "Una nueva identidad"],
  ["A product line", "Una línea de productos"],
  ["From logo to shelf", "Del logo al estante"],
  ["A social campaign", "Una campaña en redes"],
  ["From identity to feed", "De la marca al feed"],
  ["From pack to post", "Del envase a las redes"],
  ["A full brand launch", "Un lanzamiento integral"],
  ["A campaign concept", "Un concepto de campaña"],
  ["A new brand in the spotlight", "Una marca en campaña"],
  ["A product launch", "Un lanzamiento de producto"],
  ["From first sketch to launch", "Del boceto al lanzamiento"],
  ["A campaign for your channels", "Una campaña para tus redes"],
  ["A new look across channels", "Una nueva imagen en redes"],
  ["From shelf to screen", "Del estante a la pantalla"],
  ["Creative direction for a launch", "Dirección creativa para tu lanzamiento"],
];
const scope = [
  ["", ""],
  [
    "Your logo, color and type, with a guide your team can use.",
    "Tu logo, colores y tipografías, con una guía para tu equipo.",
  ],
  [
    "A packaging system for your range, from first mockup to print files.",
    "Una familia de envases, desde el primer mockup hasta los artes finales.",
  ],
  [
    "Your identity applied across every label, flavor and format.",
    "Tu identidad en cada etiqueta, variedad y formato.",
  ],
  [
    "A content calendar, campaign artwork and templates for the next post.",
    "Calendario de contenido, piezas de campaña y plantillas para nuevas publicaciones.",
  ],
  [
    "A visual identity with launch content and templates your team can keep using.",
    "Una identidad con piezas de lanzamiento y plantillas que tu equipo podrá seguir usando.",
  ],
  [
    "Product packaging and a coordinated campaign to introduce it to your audience.",
    "El diseño de tu envase y una campaña para presentar el producto a tu público.",
  ],
  [
    "One visual direction for your identity, packaging and launch campaign.",
    "Una dirección visual para tu identidad, tus envases y la campaña de lanzamiento.",
  ],
  ["A visual concept, photo direction and campaign artwork for your chosen channels.", "Concepto visual, dirección fotográfica y piezas para tus canales."],
  ["A new identity and a campaign that introduces it to your audience.", "Una identidad y una campaña para presentarla a tu público."],
  ["Packaging and art direction for the images that introduce your product.", "Packaging y dirección de arte para presentar tu producto."],
  ["A visual identity, a product range and a campaign to launch both.", "Tu identidad, una familia de productos y la campaña de lanzamiento."],
  ["A campaign concept with a content plan, visuals and copy for social media.", "Un concepto de campaña con plan de contenidos, imágenes y textos para redes."],
  ["A brand identity, launch campaign and reusable social templates.", "Una identidad, campaña de lanzamiento y plantillas para tus redes."],
  ["Packaging, campaign imagery and posts that show your product in use.", "Envases, imágenes de campaña y publicaciones que muestran tu producto en uso."],
  ["I’ll lead the concept, identity, packaging and social rollout through launch.", "Dirijo el concepto, la identidad, el packaging y el contenido en redes hasta el lanzamiento."],
];
const code = (ids: number[]) => ids.reduce((n, id) => n | (1 << id), 0);
export function MixScope({ es, ids }: { es: boolean; ids: number[] }) {
  const key = code(ids),
    l = es ? 1 : 0;
  return (
    <div className="mix-copy" key={key} aria-live="polite">
      <h3>{copy[key][l]}</h3>
      <p>{scope[key][l]}</p>
    </div>
  );
}
export function MixPrint({ ids, es }: { ids: number[]; es: boolean }) {
  const { saved } = useBrief();
  const photos = ids.map((id) => {
    const p = projects.find(
      (p) => saved.includes(p.slug) && p.categories.includes(id),
    );
    const specific = p?.images.find(([name]) =>
      id === 1
        ? /cup|drink|bowl|salt|box/.test(name)
        : id >= 2
          ? /hand|story|sport|social/.test(name)
          : /plum|desk|logo/.test(name),
    );
    return {
      id,
      project: p,
      photo:
        specific?.[0] ||
        p?.cover ||
        p?.slug ||
        ["amazu-plum", "epicurean", "tomate-story", "colossus-sport"][id],
    };
  });
  const inks = ["#592239", "#ffd5c1", "#68ceb9", "#79cdef"];
  return (
    <div
      className="mix-print"
      role="img"
      aria-label={
        (es ? "Vista del brief · " : "Brief preview · ") +
        photos.map((item) => categories[item.id][es ? 1 : 0]).join(", ")
      }
      data-mix={code(ids)}
    >
      {inks.map((color, i) => (
        <i
          className={"mix-light light-" + i}
          key={color}
          style={{ background: color, opacity: ids.includes(i) ? 0.83 : 0 }}
        />
      ))}
      <div className="print-group">
        {photos.map(({ id, project, photo }, position) => {
          const pos = position - (photos.length - 1) / 2;
          return (
            <div
              key={id}
              className={"proof proof-" + id}
              style={
                { "--offset": pos, "--count": photos.length } as CSSProperties
              }
            >
              <div className="proof-frame">
                <img
                  key={photo}
                  {...photoProps(photo, "(max-width: 820px) 54vw, 24vw")}
                  alt=""
                  loading="lazy"
                />
                {id === 0 && (
                  <div className="sample-ink">
                    {(project || projects[0]).palette.map((c) => (
                      <b key={c} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
