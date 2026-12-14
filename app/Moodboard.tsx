"use client";
import { useEffect, useRef, useState } from "react";
import { Check, X, Download, Link2 } from "lucide-react";
import { thumbnail, projects } from "./projects";
import { pickProjects, boardLink, drawBoard, samples } from "./BoardArt";

type BoardProps = {
  es:boolean;
  initial:string[];
  onClose:()=>void;
  apply:(ids:string[])=>void;
};
export function Moodboard({ es, initial, onClose, apply }: BoardProps) {
  const [ids,set] = useState(initial);
  const dialog=useRef<HTMLDialogElement>(null);
  const mount=useRef<HTMLDivElement>(null);
  const [ready,done]=useState(false);
  const [error,failed]=useState(false);
  const [shared,notify]=useState("");
  const [link,fallback]=useState("");
  const [retry,attempt]=useState(0);
  const notice=useRef(0);
  const board=ids.length?ids:samples;
  const names=pickProjects(board).map(p=>p.name).join(", ");
  useEffect(()=>{
    const modal=dialog.current!;
    modal.showModal();
    modal.querySelector("h2")?.focus({preventScroll:true});
    document.dispatchEvent(new Event("studio-overlay"));
    return ()=>{
      window.clearTimeout(notice.current);
      modal.close();
      document.dispatchEvent(new Event("studio-overlay"));
    };
  },[]);
  useEffect(()=>{
    let active=true;
    done(false);
    failed(false);
    notify("");
    fallback("");
    drawBoard(pickProjects(board),es).then(canvas=>{
      if (!active || !mount.current) return;
      mount.current.replaceChildren(canvas);
      done(true);
    }).catch(()=>{
      if (active) failed(true);
    });
    return ()=>{active=false;};
  },[board,es,retry]);
  function toggle(slug:string){
    set(ids.includes(slug)?ids.filter(id=>id!==slug):[...ids,slug]);
  }
  function message(value:string) {
    clearTimeout(notice.current);
    notify(value);
    notice.current=window.setTimeout(()=>notify(""),2600);
  }
  function download() {
    mount.current?.querySelector("canvas")?.toBlob(blob=>{
      if (!blob) return message(es?"No se pudo guardar":"Couldn’t save image");
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");
      a.href=url;
      a.download="Dasyl-"+board.join("-")+".png";
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },"image/png");
  }
  async function copy() {
    const url=location.origin+boardLink(board,es);
    try {
      await navigator.clipboard.writeText(url);
      message(es?"Enlace copiado":"Link copied");
    } catch {
      fallback(url);
    }
  }
  return (
    <dialog ref={dialog} className="board-dialog" aria-labelledby="board-heading"
      onCancel={onClose} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
      <div className="board-shell">
        <button type="button" className="board-close" aria-label={es?"Cerrar":"Close"} onClick={onClose}>
          <X size={23} strokeWidth={1.6}/>
        </button>
        <div className="board-proof">
          <div className="proof-frame" aria-busy={!ready&&!error}
            ref={mount} role="img" aria-label={(es?"Composición con ":"Moodboard with ")+names}/>
          {error && <button className="proof-retry" onClick={()=>attempt(retry+1)}>
            {es?"Volver a cargar":"Reload preview"}
          </button>}
        </div>
        <div className="board-editor">
          <h2 tabIndex={-1} id="board-heading">{es?"Tu ":"Your "}<em className="emphasis">moodboard</em></h2>
          <p>{es
            ? "Elige los proyectos que te inspiran. El primero marca el punto de partida."
            : "Pick the projects that catch your eye. Your first pick leads the composition."}</p>
          <div className="board-picker" role="group" aria-label={es?"Proyectos":"Projects"}>
            {projects.map(p=>
              <button key={p.slug} type="button" aria-pressed={ids.includes(p.slug)} onClick={()=>toggle(p.slug)}>
                <span><img {...thumbnail(p.cover||p.slug)} alt=""/>
                {ids.includes(p.slug)&&<i><Check size={15} strokeWidth={2.3}/></i>}</span>
                {p.name.replace("+", "+\u200b")}
              </button>)}
          </div>
          <div className="board-buttons">
            <button type="button" onClick={download} disabled={!ready}>
              <Download size={17}/>{es?"Descargar PNG":"Download PNG"}
            </button>
            <button type="button" onClick={copy}><Link2 size={17}/>{es?"Copiar enlace":"Copy link"}</button>
            <span role="status">{shared}</span>
          </div>
          {link&&<input aria-label={es?"Enlace":"Share link"} readOnly value={link} onFocus={e=>e.target.select()}/>}
          <button type="button" className="board-use" onClick={()=>apply(board)}>
            {ids.length
              ? (es?"Usar en mi brief":"Use in my brief")+" ("+ids.length+")"
              : (es?"Usar esta selección de ejemplo":"Use this sample selection")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
