// "Make your own": the Knit, Cage and Sole buttons swap that layer of the shoe and update the receipt.
// Each button is recognised by its colour dot (class hf-mk-sw-<name>), so its wording can be edited freely.
// To add a colour: upload the layer image, add a button with a new hf-mk-sw-<name> dot, and add a line below.
(() => {
  const U = 'assets/';
  const IMAGES = {
    upper: { saffron: 'GVyDvoUdNVWACeVieUz5O-upper-saffron', ink: 'uklTwP8Fo4gNtZE0_LODs-upper-ink', bone: 'XEvctri1wE1xB0YBM801j-upper-bone', teal: 'hzPP2VHcf3lFgauqcnE6b-upper-teal' },
    cage: { terrazzo: '4kpz8DhdTJmTRz2ALMZ7S-cage-terrazzo', charcoal: '2XXGKHzg6DUpIB2YvLHpx-cage-charcoal', cream: 'Mbh8DXb6rHq_bwjCEpVXV-cage-cream' },
    sole: { white: 'ElNuMTTw91W5Ki4zhhaeu-sole-white', black: 'Z1On1PWH1JvHwY2zXRguf-sole-black', gum: 'GAbpzS-DPdB9fXgzY8s_5-sole-gum' },
  };
  const url = (part, name) => `${U}${IMAGES[part][name]}-w1584.webp`;
  const section = document.querySelector('.hf-mk');
  const stage = section && section.querySelector('.hf-mk-stage');
  if (!stage) return;

  const loads = new Map();
  const load = (src) => {
    if (!loads.has(src)) {
      const im = new Image(); im.src = src;
      loads.set(src, im.decode().then(() => true).catch(() => { loads.delete(src); return false; }));
    }
    return loads.get(src);
  };

  const chosen = {}, wanted = {};
  const describe = () => stage.setAttribute('aria-label', `Your Stride 01: ${chosen.upper} knit, ${chosen.cage} cage, ${chosen.sole} sole`);
  const receipt = (label, value) => {
    const row = [...section.querySelectorAll('.hf-mk-line-item')].find((r) => r.querySelector('.hf-mk-key')?.textContent.trim() === label);
    const cell = row && row.querySelector('.hf-mk-val');
    if (cell) cell.textContent = value;
  };

  // the three button rows, in page order: Knit, Cage, Sole
  [...section.querySelectorAll('.hf-mk-chips')].forEach((group, g) => {
    const part = ['upper', 'cage', 'sole'][g], title = ['Knit', 'Cage', 'Sole'][g];
    const layer = part && stage.querySelector(`.hf-mk-${part}`);
    if (!layer) return;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    const chips = [...group.querySelectorAll('.hf-mk-chip')].map((chip) => {
      const name = Object.keys(IMAGES[part]).find((n) => chip.querySelector(`.hf-mk-sw-${n}`));
      return name ? { chip, name } : null;
    }).filter(Boolean);
    const mark = (name) => chips.forEach((c) => {
      c.chip.classList.toggle('hf-mk-chip-on', c.name === name);
      c.chip.setAttribute('aria-pressed', String(c.name === name));
    });
    const first = chips.find((c) => c.chip.classList.contains('hf-mk-chip-on')) || chips[0];
    if (!first) return;
    chosen[part] = wanted[part] = first.name;
    mark(first.name);

    chips.forEach(({ chip, name }) => {
      chip.style.cursor = 'pointer';
      chip.addEventListener('click', () => {
        if (wanted[part] === name) return;
        wanted[part] = name;
        mark(name);                                                  // the button answers at once
        receipt(title, chip.textContent.trim());
        load(url(part, name)).then((ok) => {
          if (!ok || wanted[part] !== name) return;                  // a later click wins
          chosen[part] = name;
          layer.style.backgroundImage = `url("${url(part, name)}")`;
          describe();
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
            layer.animate([{ opacity: 0.35, translate: '0 -10px' }, { opacity: 1, translate: '0 0' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
        });
      });
    });
  });

  // fetch the other colours once the section is close, so a click swaps straight away
  const warm = () => Object.keys(IMAGES).forEach((p) => Object.keys(IMAGES[p]).forEach((n) => load(url(p, n))));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { warm(); io.disconnect(); } }, { rootMargin: '100% 0px' });
    io.observe(section);
  } else warm();
})();
