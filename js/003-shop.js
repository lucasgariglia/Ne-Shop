// Shop page interactions (/shop):
// - Shop all filters (Use, UK size, Price, Colour, Weight), facet counts, collapsible groups, Sort, URL sync
// - Tablet & mobile filter bottom sheet + empty state with "Clear all"
// - Card colour dots, UK size select pills (invisible native <select>), Add to bag -> ne:bag-add
// - Tempo 02 Ember sold out in UK 8 ("Notify me" inactive)
// - Compare checkboxes (up to 3 shoes), floating compare tray, and side-by-side compare modal
// - "The small things" extras Add -> ne:bag-add with size: null
// - Trail photo hotspot toggle
// - "Find your size" ruler slider (22-31 cm -> UK 3-13, EU = UK + 34, US = UK + 1) + "Use my size"
(() => {
  const shopAll = document.getElementById('shop-all');
  if (!shopAll) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const money = (el, fallback) => parseFloat((el?.textContent || '').replace(/[^\d.]/g, '')) || fallback;

  const live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(live);

  const TICK_SVG = '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:auto"><path d="M2 6.5l2.5 2.5L10 3.5"></path></svg>';

  // ---- Catalogue lookup (for card colour dot swaps, Compare, & Add to bag metadata) ------------------
  const CATALOG = {
    'Stride 01': {
      use: 'running', useLabel: 'Running', weight: 245, drop: 8, ground: 'Road', spec: '245 g, 8 mm drop',
      fit: 'Snug for the first week; between sizes, go half up.',
      colours: {
        Saffron: { sku: 'NE-S01-SA', price: 130, was: null, sub: 'Daily runs, in Saffron', badge: 'Edition of 500', img: 'assets/wlFidp3YaWn-PSj93KcKf-s01-saffron.png', href: 'product.html?colour=saffron' },
        Ink:     { sku: 'NE-S01-IN', price: 130, was: null, sub: 'Daily runs, in Ink',     badge: 'Edition of 500', img: 'assets/v8GV95aPHkLgyqnvp4TTq-s01-ink.png',     href: 'product.html?colour=ink' },
        Bone:    { sku: 'NE-S01-BO', price: 130, was: null, sub: 'Daily runs, in Bone',    badge: 'Edition of 500', img: 'assets/5higZ8wKuytNH7J64wY-6-s01-bone.png',    href: 'product.html?colour=bone' },
        Teal:    { sku: 'NE-S01-TE', price: 130, was: null, sub: 'Daily runs, in Teal',    badge: 'New',            img: 'assets/3BDXfDRa6LQ6PhZWOujo8-s01-teal.png',    href: 'product.html?colour=teal' },
      },
    },
    'Tempo 02': {
      use: 'running', useLabel: 'Running', weight: 198, drop: 6, ground: 'Road, track', spec: '198 g, 6 mm drop',
      fit: 'Race fit: close at the heel, room at the toe.',
      colours: {
        Ember: { sku: 'NE-T02-EM', price: 120, was: 150, sub: 'Race day, in Ember', badge: 'Sale', img: 'assets/GJjwUxblsaoCycrTXpFvc-t02-ember.png', soldOutSizes: ['8'] },
        Ice:   { sku: 'NE-T02-IC', price: 150, was: null, sub: 'Race day, in Ice',  badge: 'New',  img: 'assets/bCbHCxIkh8q4_qtiwO9rf-t02-ice.png' },
      },
    },
    'Ridge': {
      use: 'trail', useLabel: 'Trail', weight: 310, drop: 6, ground: 'Mud, rock', spec: '310 g, 6 mm drop',
      fit: 'True to size. Free swaps if you guess wrong.',
      colours: {
        Moss:  { sku: 'NE-R01-MO', price: 140, was: null, sub: 'Trail, in Moss',  badge: 'Trail', img: 'assets/DWeGJcuLGLxQXQNh7_svS-r01-moss.png' },
        Slate: { sku: 'NE-R01-SL', price: 140, was: null, sub: 'Trail, in Slate', badge: 'New',   img: 'assets/4RzYh5488E4EbOUadAZQ0-r01-slate.png' },
      },
    },
    'Forge': {
      use: 'train', useLabel: 'Train', weight: 290, drop: 4, ground: 'Gym, turf', spec: '290 g, 4 mm drop',
      fit: 'True to size. Free swaps if you guess wrong.',
      colours: {
        Black: { sku: 'NE-F01-BL', price: 120, was: null, sub: 'Gym and lifting, in Black', badge: 'Train', img: 'assets/KtF1usw0pmxy8ToRQcn7P-f01-black.png' },
        Bone:  { sku: 'NE-F01-BO', price: 120, was: null, sub: 'Gym and lifting, in Bone',  badge: 'Train', img: 'assets/3791W7ElyXWHWPT4Z5cv9-f01-bone.png' },
      },
    },
    'Roam': {
      use: 'walk', useLabel: 'Walk', weight: 280, drop: 4, ground: 'Pavement, park', spec: '280 g, 4 mm drop',
      fit: 'True to size. Free swaps if you guess wrong.',
      colours: {
        Oat:      { sku: 'NE-W01-OA', price: 110, was: null, sub: 'Walking, in Oat',      badge: 'Walk', img: 'assets/Fmc2R39EPICxjyq1PBMCx-w01-oat.png' },
        Charcoal: { sku: 'NE-W01-CH', price: 110, was: null, sub: 'Walking, in Charcoal', badge: 'Walk', img: 'assets/-GAHo7c14GMTQTAviSPLz-w01-charcoal.png' },
      },
    },
    'Loop': {
      use: 'lifestyle', useLabel: 'Lifestyle', weight: 330, drop: 2, ground: 'Every day', spec: '330 g, 2 mm drop',
      fit: 'True to size. Free swaps if you guess wrong.',
      colours: {
        Chalk: { sku: 'NE-L01-CK', price: 100, was: null, sub: 'Every day, in Chalk', badge: 'Lifestyle',     img: 'assets/KELMXYJPXLzlciF-wCelz-l01-chalk.png' },
        Ink:   { sku: 'NE-L01-IN', price: 100, was: null, sub: 'Every day, in Ink',   badge: 'Last 40 pairs', img: 'assets/HjR5ou8UDS-iw139RAl4q-l01-ink.png' },
      },
    },
  };

  function colourBucket(colour, use) {
    const c = (colour || '').toLowerCase();
    if (c === 'saffron') return 'yellow';
    if (c === 'ember') return 'orange';
    if (c === 'moss' || c === 'teal') return 'green';
    if (c === 'ice' || (c === 'ink' && use === 'lifestyle')) return 'blue';
    if (c === 'bone' || c === 'oat') return 'cream';
    if (c === 'chalk') return 'white';
    if (c === 'slate' || c === 'charcoal') return 'grey';
    if (c === 'ink' || c === 'black') return 'black';
    return '';
  }

  // ---- Dispatch Add to bag ---------------------------------------------------------------------------
  function dispatchAdd(item, button, labelEl, doneText) {
    if (button && button.dataset.added) return;
    document.dispatchEvent(new CustomEvent('ne:bag-add', { detail: item, cancelable: true }));
    if (!button) return;
    const target = labelEl || button;
    const prev = target.textContent;
    button.dataset.added = '1';
    target.textContent = doneText;
    setTimeout(() => {
      target.textContent = prev;
      delete button.dataset.added;
    }, 2200);
  }

  function buildBagItem(model, colour, sizeVal, fallback) {
    const cat = CATALOG[model];
    const info = cat?.colours?.[colour];
    const slug = `${model}-${colour}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return {
      key: slug,
      title: `${model} ${colour}`,
      name: model,
      price: info ? info.price : (fallback?.price || 130),
      desc: info ? info.sub : (fallback?.desc || `In ${colour}`),
      badge: fallback?.badge || info?.badge || 'Ne.',
      code: info ? info.sku : (fallback?.code || ''),
      spec: fallback?.spec || cat?.spec || '',
      size: sizeVal,
      image: info ? info.img : (fallback?.image || ''),
    };
  }

  // ---- Helpers for shoe cards ------------------------------------------------------------------------
  const allSizeSetters = [];
  const shoeCards = $$('.hf-sh-card').filter((c) => !c.classList.contains('hf-sh-excard'));

  function cardModel(card) {
    return ($('.hf-sh-name, .hf-sh-fname, .hf-sh-cname', card)?.textContent || '').trim();
  }
  function cardColour(card) {
    if (card.dataset.activeColour) return card.dataset.activeColour;
    if (card.dataset.colour) return card.dataset.colour;
    const onChip = $('.hf-sh-colour-on span:last-child', card);
    if (onChip) return onChip.textContent.trim();
    const onDot = $('.hf-sh-dot-on', card)?.closest('.hf-sh-dotbtn');
    if (onDot) return (onDot.getAttribute('aria-label') || '').trim();
    const sub = $('.hf-sh-sub', card)?.textContent || '';
    const m = sub.match(/in\s+([A-Za-z]+)/i);
    return m ? m[1] : 'Saffron';
  }
  function cardSize(card) {
    return parseFloat(($('.hf-sh-select span', card)?.textContent || '8').replace(/[^\d.]/g, '')) || 8;
  }

  function syncCardAvailability(card) {
    const model = cardModel(card);
    const colour = cardColour(card);
    const entry = CATALOG[model]?.colours?.[colour];
    const size = String(cardSize(card));
    const soldOut = Boolean(entry?.soldOutSizes?.includes(size));
    const btn = $('.hf-sh-add', card);
    const note = $('.hf-sh-soldout', card);
    if (btn && !btn.dataset.added) {
      btn.classList.toggle('hf-sh-notify', soldOut);
      btn.textContent = soldOut ? 'Notify me' : 'Add to bag';
    }
    if (note) note.style.display = soldOut ? '' : 'none';
  }

  // ---- Compare state, Instatic editable tray (.hf-cmpbar), and editable modal (.hf-cmpmodal) --------
  const MAX_COMPARE = 3;
  const compareList = []; // [{ id: 'Stride 01|Saffron', model, colour, size }]
  const compareKey = (m, c) => `${m}|${c}`;
  const shell = $('.hf-shell');

  const cmpBar = $('.hf-cmpbar');
  const cmpChipsBox = cmpBar && $('.hf-cmpbar-chips', cmpBar);
  const cmpChipTpl = cmpChipsBox && $('.hf-cmpbar-chip', cmpChipsBox)?.cloneNode(true);
  const cmpNoteEl = cmpBar && $('.hf-cmpbar-note', cmpBar);
  const cmpGoBtn = cmpBar && $('.hf-cmpbar-go', cmpBar);

  const cmpModal = $('.hf-cmpmodal');
  const cmpHeading = cmpModal && $('.hf-cmp-heading', cmpModal);
  const cmpCardsBox = cmpModal && $('.hf-cmp-cards', cmpModal);
  const cmpCardTpl = cmpCardsBox && $('.hf-cmp-card', cmpCardsBox)?.cloneNode(true);
  if (cmpCardTpl) $('.hf-cmp-add', cmpCardTpl)?.classList.remove('hf-cmp-notify');

  let cmpModalOpen = false, cmpOpener = null, cmpWarnTimer = 0;

  // Turning into a hidden overlay must not play the closing animation on page load: no transitions for two frames.
  const armQuietly = (el, cls) => {
    const all = [el, ...el.querySelectorAll('*')];
    const before = all.map((n) => n.style.transition);
    all.forEach((n) => { n.style.transition = 'none'; });
    el.classList.add(cls);
    void el.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((n, i) => { n.style.transition = before[i]; })));
  };
  if (cmpBar) {
    cmpBar.setAttribute('role', 'region');
    cmpBar.setAttribute('aria-label', 'Compare shoes');
    if (cmpChipsBox) cmpChipsBox.innerHTML = '';
    armQuietly(cmpBar, 'hf-cmpbar-armed');
    const syncPreviewOffset = () => {
      const pv = document.getElementById('instatic-branch-preview');
      cmpBar.style.marginBottom = pv ? `${pv.offsetHeight}px` : '';
    };
    syncPreviewOffset();
    addEventListener('resize', syncPreviewOffset);
    $('.hf-cmpbar-clear', cmpBar)?.addEventListener('click', () => {
      compareList.length = 0;
      syncCompareUI();
      live.textContent = 'Compare list cleared';
    });
    cmpGoBtn?.addEventListener('click', (e) => openCompareModal(e.currentTarget));
  }

  if (cmpModal) {
    if (cmpCardsBox) cmpCardsBox.innerHTML = '';
    armQuietly(cmpModal, 'hf-cmpmodal-armed');
    cmpModal.setAttribute('aria-hidden', 'true');
    $('.hf-cmp-scrim', cmpModal)?.addEventListener('click', () => closeCompareModal());
    $('.hf-cmp-close', cmpModal)?.addEventListener('click', () => closeCompareModal());
    $('.hf-cmp-clear', cmpModal)?.addEventListener('click', () => {
      compareList.length = 0;
      closeCompareModal();
      syncCompareUI();
      live.textContent = 'Compare list cleared';
    });
  }

  function renderCompareModal() {
    if (!cmpModal || !cmpCardsBox || !cmpCardTpl) return;
    if (cmpHeading) cmpHeading.textContent = `Compare ${compareList.length} shoes`;
    if (compareList.length === 0) {
      closeCompareModal();
      return;
    }
    const items = compareList.map((entry) => {
      const cat = CATALOG[entry.model];
      const info = cat?.colours?.[entry.colour];
      return { ...entry, cat, info };
    }).filter((x) => x.cat && x.info);

    const minWeight = Math.min(...items.map((x) => x.cat.weight));
    const weightsDiffer = new Set(items.map((x) => x.cat.weight)).size > 1;
    cmpCardsBox.innerHTML = '';

    items.forEach((x, i) => {
      const card = cmpCardTpl.cloneNode(true);
      const img = $('.hf-cmp-img', card);
      if (img) {
        img.removeAttribute('srcset');
        img.setAttribute('src', x.info.img);
        img.setAttribute('alt', `${x.model} in ${x.colour}`);
      }
      const rmBtn = $('.hf-cmp-rm', card);
      if (rmBtn) {
        rmBtn.setAttribute('aria-label', `Remove ${x.model} ${x.colour}`);
        rmBtn.addEventListener('click', () => {
          const removed = compareList.splice(i, 1)[0];
          syncCompareUI();
          if (compareList.length < 2) closeCompareModal();
          else renderCompareModal();
          if (removed) live.textContent = `${removed.model} ${removed.colour} removed from compare`;
        });
      }
      const modelEl = $('.hf-cmp-model', card);
      if (modelEl) modelEl.textContent = x.model;
      const wasEl = $('.hf-cmp-was', card);
      if (wasEl) {
        if (x.info.was) { wasEl.textContent = `£${x.info.was}`; wasEl.style.display = ''; }
        else wasEl.style.display = 'none';
      }
      const priceEl = $('.hf-cmp-price', card);
      if (priceEl) priceEl.textContent = `£${x.info.price}`;
      const colourEl = $('.hf-cmp-colour', card);
      if (colourEl) colourEl.textContent = x.colour;
      const linkEl = $('.hf-cmp-link', card);
      if (linkEl) {
        if (x.info.href) { linkEl.setAttribute('href', x.info.href); linkEl.style.display = ''; }
        else linkEl.style.display = 'none';
      }
      const setTxt = (sel, val) => { const el = $(sel, card); if (el) el.textContent = val; };
      setTxt('.hf-cmp-use', x.cat.useLabel);
      setTxt('.hf-cmp-weight', `${x.cat.weight} g`);
      const lightEl = $('.hf-cmp-light', card);
      if (lightEl) lightEl.style.display = (weightsDiffer && x.cat.weight === minWeight) ? '' : 'none';
      setTxt('.hf-cmp-drop', `${x.cat.drop} mm`);
      setTxt('.hf-cmp-ground', x.cat.ground);
      setTxt('.hf-cmp-fit', x.cat.fit);
      setTxt('.hf-cmp-sku', x.info.sku);

      const sizeStr = String(x.size || 8);
      const soldOut = Boolean(x.info.soldOutSizes?.includes(sizeStr));
      const sizePill = $('.hf-cmp-size', card);
      const sizeText = $('.hf-cmp-sizetext', card);
      if (sizeText) sizeText.textContent = `UK ${sizeStr}`;
      if (sizePill) {
        const sel = document.createElement('select');
        sel.className = 'hf-cmp-sizesel';
        sel.dataset.idx = String(i);
        sel.setAttribute('aria-label', `UK size for ${x.model} ${x.colour}`);
        for (let s = 3; s <= 13; s += 0.5) sel.add(new Option(`UK ${s}`, String(s)));
        sel.value = sizeStr;
        sel.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;opacity:0;cursor:pointer;font-size:16px;z-index:2';
        sel.addEventListener('change', () => {
          if (!compareList[i]) return;
          compareList[i].size = parseFloat(sel.value) || 8;
          renderCompareModal();
        });
        sizePill.appendChild(sel);
      }

      const addBtn = $('.hf-cmp-add', card);
      if (addBtn) {
        addBtn.dataset.idx = String(i);
        addBtn.dataset.soldout = soldOut ? '1' : '';
        addBtn.classList.toggle('hf-cmp-notify', soldOut);
        addBtn.textContent = soldOut ? 'Notify me' : 'Add to bag';
        addBtn.addEventListener('click', () => {
          if (soldOut) {
            document.dispatchEvent(new CustomEvent('ne:preview-note', { detail: { text: 'Restock alerts are not connected yet — design preview.' } }));
            return;
          }
          const item = buildBagItem(x.model, x.colour, x.size || 8);
          closeCompareModal(false);
          dispatchAdd(item, null, null, '');
        });
      }
      cmpCardsBox.appendChild(card);
    });
  }

  function openCompareModal(from) {
    if (!cmpModal || compareList.length < 2) return;
    cmpOpener = from || null;
    renderCompareModal();
    const pv = document.getElementById('instatic-branch-preview');
    cmpModal.style.paddingBottom = pv ? `${pv.offsetHeight}px` : '';
    cmpModalOpen = true;
    cmpModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => cmpModal.classList.add('hf-cmpmodal-open'));
    if (shell) shell.inert = true;
    if (cmpBar) cmpBar.classList.add('hf-cmpbar-masked');
    document.documentElement.style.overflow = 'hidden';
    $('.hf-cmp-close', cmpModal)?.focus({ preventScroll: true });
  }

  function closeCompareModal(giveFocusBack = true) {
    if (!cmpModalOpen || !cmpModal) return;
    cmpModalOpen = false;
    cmpModal.classList.remove('hf-cmpmodal-open');
    cmpModal.setAttribute('aria-hidden', 'true');
    if (shell) shell.inert = false;
    document.documentElement.style.overflow = '';
    if (cmpBar) cmpBar.classList.remove('hf-cmpbar-masked');
    setTimeout(() => {
      if (cmpModalOpen) return;
      if (giveFocusBack && cmpOpener && document.contains(cmpOpener)) cmpOpener.focus({ preventScroll: true });
    }, calm.matches ? 0 : 240);
  }

  addEventListener('keydown', (e) => { if (e.key === 'Escape' && cmpModalOpen) closeCompareModal(); });

  function renderCompareBar(warnMsg = '') {
    if (!cmpBar || !cmpChipsBox || !cmpChipTpl) return;
    if (!compareList.length) {
      cmpBar.classList.remove('hf-cmpbar-open', 'hf-cmpbar-masked');
      return;
    }
    const canCompare = compareList.length >= 2;
    cmpChipsBox.innerHTML = '';
    compareList.forEach((entry, i) => {
      const info = CATALOG[entry.model]?.colours?.[entry.colour];
      const chip = cmpChipTpl.cloneNode(true);
      const img = $('.hf-cmpbar-img', chip);
      if (img && info) { img.removeAttribute('srcset'); img.setAttribute('src', info.img); img.setAttribute('alt', ''); }
      const nm = $('.hf-cmpbar-name', chip);
      if (nm) nm.textContent = `${entry.model} ${entry.colour}`;
      const rm = $('.hf-cmpbar-rm', chip);
      if (rm) {
        rm.setAttribute('aria-label', `Remove ${entry.model} ${entry.colour}`);
        rm.addEventListener('click', () => {
          compareList.splice(i, 1);
          syncCompareUI();
        });
      }
      cmpChipsBox.appendChild(chip);
    });
    if (cmpNoteEl) {
      if (warnMsg) {
        cmpNoteEl.textContent = warnMsg;
        cmpNoteEl.style.display = '';
        cmpNoteEl.classList.add('hf-cmpbar-warn');
      } else if (!canCompare) {
        cmpNoteEl.textContent = 'Pick 1 more to compare';
        cmpNoteEl.style.display = '';
        cmpNoteEl.classList.remove('hf-cmpbar-warn');
      } else {
        cmpNoteEl.textContent = '';
        cmpNoteEl.style.display = 'none';
        cmpNoteEl.classList.remove('hf-cmpbar-warn');
      }
    }
    if (cmpGoBtn) {
      cmpGoBtn.disabled = !canCompare;
      cmpGoBtn.textContent = `Compare (${compareList.length})`;
    }
    const pv = document.getElementById('instatic-branch-preview');
    cmpBar.style.marginBottom = pv ? `${pv.offsetHeight}px` : '';
    cmpBar.classList.add('hf-cmpbar-open');
    cmpBar.classList.toggle('hf-cmpbar-masked', cmpModalOpen);
  }

  function syncCompareUI(warnMsg = '') {
    const activeIds = new Set(compareList.map((x) => x.id));
    shoeCards.forEach((card) => {
      const btn = $('.hf-sh-compare', card);
      if (!btn) return;
      const model = cardModel(card);
      const colour = cardColour(card);
      const on = activeIds.has(compareKey(model, colour));
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `${on ? 'Remove' : 'Compare'} ${model} in ${colour}`);
      const box = $('.hf-sh-comparebox', btn);
      if (box) {
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.backgroundColor = on ? '#23262b' : '';
        box.style.borderColor = on ? '#23262b' : '';
        box.innerHTML = on ? TICK_SVG : '';
      }
      const txt = $('.hf-sh-comparetext', btn);
      if (txt) {
        txt.style.color = on ? '#23262b' : '';
        txt.style.fontWeight = on ? '600' : '';
      }
    });
    renderCompareBar(warnMsg);
  }

  function toggleCompare(card) {
    const model = cardModel(card);
    const colour = cardColour(card);
    if (!CATALOG[model]?.colours?.[colour]) return;
    const id = compareKey(model, colour);
    const idx = compareList.findIndex((x) => x.id === id);
    if (idx >= 0) {
      compareList.splice(idx, 1);
      syncCompareUI();
      live.textContent = `${model} ${colour} removed from compare`;
      return;
    }
    if (compareList.length >= MAX_COMPARE) {
      clearTimeout(cmpWarnTimer);
      syncCompareUI(`Up to ${MAX_COMPARE} shoes`);
      live.textContent = `Up to ${MAX_COMPARE} shoes can be compared`;
      cmpWarnTimer = setTimeout(() => renderCompareBar(''), 2500);
      return;
    }
    compareList.push({ id, model, colour, size: cardSize(card) });
    syncCompareUI();
    live.textContent = `${model} ${colour} added to compare (${compareList.length} of ${MAX_COMPARE})`;
  }

  // ---- Wire every shoe card (size select, colour dots, Compare, Add to bag) --------------------------
  shoeCards.forEach((card) => {
    const model = cardModel(card);
    const initColour = cardColour(card);
    if (initColour) card.dataset.activeColour = initColour;

    // 1. Invisible native <select> over size pill
    const pill = $('.hf-sh-select', card);
    const pillSpan = pill && $('span', pill);
    if (pill && pillSpan) {
      pill.style.position = 'relative';
      const select = document.createElement('select');
      select.setAttribute('aria-label', `UK size for ${model || 'shoe'}`);
      for (let s = 3; s <= 13; s += 0.5) select.add(new Option(`UK ${s}`, String(s)));
      const curSize = pillSpan.textContent.replace(/[^\d.]/g, '') || '8';
      select.value = curSize;
      select.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;opacity:0;cursor:pointer;font-size:16px;z-index:2';
      pill.appendChild(select);
      const setSize = (val) => {
        select.value = String(val);
        pillSpan.textContent = `UK ${val}`;
        syncCardAvailability(card);
      };
      select.addEventListener('change', () => setSize(select.value));
      allSizeSetters.push(setSize);
    }

    // 2. Compare checkbox button
    const cmpBtn = $('.hf-sh-compare', card);
    if (cmpBtn) {
      cmpBtn.style.cursor = 'pointer';
      cmpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCompare(card);
      });
    }

    // 3. Colour dots (.hf-sh-dotbtn) or chips (.hf-sh-colour)
    const colourTriggers = $$('.hf-sh-dotbtn, .hf-sh-colour', card);
    colourTriggers.forEach((btn) => {
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', () => {
        const nextColour = (btn.classList.contains('hf-sh-colour')
          ? ($('span:last-child', btn)?.textContent || btn.textContent)
          : (btn.getAttribute('aria-label') || '')).trim();
        const cat = CATALOG[model];
        const info = cat?.colours?.[nextColour];
        if (!info) return;
        card.dataset.activeColour = nextColour;

        colourTriggers.forEach((other) => {
          const isOn = other === btn;
          if (other.classList.contains('hf-sh-colour')) other.classList.toggle('hf-sh-colour-on', isOn);
          const dot = $('.hf-sh-dot, .hf-sh-colourdot', other);
          if (dot) dot.classList.toggle('hf-sh-dot-on', isOn);
          other.setAttribute('aria-pressed', String(isOn));
        });

        const img = $('.hf-sh-tileimg, .hf-sh-fimg, .hf-sh-cimg', card);
        if (img) {
          img.removeAttribute('srcset');
          img.setAttribute('src', info.img);
          img.setAttribute('alt', `${model} in ${nextColour}`);
        }
        const tileLink = $('a.hf-sh-tile, a[href^="product.html"]', card);
        if (tileLink && info.href) tileLink.setAttribute('href', info.href);

        const subEl = $('.hf-sh-sub', card);
        if (subEl) subEl.textContent = info.sub;
        const skuEl = $('.hf-sh-sku', card);
        if (skuEl) skuEl.textContent = info.sku;
        const nowEl = $('.hf-sh-now, .hf-sh-big', card);
        if (nowEl) nowEl.textContent = `£${info.price}`;
        const wasEl = $('.hf-sh-was', card);
        if (wasEl) {
          if (info.was) { wasEl.textContent = `£${info.was}`; wasEl.style.display = ''; }
          else wasEl.style.display = 'none';
        }
        syncCardAvailability(card);
        syncCompareUI();
        live.textContent = `${model} in ${nextColour}`;
      });
    });

    // 4. Add to bag button
    const addBtn = $('.hf-sh-add', card);
    if (addBtn) {
      addBtn.style.cursor = 'pointer';
      addBtn.addEventListener('click', () => {
        if (addBtn.classList.contains('hf-sh-notify')) {
          document.dispatchEvent(new CustomEvent('ne:preview-note', { detail: { text: 'Restock alerts are not connected yet — design preview.' } }));
          return;
        }
        const colour = cardColour(card);
        const img = $('.hf-sh-tileimg, .hf-sh-fimg, .hf-sh-cimg', card);
        const item = buildBagItem(model, colour, cardSize(card), {
          price: money($('.hf-sh-now, .hf-sh-big', card), 130),
          desc: ($('.hf-sh-sub', card)?.textContent || `In ${colour}`).trim(),
          badge: ($('.hf-sh-badge', card)?.textContent || '').trim(),
          code: ($('.hf-sh-sku', card)?.textContent || '').trim(),
          spec: ($('.hf-sh-meta', card)?.textContent || '').trim(),
          image: img ? img.currentSrc || img.getAttribute('src') || '' : '',
        });
        dispatchAdd(item, addBtn, null, 'Added to bag');
      });
    }
  });
  syncCompareUI();

  // ---- "The small things" extras (#extras) -> no-size bag items --------------------------------------
  $$('.hf-sh-excard').forEach((card, idx) => {
    const btn = $('.hf-sh-exadd', card);
    if (!btn) return;
    btn.style.cursor = 'pointer';
    const labelSpan = $('span', btn);
    btn.addEventListener('click', () => {
      const name = ($('.hf-sh-exname', card)?.textContent || `Extra ${idx + 1}`).trim();
      const desc = ($('.hf-sh-exdesc', card)?.textContent || '').trim();
      const price = money($('.hf-sh-expricetext', card), 18);
      const img = $('.hf-sh-eximg', card);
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

  // ---- Shop all: Filters, Sort, URL state, Empty state, Mobile/Tablet bottom sheet ------------------
  const grid = $('.hf-sh-grid', shopAll);
  const filtersEl = $('.hf-sh-filters', shopAll);
  const allBody = $('.hf-sh-allbody', shopAll);
  const countEl = $('.hf-sh-count', shopAll);
  const filterBtn = $('.hf-sh-filterbtn', shopAll);
  const sortBtn = $('.hf-sh-sort', shopAll);
  const sortValEl = $('.hf-sh-sortvalue', shopAll);

  const gridCards = grid ? $$('.hf-sh-gcard', grid).map((el, idx) => {
    const use = (el.dataset.use || '').toLowerCase();
    const price = parseFloat(el.dataset.price || '0');
    const weight = parseFloat(el.dataset.weight || '0');
    const colour = el.dataset.colour || '';
    const sku = ($('.hf-sh-sku', el)?.textContent || '').trim();
    const isNew = Boolean($('.hf-sh-badge-new', el));
    const soldOutSizes = sku === 'NE-T02-EM' ? ['8'] : [];
    return {
      el, idx, use, price, weight, colour,
      colourGroup: colourBucket(colour, use),
      priceBucket: price < 110 ? 'lt110' : price <= 130 ? '110-130' : 'gt130',
      weightBucket: weight < 250 ? 'lt250' : weight <= 300 ? '250-300' : 'gt300',
      isNew, soldOutSizes,
    };
  }) : [];

  const state = {
    use: new Set(),
    size: '',
    price: new Set(),
    colour: new Set(),
    weight: new Set(),
    sort: 'featured',
  };

  $$('.hf-sh-grouphead', filtersEl || shopAll).forEach((head) => {
    head.style.cursor = 'pointer';
    const body = head.nextElementSibling;
    const chev = $('.hf-sh-chev', head);
    if (chev && !calm.matches) chev.style.transition = 'transform 0.2s ease';
    head.addEventListener('click', () => {
      const open = head.getAttribute('aria-expanded') !== 'false';
      head.setAttribute('aria-expanded', String(!open));
      if (body) body.style.display = open ? 'none' : '';
      if (chev) chev.style.transform = open ? 'rotate(-90deg)' : '';
    });
  });

  const SORT_OPTIONS = [
    ['featured', 'Featured'],
    ['newest', 'Newest'],
    ['price-asc', 'Price: low to high'],
    ['price-desc', 'Price: high to low'],
    ['lightest', 'Lightest'],
  ];
  let sortSelect = null;
  if (sortBtn) {
    sortBtn.style.position = 'relative';
    sortSelect = document.createElement('select');
    sortSelect.setAttribute('aria-label', 'Sort shoes');
    SORT_OPTIONS.forEach(([v, label]) => sortSelect.add(new Option(label, v)));
    sortSelect.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;opacity:0;cursor:pointer;font-size:16px;z-index:2';
    sortBtn.appendChild(sortSelect);
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      applyFilters(true);
    });
  }

  const emptyBox = document.createElement('div');
  emptyBox.className = 'hf-sh-empty';
  emptyBox.style.cssText = 'display:none;width:100%;flex-basis:100%;padding:calc(56 * var(--u, 1px)) calc(24 * var(--u, 1px));text-align:center;background:#ffffff;border-radius:calc(16 * var(--u, 1px));border:1px solid #d9dce0;box-sizing:border-box';
  emptyBox.innerHTML = '<p style="margin:0 0 calc(16 * var(--u, 1px));font-size:calc(18 * var(--u, 1px));font-weight:500;color:#23262b">No shoes match those filters.</p><button type="button" class="hf-sh-clearbtn" style="height:calc(44 * var(--u, 1px));padding:0 calc(22 * var(--u, 1px));border:0;border-radius:999px;background:#000000;color:#ffffff;font:600 calc(14 * var(--u, 1px))/1 inherit;cursor:pointer">Clear all</button>';
  if (grid) grid.appendChild(emptyBox);
  const clearAll = () => {
    state.use.clear();
    state.size = '';
    state.price.clear();
    state.colour.clear();
    state.weight.clear();
    applyFilters(true);
    live.textContent = 'All filters cleared';
  };
  $('.hf-sh-clearbtn', emptyBox)?.addEventListener('click', clearAll);

  let sheet = null, sheetBody = null, sheetApply = null, sheetOpen = false, sheetPlaceholder = null;
  function ensureSheet() {
    if (sheet || !filtersEl) return;
    sheetPlaceholder = document.createComment('hf-sh-filters-home');
    sheet = document.createElement('div');
    sheet.className = 'hf-sh-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.style.cssText = 'position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;justify-content:flex-end;visibility:hidden;pointer-events:none;font-family:Archivo,system-ui,sans-serif;color:#23262b';
    sheet.innerHTML =
      '<div class="hf-sh-sheet-scrim" style="position:absolute;inset:0;background:rgba(35,38,43,0.45);opacity:0;transition:opacity 0.25s ease"></div>' +
      '<div class="hf-sh-sheet-panel" role="dialog" aria-modal="true" aria-label="Filters" style="position:relative;display:flex;flex-direction:column;max-height:86vh;background:#f6f7f8;border-radius:20px 20px 0 0;box-shadow:0 -8px 32px rgba(35,38,43,0.22);transform:translateY(100%);transition:transform 0.28s cubic-bezier(0.2,0.7,0.2,1);overflow:hidden">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px 14px;background:#ffffff;border-bottom:1px solid #e1e4e8;flex-shrink:0">' +
          '<span style="font-size:18px;font-weight:600;color:#23262b">Filters</span>' +
          '<div style="display:flex;align-items:center;gap:12px">' +
            '<button type="button" class="hf-sh-sheet-clear" style="background:none;border:0;padding:6px 8px;font:600 13px/1 inherit;color:#5e636b;cursor:pointer;text-decoration:underline">Clear all</button>' +
            '<button type="button" class="hf-sh-sheet-close" aria-label="Close filters" style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border:1px solid #d9dce0;border-radius:999px;background:#ffffff;color:#23262b;cursor:pointer;font-size:18px;line-height:1">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="hf-sh-sheet-body" style="flex:1 1 auto;overflow-y:auto;padding:16px 20px 24px;overscroll-behavior:contain"></div>' +
        '<div style="padding:14px 20px 20px;background:#ffffff;border-top:1px solid #e1e4e8;flex-shrink:0">' +
          '<button type="button" class="hf-sh-sheet-apply" style="width:100%;height:48px;border:0;border-radius:999px;background:#000000;color:#ffffff;font:600 15px/1 inherit;cursor:pointer">Show 14 shoes</button>' +
        '</div>' +
      '</div>';
    if (calm.matches) {
      $('.hf-sh-sheet-scrim', sheet).style.transition = 'none';
      $('.hf-sh-sheet-panel', sheet).style.transition = 'none';
    }
    document.body.appendChild(sheet);
    sheetBody = $('.hf-sh-sheet-body', sheet);
    sheetApply = $('.hf-sh-sheet-apply', sheet);
    $('.hf-sh-sheet-scrim', sheet).addEventListener('click', closeSheet);
    $('.hf-sh-sheet-close', sheet).addEventListener('click', closeSheet);
    sheetApply.addEventListener('click', closeSheet);
    $('.hf-sh-sheet-clear', sheet).addEventListener('click', clearAll);
  }
  function openSheet() {
    if (!filtersEl || sheetOpen) return;
    ensureSheet();
    sheetOpen = true;
    allBody.insertBefore(sheetPlaceholder, filtersEl);
    sheetBody.appendChild(filtersEl);
    filtersEl.style.display = 'flex';
    filtersEl.style.width = '100%';
    filtersEl.style.paddingRight = '0';
    const title = $('.hf-sh-filtertitle', filtersEl);
    if (title) title.style.display = 'none';
    sheet.style.visibility = 'visible';
    sheet.style.pointerEvents = 'auto';
    sheet.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      $('.hf-sh-sheet-scrim', sheet).style.opacity = '1';
      $('.hf-sh-sheet-panel', sheet).style.transform = 'translateY(0)';
    });
    if (shell) shell.inert = true;
    document.documentElement.style.overflow = 'hidden';
    $('.hf-sh-sheet-close', sheet)?.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheetOpen || !sheet) return;
    sheetOpen = false;
    $('.hf-sh-sheet-scrim', sheet).style.opacity = '0';
    $('.hf-sh-sheet-panel', sheet).style.transform = 'translateY(100%)';
    if (shell) shell.inert = false;
    document.documentElement.style.overflow = '';
    const restore = () => {
      if (sheetOpen) return;
      sheet.style.visibility = 'hidden';
      sheet.style.pointerEvents = 'none';
      sheet.setAttribute('aria-hidden', 'true');
      filtersEl.style.display = '';
      filtersEl.style.width = '';
      filtersEl.style.paddingRight = '';
      const title = $('.hf-sh-filtertitle', filtersEl);
      if (title) title.style.display = '';
      if (sheetPlaceholder.parentNode) {
        sheetPlaceholder.parentNode.insertBefore(filtersEl, sheetPlaceholder);
        sheetPlaceholder.remove();
      }
      filterBtn?.focus({ preventScroll: true });
    };
    setTimeout(restore, calm.matches ? 0 : 280);
  }
  if (filterBtn) {
    filterBtn.style.cursor = 'pointer';
    filterBtn.addEventListener('click', openSheet);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetOpen) closeSheet(); });
  addEventListener('resize', () => {
    if (sheetOpen && filterBtn && getComputedStyle(filterBtn).display === 'none') closeSheet();
  });

  function matches(c, skipGroup = '') {
    if (skipGroup !== 'use' && state.use.size && !state.use.has(c.use)) return false;
    if (skipGroup !== 'size' && state.size && c.soldOutSizes.includes(state.size)) return false;
    if (skipGroup !== 'price' && state.price.size && !state.price.has(c.priceBucket)) return false;
    if (skipGroup !== 'colour' && state.colour.size && !state.colour.has(c.colourGroup)) return false;
    if (skipGroup !== 'weight' && state.weight.size && !state.weight.has(c.weightBucket)) return false;
    return true;
  }

  const checkEls = $$('.hf-sh-check', filtersEl || shopAll);
  const sizeFilterBtns = $$('.hf-sh-size', filtersEl || shopAll);
  const swatchBtns = $$('.hf-sh-swatch', filtersEl || shopAll);

  checkEls.forEach((label) => {
    const group = label.dataset.filter;
    const val = label.dataset.value;
    label.style.cursor = 'pointer';
    label.setAttribute('role', 'checkbox');
    label.setAttribute('tabindex', '0');
    const toggle = () => {
      const set = state[group];
      if (!set) return;
      if (set.has(val)) set.delete(val); else set.add(val);
      applyFilters(true);
    };
    label.addEventListener('click', (e) => { e.preventDefault(); toggle(); });
    label.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
  });

  sizeFilterBtns.forEach((btn) => {
    const val = btn.textContent.trim();
    btn.addEventListener('click', () => {
      state.size = state.size === val ? '' : val;
      applyFilters(true);
    });
  });

  swatchBtns.forEach((btn) => {
    const val = (btn.dataset.value || '').toLowerCase();
    btn.addEventListener('click', () => {
      if (state.colour.has(val)) state.colour.delete(val); else state.colour.add(val);
      applyFilters(true);
    });
  });

  function readUrl(search = location.search) {
    const q = new URLSearchParams(search);
    const csv = (k) => new Set((q.get(k) || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
    state.use = csv('use');
    state.size = (q.get('size') || '').trim();
    state.price = csv('price');
    state.colour = csv('colour');
    state.weight = csv('weight');
    const s = (q.get('sort') || 'featured').trim().toLowerCase();
    state.sort = SORT_OPTIONS.some(([v]) => v === s) ? s : 'featured';
  }

  function writeUrl() {
    const q = new URLSearchParams();
    if (state.use.size) q.set('use', [...state.use].join(','));
    if (state.size) q.set('size', state.size);
    if (state.price.size) q.set('price', [...state.price].join(','));
    if (state.colour.size) q.set('colour', [...state.colour].join(','));
    if (state.weight.size) q.set('weight', [...state.weight].join(','));
    if (state.sort && state.sort !== 'featured') q.set('sort', state.sort);
    const qs = q.toString();
    const next = location.pathname + (qs ? `?${qs}` : '') + location.hash;
    if (next !== location.pathname + location.search + location.hash) {
      history.replaceState(null, '', next);
    }
    document.dispatchEvent(new CustomEvent('ne:nav-sync'));
  }

  function applyFilters(syncUrl) {
    const ordered = [...gridCards].sort((a, b) => {
      if (state.sort === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.idx - b.idx;
      if (state.sort === 'price-asc') return a.price - b.price || a.idx - b.idx;
      if (state.sort === 'price-desc') return b.price - a.price || a.idx - b.idx;
      if (state.sort === 'lightest') return a.weight - b.weight || a.idx - b.idx;
      return a.idx - b.idx;
    });

    let shown = 0;
    ordered.forEach((c) => {
      const ok = matches(c);
      c.el.style.display = ok ? '' : 'none';
      if (ok) shown++;
      if (grid) grid.insertBefore(c.el, emptyBox);
    });
    emptyBox.style.display = shown === 0 ? 'block' : 'none';

    const countLabel = shown === 1 ? '1 shoe' : `${shown} shoes`;
    if (countEl) countEl.textContent = countLabel;
    if (sheetApply) sheetApply.textContent = `Show ${countLabel}`;
    const activeTotal = state.use.size + (state.size ? 1 : 0) + state.price.size + state.colour.size + state.weight.size;
    if (filterBtn) filterBtn.textContent = activeTotal ? `Filters (${activeTotal})` : 'Filters';
    const sortEntry = SORT_OPTIONS.find(([v]) => v === state.sort) || SORT_OPTIONS[0];
    if (sortValEl) sortValEl.textContent = sortEntry[1];
    if (sortSelect) sortSelect.value = state.sort;

    checkEls.forEach((label) => {
      const group = label.dataset.filter;
      const val = label.dataset.value;
      const on = Boolean(state[group]?.has(val));
      label.setAttribute('aria-checked', String(on));
      const box = $('.hf-sh-box', label);
      if (box) {
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.backgroundColor = on ? '#23262b' : '';
        box.style.borderColor = on ? '#23262b' : '';
        box.innerHTML = on ? TICK_SVG : '';
      }
      const nEl = $('.hf-sh-checkn', label);
      if (nEl) {
        const n = gridCards.filter((c) => {
          if (!matches(c, group)) return false;
          if (group === 'use') return c.use === val;
          if (group === 'price') return c.priceBucket === val;
          if (group === 'weight') return c.weightBucket === val;
          return false;
        }).length;
        nEl.textContent = String(n);
      }
    });

    sizeFilterBtns.forEach((btn) => {
      const on = state.size === btn.textContent.trim();
      btn.setAttribute('aria-pressed', String(on));
      btn.style.backgroundColor = on ? '#000000' : '';
      btn.style.borderColor = on ? '#000000' : '';
      btn.style.color = on ? '#ffffff' : '';
    });

    swatchBtns.forEach((btn) => {
      const val = (btn.dataset.value || '').toLowerCase();
      const on = state.colour.has(val);
      btn.setAttribute('aria-pressed', String(on));
      const dot = $('.hf-sh-swatchdot', btn);
      if (dot) dot.style.boxShadow = on ? '0 0 0 2px #ffffff, 0 0 0 4px #23262b' : '';
      const nm = $('.hf-sh-swatchname', btn);
      if (nm) { nm.style.fontWeight = on ? '700' : ''; nm.style.color = on ? '#23262b' : ''; }
    });

    if (syncUrl) writeUrl();
  }

  readUrl();
  applyFilters(false);

  document.addEventListener('ne:shop-url', (e) => {
    readUrl(e.detail?.search ?? location.search);
    applyFilters(false);
  });

  // ---- Trail hotspot (#trail) ------------------------------------------------------------------------
  const trailHot = $('#trail .hf-sh-hot');
  const trailCap = $('#trail .hf-sh-caption');
  if (trailHot && trailCap) {
    let capOpen = true;
    trailHot.setAttribute('aria-expanded', 'true');
    if (!calm.matches) trailCap.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    const setCap = (open) => {
      capOpen = open;
      trailHot.setAttribute('aria-expanded', String(open));
      trailCap.style.opacity = open ? '1' : '0';
      trailCap.style.pointerEvents = open ? '' : 'none';
      trailCap.style.transform = open ? '' : 'translateY(-6px)';
    };
    trailHot.addEventListener('click', () => setCap(!capOpen));
    const dot = $('.hf-sh-hotdot', trailHot);
    if (dot && !calm.matches && 'IntersectionObserver' in window) {
      let ring = null;
      new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          if (!ring) ring = dot.animate([
            { boxShadow: '0 0 0 0 rgba(255,255,255,0.65)' },
            { boxShadow: '0 0 0 14px rgba(255,255,255,0)' },
          ], { duration: 1800, iterations: Infinity, easing: 'cubic-bezier(.2,.7,.2,1)' });
        } else if (ring) { ring.cancel(); ring = null; }
      }).observe(dot);
    }
  }

  // ---- "Find your size" slider (#fit) ----------------------------------------------------------------
  const fitSec = document.getElementById('fit');
  const fitTrack = fitSec && $('.hf-sh-track', fitSec);
  if (fitTrack) {
    const fill = $('.hf-sh-fill', fitTrack);
    const thumb = $('.hf-sh-thumb', fitTrack);
    const cmEl = $('.hf-sh-rulerval', fitSec);
    const ukEl = $('.hf-sh-readsize', fitSec);
    const euEls = $$('.hf-sh-readeu', fitSec);
    const euEl = euEls[0];
    const useHintEl = euEls[1];
    const useBtn = $('.hf-sh-usebtn', fitSec);

    const range = document.createElement('input');
    range.type = 'range';
    range.min = '22';
    range.max = '31';
    range.step = '0.1';
    range.value = '26.4';
    range.setAttribute('aria-label', 'Foot length in centimetres');
    range.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;opacity:0;cursor:pointer;z-index:3';
    fitTrack.appendChild(range);

    let currentUk = 8;
    const renderFit = (cm) => {
      const clamped = Math.max(22, Math.min(31, cm));
      const pct = (clamped - 22) / 9;
      currentUk = Math.min(13, Math.max(3, Math.round((3 + pct * 10) * 2) / 2));
      const eu = currentUk + 34;
      const us = currentUk + 1;
      if (cmEl) cmEl.textContent = `${clamped.toFixed(1)} cm`;
      if (ukEl) ukEl.textContent = String(currentUk);
      if (euEl) euEl.textContent = `EU ${eu} · US ${us}`;
      if (useHintEl) useHintEl.textContent = `Set every card on this page to UK ${currentUk}.`;
      if (fill) fill.style.width = `${(pct * 100).toFixed(2)}%`;
      if (thumb) thumb.style.left = `calc(${(pct * 100).toFixed(2)}% - 14 * var(--u, 1px))`;
    };
    range.addEventListener('input', () => renderFit(parseFloat(range.value)));
    renderFit(26.4);

    if (useBtn) {
      useBtn.style.cursor = 'pointer';
      useBtn.addEventListener('click', () => {
        allSizeSetters.forEach((fn) => fn(currentUk));
        const prev = useBtn.dataset.orig || (useBtn.dataset.orig = useBtn.textContent);
        useBtn.textContent = `Set to UK ${currentUk}`;
        live.textContent = `Every card on this page set to UK ${currentUk}`;
        clearTimeout(useBtn._t);
        useBtn._t = setTimeout(() => { useBtn.textContent = prev; }, 2200);
      });
    }
  }
})();
