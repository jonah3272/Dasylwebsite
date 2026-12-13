import { glassMesh } from "./glassMesh";
// Each surface is a tube swept along a closed curve. A turn around the
// tangent gives the normal, so specular reflections stay smooth at the seams.
export type Field = {
  x: number;
  y: number;
  pull: number;
  ax: number;
  ay: number;
  age: number;
};
export const vertex = `
precision highp float;
#ifdef BLOOM
attribute vec3 home;
attribute vec3 outward;
attribute float ao;
#else
attribute vec2 uv;
#endif
uniform vec3 spin;
uniform float localSpin;
uniform float form;
#ifdef BLOOM
uniform vec3 magnet;
uniform vec3 tap;
varying float prism;
#endif
varying vec3 normal;
varying vec3 position;
varying float light;
const float tau = 6.28318530718;
#ifndef BLOOM
vec3 spine(float t) {
 float r=2.04+.82*cos(5.*t);
 vec3 bloom=vec3(r*cos(t),r*sin(t),.62*sin(5.*t));
 if (form == 1.) return bloom;
 vec3 knot=vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.04*sin(3.*t));
 vec3 eight=vec3(2.85*cos(t),1.69*sin(2.*t),1.02*sin(t));
 if(form<1.)return mix(knot,bloom,form);
 if(form<2.)return mix(bloom,eight,form-1.);
 return mix(eight,knot,form-2.);
}
#endif
mat2 rotate(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
vec3 turn(vec3 v) {
  v.xy=rotate(localSpin)*v.xy;
  v.yz=rotate(spin.x)*v.yz;
  v.xz=rotate(spin.y)*v.xz;
  v.xy=rotate(spin.z)*v.xy;
  return v;
}
void main(){
#ifdef BLOOM
  vec3 p=home;
  vec3 n=outward;
  light=ao;
#else
  float t=tau*uv.x;
  vec3 axis=normalize(spine(t+.001)-spine(t-.001));
  vec3 u=normalize(cross(axis,vec3(0.,0.,1.)));
  vec3 v=cross(u,axis);
  vec3 n=cos(tau*uv.y)*u+sin(tau*uv.y)*v;
  float radius = form < 1. ? mix(.81,.60,form) : (form < 2. ? mix(.60,.9,form-1.) : mix(.9,.81,form-2.));
  vec3 p=spine(t)+radius*n;
  float occlusion=0.;
  for(int i=0;i<16;i++){
    vec3 offset=spine(float(i)*tau/16.)-p;
    float distanceSquared=max(.0001,dot(offset,offset));
    occlusion+=max(dot(n,offset)*inversesqrt(distanceSquared),0.)/(distanceSquared+.19);
  }
  light=1./(1.+occlusion*.96);
#endif
  position=turn(p);
  normal=turn(n);
#ifdef BLOOM
  // A magnetic pinch bends both the silhouette and the reflected strip lights.
  vec2 dv=magnet.xy-position.xy;
  float pull=magnet.z/(1.+dot(dv,dv)*1.8);
  position.xy+=.63*pull*dv;
  normal.xy-=.68*pull*dv;
  prism=pull*.95;
  if(tap.z<1.65) {
    vec2 dp=position.xy-tap.xy;
    float dist=length(dp);
    vec2 radial=dp/max(.001,dist);
    float phase=dist-5.4*tap.z;
    float env=(1.-smoothstep(.56,1.65,tap.z))*smoothstep(0.,.095,tap.z)/(1.+1.6*phase*phase);
    float ripple=env*sin(phase*5.);
    position+=normal*(.21*ripple);
    normal=normalize(normal-vec3(radial,0.)*(.74*env*cos(phase*5.)));
    prism+=env*2.6+1.15*ripple;
  }
#endif
  gl_Position=vec4(position.xy/4.02,-position.z/6.,1.);
}`;

