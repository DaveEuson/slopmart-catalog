// The Want Book's only script: the pop-up TV, and an order form kept in this browser.
(() => {
  const $ = (i) => document.getElementById(i);
  const up = document.body.dataset.up || '';
  const D = JSON.parse($('data').textContent);
  const cash = (c) => '$' + (c / 100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');

  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('slopmart-order')) || {}; } catch { /* no storage: the form still works for this page */ }
  for (const k in cart) if (!cart[k] || typeof cart[k].n !== 'string' || !(cart[k].q > 0)) delete cart[k];

  function draw() {
    const keys = Object.keys(cart);
    $('ct').textContent = keys.reduce((n, k) => n + cart[k].q, 0) || '';
    const body = $('rows');
    if (!body) return;
    body.textContent = '';
    let goods = 0; let ship = 0;
    for (const k of keys) {
      const x = cart[k]; const tr = body.insertRow();
      goods += (x.e || 0) * x.q; ship += (x.h || 0) * x.q;
      [x.c, null, x.n, (x.w * x.q).toFixed(2), x.e ? cash(x.e * x.q) : 'Ask'].forEach((t) => {
        const td = tr.insertCell();
        if (t !== null) { td.textContent = t; return; }
        const b = document.createElement('button');
        b.textContent = `${x.q} ×`; b.setAttribute('aria-label', `Remove ${x.n}`);
        b.onclick = () => { delete cart[k]; save(); };
        td.append(b);
      });
    }
    for (let i = keys.length; i < 12; i++) { const tr = body.insertRow(); for (let c = 0; c < 5; c++) tr.insertCell(); }
    $('tm').textContent = cash(goods); $('ts').textContent = cash(ship); $('tt').textContent = cash(goods + ship);
  }
  function save() { try { localStorage.setItem('slopmart-order', JSON.stringify(cart)); } catch { /* private window */ } draw(); }
  function add(slug, told) {
    const { n, c, w, e, h } = D[slug];
    cart[slug] = { n, c, w, e, h, q: ((cart[slug] && cart[slug].q) || 0) + 1 };
    save();
    told.textContent = 'Written down in pen.';
  }

  const tube = (id, title) => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; fullscreen'; f.allowFullscreen = true; f.title = title; f.className = 'tube';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    return f;
  };

  const d = $('d'); let cur = ''; let from = null;
  function open(slug) {
    const x = D[slug]; const scr = $('scr'); cur = slug;
    scr.textContent = '';
    if (x.v) scr.append(tube(x.v, `The ad for ${x.n}`));
    else if (x.a) {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.poster = `${up}img/${slug}.jpg`; v.src = `${up}ads/${slug}.mp4`;
      scr.append(v); v.play().catch(() => {});
    } else { const i = document.createElement('img'); i.src = `${up}img/${slug}.jpg`; i.alt = ''; scr.append(i); }
    $('dn').textContent = x.n; $('dg').textContent = x.g || '';
    $('dp').textContent = `${x.c}. ${x.p || 'Not for sale.'}${x.v || x.a ? '' : ' See it on the channel.'}`;
    $('add').hidden = !x.p; $('own').href = `${up}p/${slug}.html`; $('said').textContent = '';
    d.showModal();
  }
  document.addEventListener('click', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a = ev.target.closest('[data-s],[data-play],[data-add],[data-tv]');
    if (!a) return;
    if (a.dataset.s && D[a.dataset.s] && d.showModal) { ev.preventDefault(); from = a; open(a.dataset.s); }
    if (a.dataset.play) { ev.preventDefault(); const x = D[a.dataset.play]; a.replaceWith(tube(x.v, `The ad for ${x.n}`)); }
    if (a.dataset.add) add(a.dataset.add, a.parentNode.querySelector('.told'));
    if (a.dataset.tv) {
      const f = document.createElement('iframe');
      f.src = `https://player.twitch.tv/?channel=slopmart&parent=${encodeURIComponent(location.hostname || a.dataset.tv)}&autoplay=true`;
      f.allowFullscreen = true; f.title = 'SlopMart, live'; f.className = 'twitch'; f.allow = 'autoplay; fullscreen';
      a.replaceWith(f);
    }
  });
  $('x').onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.addEventListener('close', () => { $('scr').textContent = ''; if (from) from.focus(); });
  $('add').onclick = () => add(cur, $('said'));
  if ($('clr')) $('clr').onclick = () => { cart = {}; save(); };
  addEventListener('storage', (e) => { if (e.key === 'slopmart-order') location.reload(); });
  draw();
})();
