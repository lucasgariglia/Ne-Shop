// Order confirmation page interactions (confirmation.html):
// - Populates the page from localStorage ('ne-last-order-v1') saved by checkout.html
// - If opened directly with no saved order, keeps the sample order as drawn
// - Wires "Print the receipt" (window.print) and the size-swap chips
(() => {
  const hero = document.querySelector('.hf-cf-hero');
  if (!hero) return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ORDER_KEY = 'ne-last-order-v1';
  const pounds = (n) => {
    const v = Math.round(n * 100) / 100;
    return `£${Number.isInteger(v) ? v : v.toFixed(2)}`;
  };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const pad2 = (n) => String(n).padStart(2, '0');

  function addWorkingDays(base, count) {
    const d = new Date(base.getTime());
    let left = count;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1;
    }
    return d;
  }
  const fmtDay = (d) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const fmtPlacedShort = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const fmtPlacedLong = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

  function setMultiline(el, lines) {
    if (!el) return;
    el.textContent = '';
    lines.filter(Boolean).forEach((line, idx) => {
      if (idx > 0) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(line));
    });
  }

  // ---- Print receipt ---------------------------------------------------------------------------------
  $$('[data-print-receipt]').forEach((btn) => {
    btn.style.cursor = 'pointer';
    btn.addEventListener('click', () => window.print());
  });

  // ---- Size swap chips -------------------------------------------------------------------------------
  const sizeWrap = $('.hf-cf-sizes');
  const sizeChips = sizeWrap ? $$('.hf-cf-size', sizeWrap) : [];
  function bindSizeChips() {
    sizeChips.forEach((chip) => {
      chip.setAttribute('role', 'button');
      chip.setAttribute('tabindex', '0');
      chip.setAttribute('aria-pressed', String(chip.classList.contains('hf-cf-size-on')));
      const choose = () => {
        sizeChips.forEach((other) => {
          const on = other === chip;
          other.classList.toggle('hf-cf-size-on', on);
          other.setAttribute('aria-pressed', String(on));
        });
      };
      chip.addEventListener('click', choose);
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
      });
    });
  }

  // ---- Hydrate from saved order (if present) ---------------------------------------------------------
  let order = null;
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (raw) order = JSON.parse(raw);
  } catch { order = null; }

  if (!order || !order.customer || !Array.isArray(order.items) || !order.items.length) {
    bindSizeChips();
    return;
  }

  const placed = new Date(order.placedAt || Date.now());
  const fullName = `${order.customer.firstName || ''} ${order.customer.lastName || ''}`.trim();
  const firstName = order.customer.firstName || 'friend';
  const isNext = order.delivery?.method === 'next';
  const dispatchDate = addWorkingDays(placed, 1);
  const arriveWindow = isNext
    ? fmtDay(dispatchDate)
    : `${fmtDay(addWorkingDays(placed, 2))} – ${fmtDay(addWorkingDays(placed, 4))}`;

  // Hero kicker & order facts
  const kickerSub = $('.hf-cf-kicker .hf-cf-narrow', hero);
  if (kickerSub) kickerSub.textContent = `${order.orderNumber} · thank you, ${firstName}`;

  const metaVals = $$('.hf-cf-meta .hf-cf-metaval', hero);
  if (metaVals[0]) metaVals[0].textContent = fmtPlacedShort(placed);
  if (metaVals[1]) metaVals[1].textContent = arriveWindow;
  if (metaVals[2]) metaVals[2].textContent = order.customer.email || '';

  // Circular box stamp
  const stamp = $('.hf-cf-stamp', hero);
  if (stamp) {
    const tp = $('textPath', stamp);
    if (tp && order.boxNumber) {
      const seg = `PACKED BY HAND · LEITH STUDIO · BOX NO. ${order.boxNumber} · `;
      tp.textContent = seg + seg;
    }
    const texts = $$('text', stamp);
    if (texts[1]) texts[1].textContent = `${pad2(placed.getDate())}.${pad2(placed.getMonth() + 1)}`;
    if (texts[2]) texts[2].textContent = String(placed.getFullYear());
  }

  // Delivery tracker
  const track = $('.hf-cf-track');
  if (track) {
    const updatedEl = $('.hf-cf-trackhead .hf-cf-narrow', track);
    if (updatedEl) updatedEl.textContent = `Updated ${pad2(placed.getHours())}:${pad2(placed.getMinutes())}`;
    const stops = $$('.hf-cf-stop', track);
    if (stops[1]) {
      const m = $('.hf-cf-muted', stops[1]);
      if (m) m.textContent = isNext ? 'Today, before 3pm' : fmtDay(dispatchDate);
    }
    if (stops[2]) {
      const m = $('.hf-cf-muted', stops[2]);
      if (m) m.textContent = arriveWindow;
    }
    const trackingEl = $('.hf-cf-courier .hf-cf-stopname', track);
    if (trackingEl && order.trackingCode) trackingEl.textContent = order.trackingCode;
  }

  // Packing list ("What's in the box")
  const listRows = $('.hf-cf-listrows');
  const rowTpl = listRows && $('.hf-cf-listrow', listRows);
  if (listRows && rowTpl) {
    const tpl = rowTpl.cloneNode(true);
    listRows.innerHTML = '';
    const appendRow = (text) => {
      const li = tpl.cloneNode(true);
      const span = li.lastElementChild;
      if (span) span.textContent = text;
      listRows.appendChild(li);
    };
    order.items.forEach((item) => {
      const detail = (item.detail || '').replace(/\s*·\s*/g, ', ');
      const qtySuffix = item.qty > 1 ? ` × ${item.qty}` : '';
      appendRow(`${item.name}${detail ? `, ${detail}` : ''}${qtySuffix}`);
    });
    appendRow('Care card');
    if (order.giftNote) appendRow('Your handwritten gift note');
    appendRow('A note from Ana');
  }

  // Receipt ("Order ticket")
  const till = $('.hf-cf-till');
  if (till) {
    const paperNo = $('.hf-cf-paperno', till);
    if (paperNo) paperNo.textContent = order.orderNumber;

    const rowsEl = $('.hf-cf-rows', till);
    const lineTpl = rowsEl && $('.hf-cf-rowline', rowsEl);
    if (rowsEl && lineTpl) {
      const tpl = lineTpl.cloneNode(true);
      rowsEl.innerHTML = '';
      order.items.forEach((item) => {
        const row = tpl.cloneNode(true);
        const img = $('.hf-cf-rowimg', row);
        const name = $('.hf-cf-rowname', row);
        const sub = $('.hf-cf-muted', row);
        const val = $('.hf-cf-rowval', row);
        if (img && item.image) { img.src = item.image; img.alt = item.title || item.name || ''; }
        if (name) name.textContent = item.qty > 1 ? `${item.name} × ${item.qty}` : item.name;
        if (sub) sub.textContent = (item.detail || '').replace(/\s*·\s*/g, ', ');
        if (val) val.textContent = pounds(item.price * item.qty);
        rowsEl.appendChild(row);
      });
    }

    const sumLines = $$('.hf-cf-sumline', till);
    if (sumLines[0]) {
      const lbl = $('.hf-cf-muted', sumLines[0]);
      const val = $('.hf-cf-rowval', sumLines[0]);
      if (lbl) lbl.textContent = `Subtotal, ${order.totalQty === 1 ? '1 item' : `${order.totalQty} items`}`;
      if (val) val.textContent = pounds(order.subtotal);
    }
    if (sumLines[1]) {
      const lbl = $('.hf-cf-muted', sumLines[1]);
      const val = $('.hf-cf-rowval', sumLines[1]);
      if (lbl) lbl.textContent = order.delivery?.label || 'Standard delivery';
      if (val) val.textContent = order.delivery?.cost ? pounds(order.delivery.cost) : 'Free';
    }
    const vatNote = $('.hf-cf-totalline .hf-cf-muted', till);
    if (vatNote) vatNote.textContent = `Includes VAT of £${Number(order.vat || 0).toFixed(2)}`;
    const totalEl = $('.hf-cf-total', till);
    if (totalEl) totalEl.textContent = pounds(order.total);

    const pairVals = $$('.hf-cf-pairval', till);
    if (pairVals[0]) {
      const street = [order.address?.line1, order.address?.line2].filter(Boolean).join(', ');
      const cityLine = [order.address?.city, order.address?.postcode].filter(Boolean).join(' ');
      setMultiline(pairVals[0], [fullName, street, cityLine]);
    }
    if (pairVals[1]) {
      setMultiline(pairVals[1], [order.payment?.label || 'Card', fmtPlacedLong(placed)]);
    }

    const thanks = $('.hf-cf-thanks', till);
    if (thanks) thanks.textContent = `Thank you, ${firstName}`;
  }

  // Edition certificate
  const cert = $('.hf-cf-cert');
  if (cert) {
    const big = $('.hf-cf-certbig', cert);
    if (big && order.pairNumber) big.textContent = order.pairNumber;
    const madeEls = $$('.hf-cf-made', cert);
    if (madeEls[0] && fullName) madeEls[0].textContent = fullName;
    const firstShoe = order.items.find((i) => i.size != null && i.size !== '') || order.items[0];
    if (madeEls[1] && firstShoe) {
      madeEls[1].textContent = firstShoe.title || firstShoe.name;
    }
  }

  // Size swap chips centered on ordered shoe size
  const sizedItem = order.items.find((i) => typeof i.size === 'number' && !Number.isNaN(i.size));
  if (sizedItem && sizeChips.length === 3) {
    const base = Math.min(12.5, Math.max(3.5, sizedItem.size));
    const vals = [base - 0.5, base, base + 0.5];
    sizeChips.forEach((chip, idx) => {
      chip.textContent = String(vals[idx]);
      chip.classList.toggle('hf-cf-size-on', vals[idx] === sizedItem.size);
    });
  }
  bindSizeChips();
})();
