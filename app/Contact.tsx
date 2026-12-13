"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { Check, Plus, ArrowUp } from "lucide-react";

const email = "dasylsumanponce01@gmail.com";
const whatsapp = "https://wa.me/59177014779";
import { categories, thumbnail, projects } from "./projects";
import { offers, Services } from "./Services";

import { serviceNames, services, workPath } from "./directory";
import { useBrief, ReferenceList } from "./Brief";

export function Contact({
  es,
  builder = false,
}: {
  es: boolean;
  builder?: boolean;
}) {
  const { services: selected, change: setSelected, saved, clear } = useBrief();
  const [edit, setEdit] = useState(false);
  const refs = projects
    .filter((p) => saved.includes(p.slug))
    .map((p) => p.name)
    .join(", ");
  function change(ids: number[]) {
    if (status === "done") setStatus("ready");
    setSelected(ids);
  }
  function toggle(i: number) {
    change(
      selected.includes(i) ? selected.filter((n) => n !== i) : [...selected, i],
    );
  }
  const [status, setStatus] = useState<
    "ready" | "busy" | "done" | "invalid" | "failed"
  >("ready");
  useEffect(() => {
    if (selected.length || saved.length)
      setStatus((s) => (s === "done" ? "ready" : s));
  }, [selected, saved]);
  const request = useRef({ id: "", content: "" });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "busy") return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (refs)
      fields.references = [
        (es ? "Referencias del portafolio · " : "Portfolio references · ") +
          refs,
        fields.references,
      ]
        .filter(Boolean)
        .join("\n");
    const content = JSON.stringify(fields);
    setStatus("busy");
    try {
      if (content !== request.current.content)
        request.current = { content, id: crypto.randomUUID() };
      const result = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          id: request.current.id,
          language: es ? "es" : "en",
        }),
      });
      if (
        !result.ok ||
        !((await result.json()) as { received: boolean }).received
      ) {
        setStatus(result.status === 400 ? "invalid" : "failed");
        return;
      }
      form.reset();
      clear();
      setEdit(false);
      request.current = { id: "", content: "" };
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }
  return (
    <>
      {builder && <Services es={es} selected={selected} change={change} />}
      <footer tabIndex={-1} id="contact" className="contact-panel">
        <div className="contact-main">
          <div className="invitation">
            <h2>{es ? "Hablemos." : "Let’s talk."}</h2>
            <p className="contact-intro">
              {es
                ? "Cuéntame qué quieres lograr. Te responderé con una propuesta de alcance, tiempos y presupuesto."
                : "Tell me what you want to achieve. I’ll get back to you with a proposed scope, timeline and quote."}
            </p>
            {status !== "done" && (
              <div className={"order-sheet" + (edit ? " expanded" : "")}>
                <div className="order-heading">
                  <h3>{es ? "Tu proyecto" : "Your project"}</h3>
                  <button
                    type="button"
                    className="edit-items"
                    aria-expanded={edit}
                    onClick={() => setEdit(!edit)}
                  >
                    {edit
                      ? es
                        ? "Listo"
                        : "Done"
                      : es
                        ? "Editar servicios"
                        : "Edit services"}
                  </button>
                  <a
                    href={
                      builder ? "#services" : es ? "/es#services" : "/#services"
                    }
                  >
                    {es ? "Ver servicios" : "Explore services"}
                  </a>
                </div>
                {offers.map((item, i) => (
                  <button
                    key={item.slug}
                    type="button"
                    className="order-item"
                    onClick={() => toggle(i)}
                    aria-pressed={selected.includes(i)}
                  >
                    <img {...thumbnail(item.photo)} alt="" loading="lazy" />
                    <span>{categories[i][es ? 1 : 0]}</span>
                    {selected.includes(i) ? <Check /> : <Plus />}
                  </button>
                ))}
                <button
                  type="button"
                  className="other"
                  aria-pressed={selected.length === 0}
                  onClick={() => change([])}
                >
                  {selected.length === 0 && <Check size={16} />}
                  {es
                    ? "Quiero explorar otras opciones"
                    : "I’m still exploring options"}
                </button>
                <ReferenceList es={es} />
              </div>
            )}
            <div className="direct">
              <a href={"mailto:" + email}>{email}</a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          </div>
          {status === "done" ? (
            <div role="status" className="success">
              <Check size={36} />
              <h3>
                {es ? "¡Gracias por escribir!" : "Thanks for getting in touch."}
              </h3>
              <p>
                {es
                  ? "Recibí tu brief. Te responderé al correo que indicaste."
                  : "I received your brief. I’ll reply to the email address you provided."}
              </p>
              <button className="pill" onClick={() => setStatus("ready")}>
                {es ? "Enviar otro mensaje" : "Send another inquiry"}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} autoComplete="on">
              <div className="full order-note" aria-live="polite">
                <span>{es ? "Brief de proyecto" : "Project brief"}</span>
                <strong key={selected.join()}>
                  {selected.length
                    ? selected.map((i) => categories[i][es ? 1 : 0]).join(" + ")
                    : es
                      ? "Proyecto por definir"
                      : "Open brief"}
                </strong>
              </div>
              <input
                type="hidden"
                name="project"
                value={
                  selected.length
                    ? selected.map((i) => categories[i][0]).join(" + ")
                    : "Other"
                }
              />
              <label>
                {es ? "Nombre" : "Name"} *
                <input
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  required
                  pattern=".*\S.*"
                />
              </label>
              <label>
                {es ? "Correo electrónico" : "Email"} *
                <input
                  name="email"
                  autoComplete="email"
                  type="email"
                  required
                  maxLength={254}
                />
              </label>
              <label className="full">
                {es ? "¿Qué tienes en mente?" : "What do you have in mind?"} *
                <textarea
                  name="description"
                  rows={4}
                  maxLength={3500}
                  required
                  placeholder={
                    es
                      ? "Háblame de tu marca, tu público y lo que quieres conseguir."
                      : "Tell me about your brand, your audience and your goals."
                  }
                />
              </label>
              <label>
                {es ? "Presupuesto estimado" : "Estimated budget"}
                <input
                  name="budget"
                  placeholder={es ? "Bs o USD" : "USD or BOB"}
                  maxLength={75}
                />
              </label>
              <label>
                {es ? "Fecha de lanzamiento" : "Target launch"}
                <input
                  name="launch"
                  placeholder={es ? "Fecha aproximada" : "Approximate date"}
                  maxLength={70}
                />
              </label>
              <details className="full extra-fields">
                <summary>
                  {es
                    ? "Empresa, país y referencias"
                    : "Company, country and references"}
                  <Plus aria-hidden="true" />
                </summary>
                <div>
                  <label>
                    {es ? "Empresa" : "Company"}
                    <input
                      name="company"
                      autoComplete="organization"
                      maxLength={150}
                    />
                  </label>
                  <label>
                    {es ? "País" : "Country"}
                    <input
                      name="country"
                      autoComplete="country-name"
                      maxLength={100}
                    />
                  </label>
                  <label className="full">
                    {es ? "Referencias o enlaces" : "References or links"}
                    <input name="references" maxLength={600} />
                  </label>
                </div>
              </details>
              <input type="hidden" name="website" value="" />
              {status === "failed" && (
                <p className="full" role="alert">
                  {es
                    ? "No se pudo enviar. Inténtalo otra vez o escríbeme por correo."
                    : "Your brief couldn’t be sent. Please retry or email me directly."}
                </p>
              )}
              {status === "invalid" && (
                <p className="full" role="alert">
                  {es
                    ? "Revisa el nombre, el correo y la descripción."
                    : "Check your name, email and description."}
                </p>
              )}
              <small className="full use-note">
                {es
                  ? "Guardo los datos de tu brief para evaluar el proyecto y responderte por correo."
                  : "I’ll save your brief so I can review the project and reply by email."}
              </small>
              <button
                className="pill full"
                type="submit"
                disabled={status === "busy"}
              >
                {status === "busy"
                  ? es
                    ? "Enviando…"
                    : "Sending…"
                  : es
                    ? "Enviar brief"
                    : "Send project brief"}
              </button>
            </form>
          )}
        </div>

        <div className="directory">
          <div>
            <h3>
              {es ? "Diseño desde" : "Design from"}
              <br />
              <em>Santa Cruz, Bolivia</em>
            </h3>
            <p>
              {es
                ? "Proyectos locales e internacionales en español e inglés."
                : "Local and international projects in English and Spanish."}
            </p>
          </div>
          <div>
            <h3>{es ? "Servicios" : "Services"}</h3>
            {services.map((s, i) => (
              <a key={s.picture} href={s.paths[es ? 1 : 0]}>
                {serviceNames[i][es ? 1 : 0]}
              </a>
            ))}
          </div>
          <div>
            <h3>{es ? "Proyectos destacados" : "Selected projects"}</h3>
            {projects.slice(0, 3).map((p) => (
              <a key={p.slug} data-project={p.slug} href={workPath(p.slug, es)}>
                {p.name}
              </a>
            ))}
          </div>
        </div>
        <div className="footline">
          <span>© Dasyl Design Studio 2026</span>
          <div>
            <a
              href="https://www.instagram.com/dasylsumanp/"
              rel="noopener noreferrer"
              target="_blank"
            >
              Instagram
            </a>
            <a
              href="https://www.linkedin.com/in/dasyl-suman-ponce-aa8047138/"
              rel="noopener noreferrer"
              target="_blank"
            >
              LinkedIn
            </a>
            <a
              href="https://www.behance.net/dasylsuman"
              rel="noopener noreferrer"
              target="_blank"
            >
              Behance
            </a>
          </div>
          <a
            className="back"
            href="#top"
            aria-label={es ? "Volver arriba" : "Back to top"}
          >
            {es ? "Volver arriba" : "Back to top"}
            <ArrowUp className="up" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </>
  );
}
