// Lookbook hotspot: the dot on the photo opens the "Hotspot card" (edit its text and picture in the editor).
// The card is placed beside the dot, on whichever side has room. "Choose a size" picks Saffron, the colour in the
// photo, and takes the visitor up to the size picker. Esc, a click elsewhere or the dot again closes it.
(() => {
  const section = document.querySelector('.hf-lb');
  const photo = section && section.querySelector('.hf-lb-photo');
  const spot = photo && photo.querySelector('.hf-lb-spot');
  const card = photo && photo.querySelector('.hf-lb-pop');
  if (!spot || !card) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  card.id = 'lookbook-card';
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', 'The shoe in this photo');
  spot.setAttribute('aria-controls', card.id);
  spot.setAttribute('aria-expanded', 'false');
  spot.setAttribute('aria-label', 'About the shoes in this photo');
  spot.style.cursor = 'pointer';
  // Turning into a hidden overlay must not play the closing animation on page load: no transitions for two frames.
  const armQuietly = (el, cls) => {
    const all = [el, ...el.querySelectorAll('*')];
    const before = all.map((n) => n.style.transition);
    all.forEach((n) => { n.style.transition = 'none'; });
    el.classList.add(cls);
    void el.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((n, i) => { n.style.transition = before[i]; })));
  };
  armQuietly(section, 'hf-lb-armed');

  // one design pixel at the current screen size (larger than 1px on big screens, where the page scales up)
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:calc(100 * var(--u, 1px));height:0';
  photo.appendChild(probe);
  const unit = () => probe.offsetWidth / 100 || 1;

  function place() {
    const gap = 14 * unit(), edge = 12 * unit();
    const p = photo.getBoundingClientRect(), s = spot.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const roomRight = p.right - s.right - gap - edge;
    let x = roomRight >= w ? s.right - p.left + gap : s.left - p.left - gap - w;      // right of the dot if it fits
    x = Math.max(edge, Math.min(p.width - w - edge, x));
    let y = s.top - p.top + s.height / 2 - h / 2;                                      // centred on the dot
    y = Math.max(edge, Math.min(p.height - h - edge, y));
    card.style.left = `${Math.round(x)}px`;
    card.style.top = `${Math.round(y)}px`;
    card.style.transformOrigin = `${x > s.left - p.left ? 0 : 100}% 50%`;
  }
  const isOpen = () => card.classList.contains('hf-lb-pop-open');
  function set(open) {
    if (open === isOpen()) return;
    if (open) place();
    card.classList.toggle('hf-lb-pop-open', open);
    spot.setAttribute('aria-expanded', String(open));
    pulse(!open);
  }
  spot.addEventListener('click', (e) => { e.stopPropagation(); set(!isOpen()); });
  document.addEventListener('click', (e) => { if (isOpen() && !card.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { set(false); spot.focus(); } });
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (isOpen()) place(); }, 120); });

  // "Choose a size": Saffron, then up to the size picker at the top of the page
  const buy = card.querySelector('.hf-lb-buy');
  if (buy) buy.addEventListener('click', (e) => {
    const href = buy.getAttribute('href') || '';
    if (href && !href.startsWith('#')) { set(false); return; }
    e.preventDefault();
    set(false);
    const saffron = document.querySelector('.hf-swatches .hf-swatch');
    if (saffron && saffron.getAttribute('aria-checked') !== 'true') saffron.click();
    const picker = document.querySelector('.hf-buy') || document.querySelector('.hf-hero');
    if (!picker) return;
    const bar = document.querySelector('.hf-topbar');
    const barH = bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
    const y = picker.getBoundingClientRect().top + scrollY - innerHeight + picker.offsetHeight + 40;
    scrollTo({ top: Math.max(0, Math.min(y, picker.getBoundingClientRect().top + scrollY - barH - 16)), behavior: calm.matches ? 'auto' : 'smooth' });
    const plus = document.querySelectorAll('.hf-stepbtn')[1];
    if (plus) setTimeout(() => plus.focus({ preventScroll: true }), calm.matches ? 0 : 700);
  });

  // a soft pulse so the dot reads as something to press; stops while the card is open or the photo is off screen
  let ring = null, inView = false;
  const base = getComputedStyle(spot).boxShadow;
  const shadow = (extra) => (base && base !== 'none' ? `${base}, ${extra}` : extra);
  function pulse(on) {
    if (calm.matches) return;
    if (on && inView && !isOpen()) {
      if (!ring) ring = spot.animate([{ boxShadow: shadow('0 0 0 0 rgba(255, 255, 255, 0.55)') }, { boxShadow: shadow('0 0 0 16px rgba(255, 255, 255, 0)') }],
        { duration: 1800, iterations: Infinity, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else if (ring) { ring.cancel(); ring = null; }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => { inView = e[0].isIntersecting; pulse(inView); }).observe(spot);
  }
})();
