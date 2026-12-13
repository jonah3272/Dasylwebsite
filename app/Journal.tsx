import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { Header } from "./Header";
import { Contact } from "./Contact";
import { services, serviceNames, workPath } from "./directory";
import { commissions } from "./commissions";
import { pageMeta, Structured } from "./Seo";
import { Commission, PrintRack } from "./Press";
import { projects, photoProps } from "./projects";
export type Params = { params: Promise<{ slug: string }> };
function resolve(es: boolean, slug: string) {
  const table = services;
  const id = table.findIndex(
    (item) => item.paths[es ? 1 : 0].split("/").pop() === slug,
  );
  if (id < 0) notFound();
  return { entry: table[id], id };
}
export function meta(es: boolean, slug: string) {
  return pageMeta(es, undefined, resolve(es, slug).entry);
}
type Local = { es: boolean; id: number };
export function Journal({ es, slug }: { es: boolean; slug: string }) {
  const { entry, id } = resolve(es, slug);
  const l = es ? 1 : 0;
  return (
    <>
      <Structured es={es} entry={entry} />
      <main id="top" lang={es ? "es" : "en"}>
        <Header serviceId={id} paths={entry.paths} es={es} />
        <article className={"journal title-" + id + " service-page"}>
          <div className="crumb">
            <a href={es ? "/es" : "/"}>Dasyl Design Studio</a>
            <span>/</span>
            <a href={(es ? "/es" : "/") + "#services"}>
              {es ? "Servicios" : "Services"}
            </a>
            <span>/</span>
            {serviceNames[id][l]}
          </div>
          <Service es={es} id={id} />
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
      <div className="end-commission">
        <h2>{es ? "Trabajemos juntos." : "Have a project in mind?"}</h2>
        <Commission id={id}>{s.invitation[l]}</Commission>
      </div>
    </>
  );
}
