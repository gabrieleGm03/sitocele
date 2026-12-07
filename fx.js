/* Le Api di Sephora: tenda di miele tra le pagine e vasetto che vola nel carrello */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `.veil{position:fixed;left:0;right:0;top:0;height:100vh;z-index:200;pointer-events:none;transform:translateY(calc(-100% - 36vw));will-change:transform}
.veil .hb{position:absolute;inset:0;background:linear-gradient(180deg,#f8b746 0%,#f4a02a 45%,#f0880f 85%,#ee7c09 100%)}
.veil .hb::before{content:"";position:absolute;inset:0;background:radial-gradient(110% 55% at 28% 18%,rgba(255,238,190,.5),rgba(255,238,190,0) 55%),radial-gradient(60% 40% at 78% 72%,rgba(150,60,0,.22),rgba(150,60,0,0) 70%)}
.veil .hb::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,0) 20%,rgba(255,255,255,.18) 31%,rgba(255,255,255,0) 39%,rgba(255,255,255,0) 63%,rgba(255,255,255,.1) 68%,rgba(255,255,255,0) 73%)}
.veil img{position:absolute;left:0;top:calc(100% - 5vw);width:100%;height:auto;transform-origin:50% 0;transform:scaleY(.8);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 9%);mask-image:linear-gradient(180deg,transparent 0,#000 9%)}
.veil.cover{transform:none;transition:transform .75s cubic-bezier(.65,0,.3,1)}
.veil.cover img{transform:scaleY(1.04);transition:transform 1.1s cubic-bezier(.4,0,.2,1)}
.veil.hold{transform:none;transition:none}.veil.hold img{transform:scaleY(1.04)}
.veil.lift{transform:translateY(calc(-100% - 36vw));transition:transform .95s cubic-bezier(.6,0,.25,1) .1s}
.veil.lift img{transform:scaleY(.78);transition:transform .6s cubic-bezier(.5,0,.2,1)}
.flyer{position:fixed;z-index:150;pointer-events:none;border-radius:12px;object-fit:contain;will-change:transform}
@keyframes bump{30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
.bump{animation:bump .5s ease}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<div class="hb"></div><img src="img/colata.webp" alt="" decoding="async">';
  // precarica l'immagine della colata, così è pronta al primo clic
  try { const pre = new Image(); pre.src = 'img/colata.webp'; } catch (e) {}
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
