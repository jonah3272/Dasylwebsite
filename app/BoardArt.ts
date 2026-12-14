import { type Project, projects, imagePath } from "./projects";
import { D, S } from "./Monogram";

export const samples = ["frutiva", "epicurean", "amazu"];

export function pickProjects(ids: string[]) {
  return Array.from(new Set(ids))
    .map((id) => projects.find((p) => p.slug === id))
    .filter((p): p is Project => !!p);
}

// URL fragments carry only validated public project identifiers, never form fields.
export function parseBoard(hash: string) {
  return hash.startsWith("#board=")
    ? pickProjects(hash.slice(7, 260).split(".")).map((p) => p.slug)
    : [];
}
export function boardLink(ids: string[], es: boolean) {
  return (es ? "/es" : "/") + "#board=" + pickProjects(ids).map(p => p.slug).join(".");
}

export function briefReferences(ids: string[], es: boolean, origin: string, notes: string) {
  const list = pickProjects(ids);
  if (!list.length) return notes;
  const title = (es ? "Referencias" : "References") + " · " + list.map(p => p.name).join(", ");
  const url = origin + boardLink(ids, es);
  const lines = [title, url, notes].filter(Boolean).join("\n");
  // The public form accepts 600 characters of client notes within an 800-character field.
  // Keep the full link and the client’s notes if the additional titles don't fit.
  if (lines.length <= 800) return lines;
  if (url.length + notes.length + 1 <= 800) return url + "\n" + notes;
  return title + "\n" + notes;
}

const detail: Record<string, string> = {
  amazu: "amazu-cup", frutiva: "frutiva-hand", epicurean: "epicurean-tote",
  apego: "apego", tomate: "tomate-bread", hera: "hera-logo", colossus: "colossus-drink",
  aperta: "aperta-desk", apex:"apex-desk", vitalia: "vitalia",
};
const covers: Record<string, string> = {
  amazu: "amazu-plum", hera:"hera-desk", colossus:"colossus-pool",
  aperta:"aperta-desk", apex:"apex-desk",
};
export function tiles(list: Project[]) {
  const n = list.length;
  const cover = (p: Project) => covers[p.slug] || p.cover || p.slug;
  const full = list.map(cover);
  if (!n) return [];
  if (n === 1) {
    const [p] = list;
    const extras = Array.from(new Set([detail[p.slug], ...p.images.map(im => im[0])]))
      .filter(name => name && name !== cover(p)).slice(0,2);
    return [[cover(p)], ...(extras.length ? [extras] : [])];
  }
  if (n === 2) return [[full[0]], [full[1]]];
  if (n === 3) return [[full[0]], [detail[list[1].slug], detail[list[2].slug]]];
  if (n === 4) return [full.slice(0,2), full.slice(2)];
  if (n === 5) return [full.slice(0,2), list.slice(2).map(p => detail[p.slug])];
  if (n === 6 || n === 7) return [full.slice(0,2),full.slice(2,4),full.slice(4)];
  if (n === 8) return [full.slice(0,2),full.slice(2,5),full.slice(5)];
  if (n === 9) return [full.slice(0,3),full.slice(3,6),full.slice(6)];
  return [full.slice(0,2),full.slice(2,5),full.slice(5,8),full.slice(8,10)];
}

export function boardPalette(list: Project[]) {
  const colors = new Set<string>();
  for (let i=0; i<6 && colors.size<Math.max(6,list.length);i++) {
    for (const p of list) {
      if (p.palette[i]) colors.add(p.palette[i]);
      if (colors.size === Math.max(6,list.length)) break;
    }
  }
  return [...colors];
}

function load(src: string) {
  const image = new Image();
  image.src = imagePath(src);
  return image.decode().then(() => image);
}

// Use the original files for output, independent of the size of the phone preview.
export async function drawBoard(list: Project[], es: boolean) {
  const rows = tiles(list);
  const photos = await Promise.all(rows.map(row => Promise.all(row.map(load))));
  await Promise.allSettled([
    document.fonts.load("560 110px Display"),
    document.fonts.load("italic 400 110px Editorial"),
    document.fonts.load("500 30px Body"),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 2100;
  const c=canvas.getContext("2d")!;
  c.fillStyle="#faf9f5";
  c.fillRect(0,0,1800,2100);
  c.fillStyle="#121310";
  c.font="560 112px Display, sans-serif";
  c.letterSpacing="-5px";
  const title=es ? "Dirección " : "Visual ";
  c.fillText(title,74,153);
  const start=74+c.measureText(title).width;
  c.font="italic 400 116px Editorial, serif";
  c.fillText(es ? "visual" : "direction",start,153);
  c.save();
  c.translate(1525,70);
  c.transform(.84,0,-.104,.84,6,0);
  c.fill(new Path2D(D));
  c.translate(85,0);
  c.fill(new Path2D(D));
  c.translate(-82,0);
  c.fill(new Path2D(S));
  c.restore();

  const gap=14, width=1648, height=1474;
  let top=218;
  const h=(height-gap*(rows.length-1))/rows.length;
  photos.forEach(row => {
    const w=(width-gap*(row.length-1))/row.length;
    row.forEach((img,i)=>{
      const scale=Math.max(w/img.width,h/img.height);
      const sw=w/scale, sh=h/scale;
      c.drawImage(img, (img.width-sw)/2, (img.height-sh)/2, sw, sh, 76+i*(w+gap),top,w,h);
    });
    top+=h+gap;
  });
  const colors=boardPalette(list);
  c.letterSpacing="0px";
  c.font="500 24px Body, sans-serif";
  colors.forEach((color,i)=>{
    const swatch=width/colors.length,x=76+i*swatch;
    c.fillStyle=color;
    c.fillRect(Math.floor(x),1732,Math.ceil(swatch),132);
    c.fillStyle="#131313";
    c.fillText(color,x,1905);
  });
  c.fillStyle="#999";
  c.fillRect(76,1953,width,1);
  c.fillStyle="#141412";
  c.font="550 34px Display, sans-serif";
  c.letterSpacing="-1px";
  c.fillText("Dasyl Design Studio",76,2029);
  c.font="450 28px Body,sans-serif";
  c.letterSpacing="-.5px";
  c.textAlign="right";
  const names=list.map(p => p.name);
  if (list.length>5) {
    c.fillText(names.slice(0,5).join("  ·  "),1724,2005,1230);
    c.fillText(names.slice(5).join("  ·  "),1724,2046,1230);
  } else c.fillText(names.join("  ·  "),1724,2029,1230);
  return canvas;
}