export const fragment = `
precision highp float;
varying vec3 normal;
varying vec3 position;
varying float light;
uniform float time;
uniform vec3 hue;
#ifdef BLOOM
varying float prism;
#endif
float strip(float x,float w,float blur) {
  return 1.-smoothstep(w,w+blur,abs(x));
}
void main(){
#ifdef BLOOM
  vec3 n=normalize(normal);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float rim=1.-max(n.z,0.);
  float t=.26*sin(time*.81)+.11*sin(time*1.22);
  float x=r.x, y=r.y, z=r.z;
  float v=y+.17*sin(3.5*x+.9*z)+.17*x;
  float u=x-.19*y+.12*z;

  // The studio is wrapped around the surface, with a cool floor and luminous ceiling.
  float a=smoothstep(-.46,.29,v);
  vec3 sky=mix(vec3(.06,.062,.135),vec3(.95,1.01,1.06),a);
  sky+=vec3(.036,.055,.076)*cos(8.*v+2.*x);
  sky+=vec3(.72,.73,.76)*strip(v+.85,.055,.29);
  sky*=1.-.94*strip(v+.32,.084,.103);
  sky*=1.-.78*strip(u-.68,.045,.105);
  sky*=1.-.76*strip(v-.35,.02,.074);
  sky*=1.-.57*strip(.23+x-.42*y-.76*z,.047,.104);
  sky+=vec3(.29,.31,.32)*strip(v+.55,.009,.073);

  // The base coat reflects petrol blue, turquoise, peach, violet and pearl.
  float h=1.8*n.x+1.95*n.y+3.16*rim+.82*position.x-.66*position.y+.85*v+t+prism;
  vec3 spectral=.52+.48*cos(h+hue);
  spectral.g+=.22*spectral.r;
  spectral.b+=.11*spectral.g;
  vec3 metal=sky*(.336+spectral*.836);
  metal+=vec3(.055,.043,.125)*strip(v+.28,.018,.15);
  metal+=vec3(.14,.72,.91)*strip(v+.69,.01,.096)*smoothstep(-.96,.05,x);
  metal+=vec3(.95,.55,.26)*strip(x+.44+.41*y,.012,.12)*smoothstep(-.02,.7,y);

  // Broad studio strips, with narrow cores and silver pinstripes.
  float highlight=.86*strip(v-.65,.058,.138)+.74*strip(v+.62,.017,.047);
  highlight+=1.12*strip(x+.68+.24*y+.09*z,.065,.103)*smoothstep(-.62,.10,z);
  highlight+=.94*strip(v+.21,.009,.033)+1.08*strip(x-.89+.23*y,.01,.04);
  highlight+=.86*strip(v-.48,.005,.028);
  highlight+=.58*strip(v+.465,.003,.028);
  highlight+=.42*strip(x+.37+.36*y+.21*z,.006,.037);
  float key=strip(v-.105,.046,.16)*smoothstep(-.55,.2,z);
  float accent=strip(v-.008,.009,.017)*smoothstep(-.4,.4,z);
  highlight += .36*key+.55*accent;
  metal=mix(metal,vec3(1.),min(highlight,1.));
  metal=mix(metal,vec3(.036,.046,.084),.92*smoothstep(.56,.885,rim));
  metal+=vec3(.58,.68,.82)*strip(rim-.68,.014,.066);
  metal+=vec3(.42,.43,.45)*smoothstep(.89,.98,rim);
  metal*=.29+.742*light;
  metal+=vec3(.22,.23,.26)*smoothstep(.62,1.15,highlight)*light*(1.-smoothstep(.43,.77,rim));
  metal=metal/(1.+max(metal-.89,vec3(0.))*.79);
  metal+=vec3(.015,.022,.029);
  metal.g=metal.g*.988+.019*metal.b;
  gl_FragColor=vec4(metal,1.);
#else
  vec3 n=normalize(normal);
  vec3 view = vec3(0.,0.,1.);
  vec3 r = reflect(-view,n);
  float fresnel = 1. - clamp(n.z,0.,1.);
  float wave = r.y + .19*sin(4.*r.x+1.25*r.z) + .15*r.x;
  float t=.16*sin(.53*time);
  float coat=1.7*n.x+2.0*n.y+.84*position.x-.75*position.y+3.3*fresnel+.75*wave+t;
  vec3 spectrum=.52+.48*cos(coat+hue);
  spectrum.g+=.22*spectrum.r;
  spectrum.b+=.11*spectrum.g;
  vec3 pastel=mix(spectrum,vec3(.91,.96,1.),.275);
  // A dark studio floor, soft skylight, and long white strip lights.
  float sky = .18 + .82*smoothstep(-.65,.03,wave);
  sky += .67*strip(wave+.85,.10,.25);
  sky *= 1.-.94*strip(wave+.36,.057,.117);
  sky *= 1.-.86*strip(r.x-.79+.22*r.y,.052,.113);
  sky *= 1.-.73*strip(wave-.31,.022,.082);
  float softbox=.86*strip(wave-.64,.059,.22)+.7*strip(wave+.62,.013,.065);
  softbox+=1.45*strip(r.x+.67+.22*r.y+.09*r.z,.068,.14)*smoothstep(-.35,.3,r.z);
  softbox+=.9*strip(wave+.21,.005,.04)+1.2*strip(r.x-.89+.23*r.y,.012,.028);
  float rim = smoothstep(.52,.9,fresnel);
  sky *= 1.-.94*rim;
  softbox *= 1.-.94*rim;
  softbox += .79*strip(fresnel-.65,.021,.06)+.5*smoothstep(.86,.99,fresnel);
  vec3 color = pastel*sky*(.27+.78*light) + softbox*vec3(.95,.985,1.)*(.60+.45*light);
  color += vec3(.014,.021,.042);
  gl_FragColor=vec4(color,1.);
#endif
}`;

