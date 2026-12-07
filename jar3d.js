/* Le Api di Sephora: vasetto di miele in 3D (three.js r128). Ruota e cambia miele seguendo lo scroll. */
window.makeJar3D = (host, honeys) => {
  const T = window.THREE;
  if (!T || !host) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  const dpr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  host.appendChild(renderer.domElement);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0.35, 10.6);
  cam.lookAt(0, 0.05, 0);

  // ambiente: una stanza calda con una finestra, per riflessi realistici su vetro, miele e metallo
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256;
  const ex = ec.getContext('2d');
  const g = ex.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff3dc'); g.addColorStop(.45, '#c9a27a'); g.addColorStop(1, '#2a170b');
  ex.fillStyle = g; ex.fillRect(0, 0, 512, 256);
  ex.fillStyle = 'rgba(255,255,255,.95)'; ex.fillRect(60, 40, 70, 110); ex.fillRect(140, 40, 70, 110);
  ex.fillStyle = 'rgba(255,230,180,.6)'; ex.fillRect(330, 70, 120, 60);
  const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping;
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(et).texture; et.dispose();
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  scene.add(new T.HemisphereLight(0xfff6e5, 0x4a2a12, 0.25));
  const key = new T.DirectionalLight(0xffffff, 0.6); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new T.PointLight(0xffc766, 1.6, 30); rim.position.set(3.5, 1.5, -4); scene.add(rim);
  const fill = new T.PointLight(0xffffff, 0.35, 30); fill.position.set(4, -1, 5); scene.add(fill);

  const jar = new T.Group(); scene.add(jar);
  const seg = 72;
  // vetro: profilo di un vasetto con spalla e collo
  const prof = [[0, -1.25], [0.9, -1.25], [0.99, -1.17], [1.0, -1.05], [1.0, 0.92], [0.97, 1.02], [0.86, 1.12], [0.8, 1.16], [0.8, 1.34], [0.0, 1.34]].map(p => new T.Vector2(p[0], p[1]));
  const glassMat = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.7, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false });
  jar.add(new T.Mesh(new T.LatheGeometry(prof, seg), glassMat));
  // miele
  const honeyMat = new T.MeshPhysicalMaterial({ color: 0xf0c94a, metalness: 0, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.3, emissive: 0x3a2000 });
  const honeyProf = [[0, -1.19], [0.88, -1.19], [0.95, -1.12], [0.955, -1.0], [0.955, 0.9], [0.92, 0.98], [0.0, 0.98]].map(p => new T.Vector2(p[0], p[1]));
  const honey = new T.Mesh(new T.LatheGeometry(honeyProf, seg), honeyMat);
  jar.add(honey);
  // riflesso verticale sul vetro
  const hl = new T.Mesh(new T.PlaneGeometry(0.09, 1.7), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false }));
  hl.position.set(-0.42, 0.0, 1.06); hl.rotation.y = -0.35; scene.add(hl);
  // coperchio
  const lidMat = new T.MeshStandardMaterial({ color: 0xc8922c, metalness: 1, roughness: 0.22, envMapIntensity: 1.1 });
  const lid = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.34, seg), lidMat); lid.position.y = 1.47; jar.add(lid);
  const lidTop = new T.Mesh(new T.CylinderGeometry(0.84, 0.9, 0.06, seg), lidMat); lidTop.position.y = 1.67; jar.add(lidTop);
  for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(0.905, 0.012, 6, seg), lidMat); r.rotation.x = Math.PI / 2; r.position.y = 1.38 + i * 0.09; jar.add(r); }
  // etichetta con il nome del miele
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 420;
  const lx = lc.getContext('2d');
  const tex = new T.CanvasTexture(lc); tex.encoding = T.sRGBEncoding;
  const drawLabel = name => {
    lx.fillStyle = '#f3e7cf'; lx.fillRect(0, 0, 1024, 420);
    lx.strokeStyle = '#a5560c'; lx.lineWidth = 4; lx.strokeRect(26, 26, 972, 368);
    lx.lineWidth = 1.5; lx.strokeRect(40, 40, 944, 340);
    lx.fillStyle = '#24150c'; lx.textAlign = 'center';
    lx.font = 'italic 600 74px "Cormorant Garamond", Georgia, serif'; lx.fillText('Le Api di Sephora', 512, 150);
    lx.fillStyle = '#a5560c'; lx.font = '500 26px Inter, sans-serif'; lx.fillText('MIELE ITALIANO · GARFAGNANA', 512, 205);
    lx.fillStyle = '#24150c'; lx.font = '600 92px "Cormorant Garamond", Georgia, serif'; lx.fillText(name, 512, 318);
    tex.needsUpdate = true;
  };
  const labelW = 2.3;
  const label = new T.Mesh(new T.CylinderGeometry(1.008, 1.008, 1.05, seg, 1, true, -labelW / 2, labelW), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, side: T.FrontSide }));
  label.position.y = -0.1; jar.add(label);
  jar.rotation.x = 0.06;

  const cols = honeys.map(h => new T.Color(h.color).convertSRGBToLinear());
  let cur = -1, target = 0, shown = 0, last = performance.now(), on = true, prog = 0, tiltV = 0;
  const setName = i => { if (i !== cur) { cur = i; drawLabel(honeys[i].name); } };
  setName(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const c = cur; cur = -1; setName(c); });
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(host);
  const io = new IntersectionObserver(e => { on = e[0].isIntersecting; }); io.observe(host);
  const tmp = new T.Color();
  const loop = t => {
    requestAnimationFrame(loop);
    if (!on || document.hidden) { last = t; return; }
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    shown += (target - shown) * Math.min(1, dt * 7);
    const f = shown * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(f)), k = f - i;
    const e = k < 0.35 ? 0 : k > 0.65 ? 1 : (k - 0.35) / 0.3;
    tmp.copy(cols[i]).lerp(cols[i + 1], e * e * (3 - 2 * e));
    honeyMat.color.copy(tmp); honeyMat.emissive.copy(tmp).multiplyScalar(0.22);
    setName(Math.round(f));
    const vel = (target - prog); prog = target; tiltV += (vel * 6 - tiltV) * 0.08;
    jar.rotation.y = -0.35 + shown * Math.PI * 2.4 + Math.sin(t / 1600) * 0.06;
    jar.rotation.z = Math.max(-0.12, Math.min(0.12, tiltV));
    jar.position.y = Math.sin(t / 1300) * 0.04;
    renderer.render(scene, cam);
  };
  requestAnimationFrame(loop);
  return { set: p => { target = Math.max(0, Math.min(1, p)); } };
};
