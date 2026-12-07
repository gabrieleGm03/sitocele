/* Le Api di Sephora: passaggio discreto tra le pagine e vasetto che vola nel carrello */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `html::after{content:"";position:fixed;inset:0;z-index:200;background:#f5ecdb;opacity:0;pointer-events:none;transition:opacity .45s cubic-bezier(.4,0,.2,1)}
html.pt-in::after{opacity:1;transition:none}
html.pt-out::after{opacity:1;pointer-events:auto;transition:opacity .2s cubic-bezier(.4,0,.2,1)}
.flyer{position:fixed;z-index:150;pointer-events:none;border-radius:12px;object-fit:contain;will-change:transform}
@keyframes bump{30%{transform:scale(1.35)}60%{transform:scale(.92)}100%{transform:scale(1)}}
.bump{animation:bump .5s ease}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const root = document.documentElement;
  let came = false;
  try { came = sessionStorage.getItem('sephora-nav') === '1'; sessionStorage.removeItem('sephora-nav'); } catch (e) {}
  window.SEPHORA_CAME = came;
  // arrivo da un'altra pagina: si parte coperti e si scopre con una dissolvenza breve
  if (came && !rm) root.classList.add('pt-in');
  const reveal = () => {
    if (!root.classList.contains('pt-in')) return;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('pt-in')));
    const main = document.querySelector('main');
    if (main && !document.getElementById('home') && main.animate)
      main.animate([{ transform: 'translateY(14px)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reveal); else reveal();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || rm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    try { sessionStorage.setItem('sephora-nav', '1'); } catch (x) {}
    root.classList.add('pt-out');
    setTimeout(() => { location.href = url.href; }, 210);
  });
  addEventListener('pageshow', ev => { if (ev.persisted) root.classList.remove('pt-out', 'pt-in'); });
  /* newsletter del piè di pagina: per ora prepara una mail di iscrizione */
  document.addEventListener('submit', e => {
    const f = e.target;
    if (!f || f.id !== 'ftNl') return;
    e.preventDefault();
    const em = f.email.value.trim(), msg = f.querySelector('.ft-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = 'Controlla l\'indirizzo email.'; f.email.focus(); return; }
    if (!f.ok.checked) { msg.textContent = 'Per iscriverti serve la spunta sulla Privacy Policy.'; return; }
    location.href = 'mailto:info@leapidisephora.it?subject=' + encodeURIComponent('Iscrizione alla newsletter') + '&body=' + encodeURIComponent('Vorrei ricevere la newsletter de Le Api di Sephora a questo indirizzo: ' + em);
    msg.textContent = 'Grazie! Si è aperta una mail già pronta: inviala per completare l\'iscrizione.';
    f.reset();
  });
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
