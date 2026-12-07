/* Le Api di Sephora: prodotti e carrello condivisi tra home, shop e richiesta d'ordine */
window.SEPHORA = (() => {
  const KEY = 'le-api-di-sephora-cart';
  const products = [
    {id:'acacia', name:'Miele di Acacia', cat:'Miele', kick:'Delicato', tone:'#efe0a0', img:'img/jar-acacia.webp',
     desc:'Chiaro, fine e floreale. Perfetto con yogurt, formaggi freschi e tisane.', sizes:[['250 g',6.5],['500 g',11.5]]},
    {id:'millefiori', name:'Miele Millefiori', cat:'Miele', kick:'Profumato', tone:'#eab35a', img:'img/jar-millefiori.webp',
     desc:'Equilibrato e solare, racconta la varietà delle fioriture di stagione.', sizes:[['250 g',6],['500 g',10.5]]},
    {id:'castagno', name:'Miele di Castagno', cat:'Miele', kick:'Intenso', tone:'#c98a4a', img:'img/jar-castagno.webp',
     desc:'Aromatico, ambrato e persistente. Ideale con formaggi stagionati e pane rustico.', sizes:[['250 g',7],['500 g',12.5]]},
    {id:'favo', name:'Miele in favo di Acacia', cat:'Miele in favo', kick:'Miele in favo', tone:'#e9c87a', img:'img/favo2.webp', cover:true,
     desc:'Il miele ancora nelle sue celle di cera, così come esce dall\'alveare.', sizes:[['200 g',10],['400 g',18]]},
    {id:'propoli', name:'Propoli', cat:'Propoli', kick:'Balsamica', tone:'#b98a64', img:'',
     desc:'Prodotto intenso e aromatico, perfetto per completare la linea artigianale.', sizes:[['50 g',5.5],['100 g',9]]},
    {id:'polline', name:'Polline', cat:'Polline', kick:'Naturale', tone:'#ecc65a', img:'',
     desc:'Granuli dorati, gusto fiorito.', sizes:[['125 g',6.5],['250 g',12]]},
    {id:'pappa', name:'Pappa reale fresca', cat:'Pappa reale', kick:'Dall\'alveare', tone:'#f1e6c8', img:'',
     desc:'Pappa reale biologica italiana fresca.', sizes:[['10 g',24]]},
    {id:'propoli-junior', name:'Propoli Junior', cat:'Propoli', kick:'Dall\'alveare', tone:'#d9b48a', img:'',
     desc:'Composizione, età consigliata e disponibilità saranno definite a breve.', sizes:[['20 ml',12]]},
    {id:'propoli-spray', name:'Propoli Spray', cat:'Propoli', kick:'Dall\'alveare', tone:'#c99d72', img:'',
     desc:'Composizione, modalità d\'uso e disponibilità saranno definite a breve.', sizes:[['20 ml',12]]}
  ];
  const HONEY = [['Origine','Garfagnana, Toscana'],['Conservazione','In luogo fresco e asciutto, lontano da fonti di calore, con il vasetto ben chiuso'],['Cristallizzazione','È un processo naturale e non altera la qualità: per renderlo di nuovo fluido basta scaldarlo a bagnomaria sotto i 40 °C'],['Avvertenza','Il miele non va dato ai bambini sotto l\'anno di età']];
  products.forEach(p => { p.info = ['Miele','Miele in favo'].includes(p.cat) ? HONEY : [['Origine','Garfagnana, Toscana'],['Informazioni','Composizione, uso e conservazione ti vengono indicati su richiesta prima dell\'ordine']]; });
  const eur = n => n.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}) + ' EUR';
  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(c) ? c.filter(i => products.some(p => p.id === i.id)) : []; } catch (e) { return []; } };
  let cart = read();
  const listeners = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} listeners.forEach(f => f(cart)); };
  const find = id => products.find(p => p.id === id);
  const price = i => { const p = find(i.id); const s = p && p.sizes.find(z => z[0] === i.size); return s ? s[1] : 0; };
  const count = () => cart.reduce((n, i) => n + i.qty, 0);
  const total = () => cart.reduce((n, i) => n + price(i) * i.qty, 0);
  const add = (id, size, qty) => { const ex = cart.find(i => i.id === id && i.size === size); if (ex) ex.qty = Math.min(24, ex.qty + qty); else cart.push({id, size, qty}); save(); };
  const setQty = (k, q) => { const i = cart[k]; if (!i) return; i.qty = Math.max(0, Math.min(24, q)); if (!i.qty) cart.splice(k, 1); save(); };
  const clear = () => { cart = []; save(); };
  const thumb = p => p.img ? `<img src="${p.img}" alt="">` : `<img class="mk" src="img/logo-mark.webp" alt="">`;
  const lines = () => cart.map((i, k) => { const p = find(i.id); return `<li class="ln" data-k="${k}"><span class="lth" style="--tone:${p.tone}">${thumb(p)}</span><span class="lnm"><strong>${esc(p.name)}</strong><small>${esc(i.size)} · ${eur(price(i))}</small><span class="stp"><button type="button" data-d="-1" aria-label="Togli uno">−</button><b>${i.qty}</b><button type="button" data-d="1" aria-label="Aggiungi uno">+</button></span></span><em>${eur(price(i) * i.qty)}</em></li>`; }).join('');
  const onChange = f => { listeners.push(f); f(cart); };
  const bindCount = () => onChange(() => document.querySelectorAll('[data-count]').forEach(el => el.textContent = count()));
  return {products, eur, esc, find, price, count, total, add, setQty, clear, lines, thumb, onChange, bindCount, get items() { return cart; }};
})();
