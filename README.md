# Klin N Fix website

All files sit at the top level. No folders.

| File | What to change |
|---|---|
| `index.html` | Home page text. Each text has `lang="id"` (Indonesian) and `lang="en"` (English). Edit both. |
| `<service>.html` (19 files, e.g. `cat-coating.html`) | One page per service. Same two-language text. |
| `style.css` | Colours and sizes. Colours are at the top, under `:root`. |
| `script.js` | Language switch, menu, quotation form. Line `var FORM_ENDPOINT = ''` sets where the form goes (empty = WhatsApp). |
| `hero.jpg`, `gallery-1.jpg` to `gallery-5.jpg` | Photos. Upload a new file with the **same name** to replace one. |
| `logo.png`, `favicon.png`, `icon-*.png` | Logo and icons. |
| `vercel.json` | Makes `/cat-coating` work without `.html`. Do not delete. |

Photos: JPG, about 1200 px wide, under 300 KB.
