import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { Header } from "./Header";
import { Contact } from "./Contact";
import {
  services,
  guides,
  guideNames,
  serviceNames,
  workPath,
} from "./directory";
import { commissions } from "./commissions";
import { notes } from "./notes";
import { pageMeta, Structured } from "./Seo";
import { Book } from "./Book";
import { Commission, PrintRack, Checklist } from "./Press";
import { projects, photoProps } from "./projects";
export type Params = { params: Promise<{ slug: string }> };
function resolve(es: boolean, guide: boolean, slug: string) {
  const table = guide ? guides : services;
  const id = table.findIndex(
    (item) => item.paths[es ? 1 : 0].split("/").pop() === slug,
  );
  if (id < 0) notFound();
  return { entry: table[id], id };
}
export function meta(es: boolean, guide: boolean, slug: string) {
  return pageMeta(es, undefined, resolve(es, guide, slug).entry);
}
type Local = { es: boolean; id: number };
export function Journal({
  es,
  guide,
  slug,
}: {
  es: boolean;
  guide: boolean;
  slug: string;
}) {
  const { entry, id } = resolve(es, guide, slug);
  const l = es ? 1 : 0;
  return (
    <>
      <Structured es={es} entry={entry} />
      <main id="top" lang={es ? "es" : "en"}>
        <Header serviceId={id} paths={entry.paths} es={es} />
        <article
          className={
            "journal title-" + id + (guide ? " reading-room" : " service-page")
          }
        >
          <div className="crumb">
            <a href={es ? "/es" : "/"}>Dasyl Suman</a>
            <span>/</span>
            <a href={(es ? "/es" : "/") + (guide ? "#guides" : "#services")}>
              {guide
                ? es
                  ? "Guías"
                  : "Guides"
                : es
                  ? "Servicios"
                  : "Services"}
            </a>
            <span>/</span>
            {guide ? guideNames[id][l] : serviceNames[id][l]}
          </div>
          {guide ? <Article es={es} id={id} /> : <Service es={es} id={id} />}
        </article>
        <Contact es={es} />
      </main>
    </>
  );
}

function Service({ es, id }: Local) {
  const l = es ? 1 : 0,
    s = commissions[id];
  const related = projects
    .filter((p) => p.categories.includes(id))
    .sort((a, b) => {
      const order = (slug: string) => {
        const i = s.prints.findIndex(([key]) => slug === key);
        return i === -1 ? 999 : i;
      };
      return order(a.slug) - order(b.slug);
    });
  return (
    <>
      <div className="service-open">
        <div className="service-lead">
          <h1>
            {s.heading[0][l]} <em>{s.heading[1][l]}</em>
          </h1>
          <p>{s.intro[l]}</p>
          <div className="launch-actions">
            <Commission id={id}>{s.invitation[l]}</Commission>
            <span>{s.time[l]}</span>
          </div>
        </div>
        <PrintRack es={es} prints={s.prints} />
      </div>
      <section className="unpack">
        <h2>{es ? "Qué incluye" : "What’s included"}</h2>
        <div className="deliverables">
          {s.scope.map(([heading, body]) => (
            <div key={heading[0]}>
              <h3>{heading[l]}</h3>
              <p>{body[l]}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="evidence">
        <h2>
          {es ? "Proyectos de " : "Selected "}
          <em>{serviceNames[id][l].toLowerCase()}</em>
        </h2>
        <div>
          {related.map((p) => (
            <a data-project={p.slug} key={p.slug} href={workPath(p.slug, es)}>
              <div className="cover">
                <img
                  {...photoProps(
                    p.cover || p.slug,
                    "(max-width:700px) 90vw, 46vw",
                  )}
                  loading="lazy"
                  alt={p.alt[l]}
                />
              </div>
              <h3>{p.name}</h3>
              <span>{p.industry[l]}</span>
            </a>
          ))}
        </div>
      </section>
      <section className="unpack faq">
        <h2>{es ? "Antes de empezar" : "Before we start"}</h2>
        <div>
          {s.questions.map(([q, a]) => (
            <details key={q[0]}>
              <summary>
                {q[l]}
                <Plus aria-hidden="true" />
              </summary>
              <p>{a[l]}</p>
            </details>
          ))}
        </div>
      </section>
      <a className="aside-guide" href={guides[id].paths[l]}>
        <Book es={es} id={id} />
        <div>
          <span>
            {es
              ? "Guía y lista para imprimir"
              : "Guide and printable checklist"}
          </span>
          <h2>{guideNames[id][l]}</h2>
          <b>{es ? "Leer la guía" : "Read guide"}</b>
        </div>
      </a>
      <div className="end-commission">
        <h2>{es ? "Trabajemos juntos." : "Have a project in mind?"}</h2>
        <Commission id={id}>{s.invitation[l]}</Commission>
      </div>
    </>
  );
}
function Article({ es, id }: Local) {
  const l = es ? 1 : 0,
    n = notes[id],
    p = projects.find((p) => p.slug === n.example)!;
  const next = (id + 1) % guides.length;
  return (
    <>
      <div className="read-title">
        <div>
          <h1>{guideNames[id][l]}</h1>
          <p>{n.lead[l]}</p>
          <div className="byline">
            <a href={(es ? "/es" : "/") + "#about"}>
              {es ? "Por" : "By"} Dasyl Suman
            </a>
            <a href="#list">{es ? "Ir a la lista" : "Skip to checklist"}</a>
          </div>
        </div>
        <div className="hero-book">
          <Book id={id} es={es} />
        </div>
      </div>
      <div className="columns">
        <div className="article-visual">
          <a href={workPath(n.example, es)} data-project={n.example}>
            <div className="cover">
              <img
                {...photoProps(n.exampleImage, "(max-width: 760px) 90vw, 39vw")}
                alt={n.caption[l]}
                loading="lazy"
              />
            </div>
            <p>{n.caption[l]}</p>
            <b>
              {es ? "Ver proyecto" : "View project"} · {p.name}
            </b>
          </a>
        </div>
        <div className="reading-text">
          {n.chapters.map(([h, b]) => (
            <section key={h[0]}>
              <h2>{h[l]}</h2>
              <p>{b[l]}</p>
            </section>
          ))}
          <section className="worked">
            <h2>{es ? "Ejemplo de brief" : "Example brief"}</h2>
            <blockquote>{n.sample[l]}</blockquote>
          </section>
          <div id="list">
            <Checklist es={es} tasks={n.tasks} id={id} />
          </div>
        </div>
      </div>
      <div className="end-commission">
        <div>
          <a href={services[id].paths[l]}>{serviceNames[id][l]}</a>
          <h2>{es ? "Tu proyecto" : "Your project"}</h2>
        </div>
        <Commission id={id}>{commissions[id].invitation[l]}</Commission>
      </div>
      <a className="next-guide" href={guides[next].paths[l]}>
        <span>{es ? "Siguiente guía" : "Next guide"}</span>
        <strong>{guideNames[next][l]}</strong>
      </a>
    </>
  );
}
