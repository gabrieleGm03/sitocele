/* Le Api di Sephora: tenda di miele tra le pagine e vasetto che vola nel carrello */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `.veil{position:fixed;inset:0;z-index:200;pointer-events:none;transform:translateY(-105%)}
.veil i{position:absolute;inset:0 0 60px;background:#e3a21a}
.veil svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:62px}
.veil.cover{transform:none;transition:transform .55s cubic-bezier(.7,0,.25,1)}
.veil.lift{transform:translateY(105%);transition:transform .7s cubic-bezier(.6,0,.2,1)}
.veil.hold{transform:none;transition:none}
.flyer{position:fixed;z-index:150;pointer-events:none;border-radius:12px;object-fit:contain;will-change:transform}
@keyframes bump{30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
.bump{animation:bump .5s ease}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<i></i><svg viewBox="0 0 1440 62" preserveAspectRatio="none"><path fill="#e3a21a" d="M0 0H1440V8C1380 8 1370 10 1360 24C1352 40 1340 40 1332 24C1322 10 1240 8 1160 8C1100 8 1094 12 1088 34C1082 56 1066 56 1060 34C1054 12 1000 8 900 8C760 8 752 12 746 20C740 30 728 30 722 20C716 12 600 8 520 8C440 8 432 12 426 40C420 62 400 62 394 40C388 12 300 8 220 8C150 8 142 12 138 20C134 28 124 28 120 20C116 12 60 8 0 8Z"/></svg>';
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
    setTimeout(() => { location.href = url.href; }, 560);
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
