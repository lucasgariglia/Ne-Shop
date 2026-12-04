// FAQ: answers slide open and shut, and opening one closes the one that was open.
// The plus turns into a cross as it opens (the [open] style in the editor) and back again as it closes.
// Without the script the questions still open and close, just without the motion.
(() => {
  const items = [...document.querySelectorAll('.hf-fq-item')];
  if (!items.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const MS = 380, EASE = 'cubic-bezier(.2,.7,.2,1)';
  if (calm.matches) document.querySelectorAll('.hf-fq-toggle').forEach((t) => { t.style.transition = 'none'; });
  const running = new Map();
  const shutting = (d) => d.classList.contains('hf-fq-shutting');
  const closedHeight = (d) => d.querySelector('summary').offsetHeight + (d.offsetHeight - d.clientHeight);

  function stop(d) { const a = running.get(d); if (a) { running.delete(d); a.cancel(); } }
  function slide(d, from, to, done) {
    stop(d);
    if (calm.matches || from === to) { done(); return; }
    d.style.overflow = 'hidden';
    const a = d.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: MS, easing: EASE });
    running.set(d, a);
    a.onfinish = () => { running.delete(d); d.style.overflow = ''; done(); };
    a.oncancel = () => { d.style.overflow = ''; };
  }
  function open(d) {
    if (d.open && !shutting(d)) return;
    const from = d.offsetHeight;                                     // closed, or part way through closing
    stop(d);
    d.classList.remove('hf-fq-shutting');
    d.open = true;
    const to = d.offsetHeight;
    const answer = d.querySelector('.hf-fq-a');
    if (answer && !calm.matches) answer.animate([{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }], { duration: MS, easing: EASE });
    slide(d, from, to, () => {});
    items.forEach((o) => { if (o !== d) close(o); });
  }
  function close(d) {
    if (!d.open || shutting(d)) return;
    const from = d.offsetHeight;
    d.classList.add('hf-fq-shutting');                               // the cross turns back into a plus now
    slide(d, from, closedHeight(d), () => { d.open = false; d.classList.remove('hf-fq-shutting'); });
  }

  items.forEach((d) => {
    d.querySelector('summary')?.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open && !shutting(d)) close(d); else open(d);
    });
    // opened some other way (a link to #delivery, or the browser's find in page): still only one open
    d.addEventListener('toggle', () => { if (d.open && !shutting(d)) items.forEach((o) => { if (o !== d) close(o); }); });
  });
})();
