// Reviews carousel: the arrows (or a swipe) step through three reviews and wrap round.
// Review 1 is whatever the editor shows, so edits there still count. Reviews 2 and 3 live in MORE below.
// These are placeholder voices from content-draft.md: replace them with real reviews before going live.
(() => {
  const MORE = [
    { stars: 5, quote: 'I bought the Ink because I commute in them. Three months in, the cage still looks new and the gum sole has barely worn.', who: 'Commuter, Leeds', colour: 'Ink', shoe: 'ZQlhU2KnxlXQEuUDTY5AO-p02', webp: 'ejev20PwzAAorSjMIBHw1-p02' },
    { stars: 4, quote: "The quietest shoe on the track. I'd go half a size up, though: the knit is snug for the first week.", who: 'Club coach, Bristol', colour: 'Bone', shoe: 'W191pJOL21gAtrOJVXIAC-p03', webp: 'InFmmG_DHtxSYKFs976Dn-p03' },
  ];
  const section = document.querySelector('.hf-rv');
  if (!section) return;
  const $ = (s) => section.querySelector(s);
  const stars = $('.hf-rv-stars'), quote = $('.hf-rv-quote'), who = $('.hf-rv-who'), bought = $('.hf-rv-bought');
  const shoe = $('.hf-rv-shoe'), count = $('.hf-rv-count'), copy = $('.hf-rv-copy');
  const [prev, next] = section.querySelectorAll('.hf-rv-arrow');
  if (!stars || !quote || !who || !prev || !next) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clean = (t) => t.trim().replace(/^[“"]|[”"]$/g, '');
  const variants = (file, webp) => ({
    src: `assets/${file}.png`,
    srcset: webp ? [320, 640, 1024].map((w) => `assets/${webp}-w${w}.webp ${w}w`).join(', ') : '',
  });

  const first = {
    stars: (stars.textContent.match(/★/g) || []).length || 5,
    quote: clean(quote.textContent), who: who.textContent.trim(),
    colour: (bought?.textContent.match(/in (\w+)\s*$/) || [])[1] || 'Saffron',
    shoe: null, src: shoe?.getAttribute('src'),
  };
  const list = [first, ...MORE].map((r) => ({ ...r, ...(r.shoe ? variants(r.shoe, r.webp) : { src: r.src, srcset: '' }) }));
  const prefix = (bought?.textContent.match(/^(.*?)in \w+\s*$/) || [])[1] || 'Bought Stride 01 ';

  // the shoe in the circle gets the same small webp copies the other photos use
  if (shoe) shoe.sizes = `${Math.max(200, shoe.clientWidth)}px`;

  const fill = (r) => {
    stars.textContent = '★'.repeat(r.stars);
    if (r.stars < 5) { const dim = document.createElement('span'); dim.textContent = '★'.repeat(5 - r.stars); dim.style.opacity = '0.22'; stars.appendChild(dim); }
    stars.setAttribute('aria-label', `${r.stars} out of 5 stars`);
    stars.setAttribute('role', 'img');
    quote.textContent = `“${r.quote}”`;
    who.textContent = r.who;
    if (bought) bought.textContent = `${prefix}in ${r.colour}`;
  };
  const setShoe = (r) => {
    if (!shoe) return;
    if (r.srcset) shoe.setAttribute('srcset', r.srcset); else shoe.removeAttribute('srcset');
    shoe.setAttribute('src', r.src);
    shoe.setAttribute('alt', `Stride 01 in ${r.colour}`);
  };

  // keep the section the same height whichever review shows: measure the tallest once per layout
  function steady() {
    if (!copy) return;
    copy.style.minHeight = '';
    let tallest = 0;
    list.forEach((r) => { fill(r); tallest = Math.max(tallest, copy.offsetHeight); });
    fill(list[current]);
    copy.style.minHeight = `${tallest}px`;
  }

  if (copy) copy.setAttribute('aria-live', 'polite');
  section.setAttribute('aria-roledescription', 'carousel');
  let current = 0, busy = false, wanted = 0;
  const warm = () => list.forEach((r) => { if (r.shoe) { const im = new Image(); im.sizes = shoe ? shoe.sizes : ''; if (r.srcset) im.srcset = r.srcset; im.src = r.src; } });

  async function show(i) {
    wanted = (i + list.length) % list.length;
    if (busy) return;
    busy = true;
    while (wanted !== current) {
      const n = wanted, r = list[n], move = !calm.matches;
      const parts = [copy, shoe].filter(Boolean);
      if (move) await Promise.all(parts.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.catch(() => null)));
      current = n;
      fill(r); setShoe(r);
      if (count) count.textContent = `${n + 1} of ${list.length}`;
      if (shoe) await shoe.decode().catch(() => null);
      parts.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      if (move) {
        if (copy) copy.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
        if (shoe) shoe.animate([{ opacity: 0, scale: '0.96' }, { opacity: 1, scale: '1' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    }
    busy = false;
  }

  [[prev, -1], [next, 1]].forEach(([b, step]) => {
    b.style.cursor = 'pointer';
    b.addEventListener('click', () => show(wanted + step));
    b.addEventListener('pointerenter', warm, { once: true });
    b.addEventListener('focus', warm, { once: true });
  });

  // swipe left or right across the review on touch screens
  let x0 = null, y0 = null;
  section.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; warm(); }, { passive: true });
  section.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(wanted + (dx < 0 ? 1 : -1));
  }, { passive: true });

  if (count) count.textContent = `1 of ${list.length}`;
  steady();
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(steady, 150); });
  if (document.fonts) document.fonts.ready.then(steady);
})();
