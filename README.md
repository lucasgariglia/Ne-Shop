# Ne. site (static)

Home, Shop and Product as plain files, exported from Instatic on 2 Dec 2026; Checkout and Order confirmation added the
same day (all five layouts drawn; the form and the bag are not connected yet). This folder is now the master.

| Folder or file | What it is |
|---|---|
| `index.html`, `shop.html`, `product.html`, `checkout.html`, `confirmation.html` | The pages. Links between pages use `.html`. |
| `css/style.css` | All styles for all pages (classes start with `hf-`). Desktop sizes are `calc(N * var(--u))`: change only N. |
| `css/reset.css`, `css/framework.css` | Base styles |
| `js/` | Shared scripts, loaded by every page (menu, bag, filters, colours, animations...) |
| `assets/` | Pictures (many sizes of each) and fonts |

- Keep the pages in this folder, so `css/`, `js/` and `assets/` paths keep working.
- Preview with the menu, bag and animations running: `python3 tools/serve.py` in the Shoes Shop folder, then open
  http://127.0.0.1:61800/ne-site/index.html
- Layouts (3 Dec 2026), as in the skills: the page canvas is full width (hero, bands, footer, backgrounds, rail); the
  content inside is fixed px per layout and centred (desktop 1600 column, scales 1600-3840; 1040 / 848 / 688 / 350).
  % only where the skills use it: full-width canvas parts (`width: 100%`), centring (`calc(50% + N)`), the mobile
  `max-width: 100%` safety (block "phones narrower than 390" at the end of style.css), overlays (menu, bag, compare),
  the price slider fill, and parts that fill a fixed box (dashed lines, photo in its frame, invisible form fields).
- Shared parts (header, footer, menu) are repeated in each page. Style changes in `css/style.css` apply everywhere.
