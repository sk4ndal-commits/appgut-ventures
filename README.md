# appgut-ventures.de

Static website for Appgut Ventures (process automation & AI), hosted on GitHub Pages.

| Path | Page |
| --- | --- |
| `/` | German landing page (`index.html`) |
| `/en/` | English landing page (`en/index.html`) |
| `/impressum.html` | Impressum (German) |
| `/datenschutz.html` | Datenschutzerklärung (German) |
| `/en/legal-notice.html` | Legal notice (English translation) |
| `/en/privacy.html` | Privacy policy (English translation) |
| `/de/` | Redirect to `/` (old German URL) |

- Styles: `assets/site.css`. Savings calculator: `assets/calculator.js` (runs only in the browser).
- Process example (`#beispiel` / `#example`): `assets/prozess-demo.js`, texts for both languages in one file. The 3D library three.js 0.160.0 (MIT) is self-hosted in `assets/vendor/` and loads only after a click; before that, the preview images `assets/img/prozess-demo*.jpg` are shown. If you change timings, also update the default figures in the table on both landing pages.
- Fonts Inter and Space Grotesk are self-hosted in `assets/fonts/` (SIL Open Font License). No cookies, no tracking, no external requests.
- Booking buttons open an email to `hello@appgut-ventures.de`. To switch to Calendly later, replace the `mailto:` links with the booking link and re-add a Calendly section to both privacy pages.

## Open items

- Confirm the implementation starting price (`ab 1.500 €`) on both landing pages.
- Confirm the AI assistant setup price (`390 €`) and the audit + implementation payback base (`2.190 €`, in `assets/calculator.js`).
- Have Impressum and Datenschutzerklärung checked before relying on them.

## Deploy

Push to `main`; GitHub Pages serves the root folder. The custom domain is set in `CNAME`.
