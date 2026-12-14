"use client";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Monogram";
import { AlignJustify, X } from "lucide-react";
import { useProjectFlight } from "./Flight";
import { projects, thumbnail } from "./projects";
import { useBrief } from "./Brief";
import type { Pair } from "./directory";
export function Header({
  es,
  slug,
  paths,
  serviceId,
}: {
  es: boolean;
  slug?: string;
  serviceId?: number;
  paths?: Pair;
}) {
  useProjectFlight();
  const brief = useBrief();
  const total = brief.saved.length + brief.services.length;
  const covers = brief.saved.slice(-2).map((slug) => {
    const p = projects.find((p) => p.slug === slug);
    return p?.cover || slug;
  });
  const [open, toggle] = useState(false);
  const root = es ? "/es" : "/";
  const url = slug ? "/work/" + slug : "";
  const inner = !!(paths || slug);
  const links = [
    ["work", es ? "Proyectos" : "Work"],
    ["services", es ? "Servicios" : "Services"],
    ["about", es ? "Sobre mí" : "About"],
  ];
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [es]);
  function localize(e: React.MouseEvent<HTMLAnchorElement>) {
    const current = location.hash;
    if (!inner) {
      const finish =
        document.querySelector<HTMLElement>(".opening")?.dataset.finish;
      const selected = ["chrome", "meadow", "water", "particles", "dds", "paper"][
        Number(finish)
      ];
      if (selected && location.search.includes("finish="))
        e.currentTarget.search = "?finish=" + selected;
    }
    if (!paths || current === "#contact")
      e.currentTarget.hash =
        /^#(work|services|about|studio-films|contact|archive|piece-[a-z-]+)$/.test(current)
          ? current
          : "";
  }
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = ref.current!;
    let previous = scrollY,
      anchor = previous,
      sign = 0;
    function scroll() {
      const y = Math.max(0, scrollY);
      const d = Math.sign(y - previous);
      if (d && sign !== d) {
        anchor = previous;
        sign = d;
      }
      if (y < 4) header.removeAttribute("data-dock");
      else if (y < 100 || (y < anchor - 24 && sign < 0))
        header.dataset.dock = "show";
      else if (y > anchor + 12 && sign > 0) header.dataset.dock = "hide";
      previous = y;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header className="mast" ref={ref}>
      <a
        className="logo"
        aria-label={
          es ? "Dasyl Design Studio · Inicio" : "Dasyl Design Studio · Home"
        }
        href={root}
        onClick={() => toggle(false)}
      >
        <Mark />
      </a>
      <nav
        id="navigation"
        aria-label={es ? "Principal" : "Main"}
        className={open ? "open" : ""}
      >
        {links.map(([id, label]) => (
          <a
            key={id}
            aria-label={label}
            onClick={() => toggle(false)}
            href={(inner ? root : "") + "#" + id}
          >
            <span className="roller">
              <span data-label={label}>{label}</span>
            </span>
          </a>
        ))}
      </nav>
      <div className="tools">
        <div className="locale" aria-label={es ? "Idioma" : "Language"}>
          <a
            onClick={localize}
            lang="en"
            href={paths?.[0] || url || "/"}
            aria-current={!es ? "page" : undefined}
            aria-label="English"
          >
            EN
          </a>
          <span>/</span>
          <a
            onClick={localize}
            lang="es"
            href={paths?.[1] || "/es" + url}
            aria-current={es ? "page" : undefined}
            aria-label="Español"
          >
            ES
          </a>
        </div>
        <a
          className={total ? "pill has-brief" : "pill"}
          href={inner || total ? "#contact" : "#services"}
          onClick={() => {
            if (!total && serviceId !== undefined)
              brief.change([...brief.services, serviceId]);
            toggle(false);
          }}
        >
          {total > 0 ? (
            <>
              {covers.length > 0 && (
                <span className="saved-covers" aria-hidden="true">
                  {covers.map((cover) => (
                    <img key={cover} {...thumbnail(cover)} alt="" />
                  ))}
                </span>
              )}
              {es ? "Tu brief" : "Your brief"}
              <b key={total}>{total}</b>
            </>
          ) : slug ? (
            es ? (
              "Hablemos"
            ) : (
              "Let’s talk"
            )
          ) : es ? (
            "Crear proyecto"
          ) : (
            "Start a project"
          )}
        </a>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? (es ? "Cerrar" : "Close") : es ? "Menú" : "Menu"}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <AlignJustify />}
        </button>
      </div>
    </header>
  );
}
