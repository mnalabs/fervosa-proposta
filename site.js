// Fervosa · maqueta v3 (diverses pàgines)
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
// Idioma de la pàgina (ca a l'arrel; es/, en/ i fr/ porten data-root="../" per trobar img/ i video/)
const LANG = document.documentElement.lang || 'ca';
const ROOT = document.documentElement.dataset.root || '';
const LOC = { ca: 'ca-ES', es: 'es-ES', en: 'en-GB', fr: 'fr-FR' }[LANG] || 'ca-ES';
const eur = n => n.toLocaleString(LOC, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const num = (n, d = 0) => n.toLocaleString(LOC, { maximumFractionDigits: d });

// Selector d'idioma: conserva el producte triat (?p=) i l'apartat (#) en canviar de llengua
{
  const lang = $('.lang');
  if (lang) {
    $$('.lang-list a', lang).forEach(a => { a.href = a.getAttribute('href') + location.search + location.hash; });
    document.addEventListener('click', e => { if (lang.open && !lang.contains(e.target)) lang.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lang.open) { lang.open = false; $('summary', lang).focus(); } });
  }
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Comú a totes les pàgines ---------- */

// Vídeos: només es reprodueixen quan es veuen
const vids = $$('video');
if (still) {
  vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
} else if (vids.length) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '200px 0px' });
  vids.forEach(v => io.observe(v));
}

// Al mòbil el menú és una fila que llisca: mostra la pàgina actual
{
  const row = $('.gnav-links');
  const on = $('.gnav-links [aria-current]');
  if (row && on && row.scrollWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - row.offsetLeft - 16;
}

// Formularis senzills (valoració de residus, contacte)
function validate(f) {
  let ok = true;
  $$('[required]', f).forEach(i => {
    const bad = i.type === 'checkbox' ? !i.checked : !i.value.trim();
    i.classList.toggle('bad', bad);
    if (bad && ok) { i.focus(); ok = false; }
  });
  return ok;
}
document.addEventListener('input', e => { if (e.target.classList?.contains('bad')) e.target.classList.remove('bad'); });
$$('form.lead').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate(f)) return;
  $('.form-ok', f).hidden = false;
  $('button[type=submit]', f).disabled = true;
}));

/* ---------- Calculadora (pàgina Preu) ---------- */

