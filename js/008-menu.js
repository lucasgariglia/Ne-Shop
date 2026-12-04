// Slide-in menu, opened by both two-line buttons (dark bar on tablet and mobile, top navigation on larger screens).
// The menu itself is ordinary content in the editor ("Menu (slide-in)", below the footer): edit it there.
// A link to "#something" (or "index.html#something" on that page) scrolls to the section with that id; from another page
// "index.html#something" goes there. Plain "#" links have no page yet and do nothing.
(() => {
  const menu = document.querySelector('.hf-nm');
  const panel = menu && menu.querySelector('.hf-nm-panel');
  const shut = menu && menu.querySelector('.hf-nm-close');
  const scrim = menu && menu.querySelector('.hf-nm-scrim');
  const shell = document.querySelector('.hf-shell');
  const burgers = [...document.querySelectorAll('.hf-burger')];
  if (!panel || !shut || !burgers.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  menu.id = 'site-menu';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Menu');
  if (calm.matches) [menu, panel, scrim].forEach((el) => { if (el) el.style.transition = 'none'; });
  // Turning into a hidden overlay must not play the closing animation on page load: no transitions for two frames.
  const armQuietly = (el, cls) => {
    const all = [el, ...el.querySelectorAll('*')];
    const before = all.map((n) => n.style.transition);
    all.forEach((n) => { n.style.transition = 'none'; });
    el.classList.add(cls);
    void el.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((n, i) => { n.style.transition = before[i]; })));
  };
  armQuietly(menu, 'hf-nm-armed');                                   // from here on it is a hidden overlay

  let opener = null;
  const isOpen = () => menu.classList.contains('hf-nm-open');
  function open(from) {
    opener = from;
    panel.scrollTop = 0;
    menu.classList.add('hf-nm-open');
    burgers.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    if (shell) shell.inert = true;                                   // keyboard and screen readers stay in the menu
    document.documentElement.style.overflow = 'hidden';
    shut.focus({ preventScroll: true });
  }
  function close(giveFocusBack = true) {
    if (!isOpen()) return;
    menu.classList.remove('hf-nm-open');
    burgers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (shell) shell.inert = false;
    document.documentElement.style.overflow = '';
    if (giveFocusBack && opener) opener.focus({ preventScroll: true });
  }

  burgers.forEach((b) => {
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.setAttribute('aria-label', 'Menu');
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-controls', menu.id);
    b.setAttribute('aria-expanded', 'false');
    b.style.cursor = 'pointer';
    b.addEventListener('click', () => open(b));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(b); } });
  });
  shut.addEventListener('click', () => close());
  if (scrim) scrim.addEventListener('click', () => close());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  menu.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || !link.getAttribute('href').includes('#')) return;
    const url = new URL(link.getAttribute('href'), location.href);
    if (url.origin !== location.origin || url.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '')) { close(false); return; }
    e.preventDefault();
    const id = url.hash.slice(1);
    const section = id && document.getElementById(id);
    if (!section) return;
    close(false);
    section.setAttribute('tabindex', '-1');
    section.style.outline = 'none';
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  });
})();
