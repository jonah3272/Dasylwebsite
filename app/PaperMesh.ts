import { spine } from "./glassMesh";
import type { Impact } from "./Spin";
import { projects } from "./projects";

// A set of die-cut leaves, transported along the same path as the glass tube.
const { sin, cos, PI, hypot, min, max, exp } = Math;
const tau = 2 * PI;
const spectrum = ["#3321b9","#8269ff","#46dad9","#fff0ae","#ff974d","#fb3771","#be29cb"];
export const inks = [
  { name: "Dasyl", slug: "", palette: spectrum },
  ...["frutiva", "tomate", "aperta", "epicurean", "amazu", "colossus"].map(
    slug => projects.find(p => p.slug === slug)!,
  ),
];

type Vector = [number, number, number];
const mix = (a: number,b: number,f: number) => a+(b-a)*f;
export function pigment(stops: string[], phase: number): Vector {
  const t = (phase-Math.floor(phase))*stops.length;
  const n = Math.floor(t);
  const a = parseInt(stops[n % stops.length].slice(1),16);
  const b = parseInt(stops[(n+1)%stops.length].slice(1),16);
  const channel = (shift: number) => mix((a>>shift)&255,(b>>shift)&255,t-n);
  return [channel(16),channel(8),channel(0)];
}

export function makeLeaves(count: number) {
  return Array.from({length:count},(_,i)=>{
    const phase = i/count, t = tau*phase;
    const [x,y,z] = spine(t);
    const a = spine(t-0.001), b = spine(t+0.001);
    const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
    const xy=hypot(dx,dy), l=hypot(xy,dz);
    return {
      phase, x,y,z,
      ux:dy/xy,uy:-dx/xy,
      vx:-dx/xy*dz/l,vy:-dy/xy*dz/l,vz:xy/l,
      tx:dx/l,ty:dy/l,tz:dz/l,
      px:0,py:0,pz:0,ax:0,ay:0,bx:0,by:0,light:0,flash:0,
      r:0,g:0,b:0,
    };
  });
}

export type PressFrame = {
  time: number;
  pitch: number;
  yaw: number;
  bank: number;
  energy: number;
  quiet: boolean;
  palette: number;
  size: number;
  hit?: Impact;
  proximity: number;
  pointerX: number;
  pointerY: number;
};