const form = $('#calc');
if (form) {
  // Textos de la calculadora per idioma
  const TX = {
    ca: {
      tag: { fervohumus: 'Agricultura ecològica', fervo64: 'Agricultura convencional', fervo75: 'Jardineria i camps d\'esport' },
      desc: {
        fervohumus: 'Fems, productes orgànics i biomassa vegetal estructurant. Apte per a agricultura Eco-Bio.',
        fervo64: 'Biosòlids, productes orgànics i biomassa vegetal. Per a qualsevol conreu.',
        fervo75: 'Fervohumus i sauló. Per recebar gespes, camps esportius i jardins.',
      },
      agri: ['Vinya', 'Olivera', 'Fruits secs', 'Fruiters', 'Horta', 'Cereals', 'Farratges'],
      jardi: ['Gespa i camps d\'esport', 'Parterres i plantacions'],
      from: p => `des de ${p}/t`, tones: 'Tones', bags: 'Big bags', perBag: 'u', bulk: 'a dojo',
      needT: 'Necessites unes', needB: 'Necessites uns',
      zone: (z, p, n, cap) => `<b>Zona ${z}</b> · ${p} per viatge · ${n} ${n === 1 ? 'viatge' : 'viatges'} (fins a ${cap} per camió)`,
      pickup: 'Recollida a Manlleu', noTransport: 'Sense transport', to: c => `Transport a ${c}`,
      qtyOf: (q, n) => `${q} de ${n}`, pickupShort: 'recollida a Manlleu', vat: '+ IVA',
      wa: (q, f, pick, c, t) => `Hola Fervosa, voldria demanar ${q} (${f}) ${pick ? 'per recollir a la planta de Manlleu' : `amb lliurament a ${c}`}. Pressupost orientatiu de la web: ${t} + IVA.`,
      asap: 'La més aviat possible', week: d => `Setmana del ${d}`,
    },
    es: {
      tag: { fervohumus: 'Agricultura ecológica', fervo64: 'Agricultura convencional', fervo75: 'Jardinería y campos deportivos' },
      desc: {
        fervohumus: 'Estiércol, productos orgánicos y biomasa vegetal estructurante. Apto para agricultura Eco-Bio.',
        fervo64: 'Biosólidos, productos orgánicos y biomasa vegetal. Para cualquier cultivo.',
        fervo75: 'Fervohumus y sablón. Para recebar céspedes, campos deportivos y jardines.',
      },
      agri: ['Viña', 'Olivo', 'Frutos secos', 'Frutales', 'Huerta', 'Cereales', 'Forrajes'],
      jardi: ['Césped y campos deportivos', 'Parterres y plantaciones'],
      from: p => `desde ${p}/t`, tones: 'Toneladas', bags: 'Big bags', perBag: 'u', bulk: 'a granel',
      needT: 'Necesitas unas', needB: 'Necesitas unos',
      zone: (z, p, n, cap) => `<b>Zona ${z}</b> · ${p} por viaje · ${n} ${n === 1 ? 'viaje' : 'viajes'} (hasta ${cap} por camión)`,
      pickup: 'Recogida en Manlleu', noTransport: 'Sin transporte', to: c => `Transporte a ${c}`,
      qtyOf: (q, n) => `${q} de ${n}`, pickupShort: 'recogida en Manlleu', vat: '+ IVA',
      wa: (q, f, pick, c, t) => `Hola Fervosa, querría pedir ${q} (${f}) ${pick ? 'para recoger en la planta de Manlleu' : `con entrega en ${c}`}. Presupuesto orientativo de la web: ${t} + IVA.`,
      asap: 'Lo antes posible', week: d => `Semana del ${d}`,
    },
    en: {
      tag: { fervohumus: 'Organic farming', fervo64: 'Conventional farming', fervo75: 'Landscaping and sports pitches' },
      desc: {
        fervohumus: 'Manure, organic products and structuring plant biomass. Suitable for organic (Eco-Bio) farming.',
        fervo64: 'Biosolids, organic products and plant biomass. For any crop.',
        fervo75: 'Fervohumus and sand. For top-dressing lawns, sports pitches and gardens.',
      },
      agri: ['Vineyard', 'Olive grove', 'Nut trees', 'Orchard', 'Vegetables', 'Cereals', 'Forage'],
      jardi: ['Lawns and sports pitches', 'Beds and plantings'],
      from: p => `from ${p}/t`, tones: 'Tonnes', bags: 'Big bags', perBag: 'bags', bulk: 'bulk',
      needT: 'You need about', needB: 'You need about',
      zone: (z, p, n, cap) => `<b>Zone ${z}</b> · ${p} per trip · ${n} ${n === 1 ? 'trip' : 'trips'} (up to ${cap} per truck)`,
      pickup: 'Collection in Manlleu', noTransport: 'No delivery', to: c => `Delivery to ${c}`,
      qtyOf: (q, n) => `${q} of ${n}`, pickupShort: 'collection in Manlleu', vat: '+ VAT',
      wa: (q, f, pick, c, t) => `Hello Fervosa, I would like to order ${q} (${f}) ${pick ? 'for collection at the Manlleu plant' : `delivered to ${c}`}. Website estimate: ${t} + VAT.`,
      asap: 'As soon as possible', week: d => `Week of ${d}`,
    },
    fr: {
      tag: { fervohumus: 'Agriculture biologique', fervo64: 'Agriculture conventionnelle', fervo75: 'Espaces verts et terrains de sport' },
      desc: {
        fervohumus: 'Fumier, produits organiques et biomasse végétale structurante. Utilisable en agriculture biologique (Eco-Bio).',
        fervo64: 'Boues d\'épuration, produits organiques et biomasse végétale. Pour toutes les cultures.',
        fervo75: 'Fervohumus et sable. Pour le terreautage des gazons, terrains de sport et jardins.',
      },
      agri: ['Vigne', 'Olivier', 'Fruits à coque', 'Vergers', 'Maraîchage', 'Céréales', 'Fourrages'],
      jardi: ['Gazon et terrains de sport', 'Massifs et plantations'],
      from: p => `dès ${p}/t`, tones: 'Tonnes', bags: 'Big bags', perBag: 'u', bulk: 'vrac',
      needT: 'Il vous faut environ', needB: 'Il vous faut environ',
      zone: (z, p, n, cap) => `<b>Zone ${z}</b> · ${p} par voyage · ${n} ${n === 1 ? 'voyage' : 'voyages'} (jusqu'à ${cap} par camion)`,
      pickup: 'Retrait à Manlleu', noTransport: 'Sans livraison', to: c => `Livraison en ${c}`,
      qtyOf: (q, n) => `${q} de ${n}`, pickupShort: 'retrait à Manlleu', vat: 'HT',
      wa: (q, f, pick, c, t) => `Bonjour Fervosa, je souhaiterais commander ${q} (${f}) ${pick ? 'à retirer à la plateforme de Manlleu' : `livré en ${c}`}. Estimation du site : ${t} HT.`,
      asap: 'Dès que possible', week: d => `Semaine du ${d}`,
    },
  };
  const T = TX[LANG] || TX.ca;

  // Tarifes i dosis D'EXEMPLE. Fervosa les ha de substituir per les reals.
  const PRODUCTS = {
    fervohumus: {
      name: 'Fervohumus', granel: 28, bigbag: 46, tPerBag: 0.6, img: 'img/compost-ma.jpg',
    },
    fervo64: {
      name: 'Fervo 64', granel: 14, bigbag: 34, tPerBag: 0.6, img: 'img/piles.jpg',
    },
    fervo75: {
      name: 'Fervo 75 Recebo', granel: 32, bigbag: 52, tPerBag: 1.1, img: 'video/jardi.jpg',
    },
  };
  Object.entries(PRODUCTS).forEach(([k, P]) => { P.tag = T.tag[k]; P.desc = T.desc[k]; P.img = ROOT + P.img; });
  // Dosi en t/ha de cada conreu (el nom surt de T, en el mateix ordre)
  const CROPS = {
    agri: [12, 12, 12, 18, 30, 12, 15].map((d, i) => [T.agri[i], d]),
    jardi: [40, 60].map((d, i) => [T.jardi[i], d]),
  };
  const TRUCK_T = 24, TRUCK_BAGS = 22;
  const ZONE_PRICE = { 1: 120, 2: 220, 3: 320, 4: 450, 5: 590 };
  const COMARQUES = {
    1: ['Osona'],
    2: ['Bages', 'Berguedà', 'Garrotxa', 'Lluçanès', 'Moianès', 'Ripollès', 'Selva', 'Vallès Oriental'],
    3: ['Alt Empordà', 'Alt Penedès', 'Anoia', 'Baix Empordà', 'Baix Llobregat', 'Barcelonès', 'Cerdanya', 'Garraf', 'Gironès', 'Maresme', 'Pla de l\'Estany', 'Solsonès', 'Vallès Occidental'],
    4: ['Alt Camp', 'Alt Urgell', 'Baix Camp', 'Baix Penedès', 'Conca de Barberà', 'Garrigues', 'Noguera', 'Pallars Jussà', 'Pla d\'Urgell', 'Priorat', 'Segarra', 'Segrià', 'Tarragonès', 'Urgell'],
    5: ['Alta Ribagorça', 'Baix Ebre', 'Montsià', 'Pallars Sobirà', 'Ribera d\'Ebre', 'Terra Alta', 'Val d\'Aran'],
  };

  let mode = 'dose';
  let state = null;

  // Comarques en ordre alfabètic; el valor és el nom, la zona va a part
  const zoneOf = {};
  Object.entries(COMARQUES).forEach(([z, cs]) => cs.forEach(c => { zoneOf[c] = +z; }));
  $('#comarca').innerHTML = Object.keys(zoneOf).sort((a, b) => a.localeCompare(b, LOC))
    .map(c => `<option${c === 'Osona' ? ' selected' : ''}>${c}</option>`).join('');

  // Preu "des de" a les targetes de producte
  $$('[data-from]').forEach(el => { el.textContent = T.from(eur(PRODUCTS[el.dataset.from].granel)); });

  // Producte per l'adreça (preu.html?p=fervo64)
  const p0 = new URLSearchParams(location.search).get('p');
  if (p0 && PRODUCTS[p0]) form.product.value = p0;
  if (form.product.value === 'fervo75') $('#ha').value = 1;

  function fillCrops() {
    const list = form.product.value === 'fervo75' ? CROPS.jardi : CROPS.agri;
    const prev = form.crop?.value;
    $('#crops').innerHTML = list.map(([n, d], i) =>
      `<label class="chip"><input type="radio" name="crop" value="${d}" data-name="${n}"${i === 0 ? ' checked' : ''}><span>${n}<small>${d} t/ha</small></span></label>`).join('');
    if (prev) { const same = $(`#crops input[value="${prev}"]`); if (same) same.checked = true; }
  }

  let lastProduct = null;
  function showProduct(p) {
    if (lastProduct === p) return;
    lastProduct = p;
    const P = PRODUCTS[p];
    const img = $('#visImg');
    const swap = () => {
      img.src = P.img;
      $('#visTag').textContent = P.tag;
      $('#visName').textContent = P.name;
      $('#visDesc').textContent = P.desc;
      img.parentElement.classList.remove('fading');
    };
    if (still || !img.complete) return swap();
    img.parentElement.classList.add('fading');
    setTimeout(swap, 180);
  }

  function calc() {
    const key = form.product.value;
    const P = PRODUCTS[key];
    const fmt = form.format.value;
    const pickup = form.delivery.value === 'pickup';
    const comarca = $('#comarca').value;
    const zone = zoneOf[comarca];
    showProduct(key);

    $('#pGranel').textContent = `${eur(P.granel)}/t`;
    $('#pBigbag').textContent = `${eur(P.bigbag)}/big bag`;
    $('#qtyLabel').textContent = fmt === 'granel' ? T.tones : T.bags;
    $('#qtyUnit').textContent = fmt === 'granel' ? 't' : T.perBag;

    let units;
    if (mode === 'dose') {
      const crop = $('#crops input:checked');
      const dose = +crop.value;
      const ha = Math.max(0, +$('#ha').value || 0);
      const t = Math.ceil(dose * ha);
      units = fmt === 'granel' ? t : Math.ceil(t / P.tPerBag);
      $('#need').innerHTML = fmt === 'granel'
        ? `<span>${T.needT}</span><strong>${num(t)} t</strong><small>${crop.dataset.name}: ${dose} t/ha × ${num(ha, 1)} ha</small>`
        : `<span>${T.needB}</span><strong>${num(units)} big bags</strong><small>${num(t)} t · ${crop.dataset.name}: ${dose} t/ha × ${num(ha, 1)} ha</small>`;
    } else {
      units = Math.max(0, Math.round(+$('#qty').value || 0));
    }

    const unitLabel = fmt === 'granel' ? `${num(units)} t` : `${num(units)} big bags`;
    const productCost = units * (fmt === 'granel' ? P.granel : P.bigbag);
    const trips = units > 0 ? Math.ceil(units / (fmt === 'granel' ? TRUCK_T : TRUCK_BAGS)) : 0;
    const transport = pickup ? 0 : trips * ZONE_PRICE[zone];
    const total = productCost + transport;

    $('#truckBox').hidden = pickup;
    $('#zone').innerHTML = T.zone(zone, eur(ZONE_PRICE[zone]), trips, fmt === 'granel' ? `${TRUCK_T} t` : `${TRUCK_BAGS} big bags`);

    const rows = [
      [`${P.name} · ${fmt === 'granel' ? T.bulk : 'big bag'}`, eur(productCost), `${unitLabel} × ${fmt === 'granel' ? eur(P.granel) + '/t' : eur(P.bigbag) + '/u'}`],
      pickup ? [T.pickup, eur(0), T.noTransport] : [T.to(comarca), eur(transport), `${trips} × ${eur(ZONE_PRICE[zone])}`],
    ];
    $('#sum').innerHTML = rows.map(([k, v, s]) => `<div><dt>${k}<small>${s}</small></dt><dd>${v}</dd></div>`).join('');
    const totalTxt = units > 0 ? eur(total) : '—';
    $('#total').textContent = totalTxt;
    $('#barTotal').textContent = totalTxt;
    $('#barWhat').textContent = `${T.qtyOf(unitLabel, P.name)} · ${pickup ? T.pickupShort : comarca}`;
    $('#toOrder').disabled = units <= 0;

    state = { P, fmt, unitLabel, total, pickup, comarca };
    const msg = T.wa(T.qtyOf(unitLabel, P.name), fmt === 'granel' ? T.bulk : 'big bag', pickup, comarca, eur(total));
    $('#wa').href = `https://wa.me/34938502720?text=${encodeURIComponent(msg)}`;
  }

  form.addEventListener('input', e => {
    if (e.target.name === 'product') {
      // Un camp de futbol fa menys d'1 ha; una finca, unes quantes
      const jardi = e.target.value === 'fervo75';
      if (jardi !== (lastProduct === 'fervo75')) $('#ha').value = jardi ? 1 : 5;
      fillCrops();
    }
    calc();
  });
  form.addEventListener('submit', e => e.preventDefault());

  $$('.seg button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.mode === 'manual' && mode === 'dose') {
      // Porta la quantitat calculada al mode manual
      const P = PRODUCTS[form.product.value];
      const t = Math.ceil(+$('#crops input:checked').value * (+$('#ha').value || 0));
      $('#qty').value = form.format.value === 'granel' ? t : Math.ceil(t / P.tPerBag);
    }
    mode = b.dataset.mode;
    $$('.seg button').forEach(x => x.setAttribute('aria-selected', x === b));
    $$('.mode').forEach(m => { m.hidden = m.dataset.panel !== mode; });
    calc();
  }));

  $$('[data-step]').forEach(b => b.addEventListener('click', () => {
    const i = $('#ha');
    i.value = Math.max(0.5, (+i.value || 0) + +b.dataset.step);
    calc();
  }));
  $$('[data-qstep]').forEach(b => b.addEventListener('click', () => {
    const i = $('#qty');
    i.value = Math.max(1, (+i.value || 0) + +b.dataset.qstep);
    calc();
  }));

  // La barra de baix s'amaga quan el resum ja es veu
  const bar = $('#buybar');
  // (i també quan ja l'has passat, perquè no tapi el peu)
  const resum = $('#resum');
  const barCheck = () => bar.classList.toggle('off', resum.getBoundingClientRect().top < innerHeight - 80);
  addEventListener('scroll', barCheck, { passive: true });
  addEventListener('resize', barCheck);
  barCheck();

  // Comanda
  const dlg = $('#order');
  const of = $('#orderForm');
  {
    const d = new Date();
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    const opts = [`<option>${T.asap}</option>`];
    for (let i = 0; i < 6; i++) {
      opts.push(`<option>${T.week(d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' }))}</option>`);
      d.setDate(d.getDate() + 7);
    }
    $('#setmana').innerHTML = opts.join('');
  }
  $('#toOrder').addEventListener('click', () => {
    if (!state) return;
    $('#orderSum').innerHTML = `<span>${T.qtyOf(state.unitLabel, state.P.name)} · ${state.pickup ? T.pickupShort : state.comarca}</span><b>${eur(state.total)} ${T.vat}</b>`;
    $$('.order-step', dlg).forEach(s => { s.hidden = s.dataset.step !== '1'; });
    of.poblacio.required = !state.pickup;
    of.poblacio.closest('.field').hidden = state.pickup;
    dlg.showModal();
  });
  of.addEventListener('submit', e => {
    const v = e.submitter && e.submitter.value;
    if (v === 'send') {
      e.preventDefault();
      if (!validate(of)) return;
      const d = new Date();
      $('#ref').textContent = `FV-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;
      $$('.order-step', dlg).forEach(s => { s.hidden = s.dataset.step !== '2'; });
    } else if (v === 'done') {
      of.reset();
    }
  });

  fillCrops();
  calc();
}
