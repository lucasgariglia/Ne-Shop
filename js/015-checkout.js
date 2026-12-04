// Checkout page interactions (checkout.html):
// - Populates the order summary from localStorage ('ne-bag-v1'), with live totals, delivery and VAT
// - Empty bag state hides the docket and keeps the box photo with "Nothing in the box yet."
// - Custom-styled invisible native inputs (.hf-co-native), live bank card preview (last 4 digits on blur; nothing stored)
// - Step stubs, Review recap with Change/Fill in jumps, promo code check, validation + alert summary
// - On valid submit: saves non-sensitive order summary ('ne-last-order-v1'), clears the bag, opens confirmation.html
(() => {
  const docket = document.querySelector('.hf-co-docket');
  const mast = document.querySelector('.hf-co-mast');
  const body = document.querySelector('.hf-co-body');
  if (!docket || !mast || !body) return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BAG_KEY = 'ne-bag-v1';
  const ORDER_KEY = 'ne-last-order-v1';
  const SEQ_KEY = 'ne-order-seq-v1';
  const FREE_OVER = 75;
  const STD_DELIVERY = 4.95;
  const NEXT_DELIVERY = 6.95;

  const pounds = (n) => {
    const v = Math.round(n * 100) / 100;
    return `£${Number.isInteger(v) ? v : v.toFixed(2)}`;
  };
  const tickSvg = '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5"></path></svg>';
  const hasSize = (i) => i && i.size != null && i.size !== '';

  // Composite layered images for "Make your own" pairs (matches 009-cart.js)
  const drawn = new Map();
  function resolvePicture(item) {
    if (item.image) return Promise.resolve(item.image);
    const layers = item.layers || [];
    if (!layers.length) return Promise.resolve('assets/s01-saffron.png');
    const id = layers.join('|');
    if (!drawn.has(id)) {
      drawn.set(id, Promise.all(layers.map((src) => {
        const im = new Image();
        im.src = src;
        return im.decode().then(() => im);
      })).then((ims) => {
        const c = document.createElement('canvas');
        c.width = 520; c.height = 318;
        const ctx = c.getContext('2d');
        ims.forEach((im) => {
          const s = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight);
          const w = im.naturalWidth * s, h = im.naturalHeight * s;
          ctx.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
        });
        return c.toDataURL('image/webp', 0.85);
      }).catch(() => 'assets/s01-saffron.png'));
    }
    return drawn.get(id);
  }

  let items = [];
  try { items = JSON.parse(localStorage.getItem(BAG_KEY) || '[]').filter((i) => i && i.key && i.qty > 0); } catch { items = []; }

  // ---- Empty bag state -------------------------------------------------------------------------------
  if (!items.length) {
    const title = $('.hf-co-title', mast);
    if (title) title.innerHTML = '<span>Nothing in</span><span class="hf-co-line2">the box yet.</span>';
    const lede = $('.hf-co-lede', mast);
    if (lede) lede.textContent = 'Add a pair or two to your bag, then come back here to place your order.';
    ['.hf-co-cutoff', '.hf-co-steps', '.hf-co-hold', '.hf-co-sticker', '.hf-co-pill'].forEach((sel) => {
      const el = $(sel, mast);
      if (el) el.style.display = 'none';
    });
    const mastcopy = $('.hf-co-mastcopy', mast);
    if (mastcopy) {
      const cta = document.createElement('a');
      cta.className = 'hf-co-order hf-co-emptycta';
      cta.href = 'shop.html';
      cta.innerHTML = '<span>Back to the shop</span><span aria-hidden="true">→</span>';
      mastcopy.appendChild(cta);
    }
    body.style.display = 'none';
    return;
  }

  // ---- Live status region ----------------------------------------------------------------------------
  const live = document.createElement('p');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(live);

  // ---- Item subtitle helper --------------------------------------------------------------------------
  function itemDetailText(item) {
    let base = (item.desc || '').trim();
    const m = base.match(/^Daily runs,\s*in\s+(.+)$/i);
    if (m) base = m[1];
    if (!base && item.title) base = item.title;
    return hasSize(item) ? `${base} · UK ${item.size}` : `${base} · One size`;
  }

  // ---- Render bag items into summary receipt ---------------------------------------------------------
  const itemsList = $('.hf-co-items');
  const itemTemplate = itemsList && $('.hf-co-item', itemsList);
  const resolvedThumbs = new Map();
  if (itemsList && itemTemplate) {
    const tpl = itemTemplate.cloneNode(true);
    itemsList.innerHTML = '';
    items.forEach((item, idx) => {
      const li = tpl.cloneNode(true);
      const nameEl = $('.hf-co-itemname', li);
      const subEl = $('.hf-co-muted', li);
      const qtyEl = $('.hf-co-qty', li);
      const priceEl = $('.hf-co-itemprice', li);
      const imgEl = $('.hf-co-thumbimg', li);
      if (nameEl) nameEl.textContent = item.name || item.title;
      if (subEl) subEl.textContent = itemDetailText(item);
      if (qtyEl) qtyEl.textContent = `× ${item.qty}`;
      if (priceEl) priceEl.textContent = pounds(item.price * item.qty);
      if (imgEl) {
        imgEl.alt = item.title || item.name || '';
        resolvePicture(item).then((src) => {
          if (src) {
            imgEl.src = src;
            resolvedThumbs.set(idx, src);
          }
        });
      }
      itemsList.appendChild(li);
    });
  }
  const codeEl = $('.hf-co-code');
  if (codeEl && items[0]?.code) codeEl.textContent = items[0].code;

  // ---- Delivery, payment, checkboxes, and gift slip --------------------------------------------------
  const cards = $$('.hf-co-card', docket);
  const [contactCard, deliveryCard, paymentCard, reviewCard] = cards;

  const deliveryRadios = $$('input[name="delivery"]', docket);
  const paymentRadios = $$('input[name="payment"]', docket);
  const payBody = paymentCard && $('.hf-co-paybody', paymentCard);

  let walletNote = null;
  if (payBody && paymentCard) {
    walletNote = document.createElement('p');
    walletNote.className = 'hf-co-walletnote';
    walletNote.textContent = "You'll approve this order on your phone when you press Place order.";
    walletNote.hidden = true;
    payBody.insertAdjacentElement('afterend', walletNote);
  }

  let deliveryMethod = 'standard';
  let paymentMethod = 'card';

  const totalQty = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);

  function deliveryCost() {
    if (deliveryMethod === 'next') return NEXT_DELIVERY;
    return subtotal >= FREE_OVER ? 0 : STD_DELIVERY;
  }

  function syncRadios(radios, activeClass) {
    radios.forEach((inp) => {
      const label = inp.closest('label');
      const radio = label && $('.hf-co-radio', label);
      const on = inp.checked;
      if (label) label.classList.toggle(activeClass, on);
      if (radio) {
        radio.classList.toggle('hf-co-radio-on', on);
        let dot = $('.hf-co-radiodot', radio);
        if (on && !dot) {
          dot = document.createElement('span');
          dot.className = 'hf-co-radiodot';
          radio.appendChild(dot);
        } else if (!on && dot) {
          dot.remove();
        }
      }
    });
  }

  // Receipt totals and both Place order buttons
  const sumLines = $$('.hf-co-sumlow .hf-co-line');
  const totalNoEl = $('.hf-co-totalno');
  const vatEl = $('.hf-co-total .hf-co-muted');
  const meterFill = $('.hf-co-meter .hf-co-fill');
  const meterText = $('.hf-co-meter .hf-co-narrow');
  const orderButtons = [
    $('.hf-co-finalbtn'),
    $('.hf-co-order'),
  ].filter(Boolean);

  function updateTotals() {
    const dCost = deliveryCost();
    const total = Math.round((subtotal + dCost) * 100) / 100;
    const vat = total / 6;

    // Update Standard option price text in Delivery card
    const stdLabel = deliveryRadios[0]?.closest('label');
    const stdPriceEl = stdLabel && $('.hf-co-optprice', stdLabel);
    if (stdPriceEl) stdPriceEl.textContent = subtotal >= FREE_OVER ? 'Free' : pounds(STD_DELIVERY);

    if (sumLines[0]) {
      const lbl = $('.hf-co-muted', sumLines[0]);
      const val = $('.hf-co-lineval', sumLines[0]);
      if (lbl) lbl.textContent = `Subtotal · ${totalQty === 1 ? '1 item' : `${totalQty} items`}`;
      if (val) val.textContent = pounds(subtotal);
    }
    if (sumLines[1]) {
      const lbl = $('.hf-co-muted', sumLines[1]);
      const val = sumLines[1].lastElementChild;
      if (lbl) lbl.textContent = deliveryMethod === 'next' ? 'Delivery · Next working day' : 'Delivery · Standard';
      if (val) {
        if (dCost === 0) {
          val.className = 'hf-co-free';
          val.innerHTML = `<span class="hf-co-tick">${tickSvg}</span>Free`;
        } else {
          val.className = 'hf-co-lineval';
          val.textContent = pounds(dCost);
        }
      }
    }
    if (totalNoEl) totalNoEl.textContent = pounds(total);
    if (vatEl) vatEl.textContent = `Includes VAT of £${vat.toFixed(2)}`;
    if (meterFill) meterFill.style.width = `${Math.min(100, (subtotal / FREE_OVER) * 100)}%`;
    if (meterText) {
      meterText.textContent = subtotal >= FREE_OVER
        ? 'Delivery is free on this order'
        : `${pounds(+(FREE_OVER - subtotal).toFixed(2))} away from free standard delivery`;
    }
    orderButtons.forEach((btn) => {
      const priceSpan = btn.lastElementChild;
      if (priceSpan) priceSpan.textContent = pounds(total);
    });
  }

  deliveryRadios.forEach((inp, idx) => {
    inp.addEventListener('change', () => {
      if (!inp.checked) return;
      deliveryMethod = idx === 1 ? 'next' : 'standard';
      syncRadios(deliveryRadios, 'hf-co-option-on');
      updateTotals();
      updateRecap();
    });
  });

  paymentRadios.forEach((inp, idx) => {
    inp.addEventListener('change', () => {
      if (!inp.checked) return;
      paymentMethod = idx === 1 ? 'wallet' : 'card';
      syncRadios(paymentRadios, 'hf-co-paytab-on');
      if (payBody) payBody.hidden = paymentMethod === 'wallet';
      if (walletNote) walletNote.hidden = paymentMethod !== 'wallet';
      if (paymentMethod === 'wallet') {
        ['cardNumber', 'expiry', 'cvc', 'cardName'].forEach((k) => clearFieldError(fields[k]));
        refreshAlert();
      }
      updateRecap();
    });
  });

  // Checkboxes (.hf-co-check)
  $$('.hf-co-check').forEach((label) => {
    const inp = $('.hf-co-native', label);
    const box = $('.hf-co-box', label);
    if (!inp || !box) return;
    const sync = () => box.classList.toggle('hf-co-box-off', !inp.checked);
    inp.addEventListener('change', sync);
    sync();
  });

  // Handwritten gift note slip (.hf-co-slip)
  const slip = $('.hf-co-slip');
  const slipInput = slip && $('.hf-co-native', slip);
  const slipBox = slip && $('.hf-co-slipbox', slip);
  const slipTitle = slip && $('.hf-co-sliptitle', slip);
  const slipTitleDefault = slipTitle ? slipTitle.textContent : 'Add a handwritten note →';
  if (slipInput && slipBox) {
    const syncSlip = () => {
      const on = slipInput.checked;
      slipBox.classList.toggle('hf-co-slipbox-on', on);
      slipBox.innerHTML = on ? tickSvg : '';
      if (slipTitle) slipTitle.textContent = on ? 'Handwritten note added' : slipTitleDefault;
    };
    slipInput.addEventListener('change', syncSlip);
    syncSlip();
  }

  // ---- Custom-styled native form fields --------------------------------------------------------------
  const FIELD_CONFIG = [
    { key: 'email',      label: 'Email',                  placeholder: 'you@example.com',      required: true },
    { key: 'firstName',  label: 'First name',             placeholder: 'First name',           required: true },
    { key: 'lastName',   label: 'Last name',              placeholder: 'Last name',            required: true },
    { key: 'address1',   label: 'Address',                placeholder: 'Street address',       required: true },
    { key: 'address2',   label: 'Flat, floor (optional)', placeholder: 'Optional',             required: false },
    { key: 'city',       label: 'Town or city',           placeholder: 'Town or city',         required: true },
    { key: 'postcode',   label: 'Postcode',               placeholder: 'EH6 6QX',              required: true },
    { key: 'cardNumber', label: 'Card number',            placeholder: '0000 0000 0000 0000',  required: true, card: true },
    { key: 'expiry',     label: 'Expires',                placeholder: 'MM / YY',              required: true, card: true },
    { key: 'cvc',        label: 'Security code',          placeholder: '3 digits',             required: true, card: true },
    { key: 'cardName',   label: 'Name on card',           placeholder: 'Name on card',         required: true, card: true },
  ];

  // Clear static design focus and static caret from initial markup
  $$('.hf-co-input-focus', docket).forEach((el) => el.classList.remove('hf-co-input-focus'));
  $$('.hf-co-caret', docket).forEach((el) => el.remove());

  const bankNoEl = $('.hf-co-bankno');
  const bankVals = $$('.hf-co-bankrow .hf-co-bankval');
  const bankNameEl = bankVals[0] || null;
  const bankExpEl = bankVals[1] || null;

  // Card digits kept in memory only (never written to storage; masked on blur)
  let cardDigits = '';
  let cardMasked = false;
  const formatCard = (digits) => digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  const maskCard = (digits) => {
    if (digits.length < 4) return formatCard(digits);
    const last4 = digits.slice(-4);
    return `•••• •••• •••• ${last4}`;
  };
  const formatExpiry = (raw) => {
    const d = raw.replace(/\D/g, '').slice(0, 4);
    if (d.length <= 2) return d;
    return `${d.slice(0, 2)} / ${d.slice(2)}`;
  };

  const fields = {};
  const emailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  FIELD_CONFIG.forEach((cfg) => {
    const input = $(`.hf-co-native[aria-label="${cfg.label}"]`, docket);
    if (!input) return;
    const fieldEl = input.closest('.hf-co-field');
    const boxEl = input.closest('.hf-co-input');
    const valEl = boxEl && $('.hf-co-val', boxEl);
    const okEl = boxEl && $('.hf-co-ok', boxEl);
    const id = `co-${cfg.key}`;
    input.id = id;
    input.value = '';

    // Ensure a valwrap exists so the live caret sits right beside the value
    let wrap = valEl && valEl.parentElement;
    if (valEl && wrap === boxEl) {
      wrap = document.createElement('span');
      wrap.className = 'hf-co-valwrap';
      boxEl.insertBefore(wrap, valEl);
      wrap.appendChild(valEl);
    }
    const caret = document.createElement('span');
    caret.className = 'hf-co-caret hf-co-caret-live';
    caret.setAttribute('aria-hidden', 'true');
    caret.hidden = true;
    if (wrap) wrap.appendChild(caret);

    const errEl = document.createElement('p');
    errEl.className = 'hf-co-err';
    errEl.id = `${id}-err`;
    errEl.hidden = true;
    if (fieldEl) fieldEl.appendChild(errEl);

    const f = { ...cfg, input, fieldEl, boxEl, valEl, okEl, caret, errEl };
    fields[cfg.key] = f;

    const paint = () => {
      let display = input.value;
      if (cfg.key === 'cardNumber') {
        display = cardMasked ? maskCard(cardDigits) : formatCard(cardDigits);
      }
      if (valEl) {
        const empty = !display;
        valEl.textContent = empty ? cfg.placeholder : display;
        valEl.classList.toggle('hf-co-val-empty', empty);
      }
      if (okEl && cfg.key === 'email') {
        okEl.style.opacity = emailValid(input.value) ? '1' : '0';
      }
      updateBankCard();
    };
    f.paint = paint;

    input.addEventListener('focus', () => {
      if (boxEl) boxEl.classList.add('hf-co-input-focus');
      caret.hidden = false;
      if (cfg.key === 'cardNumber' && cardMasked) {
        cardMasked = false;
        input.value = formatCard(cardDigits);
        paint();
      }
    });

    input.addEventListener('blur', () => {
      if (boxEl) boxEl.classList.remove('hf-co-input-focus');
      caret.hidden = true;
      if (cfg.key === 'cardNumber' && cardDigits.length >= 4) {
        cardMasked = true;
        input.value = maskCard(cardDigits);
        paint();
      }
      updateSteps();
      updateRecap();
    });

    input.addEventListener('input', () => {
      if (cfg.key === 'cardNumber') {
        cardDigits = input.value.replace(/\D/g, '').slice(0, 19);
        cardMasked = false;
        input.value = formatCard(cardDigits);
      } else if (cfg.key === 'expiry') {
        input.value = formatExpiry(input.value);
      } else if (cfg.key === 'cvc') {
        input.value = input.value.replace(/\D/g, '').slice(0, 4);
      } else if (cfg.key === 'postcode') {
        input.value = input.value.toUpperCase();
      }
      paint();
      if (input.getAttribute('aria-invalid') === 'true' && !validateField(f)) {
        clearFieldError(f);
        refreshAlert();
      }
      updateSteps();
      updateRecap();
    });

    paint();
  });

  function updateBankCard() {
    if (bankNoEl) {
      bankNoEl.textContent = cardDigits
        ? (cardMasked ? maskCard(cardDigits) : formatCard(cardDigits))
        : '0000 0000 0000 0000';
    }
    if (bankNameEl) {
      const n = fields.cardName?.input.value.trim();
      bankNameEl.textContent = n || 'Your name';
    }
    if (bankExpEl) {
      const e = fields.expiry?.input.value.trim();
      bankExpEl.textContent = e || 'MM / YY';
    }
  }

  // ---- Field validation ------------------------------------------------------------------------------
  function validateField(f) {
    if (!f || !f.required) return null;
    if (f.card && paymentMethod !== 'card') return null;
    const v = f.input.value.trim();
    switch (f.key) {
      case 'email':
        if (!v) return 'Enter your email address.';
        if (!emailValid(v)) return 'Check your email address — it should look like name@example.com.';
        return null;
      case 'firstName':
        return v ? null : 'Enter your first name.';
      case 'lastName':
        return v ? null : 'Enter your last name.';
      case 'address1':
        return v ? null : 'Enter your street address.';
      case 'city':
        return v ? null : 'Enter your town or city.';
      case 'postcode':
        return v.length >= 3 ? null : 'Enter your postcode.';
      case 'cardNumber':
        if (!cardDigits) return 'Enter your card number.';
        if (cardDigits.length < 12) return 'Enter at least 12 digits for the card number.';
        return null;
      case 'expiry': {
        const m = v.match(/^(\d{2})\s*\/\s*(\d{2})$/);
        if (!m) return 'Enter the expiry date as MM / YY.';
        const mm = +m[1];
        if (mm < 1 || mm > 12) return 'Enter a month between 01 and 12.';
        return null;
      }
      case 'cvc':
        return /^\d{3,4}$/.test(v) ? null : 'Enter the 3 or 4 digit security code.';
      case 'cardName':
        return v ? null : 'Enter the name on your card.';
      default:
        return null;
    }
  }

  function showFieldError(f, msg) {
    if (!f) return;
    f.input.setAttribute('aria-invalid', 'true');
    f.input.setAttribute('aria-describedby', f.errEl.id);
    if (f.boxEl) f.boxEl.classList.add('hf-co-input-err');
    f.errEl.textContent = msg;
    f.errEl.hidden = false;
  }

  function clearFieldError(f) {
    if (!f) return;
    f.input.removeAttribute('aria-invalid');
    f.input.removeAttribute('aria-describedby');
    if (f.boxEl) f.boxEl.classList.remove('hf-co-input-err');
    f.errEl.textContent = '';
    f.errEl.hidden = true;
  }

  // ---- Step stubs (01 Bag, 02 Details, 03 Payment, 04 Done) ------------------------------------------
  const steps = $$('.hf-co-step', mast);
  function setStepState(stepEl, mode) {
    if (!stepEl) return;
    stepEl.classList.remove('hf-co-step-now', 'hf-co-step-next');
    stepEl.removeAttribute('aria-current');
    const stateEl = $('.hf-co-stepstate', stepEl);
    if (mode === 'done') {
      if (stateEl) stateEl.innerHTML = `<span class="hf-co-tick">${tickSvg}</span><span>Done</span>`;
    } else if (mode === 'now') {
      stepEl.classList.add('hf-co-step-now');
      stepEl.setAttribute('aria-current', 'step');
      if (stateEl) stateEl.innerHTML = '<span class="hf-co-dot"></span><span>You are here</span>';
    } else {
      stepEl.classList.add('hf-co-step-next');
      if (stateEl) stateEl.innerHTML = '<span>Next</span>';
    }
  }

  function detailsValid() {
    return ['email', 'firstName', 'lastName', 'address1', 'city', 'postcode']
      .every((k) => !validateField(fields[k]));
  }

  function updateSteps() {
    if (steps.length < 3) return;
    if (detailsValid()) {
      setStepState(steps[1], 'done');
      setStepState(steps[2], 'now');
    } else {
      setStepState(steps[1], 'now');
      setStepState(steps[2], 'next');
    }
  }

  // ---- Review recap & Change / Fill in links ---------------------------------------------------------
  const recapRows = reviewCard ? $$('.hf-co-recaprow', reviewCard) : [];

  function setRecapRow(row, text, missing) {
    if (!row) return;
    const left = $('.hf-co-recapleft', row);
    if (!left) return;
    const valNode = left.children[1];
    if (!valNode) return;
    if (missing) {
      valNode.className = 'hf-co-missing';
      valNode.innerHTML = `<span class="hf-co-dot"></span><span>${text}</span>`;
    } else {
      valNode.className = 'hf-co-recapval';
      valNode.textContent = text;
    }
  }

  function updateRecap() {
    if (recapRows.length < 3) return;
    const fn = fields.firstName?.input.value.trim() || '';
    const ln = fields.lastName?.input.value.trim() || '';
    const a1 = fields.address1?.input.value.trim() || '';
    const a2 = fields.address2?.input.value.trim() || '';
    const ct = fields.city?.input.value.trim() || '';
    const pc = fields.postcode?.input.value.trim() || '';
    const addrParts = [`${fn} ${ln}`.trim(), a1, a2, ct, pc].filter(Boolean);
    if (fn && ln && a1 && ct && pc) {
      setRecapRow(recapRows[0], addrParts.join(', '), false);
    } else {
      setRecapRow(recapRows[0], 'Delivery details still to come', true);
    }

    const dCost = deliveryCost();
    const dText = deliveryMethod === 'next'
      ? `Next working day, ${pounds(NEXT_DELIVERY)}`
      : `Standard, 2–4 working days, ${dCost === 0 ? 'free' : pounds(dCost)}`;
    setRecapRow(recapRows[1], dText, false);

    if (paymentMethod === 'wallet') {
      setRecapRow(recapRows[2], 'Phone wallet (approve on your phone)', false);
    } else if (!validateField(fields.cardNumber) && !validateField(fields.expiry) && !validateField(fields.cvc) && !validateField(fields.cardName)) {
      setRecapRow(recapRows[2], `Card ending ${cardDigits.slice(-4)}`, false);
    } else {
      setRecapRow(recapRows[2], 'Card details still to come', true);
    }
  }

  function jumpTo(targetEl, focusEl) {
    if (!targetEl) return;
    targetEl.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), calm.matches ? 0 : 280);
  }

  const recapTargets = [
    [deliveryCard, () => fields.firstName?.input],
    [deliveryCard, () => deliveryRadios.find((r) => r.checked) || deliveryRadios[0]],
    [paymentCard,  () => (paymentMethod === 'card' ? fields.cardNumber?.input : paymentRadios[1])],
  ];
  recapRows.forEach((row, idx) => {
    const link = $('.hf-co-link', row);
    if (!link || !recapTargets[idx]) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const [card, getFocus] = recapTargets[idx];
      jumpTo(card, getFocus());
    });
  });

  // ---- Promo code ------------------------------------------------------------------------------------
  const promoWrap = $('.hf-co-promo');
  const promoLabel = promoWrap && $('.hf-co-promoinput', promoWrap);
  const promoInput = promoLabel && $('.hf-co-native', promoLabel);
  const promoVal = promoLabel && $('.hf-co-val', promoLabel);
  const promoBtn = promoWrap && $('.hf-co-ghost', promoWrap);
  let promoMsg = null;
  if (promoWrap && promoInput && promoVal && promoBtn) {
    promoInput.value = '';
    promoMsg = document.createElement('p');
    promoMsg.className = 'hf-co-promomsg';
    promoMsg.setAttribute('role', 'status');
    promoMsg.hidden = true;
    promoWrap.insertAdjacentElement('afterend', promoMsg);

    const paintPromo = () => {
      const v = promoInput.value.trim();
      promoVal.textContent = v || 'Promo code';
      promoVal.classList.toggle('hf-co-val-empty', !v);
    };
    promoInput.addEventListener('focus', () => promoLabel.classList.add('hf-co-input-focus'));
    promoInput.addEventListener('blur', () => promoLabel.classList.remove('hf-co-input-focus'));
    promoInput.addEventListener('input', () => {
      paintPromo();
      promoMsg.hidden = true;
    });
    const applyPromo = () => {
      const v = promoInput.value.trim();
      promoMsg.textContent = v ? "That code isn't valid." : 'Enter a promo code first.';
      promoMsg.hidden = false;
      live.textContent = promoMsg.textContent;
    };
    promoBtn.addEventListener('click', applyPromo);
    promoInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); applyPromo(); }
    });
    paintPromo();
  }

  // ---- Alert summary above Review --------------------------------------------------------------------
  let alertBox = null;
  if (reviewCard) {
    alertBox = document.createElement('div');
    alertBox.className = 'hf-co-alert';
    alertBox.setAttribute('role', 'alert');
    alertBox.hidden = true;
    const recapEl = $('.hf-co-recap', reviewCard);
    if (recapEl) recapEl.insertAdjacentElement('beforebegin', alertBox);
  }

  function currentInvalid() {
    const out = [];
    FIELD_CONFIG.forEach((cfg) => {
      const f = fields[cfg.key];
      const msg = validateField(f);
      if (msg) out.push({ f, msg });
    });
    return out;
  }

  function refreshAlert() {
    if (!alertBox || alertBox.hidden) return;
    const bad = currentInvalid();
    if (!bad.length) {
      alertBox.hidden = true;
      alertBox.innerHTML = '';
      return;
    }
    renderAlert(bad);
  }

  function renderAlert(bad) {
    if (!alertBox) return;
    alertBox.innerHTML = '';
    const heading = document.createElement('p');
    heading.className = 'hf-co-alerttitle';
    heading.textContent = bad.length === 1
      ? 'One detail is missing before we can pack your box:'
      : `${bad.length} details are missing before we can pack your box:`;
    const list = document.createElement('ul');
    list.className = 'hf-co-alertlist';
    bad.forEach(({ f, msg }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${f.input.id}`;
      a.textContent = `${f.label}: ${msg}`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        jumpTo(f.boxEl || f.fieldEl, f.input);
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    alertBox.append(heading, list);
    alertBox.hidden = false;
  }

  // ---- Place order (both buttons) --------------------------------------------------------------------
  async function submitOrder() {
    FIELD_CONFIG.forEach((cfg) => clearFieldError(fields[cfg.key]));
    const bad = currentInvalid();
    if (bad.length) {
      bad.forEach(({ f, msg }) => showFieldError(f, msg));
      renderAlert(bad);
      live.textContent = `${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} attention.`;
      jumpTo(bad[0].f.boxEl || bad[0].f.fieldEl, bad[0].f.input);
      return;
    }

    // Build non-sensitive order summary (never store full card number or security code)
    let seq = 142;
    try {
      const prev = parseInt(localStorage.getItem(SEQ_KEY) || '', 10);
      seq = Number.isFinite(prev) ? prev + 1 : 142;
      localStorage.setItem(SEQ_KEY, String(seq));
    } catch { /* ignore */ }
    const num4 = String(seq).padStart(4, '0');
    const pairNo = String(((seq - 128) % 500 + 500) % 500 || 14).padStart(3, '0');
    const dCost = deliveryCost();
    const total = Math.round((subtotal + dCost) * 100) / 100;

    // Ensure composite images for any custom items are resolved
    const orderItems = await Promise.all(items.map(async (item, idx) => ({
      key: item.key,
      name: item.name || item.title,
      title: item.title || item.name,
      desc: item.desc || '',
      detail: itemDetailText(item),
      size: item.size ?? null,
      qty: item.qty,
      price: item.price,
      code: item.code || '',
      image: resolvedThumbs.get(idx) || await resolvePicture(item),
    })));

    const order = {
      orderNumber: `NE-${num4}`,
      boxNumber: num4,
      pairNumber: pairNo,
      trackingCode: `NE${num4}GB`,
      placedAt: new Date().toISOString(),
      customer: {
        firstName: fields.firstName.input.value.trim(),
        lastName: fields.lastName.input.value.trim(),
        email: fields.email.input.value.trim(),
      },
      address: {
        line1: fields.address1.input.value.trim(),
        line2: fields.address2?.input.value.trim() || '',
        city: fields.city.input.value.trim(),
        postcode: fields.postcode.input.value.trim(),
      },
      delivery: {
        method: deliveryMethod,
        label: deliveryMethod === 'next' ? 'Next working day' : 'Standard delivery',
        cost: dCost,
      },
      payment: {
        method: paymentMethod,
        label: paymentMethod === 'wallet'
          ? 'Phone wallet'
          : `Card ending ${cardDigits.slice(-4)}`,
      },
      giftNote: Boolean(slipInput && slipInput.checked),
      items: orderItems,
      totalQty,
      subtotal,
      total,
      vat: Math.round((total / 6) * 100) / 100,
    };

    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
      localStorage.setItem(BAG_KEY, '[]');
    } catch { /* ignore private mode */ }

    location.href = 'confirmation.html';
  }

  orderButtons.forEach((btn) => btn.addEventListener('click', submitOrder));

  // Initial sync
  syncRadios(deliveryRadios, 'hf-co-option-on');
  syncRadios(paymentRadios, 'hf-co-paytab-on');
  updateTotals();
  updateSteps();
  updateRecap();
})();
