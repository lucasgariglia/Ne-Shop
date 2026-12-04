// Shoe size and "Add to bag", in both places: the stepper near the top and the receipt in "Make your own".
// Sizes are UK 3 to 13 in half sizes. Each "Add to bag" hands the pair to the bag drawer (cart.js).
(() => {
  const MIN = 3, MAX = 13, STEP = 0.5;
  const read = (el) => parseFloat((el?.textContent || '').replace(/[^\d.]/g, '')) || 8;
  const money = (el, fallback) => parseFloat((el?.textContent || '').replace(/[^\d.]/g, '')) || fallback;

  const live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(live);
  let count = 0;
  function add(item, button) {
    if (button.dataset.added) return;                                // ignore double clicks
    const handed = !document.dispatchEvent(new CustomEvent('ne:bag-add', { detail: item, cancelable: true }));
    if (!handed) {                                                   // no bag drawer on this page: just say so
      count += 1;
      const message = count === 1 ? `${item.title}, UK ${item.size}, is in your bag` : `${count} pairs in your bag`;
      document.querySelectorAll('.hf-bagtext').forEach((el) => { el.textContent = message; });
      live.textContent = message;
    }
    const label = button.textContent;
    button.dataset.added = '1';
    button.textContent = 'Added to bag';
    setTimeout(() => { button.textContent = label; delete button.dataset.added; }, 2200);
  }

  // top of the page: − size +
  document.querySelectorAll('.hf-stepper').forEach((stepper) => {
    const number = stepper.querySelector('.hf-sizeno');
    const [down, up] = stepper.querySelectorAll('.hf-stepbtn');
    if (!number || !down || !up) return;
    number.parentElement.style.whiteSpace = 'nowrap';
    let size = read(number);
    const render = () => {
      number.textContent = String(size);
      [[down, size <= MIN], [up, size >= MAX]].forEach(([b, off]) => {
        b.setAttribute('aria-disabled', String(off));
        b.style.opacity = off ? '0.3' : '';
        b.style.cursor = off ? 'default' : 'pointer';
      });
    };
    [[down, -STEP, 'Smaller size'], [up, STEP, 'Larger size']].forEach(([b, by, name]) => {
      b.setAttribute('role', 'button');
      b.setAttribute('tabindex', '0');
      b.setAttribute('aria-label', name);
      b.style.userSelect = 'none';
      const go = () => {
        size = Math.min(MAX, Math.max(MIN, size + by));
        render();
        live.textContent = `Size UK ${size}`;
      };
      b.addEventListener('click', go);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    render();
    const button = stepper.parentElement.querySelector('.hf-add');
    if (button) {
      button.style.cursor = 'pointer';
      button.addEventListener('click', () => {
        const colour = document.querySelector('.hf-colourname')?.textContent.trim() || 'Saffron';
        const shoe = document.querySelector('.hf-shoe');
        add({
          key: `stride-01-${colour.toLowerCase()}`, title: `Stride 01 ${colour}`, name: 'Stride 01', price: money(document.querySelector('.hf-price'), 130),
          desc: `Daily runs, in ${colour}`, badge: 'Edition of 500', code: `NE-S01-${colour.slice(0, 2).toUpperCase()}`, spec: '245 g, 8 mm drop',
          size, image: shoe ? shoe.currentSrc || shoe.src : '',
        }, button);
      });
    }
  });

  // receipt: the size pill opens the device's own size list (an invisible <select> laid over the pill)
  const make = document.querySelector('.hf-mk');
  const pill = make && make.querySelector('.hf-mk-size');
  const text = pill && pill.querySelector('span');
  if (pill && text) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Shoe size');
    for (let s = MIN; s <= MAX; s += STEP) select.add(new Option(`UK ${s}`, String(s)));
    select.value = String(read(text));
    text.style.whiteSpace = 'nowrap';                                // half sizes (UK 10.5) stay on one line
    select.style.cssText = 'position:absolute;margin:0;padding:0;border:0;opacity:0;cursor:pointer;font-size:16px;z-index:1';
    pill.parentElement.style.position = 'relative';
    pill.parentElement.appendChild(select);
    pill.setAttribute('tabindex', '-1');
    pill.setAttribute('aria-hidden', 'true');
    const place = () => Object.assign(select.style, { left: `${pill.offsetLeft}px`, top: `${pill.offsetTop}px`, width: `${pill.offsetWidth}px`, height: `${pill.offsetHeight}px` });
    place();
    new ResizeObserver(place).observe(pill.parentElement);
    addEventListener('resize', place);
    const arrow = pill.querySelector('svg');
    if (arrow) arrow.style.flexShrink = '0';
    const fit = () => { const long = text.textContent.trim().length > 5; pill.style.width = long ? 'auto' : ''; pill.style.columnGap = long ? '8px' : ''; };   // the pill grows, the arrow stays
    select.addEventListener('change', () => { text.textContent = `UK ${select.value}`; fit(); place(); });
    fit();
    select.addEventListener('focus', () => { if (select.matches(':focus-visible')) { pill.style.outline = '2px solid #23262b'; pill.style.outlineOffset = '3px'; } });
    select.addEventListener('blur', () => { pill.style.outline = ''; pill.style.outlineOffset = ''; });
  }
  const button = make && make.querySelector('.hf-mk-add');
  if (button) {
    button.style.cursor = 'pointer';
    button.addEventListener('click', () => {
      const [knit, cage, sole] = [...make.querySelectorAll('.hf-mk-val')].slice(0, 3).map((v) => v.textContent.trim());
      // the shoe as built: the stage's layers from the bottom up, drawn into one picture by the bag
      const layers = [...make.querySelectorAll('.hf-mk-stage .hf-mk-layer')]
        .sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0))
        .map((l) => (getComputedStyle(l).backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1]).filter(Boolean);
      add({
        key: `stride-01-mto-${knit}-${cage}-${sole}`.toLowerCase(), title: `Your Stride 01 (${knit.toLowerCase()}, ${cage.toLowerCase()}, ${sole.toLowerCase()})`,
        name: 'Your Stride 01', price: money(make.querySelector('.hf-mk-total'), 150),
        desc: `${knit} knit, ${cage} cage, ${sole} sole`, badge: 'Made to order', code: 'NE-S01-MTO', spec: 'Arrives in about 3 weeks',
        size: read(text), layers,
      }, button);
    });
  }
})();
