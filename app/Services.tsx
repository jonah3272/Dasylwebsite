"use client";
import { useRef, useState } from "react";
import { services, serviceNames } from "./directory";
import { MixScope, MixPrint } from "./Mix";
import { Plus, Check, X } from "lucide-react";
import { imagePath, photoProps, categories } from "./projects";
import { quietMode, limit, useScrollScene } from "./Motion";

export const offers = [
  {
    slug: "amazu",
    sample: "Amazu",
    photo: "amazu-plum",
    heading: ["A brand people", "Una marca que"],
    emphasis: ["recognize.", "se reconoce."],
    pitch: [
      "I turn what makes you different into a visual identity you can use everywhere, from a tiny profile photo to the front of your shop.",
      "Convierto lo que te distingue en una identidad que funciona tanto en tu foto de perfil como en la fachada de tu tienda.",
    ],
    takeaways: [
      [
        "Positioning and creative direction",
        "Posicionamiento y dirección creativa",
      ],
      ["Logo suite, typography and color", "Logotipos, tipografía y color"],
      ["Brand guidelines and applications", "Manual de marca y aplicaciones"],
    ],
    time: ["3–6 weeks", "3 a 6 semanas"],
  },
  {
    slug: "epicurean",
    sample: "Epicurean Andes",
    photo: "epicurean",
    heading: ["The one they", "El que eligen"],
    emphasis: ["pick up.", "del estante."],
    pitch: [
      "My industrial design training shapes how I design for the shelf. I consider the material, how the pack feels in your hand and how shoppers tell each variety apart.",
      "Mi formación en diseño industrial guía cada decisión, desde cómo se siente el envase en la mano hasta cómo se distingue cada variedad en el estante.",
    ],
    takeaways: [
      ["Packaging concept and materials", "Concepto y selección de materiales"],
      ["Labels and product families", "Etiquetas y familias de productos"],
      [
        "Mockups and print-ready artwork",
        "Mockups y artes finales para imprenta",
      ],
    ],
    time: ["3–8 weeks", "3 a 8 semanas"],
  },
  {
    slug: "tomate",
    sample: "Tomate Nota",
    photo: "tomate",
    heading: ["A feed worth", "Una marca que"],
    emphasis: ["following.", "quieres seguir."],
    pitch: [
      "I build a voice and a visual rhythm for your channels. I can art direct a launch or plan, write, design and publish your content every month.",
      "Defino la voz y el ritmo visual de tus redes. Puedo dirigir un lanzamiento o planificar, escribir, diseñar y publicar tu contenido cada mes.",
    ],
    takeaways: [
      [
        "Content strategy and calendar",
        "Estrategia y calendario de contenidos",
      ],
      ["Copy, campaign art and templates", "Textos, campañas y plantillas"],
      ["Publishing and account management", "Publicación y gestión de cuentas"],
    ],
    time: ["Campaign or monthly", "Por campaña o por mes"],
  },
];
export type BriefProps = {
  es: boolean;
  selected: number[];
  change: (selection: number[]) => void;
};
function Scene({ index }: { index: number }) {
  if (index === 0)
    return (
      <div className="print-stack">
        <div className="edition linen">
          <img
            {...photoProps("amazu", "(max-width:820px) 64vw, 35vw")}
            alt=""
            loading="lazy"
          />
        </div>
        <div className="edition plum">
          <img
            {...photoProps("amazu-plum", "(max-width:820px) 64vw, 35vw")}
            alt=""
            loading="lazy"
          />
        </div>
        <div className="sample-strip">
          {["#f3ddc4", "#ba844e", "#975168", "#381628", "#123e31"].map((c) => (
            <i style={{ background: c }} key={c} />
          ))}
        </div>
      </div>
    );
  if (index === 1)
    return (
      <div className="salt-set">
        <div className="salt-bottle">
          <img src={imagePath("epicurean")} alt="" loading="lazy" />
        </div>
        <div className="salt-label">
          <img src={imagePath("epicurean")} alt="" loading="lazy" />
        </div>
      </div>
    );
  return (
    <div className="campaign">
      <div className="social-frame">
        <img src={imagePath("tomate-coffee")} alt="" loading="lazy" />
      </div>
      <div className="social-frame">
        <img src={imagePath("tomate-bread")} alt="" loading="lazy" />
      </div>
      <div className="device">
        <img src={imagePath("tomate-story")} alt="" loading="lazy" />
      </div>
    </div>
  );
}
export function Services({ es, selected, change }: BriefProps) {
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const l = es ? 1 : 0;
  const offer = offers[index],
    added = selected.includes(index);
  useScrollScene(root, (node, rect, h, reduced) => {
    const offset = limit((rect.top + rect.height / 2 - h * 0.5) / h, -1, 1);
    node.style.setProperty("--sweep", String(reduced ? 0 : offset));
  });
  function add(ids: number[]) {
    const incoming = ids.filter((i) => !selected.includes(i));
    change(ids);
    requestAnimationFrame(() => {
      const tray = target.current?.parentElement,
        button = root.current?.querySelector<HTMLElement>(".book");
      if (!tray || !button) return;
      if (!quietMode()) {
        const rect = button.getBoundingClientRect();
        const art = mount.current?.getBoundingClientRect();
        const start =
          art &&
          art.top >= 0 &&
          art.bottom <= innerHeight &&
          art.left + art.width < rect.left
            ? art
            : rect;
        incoming.forEach((id, order) => fly(id, order, start));
        button.animate(
          [
            { scale: "1" },
            { scale: ".95", offset: 0.18 },
            { scale: "1.06", offset: 0.46 },
            { scale: "1" },
          ],
          { duration: 520, easing: "ease-out" },
        );
      }
      if (tray.getBoundingClientRect().bottom > innerHeight)
        tray.scrollIntoView({ block: "end", inline: "nearest" });
    });
  }
  function fly(id: number, order: number, from: DOMRect) {
    const node = target.current?.querySelector<HTMLElement>(
      '[data-service="' + id + '"]',
    );
    const chip = node?.querySelector("img"),
      box = root.current;
    if (!node || !chip || !box) return;
    const host = box.getBoundingClientRect(),
      dest = chip.getBoundingClientRect();
    const x = from.left + from.width * 0.5 - host.left,
      y = from.top + from.height * 0.5 - host.top;
    const dx = dest.left + dest.width * 0.5 - host.left - x,
      dy = dest.top + dest.height * 0.5 - host.top - y;
    const width = limit(innerWidth * 0.15, 108, 225),
      delay = order * 135;
    const motion = (a: number, b: number, s: number, angle: number) =>
      "translate3d(" +
      a +
      "px," +
      b +
      "px,0) rotate(" +
      angle +
      "deg) scale(" +
      s +
      ")";
    const item = offers[id];
    const prints = [
      [item.photo, "amazu", "amazu-berry"],
      [item.photo, "epicurean-tote", "epicurean-dark"],
      [item.photo, "tomate-bread", "tomate-coffee"],
    ][id];
    for (let i = 2; i >= 0; i--) {
      const paper = document.createElement("div");
      paper.className = "brief-print";
      paper.setAttribute("aria-hidden", "true");
      const photo = document.createElement("img");
      photo.alt = "";
      photo.src = imagePath(prints[i]);
      paper.appendChild(photo);
      Object.assign(paper.style, {
        left: x - width / 2 + "px",
        top: y - width * 0.32 + "px",
        width: width + "px",
      });
      box.appendChild(paper);
      const bend = innerWidth < 760 ? 40 : 80;
      const flight = paper.animate(
        [
          { opacity: 0, transform: motion(0, 0, 0.25, 0) },
          {
            offset: 0.26,
            opacity: 1,
            transform: motion(
              (i - 1) * width * 0.26,
              -width * 0.29 - i * 7,
              1,
              (i - 1) * 21,
            ),
          },
          {
            offset: 0.43,
            opacity: 1,
            transform: motion(
              dx * 0.13 + bend - i * width * 0.26,
              -width * 0.36,
              1 - i * 0.06,
              14 - i * 20,
            ),
          },
          {
            offset: 0.76,
            opacity: 1,
            transform: motion(
              dx * 0.83 + bend,
              dy * 0.62 - width * 0.24,
              0.58,
              -10,
            ),
          },
          {
            offset: 0.94,
            opacity: 1,
            transform: motion(dx, dy, 38 / width, 0),
          },
          { opacity: 0, transform: motion(dx, dy, 28 / width, 0) },
        ],
        {
          duration: 910,
          delay: delay + i * 32,
          easing: "cubic-bezier(.27,.67,.32,1)",
          fill: "both",
        },
      );
      flight.onfinish = flight.oncancel = () => paper.remove();
    }
    node.animate(
      [
        { boxShadow: "0 0 0 0 #a3ebd500" },
        {
          offset: 0.42,
          backgroundColor: "#b5f0dd",
          color: "#121412",
          boxShadow: "0 0 0 6px #a3ebd56b",
        },
        { boxShadow: "0 0 0 16px #a3ebd500" },
      ],
      { delay: delay + 498, duration: 770, easing: "ease-out" },
    );
    chip.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.3) rotate(18deg)" },
        { transform: "scale(1)" },
      ],
      { delay: delay + 550, duration: 500 },
    );
  }
  function toggle(id: number) {
    if (selected.includes(id)) change(selected.filter((i) => i !== id));
    else {
      add([...selected, id]);
    }
  }
  function choose(i: number) {
    setIndex(i);
    if (root.current && root.current.getBoundingClientRect().top < -115)
      root.current.scrollIntoView({ block: "start" });
  }
  return (
    <section
      id="services"
      aria-label={es ? "Servicios" : "Services"}
      className="atelier"
      data-scene={index}
      ref={root}
    >
      <div className="atelier-head">
        <h2>{es ? "Servicios" : "Services"}</h2>
        <div
          role="group"
          aria-label={es ? "Explorar servicios" : "Explore services"}
          className="choices"
        >
          {offers.map((s, i) => (
            <button
              key={s.slug}
              aria-pressed={index === i}
              aria-controls="service-info"
              onClick={() => choose(i)}
            >
              {categories[i][l]}
              {selected.includes(i) && (
                <Check aria-label={es ? "Incluido" : "Included"} size={16} />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="director">
        <div className="installation" ref={mount}>
          {offers.map((item, i) => (
            <div
              aria-hidden="true"
              className={"canvas-set set-" + i + (i === index ? " chosen" : "")}
              key={item.slug}
            >
              <div className="turntable">
                <Scene index={i} />
              </div>
            </div>
          ))}
          <a
            key={offer.slug}
            className="service-credit"
            aria-label={(es ? "Ver proyecto " : "View project ") + offer.sample}
            data-project={offer.slug}
            href={(es ? "/es" : "") + "/work/" + offer.slug}
          >
            {es ? "Ver proyecto" : "View project"} <b>{offer.sample}</b>
          </a>
        </div>
        <div id="service-info" className="service-info">
          <div key={index} className="promise" aria-live="polite">
            <h3>
              {offer.heading[l]} <em>{offer.emphasis[l]}</em>
            </h3>
            <p>{offer.pitch[l]}</p>
            <ul>
              {offer.takeaways.map((entry) => (
                <li key={entry[0]}>{entry[l]}</li>
              ))}
            </ul>
          </div>
          <div className="booking">
            <button
              className="book"
              onClick={() => toggle(index)}
              aria-pressed={added}
            >
              {added ? (
                <>
                  <Check size={19} />
                  {es ? "Quitar del brief" : "Remove from brief"}
                </>
              ) : (
                <>
                  <Plus size={20} />
                  {es ? "Añadir al brief" : "Add to brief"}
                </>
              )}
            </button>
            <span>{offer.time[l]}</span>
            <a
              className="service-read"
              href={services[index].paths[l]}
              aria-label={
                (es ? "Ver el servicio de " : "Explore ") +
                serviceNames[index][l]
              }
            >
              {es ? "Ver detalles" : "Full service details"}
            </a>
          </div>
        </div>
      </div>
      <div
        className={"brief-strip" + (selected.length ? " has-selection" : "")}
      >
        {selected.length > 0 && <MixPrint ids={selected} es={es} />}
        <div className="bag" ref={target}>
          <div className="bag-title" aria-live="polite">
            {es ? "Tu proyecto" : "Your project"}
            {selected.length > 0 && " (" + selected.length + ")"}
            {selected.length > 0 && selected.length < 3 && (
              <button
                className="choose-more"
                onClick={() =>
                  choose(offers.findIndex((_, i) => !selected.includes(i)))
                }
              >
                {(es ? "Ver " : "Explore ") +
                  categories[offers.findIndex((_, i) => !selected.includes(i))][
                    l
                  ]}
              </button>
            )}
          </div>
          {selected.length > 0 && <MixScope ids={selected} es={es} />}
          {selected.length > 0 ? (
            <div className="selections">
              {selected.map((id) => (
                <button
                  data-service={id}
                  key={id}
                  onClick={() => toggle(id)}
                  aria-label={(es ? "Quitar " : "Remove ") + categories[id][l]}
                >
                  <img src={imagePath(offers[id].photo)} alt="" />
                  {categories[id][l]}
                  <X size={15} />
                </button>
              ))}
            </div>
          ) : (
            <p>
              {es
                ? "Elige un servicio o combina varios."
                : "Choose a service or combine a few."}
            </p>
          )}
        </div>
        <div className="continue">
          {selected.length < 3 && (
            <button
              onClick={() => {
                add([0, 1, 2]);
              }}
            >
              {es ? "Incluir los tres" : "Include all three"}
            </button>
          )}
          <a href="#contact" className="handoff">
            {selected.length
              ? es
                ? "Continuar al brief"
                : "Continue to brief"
              : es
                ? "Ayúdame a elegir"
                : "Help me choose"}
          </a>
        </div>
      </div>
    </section>
  );
}
