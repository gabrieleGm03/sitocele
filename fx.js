/* Le Api di Sephora: tenda di miele tra le pagine e vasetto che vola nel carrello */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `.veil{position:fixed;left:0;right:0;top:0;height:100vh;z-index:200;pointer-events:none;transform:translateY(calc(-100% - 230px));will-change:transform}
.veil .hb{position:absolute;inset:0;background:linear-gradient(180deg,#f6c55a 0%,#eba82b 38%,#de9312 78%,#d98a0e 100%)}
.veil .hb::before{content:"";position:absolute;inset:0;background:radial-gradient(120% 60% at 30% 20%,rgba(255,240,200,.55),rgba(255,240,200,0) 55%),radial-gradient(60% 40% at 80% 70%,rgba(140,60,0,.25),rgba(140,60,0,0) 70%)}
.veil .hb::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,0) 20%,rgba(255,255,255,.22) 32%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 62%,rgba(255,255,255,.12) 68%,rgba(255,255,255,0) 74%)}
.veil svg{position:absolute;left:0;top:calc(100% - 2px);width:100%;height:230px;overflow:visible}
.veil .dr rect,.veil .dr circle{transform-box:fill-box}
.veil .dr rect{transform-origin:50% 0;transform:scaleY(.12)}
.veil .dr circle{transform:translateY(calc(var(--l) * -.88px))}
.veil .gl{opacity:0}
.veil.cover{transform:none;transition:transform .7s cubic-bezier(.65,0,.3,1)}
.veil.cover .dr rect{animation:dripS var(--t) cubic-bezier(.45,0,.25,1) var(--w) forwards}
.veil.cover .dr circle{animation:dripT var(--t) cubic-bezier(.45,0,.25,1) var(--w) forwards}
.veil.cover .gl{animation:glow .6s ease .35s forwards}
.veil.hold{transform:none;transition:none}
.veil.hold .dr rect{transform:none}.veil.hold .dr circle{transform:none}.veil.hold .gl{opacity:1}
.veil.lift{transform:translateY(calc(-100% - 230px));transition:transform .9s cubic-bezier(.6,0,.25,1) .12s}
.veil.lift .dr rect{transform:scaleY(.12)}.veil.lift .dr circle{transform:translateY(calc(var(--l) * -.88px))}
.veil.lift .dr rect,.veil.lift .dr circle{transition:transform .55s cubic-bezier(.5,0,.2,1)}
.veil.lift .gl{opacity:0;transition:opacity .2s}
@keyframes dripS{to{transform:scaleY(1)}}
@keyframes dripT{to{transform:translateY(0)}}
@keyframes glow{to{opacity:1}}
.flyer{position:fixed;z-index:150;pointer-events:none;border-radius:12px;object-fit:contain;will-change:transform}
@keyframes bump{30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
.bump{animation:bump .5s ease}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true');
  // gocce: posizione, larghezza, lunghezza, durata e ritardo diversi, come miele vero
  const drops = [[70,34,70],[190,22,150],[300,46,95],[445,28,190],[560,38,60],[690,24,135],[800,52,110],[950,30,175],[1070,40,80],[1190,26,145],[1300,44,100],[1405,30,165]];
  let g = '', hl = '';
  drops.forEach(([x, w, l], i) => {
    const t = (0.75 + (l / 190) * 0.55).toFixed(2), d = (0.05 + (i % 4) * 0.06).toFixed(2);
    g += `<g class="dr" style="--l:${l};--t:${t}s;--w:${d}s"><rect x="${x - w / 2}" y="-4" width="${w}" height="${l}" rx="${w / 2}"/><circle cx="${x}" cy="${l}" r="${(w * 0.62).toFixed(1)}"/></g>`;
    hl += `<ellipse class="gl" cx="${x - w * 0.18}" cy="${l - w * 0.15}" rx="${(w * 0.14).toFixed(1)}" ry="${(w * 0.3).toFixed(1)}" fill="#fff6dc" opacity=".55" style="transform:none"/>`;
  });
  veil.innerHTML = '<div class="hb"></div><svg viewBox="0 0 1440 230" preserveAspectRatio="none"><defs><linearGradient id="vhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a0e"/><stop offset=".6" stop-color="#c9790b"/><stop offset="1" stop-color="#b0620a"/></linearGradient><filter id="vgoo" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter></defs><g filter="url(#vgoo)" fill="url(#vhg)"><rect x="-20" y="-40" width="1480" height="52"/>' + g + '</g><g class="hls">' + hl + '</g></svg>';
  let came = false;
  try { came = sessionStorage.getItem('sephora-nav') === '1'; sessionStorage.removeItem('sephora-nav'); } catch (e) {}
  window.SEPHORA_CAME = came;
  const mount = () => {
    document.body.appendChild(veil);
    if (came && !rm) { veil.className = 'veil hold'; requestAnimationFrame(() => requestAnimationFrame(() => { veil.className = 'veil lift'; })); }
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
    veil.className = 'veil cover';
    setTimeout(() => { location.href = url.href; }, 760);
  });
  addEventListener('pageshow', ev => { if (ev.persisted) veil.className = 'veil'; });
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
