# Cipher — Portfolio

<img src="Cipher.svg" alt="Cipher logo" width="72" />

**Ideas in. Working code out.**

A fast, dark, single-page portfolio for Cipher, a creative developer and engineer. Built with plain HTML, CSS and vanilla JavaScript — no frameworks, no build step.

[Repository](https://github.com/G-YOUSSEF-03/Its_Me) · [Email](mailto:youssefelgourari1@gmail.com)

---

## Overview

This is the personal portfolio site for Cipher, based in Casablanca, Morocco. It presents selected client work, the working process, results, frequently asked questions and a project brief form in one continuous, animated page.

The site is fully static and can be hosted anywhere that serves HTML, CSS and JavaScript.

## Features

- **Interactive hero** — animated canvas glyph field that reacts to the cursor, plus a headline that decodes into place.
- **Scroll-lit statement** — key words illuminate as the statement moves through the viewport.
- **Filterable selected work** — filter projects by Websites / Web apps, with a cursor-following preview card.
- **Scroll-driven process** — a progress rail fills as the three project steps come into view.
- **Results metrics** — numbers count up once when the proof section appears.
- **FAQ accordion** — one-question-at-a-time accordion with accessible `aria-expanded` states.
- **Contact form** — client-side validation, field error states and a submitted confirmation state.
- **Mobile navigation** — full-screen menu with staggered link entrance.
- **Footer extras** — live Casablanca clock, copy-email button, social links and legal modals.
- **Accessibility-minded** — semantic sections, skip link, visible focus states, ARIA labels and `prefers-reduced-motion` support.
- **Subtle click sounds** — optional Web Audio feedback on interactive elements.

> The contact form is front-end only. Connect it to a form service or backend endpoint to receive real submissions.

## Tech Stack

- HTML5
- CSS3 (custom properties, Grid, Flexbox, media queries)
- Vanilla JavaScript (Canvas API, IntersectionObserver, Web Audio API)
- Google Fonts:
  - Geist & Geist Mono
  - Inter Tight & JetBrains Mono

No package manager, bundler or framework is required.

## Project Structure

```text
.
├── index.html              # The complete page markup
├── Cipher.svg              # Favicon and brand mark
├── assets/                 # Supporting images
│   ├── footer-hands.jpg
│   ├── footer-spotify.jpg
│   └── logo-mark.png
├── css/
│   ├── portfolio.css       # Design system, layout, nav, FAQ, contact, footer
│   └── landing.css         # Hero, strengths, statement, work, process, proof
└── js/
    ├── landing.js          # Hero headline decode + canvas glyph field
    ├── sections.js         # Statement reveal, work filters, process rail, metrics
    └── portfolio.js        # Navigation, FAQ, form, modals, footer clock
```

`css/hero.css` and `js/hero.js` are legacy files that are no longer linked from the page.

## Getting Started

### Option 1 — Open directly

Clone the repository and open `index.html` in a browser:

```bash
git clone https://github.com/G-YOUSSEF-03/Its_Me.git
cd Its_Me
```

Then double-click `index.html`, or drag it into your browser.

### Option 2 — Run a local server

A local server is recommended for consistent font loading and relative paths:

```bash
# Python 3
python -m http.server 8000

# or with Node.js
npx serve .
```

Then visit [http://localhost:8000](http://localhost:8000).

## Customization

- **Colors and typography tokens** — edit the `:root` block in `css/portfolio.css`; the new landing sections use the `--lp-*` variables at the top of `css/landing.css`.
- **Page content** — edit the sections in `index.html`.
- **Selected work** — each project is an `<a class="row">` inside `#workList`. Update its text, `data-k` filter categories, `data-c` preview gradient and `data-n` preview number.
- **Contact form** — update validation logic in `js/portfolio.js` and connect the submit handler to your preferred form backend.
- **Email and social links** — edit the footer in `index.html`.

## Accessibility & Performance

- Keyboard-accessible navigation, FAQ and forms.
- `prefers-reduced-motion` disables non-essential animation.
- Images include alternative text or are marked decorative.
- No external JavaScript libraries; animation is handled with `requestAnimationFrame` and `IntersectionObserver`.

## Deployment

### GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select the `main` branch and the `/ (root)` folder.
5. Save and wait for the site to publish.

### Other static hosts

Upload the repository contents to Netlify, Vercel, Cloudflare Pages or any static file host. No build command is needed.

## Contact

- Email: [youssefelgourari1@gmail.com](mailto:youssefelgourari1@gmail.com)
- GitHub: [@G-YOUSSEF-03](https://github.com/G-YOUSSEF-03)
- X: [@Youssefyg7](https://x.com/Youssefyg7)
- LinkedIn: [Youssef Elgourari](https://www.linkedin.com/in/youssef-elgourari/)

## License

Personal portfolio project. All design, copy and assets belong to Cipher unless otherwise stated. Please do not reuse them without permission.
