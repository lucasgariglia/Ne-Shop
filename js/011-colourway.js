// One colour for the page: the dots under the hero title, the numbers 01-04 beside the hero shoe and the "Wear"
// buttons on the colourway cards choose it. 05 and 06 are reserved for future drops and are shown as unavailable.
// It changes the hero shoe and colour name, the card buttons, and the label on the trial box.
// On desktop and laptop widths the cards glide with the page scroll, can be dragged, and the arrows step them.
// Tablet and mobile already show all four.
// To change a hero photo, edit SHOES below (Saffron keeps whatever image the hero has in the editor).
(() => {
  const ORDER = ['saffron', 'ink', 'bone', 'teal'];                  // same order as the dots and the cards
  const SHOES = { ink: ['ejev20PwzAAorSjMIBHw1-p02', 1291], bone: ['InFmmG_DHtxSYKFs976Dn-p03', 1293], teal: ['ICIOqSLSZKPHU3oatM2DF-p04', 1291] };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = ORDER.map((id) => $(`.hf-cw-card.hf-cw-${id}`));
  const names = ORDER.map((id, i) => $('.hf-cw-title2', cards[i] || document.createElement('div'))?.textContent.trim() || id[0].toUpperCase() + id.slice(1));

  // ---- hero shoe -------------------------------------------------------------------------------
  const shoe = $('.hf-shoe');
  const original = shoe && { src: shoe.getAttribute('src'), srcset: shoe.getAttribute('srcset'), alt: shoe.getAttribute('alt') || '' };
  const picture = (i) => {
    if (i === 0) return original;
    const [file, width] = SHOES[ORDER[i]];
    const description = $('.hf-cw-desc', cards[i] || document.createElement('div'))?.textContent.trim();
    return {
      src: `assets/${file}-w1024.webp`,
      srcset: [320, 640, 1024, width].map((w) => `assets/${file}-w${w}.webp ${w}w`).join(', '),
      alt: `Stride 01 in ${names[i]}${description ? `: ${description.toLowerCase()}` : ''}`,
    };
  };
  const preload = (p) => {
    const im = new Image();
    if (shoe.sizes) im.sizes = `${shoe.clientWidth || 960}px`;
    if (p.srcset) im.srcset = p.srcset;
    im.src = p.src;
    return im.decode().catch(() => null);
  };
  let wanted = 0, shown = 0;
  let busy = false;
  async function swapShoe() {                                        // one swap at a time; a later choice wins
    if (!shoe || busy) return;
    busy = true;
    while (wanted !== shown) {
      const i = wanted, next = picture(i), move = !calm.matches;
      await preload(next);
      if (i !== wanted) continue;
      const out = move && shoe.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '-28px 0' }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
      if (out) await out.finished.catch(() => null);
      if (next.srcset) shoe.setAttribute('srcset', next.srcset); else shoe.removeAttribute('srcset');
      shoe.setAttribute('src', next.src);
      shoe.setAttribute('alt', next.alt);
      shown = i;
      await shoe.decode().catch(() => null);
      if (out) out.cancel();
      if (move) shoe.animate([{ opacity: 0, translate: '40px 0' }, { opacity: 1, translate: '0 0' }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    busy = false;
  }

  // ---- dots under the title --------------------------------------------------------------------
  const group = $('.hf-swatches');
  const swatches = group ? $$('.hf-swatch', group).slice(0, ORDER.length) : [];
  const dots = swatches.map((s) => $('.hf-dot', s));
  const label = group && $('.hf-colourname', group);

  // ---- card buttons ------------------------------------------------------------------------------
  const wear = cards.map((c) => c && $('.hf-cw-wear', c));
  const tick = $('.hf-cw-wear svg');
  const boxName = $$('.hf-tr-label .hf-tr-labelrow')[1]?.firstElementChild;

  // ---- numbers beside the hero shoe ----------------------------------------------------------------
  const steps = $$('.hf-index .hf-step');
  // the marked number is shorter than the others, so give each one its margins: no number moves when the mark does
  const mark = (el, k, on) => {
    el.classList.toggle('hf-step-on', on);
    const u = (n) => `calc(${n} * var(--u, 1px))`;                     // follows the 4K scaling on large screens
    el.style.marginTop = on && k > 0 ? u(10) : '';
    el.style.marginBottom = on && k > 0 ? u(10) : !on && k === 0 ? u(10) : '';
    el.style.height = !on && k === 0 ? u(22) : '';
  };

  let current = 0;
  function choose(i) {
    if (i === current || i < 0 || i >= ORDER.length) return;
    current = wanted = i;
    render();
    swapShoe();
  }
  function render() {
    document.documentElement.dataset.colourway = ORDER[current];
    if (label) label.textContent = names[current];
    if (boxName) boxName.textContent = names[current];
    swatches.forEach((s, k) => {
      const on = k === current, dot = dots[k];
      s.setAttribute('aria-checked', String(on));
      s.setAttribute('tabindex', on ? '0' : '-1');
      if (dot) { const c = getComputedStyle(dot).backgroundColor; dot.style.boxShadow = on ? `0 0 0 7px #ffffff, 0 0 0 8px ${c}` : 'none'; }
    });
    steps.slice(0, ORDER.length).forEach((el, k) => { mark(el, k, k === current); el.setAttribute('aria-pressed', String(k === current)); });
    wear.forEach((b, k) => {
      if (!b) return;
      const on = k === current, text = $('span', b);
      b.classList.toggle('hf-cw-wearing', on);
      b.setAttribute('aria-pressed', String(on));
      if (text) text.textContent = `${on ? 'Wearing' : 'Wear'} ${names[k]}`;
      if (on && tick) b.insertBefore(tick, text);
    });
  }

  if (group) { group.setAttribute('role', 'radiogroup'); group.setAttribute('aria-label', 'Colour'); }
  swatches.forEach((s, k) => {
    s.setAttribute('role', 'radio');
    s.setAttribute('aria-label', names[k]);
    s.style.cursor = 'pointer';
    s.addEventListener('click', () => choose(k));
    s.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (step) { e.preventDefault(); const n = (k + step + swatches.length) % swatches.length; choose(n); swatches[n].focus(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); choose(k); }
    });
  });
  // the teaser label for 05 and 06: one small card, placed beside whichever number is being pointed at
  const soon = document.createElement('div');
  soon.textContent = 'Coming soon';
  soon.setAttribute('aria-hidden', 'true');
  soon.className = 'hf-soon';
  soon.style.cssText = 'position:fixed;left:0;top:0;z-index:50;pointer-events:none;white-space:nowrap;background:#ffffff;color:#23262b;font-size:calc(12 * var(--u, 1px));font-weight:600;line-height:1;padding:calc(9 * var(--u, 1px)) calc(12 * var(--u, 1px));border-radius:calc(8 * var(--u, 1px));box-shadow:0 2px 4px rgba(35,38,43,0.06),0 10px 24px rgba(35,38,43,0.16);opacity:0;visibility:hidden;transition:opacity .16s,visibility .16s';
  let soonTimer;
  const hideSoon = () => { clearTimeout(soonTimer); soon.style.opacity = '0'; soon.style.visibility = 'hidden'; };
  const showSoon = (el) => {
    clearTimeout(soonTimer);
    if (!soon.isConnected) document.body.appendChild(soon);
    soon.style.fontFamily = getComputedStyle(el).fontFamily;
    const r = el.getBoundingClientRect();
    soon.style.left = `${Math.max(8, r.left - soon.offsetWidth - 2)}px`;
    soon.style.top = `${r.top + (r.height - soon.offsetHeight) / 2}px`;
    soon.style.opacity = '1';
    soon.style.visibility = 'visible';
  };
  addEventListener('scroll', hideSoon, { passive: true });

  steps.forEach((el, k) => {
    if (k >= ORDER.length) {                                         // 05, 06: not available yet
      el.style.opacity = '0.4';
      el.style.cursor = 'default';
      el.style.userSelect = 'none';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('aria-label', `${el.textContent.trim()}, coming soon`);
      el.addEventListener('pointerenter', () => showSoon(el));
      el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideSoon(); });
      el.addEventListener('focus', () => showSoon(el));
      el.addEventListener('blur', hideSoon);
      el.addEventListener('click', () => { showSoon(el); soonTimer = setTimeout(hideSoon, 1800); });   // taps on touch screens
      el.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideSoon(); });
      return;
    }
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `${el.textContent.trim()}, ${names[k]}`);
    el.title = names[k];
    el.style.cursor = 'pointer';
    el.style.userSelect = 'none';
    el.addEventListener('click', () => choose(k));
    el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); choose(k); } });
  });
  wear.forEach((b, k) => {
    if (!b) return;
    b.style.cursor = 'pointer';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      choose(k);
    });
  });

  // Clicking a colourway card (outside the "Wear" button, and not after a drag) opens that colour on /product.
  cards.forEach((card, k) => {
    if (!card) return;
    const href = `product.html?colour=${ORDER[k]}`;
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View Stride 01 in ${names[k]}`);
    ['.hf-cw-shoe', '.hf-cw-name'].forEach((sel) => {
      const el = $(sel, card);
      if (el) el.style.cursor = 'pointer';
    });
    const goProduct = (e) => {
      if (e.target.closest('.hf-cw-wear, a, button')) return;
      if (e.metaKey || e.ctrlKey) window.open(href, '_blank', 'noopener');
      else location.href = href;
    };
    card.addEventListener('click', goProduct);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target === card) {
        e.preventDefault();
        location.href = href;
      }
    });
  });
  render();
  // fetch the other hero photos when someone first reaches for a colour
  const warm = () => { if (shoe) [1, 2, 3].forEach((i) => preload(picture(i))); };
  [group, $('.hf-index'), $('.hf-cw-track')].forEach((el) => el?.addEventListener('pointerenter', warm, { once: true }));

  // ---- the card strip (desktop and laptop: the cards are wider than the screen) -----------------
  // As the page scrolls past, the strip glides along so 04 comes fully into view. Drag it with the mouse
  // (it flings and settles on a card), use a trackpad, or the arrows: after that it stays where it is put
  // until the section has left the screen. While it moves, the cards lean a little with the speed.
  const track = $('.hf-cw-track');
  const [prev, next] = $$('.hf-cw-arrow');
  if (!track || !prev || !next) return;
  const section = track.closest('.hf-cw') || track.parentElement;
  const strip = cards.filter(Boolean);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  track.style.scrollbarWidth = 'none';
  const slides = () => { const s = getComputedStyle(track); return s.flexDirection === 'row' && s.flexWrap === 'nowrap'; };
  const stepWidth = () => (strip.length > 1 ? strip[1].offsetLeft - strip[0].offsetLeft : track.clientWidth);
  const end = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const stops = () => { const s = stepWidth(), e = end(), out = []; for (let x = 0; x < e - s * 0.35; x += s) out.push(x); out.push(e); return out; };
  const nearest = (x) => stops().reduce((best, p) => (Math.abs(p - x) < Math.abs(best - x) ? p : best), 0);
  let active = false, follow = !calm.matches;

  function arrows() {
    const at = track.scrollLeft;
    [[prev, at <= 2], [next, at >= end() - 2]].forEach(([b, off]) => {
      b.classList.toggle('hf-cw-arrow-off', off);
      b.setAttribute('aria-disabled', String(off));
      b.style.cursor = off ? 'default' : 'pointer';
    });
  }

  // eased glide to a position (arrows, and the settle after a drag)
  let glideFrame = 0;
  function glide(to, ms = 560) {
    cancelAnimationFrame(glideFrame);
    to = clamp(to, 0, end());
    if (calm.matches) { track.scrollLeft = to; return; }
    const from = track.scrollLeft, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      track.scrollLeft = from + (to - from) * e;
      if (k < 1) glideFrame = requestAnimationFrame(step);
    };
    glideFrame = requestAnimationFrame(step);
  }

  // the lean: follows how fast the strip moves, then eases back upright
  let lastX = track.scrollLeft, lean = 0, leanFrame = 0;
  function leanLoop() {
    leanFrame = 0;
    const x = track.scrollLeft, v = x - lastX;
    lastX = x;
    const goal = calm.matches ? 0 : clamp(-v * 0.12, -4, 4);
    lean += (goal - lean) * 0.22;
    const still = Math.abs(lean) < 0.03 && v === 0;
    strip.forEach((c) => { c.style.transform = still ? '' : `skewX(${lean.toFixed(2)}deg)`; });
    if (!still) leanFrame = requestAnimationFrame(leanLoop);
  }
  const wake = () => { if (!leanFrame) leanFrame = requestAnimationFrame(leanLoop); };

  // page scroll moves the strip: starts as the cards come up, done while they are still in full view
  let drag = null, dragged = false, followFrame = 0;
  function followPage() {
    followFrame = 0;
    if (!active) return;
    const s = section.getBoundingClientRect(), H = innerHeight;
    if (s.bottom < 0 || s.top > H) { if (!drag) follow = !calm.matches; return; }   // off screen: hand back to the page
    if (!follow) return;
    const t = track.getBoundingClientRect();
    const p = clamp((H - t.top) / (H * 0.3 + t.height / 2), 0, 1);    // 0 as the cards appear, 1 when their middle is 70% down the screen
    track.scrollLeft = p * p * (3 - 2 * p) * end();
  }
  addEventListener('scroll', () => { if (!followFrame) followFrame = requestAnimationFrame(followPage); }, { passive: true });

  function go(direction) {
    follow = false;
    const x = track.scrollLeft, list = stops();
    const to = direction > 0 ? list.find((p) => p > x + 2) : [...list].reverse().find((p) => p < x - 2);
    if (to !== undefined) glide(to);
  }
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', () => { wake(); arrows(); }, { passive: true });
  track.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { follow = false; cancelAnimationFrame(glideFrame); } }, { passive: true });
  track.addEventListener('touchstart', () => { follow = false; cancelAnimationFrame(glideFrame); }, { passive: true });

  // mouse drag with a fling (touch screens scroll the strip natively)
  track.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (!active || e.pointerType === 'touch' || e.button !== 0) return;
    cancelAnimationFrame(glideFrame);
    drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft, trail: [[performance.now(), e.clientX]] };
    dragged = false;
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 6) {
      dragged = true; follow = false;
      track.setPointerCapture(e.pointerId);
      track.style.cursor = 'grabbing';
      document.documentElement.style.userSelect = 'none';
    }
    if (!dragged) return;
    track.scrollLeft = drag.left - dx;
    drag.trail.push([performance.now(), e.clientX]);
    if (drag.trail.length > 6) drag.trail.shift();
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    track.style.cursor = active ? 'grab' : '';
    document.documentElement.style.userSelect = '';
    if (!dragged) return;
    const [t0, x0] = d.trail[0], [t1, x1] = d.trail[d.trail.length - 1];
    const speed = t1 - t0 > 0 && performance.now() - t1 < 90 ? (x1 - x0) / (t1 - t0) : 0;   // px per ms
    glide(nearest(track.scrollLeft - speed * 320), 620);
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  track.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);   // a drag is not a click
  track.addEventListener('dragstart', (e) => e.preventDefault());

  function layout() {
    track.style.paddingRight = track.style.overflowX = track.style.overflowY = track.style.cursor = '';
    active = slides() && track.scrollWidth > track.clientWidth + 2;  // very wide screens fit all four
    if (active) {
      track.style.paddingRight = `${Math.max(24, parseFloat(getComputedStyle(track).paddingLeft) || 0)}px`;   // room after the last card
      track.style.overflowX = 'auto';
      track.style.overflowY = 'hidden';
      track.style.cursor = 'grab';
      followPage();
    } else track.scrollLeft = 0;
    arrows();
  }
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(layout, 150); });
  layout();
  addEventListener('load', layout);
})();
