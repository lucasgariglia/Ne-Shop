// In-page links, active navigation borders, scroll tracking, and preview link notices:
// - "#something" scrolls smoothly to the element with that id, clear of the pinned top bar.
// - A link to a question (#fit, #delivery, #returns, #care...) also opens its answer.
// - #buy brings up the size picker with the shoe still in view.
// - Shared headers and footers can write "index.html#make" or "shop.html#running": on that page it scrolls, from any other page it navigates there.
// - Keeps active borders (.hf-menulink-on, .hf-toplink-on, .hf-raillink-on) synced with the current page, filters, and scroll position.
// - Plain "#" preview links show a brief "Design preview — not connected yet." pill instead of doing nothing silently.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const barHeight = () => {
    const bar = document.querySelector('.hf-topbar');
    return bar && getComputedStyle(bar).position === 'sticky' && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0;
  };

  // Site-wide shop links across rail, top bar, footer, menu chips, and top nav
  const SHOP_CATS = {
    running: 'shop.html#running',
    trail: 'shop.html#trail',
    train: 'shop.html#train',
    walk: 'shop.html#walk',
    lifestyle: 'shop.html#lifestyle',
  };
  document.querySelectorAll('.hf-raillink, .hf-toplink, .hf-ft-link, .hf-nm-chip').forEach((a) => {
    const dest = SHOP_CATS[a.textContent.trim().toLowerCase()];
    if (dest) a.setAttribute('href', dest);
  });
  const NAV_LINKS = {
    NEW: 'shop.html?sort=newest#shop-all',
    STYLES: 'shop.html#running',
    TERRAIN: 'shop.html?use=trail#shop-all',
  };
  document.querySelectorAll('.hf-menulink').forEach((a) => {
    const dest = NAV_LINKS[a.textContent.trim().toUpperCase()];
    if (dest) a.setAttribute('href', dest);
  });

  // ---- Active nav borders & scroll tracking ----------------------------------------------------------
  const CAT_IDS = ['running', 'trail', 'train', 'walk', 'lifestyle'];
  const fileName = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const pageKind = fileName.includes('shop') ? 'shop'
    : fileName.includes('product') ? 'product'
    : fileName.includes('checkout') ? 'checkout'
    : fileName.includes('confirmation') ? 'confirmation'
    : 'index';

  const menuLinks = [...document.querySelectorAll('.hf-menulink')];
  const topLinks = [...document.querySelectorAll('.hf-toplink')];
  const railLinks = [...document.querySelectorAll('.hf-raillink')];

  let scrollCat = null;
  let scrollColour = false;
  let pauseSpyUntil = 0;

  function applyActive(links, activeKey, onClass, upper) {
    links.forEach((a) => {
      const label = a.textContent.trim();
      const key = upper ? label.toUpperCase() : label.toLowerCase();
      const on = Boolean(activeKey) && key === activeKey;
      a.classList.toggle(onClass, on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function syncNav() {
    const q = new URLSearchParams(location.search);
    const hash = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    const sort = (q.get('sort') || '').trim().toLowerCase();
    const uses = (q.get('use') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

    let activeMenu = null;
    let activeCat = null;

    if (pageKind === 'shop') {
      if (sort === 'newest') activeMenu = 'NEW';
      else if (uses.length === 1 && uses[0] === 'trail') activeMenu = 'TERRAIN';
      else if (!uses.length && (scrollCat === 'trail' || (!scrollCat && hash === 'trail'))) activeMenu = 'TERRAIN';
      else activeMenu = 'STYLES';

      if (uses.length === 1 && CAT_IDS.includes(uses[0])) activeCat = uses[0];
      else if (scrollCat && CAT_IDS.includes(scrollCat)) activeCat = scrollCat;
      else if (CAT_IDS.includes(hash)) activeCat = hash;
      else activeCat = 'running';
    } else if (pageKind === 'index') {
      activeMenu = (scrollColour || hash === 'colourways') ? 'COLOUR' : 'FEATURED';
      activeCat = 'running';
    } else if (pageKind === 'product') {
      activeMenu = 'FEATURED';
      activeCat = 'running';
    } else {
      activeMenu = null;
      activeCat = null;
    }

    applyActive(menuLinks, activeMenu, 'hf-menulink-on', true);
    applyActive(topLinks, activeCat, 'hf-toplink-on', false);
    applyActive(railLinks, activeCat, 'hf-raillink-on', false);
  }

  // Throttled scroll spy for Shop categories and Home #colourways
  let spyTicking = false;
  function updateScrollSpy() {
    spyTicking = false;
    if (performance.now() < pauseSpyUntil) return;
    const vh = innerHeight || 800;
    const probe = barHeight() + Math.round(vh * 0.32);

    if (pageKind === 'shop') {
      let found = null;
      for (const id of CAT_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe) found = id;
      }
      // If scrolled past the category sections into #shop-all, stop overriding URL filter
      const shopAll = document.getElementById('shop-all');
      if (shopAll && shopAll.getBoundingClientRect().top <= probe) found = null;
      if (found !== scrollCat) {
        scrollCat = found;
        syncNav();
      }
    } else if (pageKind === 'index') {
      const cw = document.getElementById('colourways');
      if (!cw) return;
      const r = cw.getBoundingClientRect();
      const inView = r.top <= vh * 0.45 && r.bottom >= vh * 0.25;
      if (inView !== scrollColour) {
        scrollColour = inView;
        syncNav();
      }
    }
  }

  if (pageKind === 'shop' || pageKind === 'index') {
    addEventListener('scroll', () => {
      if (!spyTicking) {
        spyTicking = true;
        requestAnimationFrame(updateScrollSpy);
      }
    }, { passive: true });
  }

  // ---- Preview notice pill for unconnected "#" links -------------------------------------------------
  let toastEl = null;
  let toastTimer = null;
  function showPreviewNote(message = 'Design preview — not connected yet.') {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'hf-pv-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('hf-pv-toast-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.classList.remove('hf-pv-toast-on');
    }, 3200);
  }
  document.addEventListener('ne:preview-note', (e) => {
    showPreviewNote(e.detail?.text || 'Design preview — not connected yet.');
  });

  // ---- Smooth in-page anchor navigation --------------------------------------------------------------
  function go(id, smooth = true) {
    const target = id && document.getElementById(id);
    if (!target) return false;
    const behavior = smooth && !calm.matches ? 'smooth' : 'auto';
    if (target.tagName === 'DETAILS') {
      // one answer at a time: shut the others first, at once, so the page does not move under the scroll
      target.parentElement.querySelectorAll('details[open]').forEach((o) => { if (o !== target) { o.classList.remove('hf-fq-shutting'); o.open = false; } });
      target.open = true;
    }
    const box = target.getBoundingClientRect();
    let y;
    if (id === 'buy') {                                              // the picker near the bottom, the shoe above it
      y = box.bottom + scrollY - innerHeight + 40;
      y = Math.min(y, box.top + scrollY - barHeight() - 16);
    } else {
      const gap = target.matches('.hf-main > section') ? 0 : 24;
      y = box.top + scrollY - barHeight() - gap;
    }
    scrollTo({ top: Math.max(0, y), behavior });
    const focusable = id === 'buy' ? document.querySelectorAll('.hf-stepbtn')[1] : target.tagName === 'DETAILS' ? target.querySelector('summary') : target;
    if (focusable) {
      if (!focusable.matches('a, button, summary, [tabindex]')) { focusable.setAttribute('tabindex', '-1'); focusable.style.outline = 'none'; }
      setTimeout(() => focusable.focus({ preventScroll: true }), behavior === 'smooth' ? 600 : 0);
    }
    return true;
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || !a.getAttribute('href').includes('#') || a.target === '_blank') return;
    const rawHref = a.getAttribute('href');
    if (rawHref === '#') {
      if (a.closest('.hf-co-recap')) return;                         // handled by 015-checkout.js jump links
      e.preventDefault();
      const label = a.textContent.trim();
      showPreviewNote(label ? `${label} — design preview, not connected yet.` : 'Design preview — not connected yet.');
      return;
    }
    const url = new URL(rawHref, location.href);
    if (url.origin !== location.origin || url.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '')) return;   // another page: just go there
    const id = decodeURIComponent(url.hash.slice(1));
    e.preventDefault();                                              // "#" alone: no jump to the top
    if (url.search !== location.search) {
      history.replaceState(null, '', url.pathname + url.search + (id ? `#${id}` : ''));
      document.dispatchEvent(new CustomEvent('ne:shop-url', { detail: { search: url.search } }));
    }
    if (id) {
      pauseSpyUntil = performance.now() + 750;
      const lower = id.toLowerCase();
      if (pageKind === 'shop' && CAT_IDS.includes(lower)) scrollCat = lower;
      if (pageKind === 'index') scrollColour = lower === 'colourways';
      if (go(id)) history.replaceState(null, '', url.pathname + url.search + `#${id}`);
    }
    syncNav();
  });

  document.addEventListener('ne:nav-sync', syncNav);
  addEventListener('hashchange', () => { scrollCat = null; syncNav(); });
  addEventListener('popstate', () => { scrollCat = null; syncNav(); });

  syncNav();
  if (location.hash.length > 1) {
    const id = decodeURIComponent(location.hash.slice(1));
    const land = () => {
      go(id, false);
      syncNav();
    };
    addEventListener('load', () => setTimeout(land, 50), { once: true });
  }
})();
