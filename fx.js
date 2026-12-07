/* Le Api di Sephora: colata di miele tra le pagine e vasetto che vola nel carrello */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEX = 'img/miele-flusso.webp', DRIP = 'img/colata.webp', TEXR = 1216 / 1024;
  const css = `.veil{position:fixed;left:0;right:0;top:0;height:100vh;z-index:200;pointer-events:none;transform:translateY(calc(-100% - 36vw));will-change:transform}
.veil .hb{position:absolute;inset:0;background:#f19a1c url(${TEX}) 0 100vh/100% auto repeat-y}
.veil img{position:absolute;left:0;top:calc(100% - 5vw);width:100%;height:auto;transform-origin:50% 0;transform:scaleY(.8);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 9%);mask-image:linear-gradient(180deg,transparent 0,#000 9%)}
.veil.cover{transform:none;transition:transform .75s cubic-bezier(.65,0,.3,1)}
.veil.cover img{transform:scaleY(1.04);transition:transform 1.1s cubic-bezier(.4,0,.2,1)}
.veil.hold{transform:none;transition:none}.veil.hold img{transform:scaleY(1.04)}
.veil.lift{transform:translateY(calc(-100% - 36vw));transition:transform .95s cubic-bezier(.6,0,.25,1) .1s}
.veil.lift img{transform:scaleY(.78);transition:transform .6s cubic-bezier(.5,0,.2,1)}
.honeygl{position:fixed;left:0;top:0;width:100%;height:100vh;z-index:201;pointer-events:none;visibility:hidden}
.flyer{position:fixed;z-index:150;pointer-events:none;border-radius:12px;object-fit:contain;will-change:transform}
@keyframes bump{30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
.bump{animation:bump .5s ease}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<div class="hb"></div><img src="' + DRIP + '" alt="" decoding="async">';

  /* ---- colata in WebGL: il corpo scorre, ogni goccia si allunga per conto suo ---- */
  const G = (() => {
    if (rm) return null;
    const cv = document.createElement('canvas'); cv.className = 'honeygl'; cv.setAttribute('aria-hidden', 'true');
    let gl = null;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); } catch (e) {}
    if (!gl) return null;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;
uniform vec2 uRes;uniform float uDpr,uE,uA,uT,uFlow,uTileH;uniform sampler2D uBody,uDrip;
float h1(float n){return fract(sin(n)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){
  float W=uRes.x/uDpr;
  float x=gl_FragCoord.x/uDpr,y=(uRes.y-gl_FragCoord.y)/uDpr;
  float Hd=W/2.76,top=uE-.05*W,u=x/W,ui=.04+u*.92;
  float d=(y-top)/Hd;
  float n=vn(u*11.+uT*.13)*.65+vn(u*27.+3.7-uT*.21)*.35;
  float s=1.+uA*(.15+.85*pow(n,1.7));
  float band=.16;
  float v=d<band?d:band+(d-band)/s;
  vec4 c=vec4(0.);
  if(v>0.&&v<1.){c=texture2D(uDrip,vec2(ui,v));c*=smoothstep(0.,.08,v);}
  float bm=1.-smoothstep(top+.06*Hd,top+.12*Hd,y);
  if(bm>0.){
    float wob=(vn(u*6.+uT*.4)-.5)*6.;
    vec3 b=texture2D(uBody,vec2(u,fract((y-uE-uFlow+wob)/uTileH))).rgb;
    c.rgb+=b*bm*(1.-c.a);c.a+=bm*(1.-c.a);
  }
  gl_FragColor=c;
}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uDpr', 'uE', 'uA', 'uT', 'uFlow', 'uTileH', 'uBody', 'uDrip'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.uniform1i(U.uBody, 0); gl.uniform1i(U.uDrip, 1);
    gl.clearColor(0, 0, 0, 0);
    const g = { cv, ready: false, onready: null, W: 0, H: 0 };
    let n = 0;
    const tex = (src, unit) => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (++n === 2) { try { g.size(); g.draw(-1e5, 0, 0, 0); } catch (e) {} g.ready = true; g.onready && g.onready(); }
      };
      im.src = src;
    };
    tex(TEX, 0); tex(DRIP, 1);
    g.size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      g.W = document.documentElement.clientWidth || innerWidth; g.H = innerHeight;
      const w = Math.round(g.W * dpr), h = Math.round(g.H * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uDpr, w / g.W); gl.uniform1f(U.uTileH, g.W * TEXR);
    };
    // posizione del bordo per cui tutta la colata (anche le gocce allungate) è sopra lo schermo
    g.hidden = A => .05 * g.W - (g.W / 2.76) * (.16 + .84 * (1 + A)) - 20;
    g.draw = (E, A, t, flow) => {
      gl.uniform1f(U.uE, E); gl.uniform1f(U.uA, A); gl.uniform1f(U.uT, t); gl.uniform1f(U.uFlow, flow);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let raf = 0;
    g.stop = () => { cancelAnimationFrame(raf); raf = 0; };
    // anima il bordo da e0 a e1; aT(p) = quanto si allungano le gocce in quel momento
    g.run = (e0, e1, dur, aT, done) => {
      g.stop(); g.size();
      const t0 = performance.now(); let last = t0, A = aT(0, 0);
      const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const vel = p => (p < .5 ? 12 * p * p : 3 * Math.pow(-2 * p + 2, 2)) / 3;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), dt = Math.min(.05, (now - last) / 1000); last = now;
        A += (aT(p, vel(p)) - A) * Math.min(1, dt * 7);
        g.draw(e0 + (e1 - e0) * ease(p), A, (now - t0) / 1000, (now - t0) * .07);
        if (p < 1) raf = requestAnimationFrame(step); else { raf = 0; done && done(); }
      };
      step(t0);
    };
    return g;
  })();
  window.SEPHORA_HONEY = G;

  let came = false;
  try { came = sessionStorage.getItem('sephora-nav') === '1'; sessionStorage.removeItem('sephora-nav'); } catch (e) {}
  window.SEPHORA_CAME = came;
  const cssLift = () => { veil.className = 'veil hold'; requestAnimationFrame(() => requestAnimationFrame(() => { veil.className = 'veil lift'; })); };
  const glLift = () => {
    G.size(); G.draw(G.H, .15, 0, 0);
    G.cv.style.visibility = 'visible'; veil.className = 'veil';
    setTimeout(() => G.run(G.H, G.hidden(1), 1250, p => .15 + .85 * p * p, () => { G.cv.style.visibility = 'hidden'; }), 90);
  };
  const mount = () => {
    document.body.appendChild(veil);
    if (G) document.body.appendChild(G.cv);
    if (!came || rm) return;
    veil.className = 'veil hold';
    if (!G) { cssLift(); return; }
    if (G.ready) glLift();
    else {
      const fb = setTimeout(() => { G.onready = null; cssLift(); }, 700);
      G.onready = () => { clearTimeout(fb); G.onready = null; glLift(); };
    }
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || rm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    try { sessionStorage.setItem('sephora-nav', '1'); } catch (x) {}
    let gone = false; const go = () => { if (!gone) { gone = true; location.href = url.href; } };
    if (G && G.ready) {
      G.size(); G.draw(G.hidden(.6), .2, 0, 0); G.cv.style.visibility = 'visible';
      G.run(G.hidden(.6), G.H + 2, 780, (p, v) => .12 + .55 * v, () => requestAnimationFrame(go));
      setTimeout(go, 1100);
    } else {
      veil.className = 'veil cover';
      setTimeout(go, 760);
    }
  });
  addEventListener('pageshow', ev => { if (ev.persisted) { veil.className = 'veil'; if (G) { G.stop(); G.cv.style.visibility = 'hidden'; } } });
  window.SEPHORA_FLY = (img, target) => {
    if (!img || !target || rm) { target && target.classList.remove('bump'); return; }
    const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width) return;
    const f = img.cloneNode(); f.className = 'flyer';
    const s = Math.min(1, 160 / a.height);
    Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    f.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * .45}px,${dy * .45 - 120}px) scale(${s * .8}) rotate(-8deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(6deg)`, opacity: .6 }
    ], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => {
      f.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump');
    };
  };
})();
