"use client";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Monogram";
import { AlignJustify, CalendarDays, X } from "lucide-react";
import { useProjectFlight } from "./Flight";
import { Call } from "./Call";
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
  const [open, toggle] = useState(false);
  const root = es ? "/es" : "/";
  const url = slug ? "/work/" + slug : "";
  const inner = !!(paths || slug);
  const links = [
    ["services", es ? "Servicios" : "Services"],
    ["archive", es ? "Proyectos" : "Work"],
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
    function scroll() {
      if (scrollY < 4) header.removeAttribute("data-dock");
      else if (!header.dataset.dock) header.dataset.dock = "show";
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <>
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
        <a href="#contact" className="brief-shortcut" onClick={()=>{
          if (!total && serviceId!==undefined) brief.change([serviceId]);
          toggle(false);
        }}>
          {total ? (es?"Tu brief":"Your brief") : (es?"Contacto":"Contact")}
          {total > 0 && <b key={total}>{total}</b>}
        </a>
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
        <a className="pill call-link" href="#call" aria-haspopup="dialog" onClick={()=>toggle(false)}>
          <CalendarDays size={17} aria-hidden="true" />
          {es ? "Solicitar llamada" : "Request a call"}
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
    <Call es={es} slug={slug} serviceId={serviceId}/>
    </>
  );
}
