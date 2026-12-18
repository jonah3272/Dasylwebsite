"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { useBrief } from "./Brief";
import { imagePath, projects } from "./projects";
import { briefReferences } from "./BoardArt";
import { callDetails, callTimes, categories, dateKey, email, localInstant, whatsapp } from "./inquiry";

export function Call({ es, slug, serviceId }: { es:boolean; slug?:string; serviceId?:number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef({ id:"", content:"" });
  const { services, saved } = useBrief();
  const [session,setSession] = useState<{zone:string; today:string}>();
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [status, setStatus] = useState<"ready"|"busy"|"invalid"|"failed">("ready");
  const [receipt, setReceipt] = useState<{text:string; day:string}>();
  const [attach, setAttach] = useState(true);
  const ids = services.length || serviceId === undefined ? services : [serviceId];
  const refs = Array.from(new Set([...saved, ...projects.filter(p=>p.slug===slug).map(p=>p.slug)]));
  const instant = localInstant(day,hour);
  const times = instant && session ? callTimes(instant,session.zone,es) : null;
  const context = [...ids.map(i=>categories[i][es?1:0]), ...refs.map(id=>projects.find(p=>p.slug===id)?.name)].join(" · ");
  const title = es ? "Solicitud de llamada" : "Intro call request";
  const fallback = es ? "Hola Dasyl, me gustaría conversar sobre mi proyecto." : "Hi Dasyl, I’d like to talk about my project.";
  const [draft,setDraft] = useState("");
  function close() {
    if (location.hash === "#call") history.replaceState(history.state,"",location.pathname+location.search);
    dialog.current?.close();
    setSession(undefined);
  }
  useEffect(()=>{
    function onHash() {
      if (location.hash==="#call") {
        setSession({zone:Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", today:dateKey(new Date())});
      } else setSession(undefined);
    }
    onHash();
    window.addEventListener("hashchange",onHash);
    window.addEventListener("pageshow",onHash);
    return ()=>{
      window.removeEventListener("hashchange",onHash);
      window.removeEventListener("pageshow",onHash);
    };
  },[]);
  useEffect(()=>{
    const modal=dialog.current;
    if(!modal || !session) return;
    modal.showModal();
    document.dispatchEvent(new Event("studio-overlay"));
    return ()=>{
      modal.close();
      document.dispatchEvent(new Event("studio-overlay"));
    };
  },[session]);
  useEffect(()=>{
    if (receipt) dialog.current?.querySelector<HTMLElement>("[role=status]")?.focus();
  },[receipt]);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || status==="busy") return;
    if (!instant || +instant<=Date.now() || !times) {setStatus("invalid"); return;}
    const form = new FormData(event.currentTarget);
    const time = instant.toISOString();
    const {zone} = session;
    const project=attach && ids.length ? ids.map(i=>categories[i][0]).join(" + ") : "Other";
    const references = attach ? briefReferences(refs,es,location.origin,"") : "";
    const fields = { ...Object.fromEntries(form), kind:"call", project, references, time, zone, language:es?"es":"en" };
    const content = JSON.stringify(fields);
    const text = [fallback,callDetails(time,zone,es),attach ? context : "",form.get("description"),references,
      form.get("name"),form.get("email")].filter(Boolean).join("\n");
    setDraft(text);
    setStatus("busy");
    try {
      if (content!==request.current.content) request.current={id:crypto.randomUUID(),content};
      const result = await fetch("/api/inquiries",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields,id:request.current.id}),
      });
      if (!result.ok || !((await result.json()) as {received:boolean}).received) {
        setStatus(result.status===400?"invalid":"failed");
        return;
      }
      setReceipt({text,day:times.local});
      setStatus("ready");
    } catch {setStatus("failed");}
  }
  function anotherRequest() {
    setDay("");
    setHour("");
    setDraft("");
    setAttach(true);
    request.current={id:"",content:""};
    setReceipt(undefined);
    requestAnimationFrame(()=>dialog.current?.querySelector<HTMLInputElement>('input[type="date"]')?.focus());
  }
  const message = encodeURIComponent(receipt?.text || (status==="failed"?draft:fallback));
  const channels = (
    <div className="call-channels">
      <a href={"mailto:"+email+"?subject="+encodeURIComponent(title)+"&body="+message}>Email <ArrowUpRight size={15}/></a>
      <a href={whatsapp+"?text="+message} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={15}/></a>
    </div>
  );
  return <dialog ref={dialog} aria-labelledby="call-title" className="call-sheet" lang={es?"es":"en"}
      onCancel={e=>{e.preventDefault();close();}}
      onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="call-paper">
      <button className="call-close" type="button" onClick={close} aria-label={es?"Cerrar":"Close"}><X size={21}/></button>
      <div className="call-lead">
        <div className="call-person">
          {session && <img src={imagePath("dasyl")} alt="" width={72} height={72}/>}
          <div>Dasyl Suman<small>{es?"Directora de arte · ES / EN":"Art director · EN / ES"}</small></div>
        </div>
        <h2 id="call-title">{es?"Solicita una":"Request a"} <em className="emphasis">{es?"llamada.":"call."}</em></h2>
        <p>{es?"Con una idea basta. Hablemos de lo que quieres lograr y de qué conviene diseñar primero.":"Bring an idea or a question. We’ll talk through your goals and decide what to design first."}</p>
        <div className="call-instead">{es?"¿Prefieres escribirme?":"Prefer to message me?"}{channels}</div>
      </div>
      {receipt ? <div className="call-receipt" role="status" tabIndex={-1}>
          <Check size={32}/>
          <h3>{es?"Solicitud recibida.":"Request received."}</h3>
          <strong>{receipt.day}</strong>
          <p>{es?"El horario queda pendiente. Te escribiré por correo para confirmarlo o proponerte otra hora.":"Your time is pending. I’ll email you to confirm it or suggest another time."}</p>
          <button type="button" className="pill" onClick={close}>{es?"Volver al estudio":"Back to the studio"}</button>
          <button type="button" className="another-call" onClick={anotherRequest}>{es?"Proponer otro horario":"Propose another time"}</button>
        </div> :
        <form onSubmit={submit} onChange={()=>{if(status!=="busy")setStatus("ready");}} autoComplete="on">
          <fieldset disabled={status==="busy"}>
            <legend>{es?"¿Qué horario te conviene?":"What time works for you?"}</legend>
            <p>{es?"Tu zona horaria":"Your time zone"} · {session?.zone.replaceAll("_"," ")}</p>
            <div className="call-pair">
              <label>{es?"Fecha":"Preferred date"}<input type="date" required min={session?.today} value={day} onChange={e=>setDay(e.target.value)}/></label>
              <label>{es?"Hora local":"Local time"}<input type="time" required value={hour} onChange={e=>setHour(e.target.value)}/></label>
            </div>
            <div className="call-zone" aria-live="polite">
              {times ? <>
                <div>{es?"Para ti":"Your time"} <b>{times.local}</b></div>
                <div>Santa Cruz <b>{times.studio}</b></div>
              </> : <span>{es?"Elige la fecha y la hora para ver el horario en Bolivia.":"Choose a date and time to see the equivalent in Bolivia."}</span>}
            </div>
            <div className="call-pair">
              <label>{es?"Nombre":"Name"}<input name="name" required pattern=".*\S.*" maxLength={120} autoComplete="name"/></label>
              <label>Email<input type="email" name="email" required maxLength={254} autoComplete="email"/></label>
            </div>
            <label>{es?"¿De qué hablamos?":"What’s on your mind?"} <span>{es?"(opcional)":"(optional)"}</span>
              <textarea rows={2} maxLength={600} name="description" placeholder={es?"Quiero lanzar un producto y no sé por dónde empezar.":"I’m launching a product and need help getting started."}/>
            </label>
            {context && <label className="call-refs"><input type="checkbox" checked={attach} onChange={e=>setAttach(e.target.checked)}/><span>{es?"Incluir":"Include"} · {context}</span></label>}
            <input type="hidden" name="website" value=""/>
            <small>{es?"Guardaré tu solicitud y te escribiré por correo para confirmar el horario o proponerte otro.":"I’ll save your request and email you to confirm the time or suggest another."}</small>
            {status==="invalid" && <p role="alert">{es?"Elige un horario futuro válido y revisa tu nombre y correo.":"Choose a valid future time and check your name and email."}</p>}
            {status==="failed" && <p role="alert">{es?"No se pudo enviar. Intenta de nuevo o envía tus datos por email o WhatsApp.":"Couldn’t send your request. Try again, or use email or WhatsApp to send these details directly."}</p>}
            <button className="pill" type="submit" disabled={status==="busy"}>
              {status==="busy" ? (es?"Enviando…":"Sending…") : (es?"Enviar solicitud":"Send call request")}<ArrowUpRight size={19}/>
            </button>
          </fieldset>
        </form>}
    </div>
  </dialog>;
}
