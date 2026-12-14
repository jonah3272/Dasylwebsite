"use client";
import {
  lazy, Suspense,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { Bookmark, ArrowDownRight, X } from "lucide-react";
import { categories, projects, thumbnail, type Project } from "./projects";
import { pickProjects, parseBoard } from "./BoardArt";
import { Brief, type Selection } from "./BriefContext";

const Editor = lazy(() => import("./Moodboard").then(m => ({default:m.Moodboard})));

const empty: Selection = { services: [], saved: [] };
const saveKey = "ds-saved",
  serviceKey = "ds-services";
function read(): Selection {
  try {
    const refs = JSON.parse(sessionStorage.getItem(saveKey) || "[]");
    const services = JSON.parse(sessionStorage.getItem(serviceKey) || "[]");
    return {
      saved: pickProjects(Array.isArray(refs) ? refs : []).map(p=>p.slug),
      services: categories
        .map((_, i) => i)
        .filter((id) => Array.isArray(services) && services.includes(id)),
    };
  } catch {
    return empty;
  }
}
export function BriefProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState(empty);
  const latest = useRef(empty);
  const [board, open] = useState<string[] | null>(null);
  const [notice, show] = useState("");
  const timer = useRef(0);
  const es = typeof document !== "undefined" && document.documentElement.lang === "es";
  function openBoard() {
    show("");
    open(latest.current.saved);
  }
  function closeBoard() {
    open(null);
    if (location.hash.startsWith("#board=")) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }
  function applySelection(ids:string[]) {
    commit(latest.current.services,ids);
    closeBoard();
    requestAnimationFrame(()=>{
      const target=document.getElementById("contact");
      if(!target) {
        location.assign((es?"/es":"/")+"#contact");
        return;
      }
      history.replaceState(history.state, "", "#contact");
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"start"});
    });
  }
  useEffect(()=>{
    function readLink(){
      const ids=parseBoard(location.hash);
      if(ids.length) open(ids);
    }
    readLink();
    window.addEventListener("hashchange",readLink);
    return ()=>{
      clearTimeout(timer.current);
      window.removeEventListener("hashchange",readLink);
    };
  },[]);
  function update(next: Selection) {
    latest.current = next;
    setSelection(next);
  }
  useEffect(() => {
    function restore() {
      update(read());
    }
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  function commit(services: number[], saved: string[]) {
    const next = {
      services: categories.map((_, i) => i).filter((i) => services.includes(i)),
      saved: [...new Set(saved)],
    };
    update(next);
    try {
      sessionStorage.setItem(saveKey, JSON.stringify(next.saved));
      sessionStorage.setItem(serviceKey, JSON.stringify(next.services));
    } catch {}
  }
  function change(ids: number[]) {
    commit(ids, latest.current.saved);
  }
  function save(slug: string) {
    const { services, saved } = latest.current;
    clearTimeout(timer.current);
    const adding=!saved.includes(slug);
    show(adding?slug:"");
    if (adding) timer.current=window.setTimeout(()=>show(""),4600);
    commit(
      services,
      saved.includes(slug)
        ? saved.filter((id) => id !== slug)
        : [...saved, slug],
    );
  }
  function start(p: Project) {
    const { services, saved } = latest.current;
    commit([...services, ...p.categories], [...saved, p.slug]);
  }
  return (
    <Brief.Provider
      value={{ ...selection, change, save, start, openBoard, clear: () => { show("");commit([], []); } }}
    >
      {children}
      {notice && selection.saved.length>0 && (
        <div key={notice} className="board-notice">
          <button type="button" onClick={openBoard}>
            <span aria-hidden="true">{selection.saved.slice(-3).map(slug=>{
              const p=projects.find(p=>p.slug===slug)!;
              return <img key={slug} {...thumbnail(p.cover||p.slug)} alt=""/>;
            })}</span>
            <span role="status">{es?"Ver moodboard":"View moodboard"} ({selection.saved.length})</span>
          </button>
          <button type="button" aria-label={es?"Cerrar":"Dismiss"} onClick={()=>show("")}><X size={17}/></button>
        </div>
      )}
      {board && <Suspense fallback={null}>
        <Editor es={es} initial={board} onClose={closeBoard} apply={applySelection}/>
      </Suspense>}
    </Brief.Provider>
  );
}
export function useBrief() {
  const brief = useContext(Brief);
  if (!brief) throw Error("Missing project brief");
  return brief;
}
export function SaveProject({
  p,
  es,
  compact = false,
}: {
  p: Project;
  es: boolean;
  compact?: boolean;
}) {
  const { saved, save } = useBrief(),
    active = saved.includes(p.slug);
  const text = active ? (es ? "Guardado" : "Saved") : es ? "Guardar" : "Save";
  const label =
    (active
      ? es
        ? "Quitar de referencias"
        : "Remove from references"
      : es
        ? "Guardar como referencia"
        : "Save as reference") +
    " · " +
    p.name;
  return (
    <button
      className={"save-project" + (compact ? " compact" : "")}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={() => save(p.slug)}
    >
      <Bookmark
        size={18}
        strokeWidth={1.65}
        fill={active ? "currentColor" : "none"}
      />
      <span>{text}</span>
    </button>
  );
}
export function ReferenceList({ es }: { es: boolean }) {
  const { saved, save, openBoard } = useBrief();
  if (!saved.length) return null;
  return (
    <div className="reference-set">
      <h3>
        {es ? "Referencias guardadas" : "Saved references"} ({saved.length})
      </h3>
      <div>
        {saved.map((slug) => {
          const p = projects.find((project) => project.slug === slug)!;
          return (
            <button
              type="button"
              key={slug}
              onClick={() => save(slug)}
              aria-label={
                (es ? "Quitar referencia " : "Remove reference ") + p.name
              }
            >
              <img {...thumbnail(p.cover || p.slug)} alt="" loading="lazy" />
              {p.name}
              <X size={14} />
            </button>
          );
        })}
      </div>
      <button className="open-refs" type="button" onClick={openBoard}>
        {es?"Editar moodboard":"Edit moodboard"}
      </button>
    </div>
  );
}
export function SimilarProject({
  project: p,
  es,
}: {
  project: Project;
  es: boolean;
}) {
  const { start } = useBrief();
  return (
    <section
      className="similar"
      style={{
        backgroundColor: p.palette[0],
        color: ["epicurean", "colossus", "tomate", "apego"].includes(p.slug)
          ? "#100e12"
          : "white",
      }}
    >
      <div>
        <h2>
          {p.categories.map((i) => categories[i][es ? 1 : 0]).join(" + ")}
        </h2>
        <p>
          {es
            ? "Usa " +
              p.name +
              " como referencia y ajusta los servicios en tu brief."
            : "Use " +
              p.name +
              " as a reference and edit the services in your brief."}
        </p>
      </div>
      <a
        className="pill"
        href="#contact"
        onClick={() => {
          start(p);
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLElement>("#contact")
              ?.focus({ preventScroll: true }),
          );
        }}
      >
        {es ? "Crear un proyecto similar" : "Start a similar project"}
        <ArrowDownRight size={20} />
      </a>
    </section>
  );
}
