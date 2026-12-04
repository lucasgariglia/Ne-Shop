// Product page interactions (/product):
// - Colour chips (Saffron / Ink / Bone / Teal) + ?colour= URL pre-selection
// - 5-thumbnail gallery (cut-out shoe with floor shadow on thumb 1; full-bleed photos on thumbs 2-5)
// - UK size grid (4.5 and 12.5 stay sold out)
// - Main "Add to bag" and "Goes with it" extras "Add" -> ne:bag-add event (handled by cart.js)
(() => {
  const hero = document.querySelector('.hf-pd-hero');
  if (!hero) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const money = (el, fallback) => parseFloat((el?.textContent || '').replace(/[^\d.]/g, '')) || fallback;

  const live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(live);

  // ---- colourways (matches Home's colourway.js uploads) ---------------------------------------------
  const COLOURS = [
    { id: 'saffron', name: 'Saffron', code: 'NE-S01-SA', file: null, width: 0 },
    { id: 'ink',     name: 'Ink',     code: 'NE-S01-IN', file: 'ejev20PwzAAorSjMIBHw1-p02', width: 1291 },
    { id: 'bone',    name: 'Bone',    code: 'NE-S01-BO', file: 'InFmmG_DHtxSYKFs976Dn-p03', width: 1293 },
    { id: 'teal',    name: 'Teal',    code: 'NE-S01-TE', file: 'ICIOqSLSZKPHU3oatM2DF-p04', width: 1291 },
  ];

  const shoe = $('.hf-pd-shoe', hero);
  const shadow = $('.hf-pd-shadow', hero);
  const thumbs = $$('.hf-pd-thumb', hero);
  const thumbImgs = thumbs.map((b) => $('img', b));
  const colourBtns = $$('.hf-pd-colour', hero);
  const colourNameEl = $('.hf-pd-colourname', hero);
  const skuCodeEl = $('.hf-pd-skucode', hero);
  const sizeBtns = $$('.hf-pd-size', hero);
  const sizeNameEl = $('.hf-pd-sizename', hero);
  const addBtn = $('.hf-pd-add', hero);
  const addTextEl = $('.hf-pd-addtext', hero);
  const priceEl = $('.hf-pd-price', hero);

  const originalShoe = shoe ? {
    src: shoe.getAttribute('src') || '',
    srcset: shoe.getAttribute('srcset') || '',
    alt: shoe.getAttribute('alt') || 'Stride 01 in Saffron',
  } : { src: '', srcset: '', alt: 'Stride 01 in Saffron' };

  const colourPhoto = (idx) => {
    const c = COLOURS[idx] || COLOURS[0];
    if (!c.file) return { src: originalShoe.src, srcset: originalShoe.srcset, alt: `Stride 01 in ${c.name}` };
    return {
      src: `assets/${c.file}-w1024.webp`,
      srcset: [320, 640, 1024, c.width].map((w) => `assets/${c.file}-w${w}.webp ${w}w`).join(', '),
      alt: `Stride 01 in ${c.name}`,
    };
  };

  // Capture each thumbnail's base image (thumb 0 tracks the active colourway).
  const galleryPhotos = thumbs.map((b, i) => {
    const im = thumbImgs[i];
    return {
      src: im ? im.getAttribute('src') || '' : '',
      srcset: im ? im.getAttribute('srcset') || '' : '',
      alt: b.getAttribute('aria-label') || `Stride 01 view ${i + 1}`,
      fit: i === 0,
    };
  });

  const preload = (p) => {
    if (!p || !p.src) return Promise.resolve();
    const im = new Image();
    if (p.srcset) im.srcset = p.srcset;
    im.src = p.src;
    return im.decode().catch(() => null);
  };

  let colourIdx = 0;
  let thumbIdx = 0;
  let swapSeq = 0;

  function applyStageImage(photo, fit, animate) {
    if (!shoe || !photo || !photo.src) return;
    const seq = ++swapSeq;
    const swap = () => {
      if (seq !== swapSeq) return;
      if (photo.srcset) shoe.setAttribute('srcset', photo.srcset);
      else shoe.removeAttribute('srcset');
      shoe.setAttribute('src', photo.src);
      shoe.setAttribute('alt', photo.alt);
      if (fit) {
        shoe.style.left = '';
        shoe.style.top = '';
        shoe.style.width = '';
        shoe.style.height = '';
        shoe.style.objectFit = '';
        shoe.style.borderRadius = '';
        if (shadow) { shadow.style.opacity = ''; shadow.style.visibility = ''; }
      } else {
        shoe.style.left = '0';
        shoe.style.top = '0';
        shoe.style.width = '100%';
        shoe.style.height = '100%';
        shoe.style.objectFit = 'cover';
        shoe.style.borderRadius = 'calc(16 * var(--u, 1px))';
        if (shadow) { shadow.style.opacity = '0'; shadow.style.visibility = 'hidden'; }
      }
      if (animate && !calm.matches) {
        shoe.animate([{ opacity: 0.72 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      }
    };
    preload(photo).then(swap);
  }

  function renderThumbs() {
    thumbs.forEach((b, i) => {
      const on = i === thumbIdx;
      b.classList.toggle('hf-pd-thumb-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  function selectThumb(i, animate = true) {
    if (i < 0 || i >= thumbs.length) return;
    thumbIdx = i;
    renderThumbs();
    const photo = i === 0 ? colourPhoto(colourIdx) : galleryPhotos[i];
    applyStageImage(photo, i === 0, animate);
  }

  function selectColour(idx, animate = true) {
    if (idx < 0 || idx >= COLOURS.length) return;
    colourIdx = idx;
    const c = COLOURS[idx];
    const photo = colourPhoto(idx);

    colourBtns.forEach((b, i) => {
      const on = i === idx;
      b.classList.toggle('hf-pd-colour-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (colourNameEl) colourNameEl.textContent = c.name;
    if (skuCodeEl) skuCodeEl.textContent = c.code;

    // Update thumbnail 1 to match the selected colourway and show it on the stage.
    const t0 = thumbImgs[0];
    if (t0) {
      if (photo.srcset) t0.setAttribute('srcset', photo.srcset);
      else t0.removeAttribute('srcset');
      t0.setAttribute('src', photo.src);
    }
    thumbIdx = 0;
    renderThumbs();
    applyStageImage(photo, true, animate);
  }

  thumbs.forEach((b, i) => {
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => selectThumb(i, true));
  });

  colourBtns.forEach((b, i) => {
    b.addEventListener('click', () => {
      selectColour(i, true);
      live.textContent = `Colour ${COLOURS[i].name}`;
    });
  });

  // Preload colourway shoes on first hover over the colour chips
  const coloursWrap = $('.hf-pd-colours', hero);
  if (coloursWrap) {
    coloursWrap.addEventListener('pointerenter', () => {
      [1, 2, 3].forEach((i) => preload(colourPhoto(i)));
    }, { once: true });
  }

  // ---- UK size grid ---------------------------------------------------------------------------------
  let selectedSize = parseFloat((sizeNameEl?.textContent || '').replace(/[^\d.]/g, '')) || 8;
  sizeBtns.forEach((b) => {
    const val = b.textContent.trim();
    const off = b.classList.contains('hf-pd-size-off') || b.getAttribute('aria-disabled') === 'true';
    if (off) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('aria-label', `UK ${val}, sold out`);
    } else {
      b.setAttribute('aria-label', `UK ${val}`);
    }
    b.addEventListener('click', () => {
      if (off) {
        live.textContent = `UK ${val} is sold out`;
        return;
      }
      selectedSize = parseFloat(val);
      sizeBtns.forEach((other) => {
        if (other.classList.contains('hf-pd-size-off') || other.getAttribute('aria-disabled') === 'true') return;
        const on = other === b;
        other.classList.toggle('hf-pd-size-on', on);
        other.setAttribute('aria-pressed', String(on));
      });
      if (sizeNameEl) sizeNameEl.textContent = val;
      live.textContent = `Size UK ${val}`;
    });
  });

  // ---- Add to bag (main product) --------------------------------------------------------------------
  function dispatchAdd(item, button, labelEl, doneText) {
    if (button.dataset.added) return;
    document.dispatchEvent(new CustomEvent('ne:bag-add', { detail: item, cancelable: true }));
    const target = labelEl || button;
    const prev = target.textContent;
    button.dataset.added = '1';
    target.textContent = doneText;
    setTimeout(() => {
      target.textContent = prev;
      delete button.dataset.added;
    }, 2200);
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const c = COLOURS[colourIdx] || COLOURS[0];
      const photo = colourPhoto(colourIdx);
      const price = money(priceEl, 130);
      dispatchAdd({
        key: `stride-01-${c.id}`,
        title: `Stride 01 ${c.name}`,
        name: 'Stride 01',
        price,
        desc: `Daily runs, in ${c.name}`,
        badge: 'Edition of 500',
        code: c.code,
        spec: '245 g, 8 mm drop',
        size: selectedSize,
        image: photo.src,
      }, addBtn, addTextEl, 'Added to bag');
    });
  }

  // ---- "Goes with it" extras ------------------------------------------------------------------------
  $$('.hf-pd-extra').forEach((card, idx) => {
    const btn = $('.hf-pd-extraadd', card);
    if (!btn) return;
    const labelSpan = $('span', btn);
    btn.addEventListener('click', () => {
      const name = $('.hf-pd-extraname', card)?.textContent.trim() || `Extra ${idx + 1}`;
      const desc = $('.hf-pd-muted', card)?.textContent.trim() || '';
      const price = money($('.hf-pd-extracost', card), 18);
      const img = $('.hf-pd-extraimg', card);
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      dispatchAdd({
        key: `extra-${slug}`,
        title: name,
        name,
        price,
        desc,
        badge: 'Accessory',
        code: `NE-ACC-0${idx + 1}`,
        spec: 'One size',
        size: null,
        image: img ? img.currentSrc || img.getAttribute('src') || '' : '',
      }, btn, labelSpan, 'Added');
    });
  });

  // ---- URL ?colour= pre-selection -------------------------------------------------------------------
  const param = new URLSearchParams(location.search).get('colour')?.trim().toLowerCase();
  const initialIdx = param ? COLOURS.findIndex((c) => c.id === param) : -1;
  if (initialIdx > 0) selectColour(initialIdx, false);
})();
