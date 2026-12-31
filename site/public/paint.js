// Water-marbled paint that pours down one side of the opening and spreads into the light page.
function startPaint(canvas, band, still) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true });
  if (!gl) { canvas.className = 'plain'; return { pause() {}, side() {} }; }                // the plain CSS fade behind it stays
  const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); };
  const prog = gl.createProgram();
  add(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
  add(gl.FRAGMENT_SHADER, `precision highp float;
  uniform vec2 size,mouse;uniform float t,push,unit,side,small;
  float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float f(vec2 p){return n(p)*.6+n(p*2.03+7.)*.28+n(p*4.1+3.)*.12;}
  void main(){
    vec2 p=gl_FragCoord.xy/unit,full=size/unit;float y=p.y;
    // the mouse pulls a swell of paint towards it and curls it
    vec2 d=p-mouse;float s=exp(-dot(d,d)*9.)*.9*push,swell=exp(-dot(d,d)*5.)*.17*push;
    d=mat2(cos(s),-sin(s),sin(s),cos(s))*d;p=mouse+d;
    vec2 w=vec2(f(p*vec2(2.2,2.6)+t*.05),f(p*vec2(2.,3.)+vec2(4.,9.)-t*.04))-.5;
    // the wave along the bottom
    float x=p.x+w.x*.35+sin(p.y*5.+p.x*1.7-t*.35)*.13;
    float low=p.y-sin(x*3.-t*.42)*.105-sin(x*5.2-t*.6+1.3)*.05-sin(x*1.1+t*.2)*.05-w.y*.3;
    // the wave down the side; kept to dark colours wherever words sit on it
    float v=p.y+w.y*.35+sin(p.x*5.-p.y*1.4+t*.3)*.1;
    float in_=side>0.?full.x-p.x:p.x,reach=full.x*(small>.5?.17:side>0.?.27:.5);
    float edge=.36+in_/reach*.27+sin(v*2.6+t*.4)*.1+sin(v*4.7-t*.5+.8)*.045+w.x*.34;
    float dark=small>.5||side<0.?1.:smoothstep(full.y-.42,full.y-.2,y);
    edge=max(edge,mix(.33,.505,dark));
    float k=.16,h1=clamp(.5+.5*(edge-low)/k,0.,1.);
    float level=mix(edge,low,h1)-k*h1*(1.-h1)-swell*(1.-dark*.6);
    vec3 light=vec3(.980,.984,.988),sky=vec3(.70,.76,.89),blue=vec3(.29,.38,.66),deep=vec3(.10,.13,.30),c=light;
    float e=1.4/unit,a=1.;x=x+p.y*1.3;
    #define BAND(at,amp,k,ph,col) {float q=at+amp*sin(x*k+ph-t*.3);c=mix(c,col,smoothstep(q-e,q+e,level));}
    BAND(.235,.030,3.1,0.0,sky)
    BAND(.275,.034,2.7,1.1,light)
    BAND(.31,.030,3.4,2.3,blue)
    BAND(.40,.040,2.4,3.9,sky)
    BAND(.435,.040,2.9,4.6,blue)
    BAND(.49,.034,3.3,5.2,deep)
    BAND(.60,.036,2.6,0.7,blue)
    {float q=.625+.036*sin(x*2.8+1.-t*.3);a=1.-smoothstep(q-e,q+e,level);}
    c=mix(c,light,smoothstep(.05,.0,y));a=max(a,smoothstep(.05,.0,y));
    gl_FragColor=vec4(c*a,a);}`);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.className = 'plain'; return { pause() {}, side() {} }; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n), us = u('size'), um = u('mouse'), ut = u('t'), up = u('push'), uu = u('unit'), ud = u('side'), ul = u('small');
  let paused = still, visible = false, unit = 400, dir = 1, last = 0, time = 4, x = .6, y = .5, tx = x, ty = y, on = 0, want = 0;
  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(us, canvas.width, canvas.height); gl.uniform2f(um, x, y); gl.uniform1f(ut, time); gl.uniform1f(up, on);
    gl.uniform1f(uu, unit); gl.uniform1f(ud, dir); gl.uniform1f(ul, canvas.clientWidth < 760 ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const sized = new ResizeObserver(() => {
    const k = Math.min(devicePixelRatio || 1, 1.25); unit = band.offsetHeight * k * 1.05;
    canvas.width = canvas.clientWidth * k; canvas.height = canvas.clientHeight * k; draw();
  }); sized.observe(canvas);
  const seen = new IntersectionObserver(e => visible = e[0].isIntersecting); seen.observe(canvas);
  const area = canvas.parentElement;
  area.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(), n = band.offsetHeight * 1.05; tx = (e.clientX - b.left) / n; ty = ('flip' in canvas.dataset ? e.clientY - b.top : b.bottom - e.clientY) / n; if (on < .05) { x = tx; y = ty; } want = 1; });
  for (const n of ['pointerleave', 'pointercancel']) area.addEventListener(n, () => want = 0);
  requestAnimationFrame(function tick(now) {
    requestAnimationFrame(tick);
    if (paused || !visible || document.hidden) { last = now; return; }
    if (now - last < 30) return;
    const dt = Math.min(.06, (now - last) / 1000); last = now; time += dt;
    x += (tx - x) * dt * 4; y += (ty - y) * dt * 4; on += (want - on) * dt * 3; draw();
  });
  return { pause(p) { paused = p; }, side(v) { dir = v === 'left' ? -1 : 1; draw(); } };
}
