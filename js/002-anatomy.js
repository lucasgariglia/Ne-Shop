// Anatomy, Apple-style sticky scroll with a frame sequence.
// The section (desktop, 1140, 960) or the drawing (tablet, mobile) pins; scrolling plays 72 video frames:
// the finished shoe comes apart into its three parts and the numbered pins fade in. Scrolling back reverses it.
// The video stays on screen to the end; the exploded drawing is never faded in over it.
// No script, the editor canvas and reduced motion show the exploded drawing, unpinned. So does a failed frame load.
(() => {
  const LARGE = ["assets/yk0l9XBCLTCH9LKJZBEMB-an-L-00.webp", "assets/B86rJscgqu1uVvwt1d-re-an-L-01.webp", "assets/A6hsCk6mWdSrZUvswxIN1-an-L-02.webp", "assets/9KByvKsk2iTPtUWSiWZIH-an-L-03.webp", "assets/6_fyt9Gw5fe3YspZs6Kc9-an-L-04.webp", "assets/8qJzMm82C6I5DjbhKdUC9-an-L-05.webp", "assets/DZM77qWCWk2OCpNl4vhsX-an-L-06.webp", "assets/v1RMY1t_dc10j_4FOBCbE-an-L-07.webp", "assets/C2Le3nYlCV4phabN2WdnX-an-L-08.webp", "assets/9tvQtgkC29sId8ZB7YpWN-an-L-09.webp", "assets/N-j6eMFYNvmeAv0jlxftA-an-L-10.webp", "assets/OkcaUlevxBgcuBZSDrwJC-an-L-11.webp", "assets/zuov6LKK5fKmRcMA4L1J7-an-L-12.webp", "assets/juMgZ4gBrBDJns6js2PTV-an-L-13.webp", "assets/Iu7_pZTwwZ6Rlt3CO5rD--an-L-14.webp", "assets/qQOH1e_-W3uyt0uWWxiQp-an-L-15.webp", "assets/9g_9vIHvTpH-U1-KtfelN-an-L-16.webp", "assets/6oMRQfDCB619Mx9dB76Kq-an-L-17.webp", "assets/OIpQimIxLe7-SdXqlDHaW-an-L-18.webp", "assets/C4HF0fFNktrSfQIKbpGBl-an-L-19.webp", "assets/WThqt2WAzCyPmlM-GF89Y-an-L-20.webp", "assets/ql8UrjPn2929DIGJs_2G--an-L-21.webp", "assets/SgKLyrDHkY0B-u4TV95GY-an-L-22.webp", "assets/ShTJZC0FZzogGEbCL8NYt-an-L-23.webp", "assets/cqrqqZcLNxLwYMZDmPIC4-an-L-24.webp", "assets/rZWOZRcXcmNAy3zDe_GkE-an-L-25.webp", "assets/1qiLclp976QqjCAyIRZ9p-an-L-26.webp", "assets/KAQhj93vv7CqP3_95GsHV-an-L-27.webp", "assets/JEqpzpE3Z9BrDwsH71s7T-an-L-28.webp", "assets/Cu4W3WYH4f4UyCUB5BHaU-an-L-29.webp", "assets/fR6qaTru7qh3_RDX1c9w6-an-L-30.webp", "assets/xy_oHEh4iI8nZtHKwF65M-an-L-31.webp", "assets/T5xM3xbhlspmbRauPFc4N-an-L-32.webp", "assets/OxLwcLrwqe2DTijNnAVEY-an-L-33.webp", "assets/fn0huOz5ruxhzFZIlkVpv-an-L-34.webp", "assets/13m5bIa4VXpRMQDApDhEY-an-L-35.webp", "assets/DIEtbSrHJCPYQ135rl86j-an-L-36.webp", "assets/iwaYYi_cpN0peJJYCLV85-an-L-37.webp", "assets/moBiusmJ8EYpPY_CIMYD_-an-L-38.webp", "assets/a-29wC4GfupRTPAEhMMO--an-L-39.webp", "assets/iipFt3WQjAzRPfRN_UQG3-an-L-40.webp", "assets/h4cmNs-6eg6rjuDiwMvpW-anv-L-41.webp", "assets/cwK1dYyVC-LdfFFz3RyrX-anv-L-42.webp", "assets/R1zJ_P8qVIjo9TpHuhqTH-anv-L-43.webp", "assets/u_PGDHMAuFFDYknzOnJiz-anv-L-44.webp", "assets/IABPqqEA5vszQZ82fdVpc-anv-L-45.webp", "assets/ZrEbIYM7eIytzCd8WyzdH-anv-L-46.webp", "assets/sUb1H6JNSKsbUgf5tlhfg-anv-L-47.webp", "assets/OTri-ZYL-vej4d6U3E_2C-anv-L-48.webp", "assets/wAcc1hue4-1sbcoq2lFFb-anv-L-49.webp", "assets/G9S_4-6gX97gZMOW2mvCO-anv-L-50.webp", "assets/Bl0KTQBCZ7W7i2tmlztVD-anv-L-51.webp", "assets/cZlZGiTzckfXzmxeHZ3y2-anv-L-52.webp", "assets/rNime0ckGoZkEKH1JL4H5-anv-L-53.webp", "assets/1RrKOfQB43qMGWVW5TPHn-anv-L-54.webp", "assets/C1WUhbzg7AfvCUdjc8cBe-anv-L-55.webp", "assets/Qknk8G2lVLJfnHyw6kTXe-anv-L-56.webp", "assets/MC2dUwghi8o8XM0aru62x-anv-L-57.webp", "assets/hrFp3A9TEJLG-pW8qRPUy-anv-L-58.webp", "assets/9JKMZ_9pErx280-coWSfZ-anv-L-59.webp", "assets/fVv8VPK2RgrP7Q_b37Qj2-anv-L-60.webp", "assets/oIvx1me2plduT7I1Ll2wg-anv-L-61.webp", "assets/NejcGT_QOlbOjWSIuR_BB-anv-L-62.webp", "assets/jShcxifAWmQHYx20PcGL8-anv-L-63.webp", "assets/aOO_JCMIUImrQaAKIWPq5-anv-L-64.webp", "assets/QtEXG-DGynFW93A-GjROz-anv-L-65.webp", "assets/7CElGchthhugE-uhP_gYR-anv-L-66.webp", "assets/NGCRC46lImRwBVE0BfeMJ-anv-L-67.webp", "assets/MA7XC7SI36PowJQ4lXZIp-anv-L-68.webp", "assets/6-pnFBeJQfrhsN32x-dUN-anv-L-69.webp", "assets/iF-W2JiZ1R3sAWX0oAKvL-anv-L-70.webp", "assets/fC-qK3eVCii9CrXwyjm90-anv-L-71.webp"];
  const SMALL = ["assets/AyYfOLhf_EUbv86oEWIi9-an-S-00.webp", "assets/rIEcM2_Jt55LTY32zLXzt-an-S-01.webp", "assets/Em2k1cTIUPzOFclvXm1F4-an-S-02.webp", "assets/dJJD2HCTZ40w70CcTb4uB-an-S-03.webp", "assets/0p-ApomLDAevhhHRMgcRQ-an-S-04.webp", "assets/6xCiVLTSIH07bVeCdUQ2g-an-S-05.webp", "assets/FDNjgdjimGHh7nqBPPbv7-an-S-06.webp", "assets/qqHtL-1OHGynqttTn9NcJ-an-S-07.webp", "assets/fc83iAJgHhCbTufxc98MJ-an-S-08.webp", "assets/qQ-O8dqJGBxBI5q-7mG_S-an-S-09.webp", "assets/M-g4h5dgh1T8Bf5f7_OXs-an-S-10.webp", "assets/Rhz-SaOEKf00n3nldv-Vu-an-S-11.webp", "assets/g_7gahmSV1xyu_6xVPYVV-an-S-12.webp", "assets/lduj7zoe41p9PdGzEo-3C-an-S-13.webp", "assets/YjdXT8SdZw9yMVkHDxDJ3-an-S-14.webp", "assets/yln96C06nEtqReIXK7Nx--an-S-15.webp", "assets/loLbnx7EDZjFzwX_A8wzS-an-S-16.webp", "assets/TYMqDhLbMRp9zTDU_qEMZ-an-S-17.webp", "assets/V23fGnvp9u86RWPgreUVs-an-S-18.webp", "assets/G4gbP6E6PXsj3dExXYhVI-an-S-19.webp", "assets/mLA1YFmFSswFqNd1bkODX-an-S-20.webp", "assets/XSc5VhpA6RkO-CWXGhn33-an-S-21.webp", "assets/oEtjLM_hWmx63C8go1l9_-an-S-22.webp", "assets/RLqhMjR36MA3ptyhzIba5-an-S-23.webp", "assets/bBXKPqcJ7fbyw6RjOey_L-an-S-24.webp", "assets/ILjAKjaAfAAdG0tDWaIBD-an-S-25.webp", "assets/iPIIVzjn_7RWb6vVCO_qb-an-S-26.webp", "assets/EcUvUu-FT-E7bshY-jS7P-an-S-27.webp", "assets/4ntnJww3XRWQVwIsB6-Hj-an-S-28.webp", "assets/M8nWH8EYelRLY8Jjf3rif-an-S-29.webp", "assets/Xb8Dk6Dgt4LNBDlxYrRTj-an-S-30.webp", "assets/CtuO1g-Bmmd1W2zHkOBhq-an-S-31.webp", "assets/iSGRaivsoMiNcHWIczNdO-an-S-32.webp", "assets/f5eS47Vc5B0czQqYp6KMf-an-S-33.webp", "assets/o-SrfyFrSsNfxdi_PyjMa-an-S-34.webp", "assets/UTJ1TzXN--imYLrCeE6DC-an-S-35.webp", "assets/LSaYCJzh7YNARo3VBV6pU-an-S-36.webp", "assets/s7nA04x-8j1Fvb0qO9EGe-an-S-37.webp", "assets/uCmutb32MmBvFwx_XAQc1-an-S-38.webp", "assets/FRB0q5mL2g8oZp1WXbZgs-an-S-39.webp", "assets/_S39z1D6ZoxVhb7TnPwtC-an-S-40.webp", "assets/pzV-ZPA5T5sW0ywQIwH-H-anv-S-41.webp", "assets/Oui5oO4pbVyY7BiiBQnWo-anv-S-42.webp", "assets/OcI_KQbm9Qe7DoJfbJKc4-anv-S-43.webp", "assets/laY8dHcFNEvqvqEHlDXok-anv-S-44.webp", "assets/3OkphAXOJ8rvmcc9wVMi0-anv-S-45.webp", "assets/C-Yd6kK4XdnwdkjoEuU5--anv-S-46.webp", "assets/4fWKpaknwNYB5kiAiVSA7-anv-S-47.webp", "assets/RE2lS76YmTsyeBp0FH8tv-anv-S-48.webp", "assets/hUU6U73NQiH3SJICsnEvT-anv-S-49.webp", "assets/cNgN3tJysExTGSUaqxz7J-anv-S-50.webp", "assets/jWv5eVu16a7zO0cUSGvcL-anv-S-51.webp", "assets/sAC7jvtKT6pd0ckkXGGJe-anv-S-52.webp", "assets/Ko5e2IZ9kzq5_bSxZ8WAZ-anv-S-53.webp", "assets/jkWQasXCcNPHxKavOXZXz-anv-S-54.webp", "assets/bIKkghSdmGlXATat4OtHs-anv-S-55.webp", "assets/6GTKCmGSpRPYiFk0pqYzC-anv-S-56.webp", "assets/q9JqpS4FjnAyFJ9KUua3c-anv-S-57.webp", "assets/A5pbBP1Ku9DUr8ZMVNw3S-anv-S-58.webp", "assets/vxAMIpaL2aMGixx2-UGAa-anv-S-59.webp", "assets/tAKiTjyY9MErhY-lRM0pl-anv-S-60.webp", "assets/Twevw_p-s4DEvP_BwBmdt-anv-S-61.webp", "assets/YnDki5qPd2kzaQ0-0HUTM-anv-S-62.webp", "assets/cWKBB_KS3N1TwYgqvW4ij-anv-S-63.webp", "assets/5FMs11A2Zv6mj832lH8HI-anv-S-64.webp", "assets/8Eog6WmDiiXqQQ8FkHx2O-anv-S-65.webp", "assets/fh0IU5ddaUt4Bcgovp3pP-anv-S-66.webp", "assets/YdwXAY_X31Js2nEhvDR2O-anv-S-67.webp", "assets/useSDrRFMHyGT8Hd0Z2Pe-anv-S-68.webp", "assets/znUxgRx0t39DsvCb4Ktxi-anv-S-69.webp", "assets/59Y903TwDatxq0SvK8aKW-anv-S-70.webp", "assets/kYQWxDf-jUXoyjzXmJIWE-anv-S-71.webp"];
  const sec = document.querySelector('.hf-an');
  const row = sec && sec.querySelector('.hf-an-row');
  const view = sec && sec.querySelector('.hf-an-view');
  if (!row || !view || !view.querySelector('.hf-an-layer')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sec.classList.add('hf-an-armed');
  const layers = [...view.querySelectorAll('.hf-an-layer')];
  const marks = [1, 2, 3].map((n) => [...view.querySelectorAll(`.hf-an-pin-${n}, .hf-an-leader-${n}`)]);
  const clamp = (t) => Math.max(0, Math.min(1, t));
  let pinned = null, offset = 0, range = 1;

  // frame player: a canvas in place of the layers, under the pins
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none;visibility:hidden';
  view.insertBefore(canvas, layers[layers.length - 1].nextSibling);
  const ctx = canvas.getContext('2d');
  let frames = null, shown = false, ready = false, lastDrawn = -1;
  const drawing = (on) => { layers.forEach((l) => { l.style.visibility = on ? '' : 'hidden'; }); canvas.style.visibility = on ? 'hidden' : 'visible'; };
  drawing(false);
  function show() { if (shown) return; shown = true; size(); }
  function load() {
    if (frames) return;
    const list = view.clientWidth * Math.min(devicePixelRatio || 1, 2) > 520 ? LARGE : SMALL;
    frames = list.map((src) => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; });
    frames[0].decode().then(() => { show(); draw(); }).catch(() => null);   // the finished shoe appears first
    Promise.all(frames.map((im) => im.decode().catch(() => null))).then(() => {
      if (frames.some((im) => !im.naturalWidth)) { shown = false; drawing(true); return; }
      ready = true; show(); lastDrawn = -1; draw();
    });
  }
  function size() {
    const r = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(view.clientWidth * r); canvas.height = Math.round(view.clientHeight * r);
    lastDrawn = -1;
  }

  // The video's grey is not exactly the page's grey and shades from top to bottom, so each row's background is read
  // from the frame's side margins and swapped for the page colour: no visible box. The white parts are deepened a
  // touch so they stay readable against the pale page. Recent frames are cached.
  let bg = [232, 234, 237];
  for (let el = view; el; el = el.parentElement) {
    const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g);
    if (m && (m.length < 4 || +m[3] > 0.9)) { bg = m.slice(0, 3).map(Number); break; }
  }
  const cache = new Map();
  function paint(i) {
    const W = canvas.width, H = canvas.height, key = i + ':' + W + 'x' + H;
    let img = cache.get(key);
    if (!img) {
      ctx.drawImage(frames[i], 0, 0, W, H);
      img = ctx.getImageData(0, 0, W, H);
      const p = img.data, edge = Math.max(4, Math.round(Math.min(W, H) * 0.02));
      const m = Math.max(4, Math.round(W * 0.022)), rad = Math.round(H * 0.017);
      const side = (from) => {                                       // background colour per row, smoothed vertically
        const raw = new Float32Array(H * 3), out = new Float32Array(H * 3);
        for (let y = 0; y < H; y++) for (let x = from; x < from + m; x++) for (let c = 0; c < 3; c++) raw[y * 3 + c] += p[(y * W + x) * 4 + c] / m;
        for (let y = 0; y < H; y++) for (let k = -rad; k <= rad; k++) for (let c = 0; c < 3; c++) out[y * 3 + c] += raw[Math.max(0, Math.min(H - 1, y + k)) * 3 + c] / (2 * rad + 1);
        return out;
      };
      const L = side(1), R = side(W - m - 1), g = [0, 0, 0];
      for (let y = 0; y < H; y++) {
        const ey = Math.min(y, H - 1 - y);
        for (let x = 0; x < W; x++) {
          const o = (y * W + x) * 4, t = x / (W - 1);
          for (let c = 0; c < 3; c++) g[c] = p[o + c] - (L[y * 3 + c] * (1 - t) + R[y * 3 + c] * t);
          const obj = clamp((Math.max(Math.abs(g[0]), Math.abs(g[1]), Math.abs(g[2])) - 3) / 8);
          const white = clamp(((p[o] + p[o + 1] + p[o + 2]) / 3 - 190) / 30) * clamp((30 - (Math.max(p[o], p[o + 1], p[o + 2]) - Math.min(p[o], p[o + 1], p[o + 2]))) / 15);
          const a = obj * Math.min(1, Math.min(x, W - 1 - x, ey) / edge);
          for (let c = 0; c < 3; c++) p[o + c] = bg[c] + (g[c] - 8 * white) * a;
          p[o + 3] = 255;
        }
      }
      cache.set(key, img);
      if (cache.size > 24) cache.delete(cache.keys().next().value);
    }
    ctx.putImageData(img, 0, 0);
  }

  // which element is pinned in this layout, how far into its track it sits, and how long the pinned stretch is
  function measure() {
    pinned = getComputedStyle(row).position === 'sticky' ? row : getComputedStyle(view).position === 'sticky' ? view : null;
    if (!pinned) return;
    const track = pinned.parentElement;
    const keep = pinned.style.position;
    pinned.style.position = 'static';
    offset = pinned.getBoundingClientRect().top - track.getBoundingClientRect().top;
    pinned.style.position = keep;
    const padBottom = parseFloat(getComputedStyle(track).paddingBottom) || 0;
    range = Math.max(1, track.offsetHeight - padBottom - offset - pinned.offsetHeight);
  }
  function progress() {
    if (!pinned) { const r = view.getBoundingClientRect(); return clamp((innerHeight * 0.85 - r.top) / (innerHeight * 0.6)); }
    const top = parseFloat(getComputedStyle(pinned).top) || 0;
    return clamp((top - offset - pinned.parentElement.getBoundingClientRect().top) / range);
  }
  function draw() {
    queued = false;
    const p = progress();
    if (!frames) { const r = sec.getBoundingClientRect(); if (r.top < innerHeight * 2.5 && r.bottom > -innerHeight) load(); }
    const t = clamp(p / 0.82);                                       // frames play over the first 82% of the pinned scroll
    if (shown) {
      const i = ready ? Math.round(t * (frames.length - 1)) : 0;
      if (i !== lastDrawn) { paint(i); lastDrawn = i; }
    }
    marks.forEach((els, n) => {                                      // pins 1, 2, 3 fade in one after another
      const o = clamp((p - 0.83 - n * 0.045) / 0.07);
      els.forEach((el) => { el.style.opacity = String(o); });
    });
  }
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', onScroll, { passive: true });
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { measure(); if (shown) { cache.clear(); size(); } draw(); }, 150); });
  measure(); draw();
  if (document.fonts) document.fonts.ready.then(() => { measure(); draw(); });
})();