export function makePress(canvas: OffscreenCanvas | HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", {alpha:true, willReadFrequently:true}) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  let last = 0;
  const strips=makeLeaves(220);
  const ordered=strips.slice();
  const leaf=new Path2D();
  leaf.moveTo(-1,-0.48);
  leaf.bezierCurveTo(-1,-0.91,-0.8,-1,-0.48,-1);
  leaf.lineTo(0.48,-1);leaf.bezierCurveTo(0.91,-1,1,-0.8,1,-0.48);
  leaf.lineTo(1,0.48);leaf.bezierCurveTo(1,0.91,0.8,1,0.48,1);
  leaf.lineTo(-0.48,1);leaf.bezierCurveTo(-0.91,1,-1,0.8,-1,0.48);
  leaf.closePath();
  const rgb = (r:number,g:number,b:number,k:number,w:number) =>
    "rgb("+Math.round(r*k+w)+","+Math.round(g*k+w)+","+Math.round(b*k+w)+")";
  return (frame: PressFrame) => {
    const {size, time, pitch, yaw, bank, palette, energy, quiet, hit, pointerX, pointerY, proximity} = frame;
    const dt = Math.min(.1, time - last);
    last = time;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const sx=sin(pitch),cx=cos(pitch),sy=sin(-yaw),cy=cos(yaw),sz=sin(bank),cz=cos(bank);
    // Orthographic basis with a mild perspective correction at each sheet.
    const xx=cz*cy, xy=cz*sy*sx-sz*cx, xz=cz*sy*cx+sz*sx;
    const yx=sz*cy, yy=sz*sy*sx+cz*cx, yz=sz*sy*cx-cz*sx;
    const zx=-sy, zy=cy*sx, zz=cy*cx;
    const colors=inks[palette].palette;
    const unit=size/8.53;
    for(const s of strips){
      const x=s.x*xx+s.y*xy+s.z*xz, y=-(s.x*yx+s.y*yy+s.z*yz), z=s.x*zx+s.y*zy+s.z*zz;
      const depth=19/(19-z);
      let impulse=0, buffer=0;
      if(hit && !quiet){
        const delay=0.069*hypot(x-hit.x,y-hit.y);
        const age=hit.age-delay;
        buffer=age<0?1:0;
        if(age>0 && age<1) impulse=sin(11*age)*exp(-4*age);
      }
      const nx=s.tx*xx+s.ty*xy+s.tz*xz;
      const ny=s.tx*yx+s.ty*yy+s.tz*yz;
      const nz=s.tx*zx+s.ty*zy+s.tz*zz;
      const hover=quiet?0:proximity*exp(-0.7*((x-pointerX*7)**2+(y-pointerY*7)**2));
      const twist=0.56*sin(5*tau*s.phase+time*1.23)+tau*s.phase+time*0.54+hover*0.62+impulse*1.35;
      const radius=1+0.16*energy+0.18*hover+0.33*impulse;
      const cs=cos(twist),sn=sin(twist);
      const u=s.ux*xx+s.uy*xy, v=s.vx*xx+s.vy*xy+s.vz*xz;
      const h=-(s.ux*yx+s.uy*yy), j=-(s.vx*yx+s.vy*yy+s.vz*yz);
      const k=unit*depth*radius;
      s.ax=k*0.76*(u*cs+v*sn);s.ay=k*0.76*(h*cs+j*sn);
      s.bx=k*0.52*(v*cs-u*sn);s.by=k*0.52*(j*cs-h*sn);
      const fan=1+0.047*energy+0.054*impulse;
      s.px=size/2+unit*x*depth*fan;s.py=size/2+unit*y*depth*fan;s.pz=z;
      const light=Math.tanh(nz*5)*(-nx*0.42+ny*0.53+nz*0.5);
      s.light=min(1.15,max(0.38,0.83+light*0.33+z*0.064));
      s.flash=hover*0.12+max(0,impulse)*0.38+max(0,light-0.52)*0.45;
      const [r,g,b]=pigment(colors, s.phase*2+time*0.036);
      const f=(s.r===0 && s.g===0 && s.b===0)?1:buffer?0:1-exp(-dt*17);
      s.r=mix(s.r,r,f);s.g=mix(s.g,g,f);s.b=mix(s.b,b,f);
    }
    ordered.sort((a,b)=>a.pz-b.pz);
    ctx.resetTransform();
    ctx.clearRect(0,0,size,size);
    // The folded core joins the leaves even when we look directly along a fold.
    ctx.lineCap="round";
    ctx.lineWidth=unit*0.96;
    for(let i=0;i<strips.length;i++){
      const s=strips[i], b=strips[(i+1)%strips.length];
      ctx.strokeStyle=rgb(s.r,s.g,s.b,0.42*s.light,3);
      ctx.beginPath();
      ctx.moveTo(s.px,s.py);
      ctx.lineTo(b.px,b.py);
      ctx.stroke();
    }
    for(const s of ordered){
      const {ax,ay,bx,by,px,py,r,g,b,light,flash}=s;
      if(Math.abs(ax*by-ay*bx)<0.4)continue;
      ctx.setTransform(ax,ay,bx,by,px,py);
      // Darken the nested spine and light the exposed paper edges.
      const ink=ctx.createRadialGradient(0,0,0.1,0,0,1.34);
      ink.addColorStop(0,rgb(r,g,b,light*0.33,0));
      ink.addColorStop(0.62,rgb(r,g,b,light*0.89,flash*80));
      ink.addColorStop(1,rgb(r,g,b,light*1.09,flash*160+17));
      ctx.fillStyle=ink;
      ctx.fill(leaf);
      ctx.lineWidth=0.018;
      ctx.strokeStyle=rgb(r,g,b,0.76,66+flash*120);
      ctx.stroke(leaf);
    }
    ctx.resetTransform();
  };
}
