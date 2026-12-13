// Each surface is a tube swept along a closed curve. A turn around the
// tangent gives the normal, so specular reflections stay smooth at the seams.
export const vertex = `
precision highp float;
attribute vec2 uv;
uniform vec3 spin;
uniform float localSpin;
uniform float form;
varying vec3 normal;
varying vec3 position;
varying float light;
const float tau = 6.28318530718;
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
  position=turn(p);
  normal=turn(n);
  gl_Position=vec4(position.xy/4.02,-position.z/6.,1.);
}`;

export const fragment = `
precision highp float;
varying vec3 normal;
varying vec3 position;
varying float light;
uniform float time;
uniform vec3 hue;
float strip(float x,float w,float blur) {
  return 1.-smoothstep(w,w+blur,abs(x));
}
void main(){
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
}`;

export const palettes = [
  [2.8, 0.6, -0.4],
  [0.2, 3.2, 1.65],
  [0.65, 1.28, 3.38],
];

export function createGlass(canvas: HTMLCanvasElement) {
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
    gl.shaderSource(shader, source);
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
  const length = 300,
    sides = 72;
  const coords: number[] = [],
    cells: number[] = [];
  for (let i = 0; i <= length; i++) {
    for (let j = 0; j <= sides; j++) {
      coords.push(i / length, j / sides);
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
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(cells),
    gl.STATIC_DRAW,
  );
  const uv = gl.getAttribLocation(program, "uv");
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(uv);
  gl.enable(gl.DEPTH_TEST);
  const spin = gl.getUniformLocation(program, "spin");
  const localSpin = gl.getUniformLocation(program, "localSpin");
  const time = gl.getUniformLocation(program, "time");
  const form = gl.getUniformLocation(program, "form");
  const hue = gl.getUniformLocation(program, "hue");
  return {
    draw(
      t: number,
      x: number,
      y: number,
      z: number,
      shape: number,
      palette: number[],
      local: number,
    ) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(spin, x, y, z);
      gl.uniform1f(localSpin, local);
      gl.uniform3fv(hue, palette);
      gl.uniform1f(form, shape);
      gl.uniform1f(time, t);
      gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
    },
  };
}
