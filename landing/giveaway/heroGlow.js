// The giveaway hero's moving blue glow (the owner's brief, 2026-12-22): a WebGL shader drawn on a canvas
// behind the hero's content. pages/giveaway.jsx mounts it after hydration (it's never in the pre-rendered
// page) and calls the returned cleanup on unmount. Without WebGL, nothing is added and .gw-hero::before's
// two gradients stay (giveaway.css); with it, .has-glow hides them.
//
// It draws only while the hero is on screen and the tab is showing, and with reduced motion it draws one
// still frame. The pointer nudges the glow a little. The canvas is the hero's size in CSS pixels (not ×
// device pixels: it's a soft blur, and "low-power" asks for the cheaper GPU).

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes; vec2 p=vec2(uv.x*uRes.x/uRes.y,uv.y); float t=uTime*.11;
 vec2 w=vec2(noise(p*.9+vec2(t,0.)),noise(p*.9+vec2(5.,-t)))-.5;
 vec2 q=p+w*.9+(uMouse-.5)*.12;
 float a=smoothstep(.30,.95,noise(q*1.15+vec2(-t*.7,t*.5)));
 float b=smoothstep(.35,1.,noise(q*1.7+vec2(t*.6,-t*.4)+9.));
 float wide=.14+.86*smoothstep(.42,1.,uv.x*.80+uv.y*.28);
 float tall=.12+.50*(1.-smoothstep(.35,.85,uv.y));
 float place=mix(wide,tall,step(uRes.x,uRes.y));
 float edge=smoothstep(0.,.35,uv.y);
 vec3 col=vec3(.055,.063,.082);
 col+=(vec3(.035,.15,.40)*a+vec3(.03,.13,.24)*b)*place*edge;
 col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/200.;
 gl_FragColor=vec4(col,1.);
}`;

/** Adds the glow to `hero` and returns its cleanup (a no-op when WebGL isn't there). */
export function mountGlow(hero) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  canvas.className = 'gw-glow';
  canvas.setAttribute('aria-hidden', 'true');

  const shader = (kind, source) => {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  hero.prepend(canvas);
  hero.classList.add('has-glow');

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uMouse = gl.getUniformLocation(program, 'uMouse');

  let t = 30;
  let last = 0;
  let raf = 0;
  let visible = true;
  const target = [0.5, 0.5];
  const mouse = [0.5, 0.5];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const draw = () => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = () => {
    const r = hero.getBoundingClientRect();
    canvas.width = Math.max(1, r.width);
    canvas.height = Math.max(1, r.height);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  };
  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return; // stops here; start() picks it up again
    t += Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const i of [0, 1]) mouse[i] += (target[i] - mouse[i]) * 0.025;
    draw();
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (!still && !raf && visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const move = (e) => {
    const r = hero.getBoundingClientRect();
    target[0] = (e.clientX - r.left) / r.width;
    target[1] = 1 - (e.clientY - r.top) / r.height;
  };

  hero.addEventListener('pointermove', move, { passive: true });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
  io.observe(hero);
  const ro = new ResizeObserver(size);
  ro.observe(hero);
  document.addEventListener('visibilitychange', start);
  size();
  start();

  return () => {
    cancelAnimationFrame(raf);
    visible = false;
    io.disconnect();
    ro.disconnect();
    hero.removeEventListener('pointermove', move);
    document.removeEventListener('visibilitychange', start);
    canvas.remove();
    hero.classList.remove('has-glow');
  };
}
