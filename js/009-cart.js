// Bag drawer: opens from the bag line at the top (and the one in the menu), and after every "Add to bag".
// Each pair in the bag is a copy of the "Item (template for every item)" card in the editor, so restyle that card
// there. Delivery is £4.95, free over £75 (as the FAQ says). The bag is kept in this browser between visits.
// Checkout opens checkout.html (design preview: nothing is charged or sent).
(() => {
  const root = document.querySelector('.hf-cart');
  const panel = root && root.querySelector('.hf-cart-panel');
  const list = root && root.querySelector('.hf-cart-items');
  const template = list && list.querySelector('.hf-cart-item');
  if (!panel || !list || !template) return;
  const $ = (s, el = root) => el.querySelector(s);
  const shell = document.querySelector('.hf-shell');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FREE_OVER = 75, DELIVERY = 4.95, KEY = 'ne-bag-v1';
  const pounds = (n) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const fmtSize = (s) => String(s);
  const hasSize = (i) => i && i.size != null && i.size !== '';

  template.remove();
  root.id = 'bag';
  if (calm.matches) [root, panel, $('.hf-cart-scrim')].forEach((el) => { if (el) el.style.transition = 'none'; });
  // Turning into a hidden overlay must not play the closing animation on page load: no transitions for two frames.
  const armQuietly = (el, cls) => {
    const all = [el, ...el.querySelectorAll('*')];
    const before = all.map((n) => n.style.transition);
    all.forEach((n) => { n.style.transition = 'none'; });
    el.classList.add(cls);
    void el.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((n, i) => { n.style.transition = before[i]; })));
  };
  armQuietly(root, 'hf-cart-armed');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Your bag');

  const live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(live);

  // ---- the bag itself --------------------------------------------------------------------------------
  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]').filter((i) => i && i.key && i.qty > 0); } catch { items = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: keep it for this visit */ } };
  const pairs = () => items.reduce((n, i) => n + i.qty, 0);
  const subtotal = () => items.reduce((n, i) => n + i.price * i.qty, 0);

  // a made-to-order pair is drawn from its layers into one picture
  const drawn = new Map();
  function picture(item) {
    if (item.image) return Promise.resolve(item.image);
    const id = (item.layers || []).join('|');
    if (!drawn.has(id)) {
      drawn.set(id, Promise.all(item.layers.map((src) => { const im = new Image(); im.src = src; return im.decode().then(() => im); })).then((ims) => {
        const c = document.createElement('canvas'); c.width = 520; c.height = 318;
        ims.forEach((im) => { const s = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; c.getContext('2d').drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); });
        return c.toDataURL('image/webp', 0.85);
      }).catch(() => ''));
    }
    return drawn.get(id);
  }

  const originalLine = document.querySelector('.hf-bagtext')?.textContent || 'Your bag is light';
  function render() {
    list.querySelectorAll('.hf-cart-item').forEach((el) => el.remove());
    const empty = $('.hf-cart-empty');
    items.forEach((item, index) => {
      const card = template.cloneNode(true);
      const set = (cls, text) => { const el = $(cls, card); if (el) el.textContent = text; };
      set('.hf-cart-name', item.name);
      set('.hf-cart-price', pounds(item.price * item.qty));
      set('.hf-cart-desc', item.desc);
      set('.hf-cart-badge', item.badge);
      set('.hf-cart-code', item.code);
      set('.hf-cart-spec', item.spec);
      set('.hf-cart-sizetext', hasSize(item) ? `UK ${fmtSize(item.size)}` : '');
      set('.hf-cart-qn', String(item.qty));
      const img = $('.hf-cart-img', card);
      if (img) {
        img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.loading = 'eager';
        img.alt = item.title;
        picture(item).then((src) => { if (src) img.src = src; });
      }
      // size: the device's own list over the pill
      const pill = $('.hf-cart-size', card);
      if (pill && !hasSize(item)) {
        pill.style.display = 'none';
      } else if (pill) {
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Size for ${item.title}`);
        for (let s = 3; s <= 13; s += 0.5) select.add(new Option(`UK ${s}`, String(s)));
        select.value = String(item.size);
        select.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;opacity:0;cursor:pointer;font-size:16px';
        pill.appendChild(select);
        select.addEventListener('change', () => change(index, { size: +select.value }));
      }
      const minus = $('.hf-cart-minus', card), plus = $('.hf-cart-plus', card), remove = $('.hf-cart-remove', card);
      if (minus) {
        minus.setAttribute('aria-label', `One fewer ${item.title}`);
        if (item.qty <= 1) { minus.setAttribute('aria-disabled', 'true'); minus.style.opacity = '0.3'; minus.style.cursor = 'default'; }
        minus.addEventListener('click', () => { if (item.qty > 1) change(index, { qty: item.qty - 1 }); });
      }
      if (plus) { plus.setAttribute('aria-label', `One more ${item.title}`); plus.addEventListener('click', () => change(index, { qty: item.qty + 1 })); }
      if (remove) { remove.setAttribute('aria-label', `Remove ${item.title}`); remove.addEventListener('click', () => { items.splice(index, 1); done(`${item.title} removed from your bag`); focusAfterRemove(index); }); }
      list.insertBefore(card, empty || null);
    });
    const n = pairs(), sub = subtotal(), delivery = sub === 0 || sub >= FREE_OVER ? 0 : DELIVERY;
    root.classList.toggle('hf-cart-isempty', n === 0);
    const text = (cls, t) => { const el = $(cls); if (el) el.textContent = t; };
    text('.hf-cart-count', n === 1 ? '1 item' : `${n} items`);
    text('.hf-cart-freetext', sub >= FREE_OVER ? 'Delivery is free on this order' : `${pounds(+(FREE_OVER - sub).toFixed(2))} away from free delivery`);
    const fill = $('.hf-cart-barfill'); if (fill) fill.style.width = `${Math.min(100, (sub / FREE_OVER) * 100)}%`;
    text('.hf-cart-subtotal', pounds(sub));
    text('.hf-cart-delivery', delivery ? pounds(delivery) : 'Free');
    text('.hf-cart-total', pounds(+(sub + delivery).toFixed(2)));
    const allSized = items.every(hasSize);
    const line = n === 0 ? originalLine : n === 1 ? (hasSize(items[0]) ? `${items[0].title}, UK ${fmtSize(items[0].size)}, is in your bag` : `${items[0].title} is in your bag`) : `${n} ${allSized ? 'pairs' : 'items'} in your bag`;
    document.querySelectorAll('.hf-bagtext').forEach((el) => { el.textContent = line; });
  }
  function done(message) { save(); render(); if (message) live.textContent = message; }
  function change(index, what) {
    const before = items[index].qty;
    const item = { ...items[index], ...what };
    items[index] = item;
    let at = index;
    const twin = items.findIndex((i, k) => k !== index && i.key === item.key && (i.size ?? null) === (item.size ?? null));   // same item, same size: one line
    if (twin >= 0) { items[twin].qty += item.qty; items.splice(index, 1); at = twin > index ? twin - 1 : twin; }
    done(what.size ? `${item.title} now UK ${fmtSize(item.size)}` : `${item.title}: ${item.qty}`);
    const card = list.querySelectorAll('.hf-cart-item')[at];          // keep focus on the control that was used
    const control = card && $(what.size ? 'select' : item.qty > before ? '.hf-cart-plus' : '.hf-cart-minus', card);
    (control && control.getAttribute('aria-disabled') !== 'true' ? control : card && $('.hf-cart-plus', card))?.focus();
  }
  function focusAfterRemove(index) {
    const cards = list.querySelectorAll('.hf-cart-item');
    const next = cards[Math.min(index, cards.length - 1)];
    (next ? $('.hf-cart-remove', next) : $('.hf-cart-shop') || $('.hf-cart-close'))?.focus();
  }

  document.addEventListener('ne:bag-add', (e) => {
    e.preventDefault();
    const add = { ...e.detail, qty: 1 };
    const same = items.find((i) => i.key === add.key && (i.size ?? null) === (add.size ?? null));
    if (same) same.qty += 1; else items.push(add);
    done(hasSize(add) ? `${add.title}, UK ${fmtSize(add.size)}, added to your bag` : `${add.title} added to your bag`);
    open(document.activeElement);
  });

  // ---- open and close --------------------------------------------------------------------------------
  let opener = null, openedAt = 0;
  const isOpen = () => root.classList.contains('hf-cart-open');
  function open(from) {
    if (isOpen()) return;
    opener = from || null;
    openedAt = performance.now();
    const menuClose = document.querySelector('.hf-nm-open .hf-nm-close');
    if (menuClose) menuClose.click();
    list.scrollTop = 0;
    root.classList.add('hf-cart-open');
    if (shell) shell.inert = true;
    document.documentElement.style.overflow = 'hidden';
    $('.hf-cart-close')?.focus({ preventScroll: true });
  }
  function close(giveFocusBack = true) {
    if (!isOpen()) return;
    root.classList.remove('hf-cart-open');
    if (shell) shell.inert = false;
    document.documentElement.style.overflow = '';
    if (giveFocusBack && opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  $('.hf-cart-close')?.addEventListener('click', () => close());
  $('.hf-cart-scrim')?.addEventListener('click', () => { if (performance.now() - openedAt > 450) close(); });   // the 2nd click of a double-click on "Add to bag" lands here
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) close(); });
  $('.hf-cart-shop')?.addEventListener('click', () => close(false));   // the link itself then scrolls to the size picker

  const checkout = $('.hf-cart-checkout'), note = $('.hf-cart-note span');
  if (checkout) {
    checkout.setAttribute('href', 'checkout.html');
    checkout.addEventListener('click', (e) => {
      if (items.length > 0) return;
      e.preventDefault();
      if (!note) return;
      const was = note.dataset.text || (note.dataset.text = note.textContent);
      note.textContent = 'Add a pair to your bag before checking out.';
      live.textContent = note.textContent;
      clearTimeout(checkout._t); checkout._t = setTimeout(() => { note.textContent = was; }, 4000);
    });
  }

  // the bag lines that open it: at the top of the page, and in the menu
  [...document.querySelectorAll('.hf-bag'), ...document.querySelectorAll('.hf-nm-foot')].forEach((el) => {
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-controls', root.id);
    el.style.cursor = 'pointer';
    // from the menu, focus later returns to the visible menu button, since the menu closes first
    el.addEventListener('click', () => open(el.closest('.hf-nm') ? [...document.querySelectorAll('.hf-burger')].find((b) => b.offsetParent) || el : el));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
  });
  render();
  if (location.hash === '#bag') {
    setTimeout(() => {
      open(null);
      try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignore */ }
    }, 60);
  }
})();