export const palettes = [
  [2.8, 0.6, -0.4],
  [0.2, 3.2, 1.65],
  [0.65, 1.28, 3.38],
];

export function createGlass(canvas: HTMLCanvasElement, hero: boolean) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    powerPreference: "default",
  });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, (hero ? "#define BLOOM\n" : "") + source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const length = hero ? 360 : 300,
    sides = hero ? 96 : 72;
  const coords: number[] = [],
    cells: number[] = [];
  for (let i = 0; i <= length; i++) {
    for (let j = 0; j <= sides; j++) {
      if (!hero) coords.push(i / length, j / sides);
      if (i < length && j < sides) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        cells.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const vertices = gl.createBuffer(),
    indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    hero ? glassMesh(length, sides) : new Float32Array(coords),
    gl.STATIC_DRAW,
  );
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(cells),
    gl.STATIC_DRAW,
  );
  const attribute = (name: string, count: number, offset: number) => {
    const index = gl.getAttribLocation(program, name);
    gl.vertexAttribPointer(
      index,
      count,
      gl.FLOAT,
      false,
      hero ? 28 : 0,
      offset,
    );
    gl.enableVertexAttribArray(index);
  };
  if (hero) {
    attribute("home", 3, 0);
    attribute("outward", 3, 12);
    attribute("ao", 1, 24);
  } else attribute("uv", 2, 0);
  gl.enable(gl.DEPTH_TEST);
  const spin = gl.getUniformLocation(program, "spin");
  const localSpin = gl.getUniformLocation(program, "localSpin");
  const time = gl.getUniformLocation(program, "time");
  const form = gl.getUniformLocation(program, "form");
  const hue = gl.getUniformLocation(program, "hue");
  const magnet = gl.getUniformLocation(program, "magnet");
  const tap = gl.getUniformLocation(program, "tap");
  return {
    draw(
      t: number,
      x: number,
      y: number,
      z: number,
      shape: number,
      palette: number[],
      local: number,
      field?: Field,
    ) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(spin, x, y, z);
      gl.uniform1f(localSpin, local);
      gl.uniform3fv(hue, palette);
      gl.uniform1f(form, shape);
      gl.uniform1f(time, t);
      if (field) {
        gl.uniform3f(magnet, field.x, field.y, field.pull);
        gl.uniform3f(tap, field.ax, field.ay, field.age);
      }
      gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
    },
  };
}
