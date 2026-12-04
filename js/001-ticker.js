// Material facts strip: scrolls on the wide layouts (992 and up), pause button stops it.
// Tablet and mobile keep the wrapped list. Reduced motion: never scrolls.
(() => {
  const view = document.querySelector('.hf-mt-view');
  const row = view && view.querySelector('.hf-mt-items');
  const btn = document.querySelector('.hf-mt-pause');
  if (!row || !btn) return;
  const wide = matchMedia('(min-width: 992px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const PAUSE = '<svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>';
  const PLAY = '<svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>';
  const originals = [...row.children];
  let anim = null, paused = false;

  function stop() {
    if (anim) { anim.cancel(); anim = null; }
    row.querySelectorAll('[data-hf-clone]').forEach((el) => el.remove());
  }
  function start() {
    stop();
    if (!wide.matches || still.matches) return;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    // a dot between the last item and the first copy, then a full copy of the set
    const joint = row.querySelector('.hf-mt-dot').cloneNode(true);
    joint.setAttribute('data-hf-clone', ''); row.append(joint);
    originals.forEach((el) => { const c = el.cloneNode(true); c.setAttribute('data-hf-clone', ''); c.setAttribute('aria-hidden', 'true'); row.append(c); });
    const first = row.querySelector('[data-hf-clone]:not(.hf-mt-dot)') || joint;
    const distance = first.offsetLeft - originals[0].offsetLeft;
    const speed = parseFloat(getComputedStyle(originals[0]).fontSize) * 1.6; // px per second, follows the layout's type size
    anim = row.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-distance}px)` }], { duration: distance / speed * 1000, iterations: Infinity });
    if (paused) anim.pause();
  }
  btn.addEventListener('click', () => {
    paused = !paused;
    if (anim) paused ? anim.pause() : anim.play();
    btn.innerHTML = paused ? PLAY : PAUSE;
    btn.setAttribute('aria-label', paused ? 'Play the ticker' : 'Pause the ticker');
    btn.setAttribute('aria-pressed', String(paused));
  });
  btn.setAttribute('aria-pressed', 'false');
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(start, 200); });
  wide.addEventListener('change', start); still.addEventListener('change', start);
  document.fonts ? document.fonts.ready.then(start) : start();
})();
