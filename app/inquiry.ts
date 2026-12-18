// Keep the browser, API and archive in sync. The order is stored in sessionStorage.
export const categories: [string,string][] = [
  ["Branding", "Branding"],
  ["Packaging", "Packaging"],
  ["Social media", "Redes sociales"],
  ["Art direction", "Dirección de arte"],
];

export const email = "dasylsumanponce01@gmail.com";
export const whatsapp = "https://wa.me/59177014779";
export const studioZone = "America/La_Paz";

export function isProject(value: string) {
  if (value === "Multiple services" || value === "Other") return true;
  const picked = value.split(" + ");
  return !!value && categories.map(([name])=>name).filter(name=>picked.includes(name)).join(" + ") === value;
}

export function dateKey(d: Date) {
  const pad = (n:number) => String(n).padStart(2,"0");
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join("-");
}

export function localInstant(day:string, time:string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(day+"T"+time+":00");
  // A spring-forward gap should never silently move the client's request.
  if (!Number.isFinite(+d) || dateKey(d)!==day || d.toTimeString().slice(0,5)!==time) return null;
  return d;
}

export function callTimes(d:Date, zone:string, es:boolean) {
  function stamp(timeZone:string) {
    return new Intl.DateTimeFormat(es ? "es-BO" : "en-US", {
      timeZone, weekday:"short",month:"short",day:"numeric",year:"numeric",
      hour:"numeric",minute:"2-digit",timeZoneName:"short"
    }).format(d);
  }
  return { local:stamp(zone), studio:stamp(studioZone) };
}

export function callDetails(iso:string, zone:string, es:boolean) {
  const {local,studio} = callTimes(new Date(iso), zone, es);
  return [(es?"Horario propuesto":"Requested time")+" ("+zone+") · "+local,
    "Santa Cruz, Bolivia · "+studio, iso].join("\n");
}

