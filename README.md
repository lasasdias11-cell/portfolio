# REDLINE // SERENE

A vanilla HTML, CSS, and JavaScript ES-module portfolio for GitHub Pages. There is no build step, framework, or backend. Serve the repository over HTTP while developing so browsers can load the ES modules; GitHub Pages serves the files directly.

## Project overview

REDLINE // SERENE is Lasas Dias's bilingual personal portfolio. REDLINE is the default dark tactical mode and SERENE is a separate calm minimal light mode. The site presents the creator's dual mindset, honest learning-stage skills, in-progress projects, and static-safe contact options.

## Architecture

- **Presentation:** semantic HTML5, CSS custom properties, responsive layouts, native dialog/menu controls.
- **State:** `js/theme.js` persists `redline-serene-theme`; `js/i18n.js` persists `redline-serene-language`.
- **Data:** `data/skills.js` and `data/projects.js` provide truthful learning stages and project information; `data/translations.js` provides EN/SI interface copy.
- **Enhancements:** optional GSAP/Lenis loading is isolated in `js/motion.js`, with CSS and native fallbacks.
- **Accessibility:** keyboard-operable controls, visible focus, skip-to-content, native modal semantics, Escape handling, and reduced-motion coordination.

## File map

- `index.html` — main portfolio document.
- `404.html` — styled GitHub Pages 404 fallback linking to `./index.html`.
- `css/tokens.css` — shared variables and baseline rules.
- `css/redline.css` — REDLINE dark-theme layout and palette.
- `css/serene.css` — SERENE light-theme palette.
- `css/motion.css` — reveal and pointer-polish styles.
- `css/responsive.css` — 360px mobile, tablet, and desktop breakpoints.
- `js/main.js` — ordered ES-module bootstrap.
- `js/brand-logo.js` — swaps the header/footer brand mark between `logo-redline` and `logo-serene` assets on every theme change, with an `LD` fallback.
- `data/` — localized skills, projects, and interface copy.
- `assets/` — portraits, theme logos, Open Graph cover, and favicon.

## Asset and input checklist

Before publishing, review these user-supplied values:

| Item | Path or location | Status |
| --- | --- | --- |
| Portrait cutout | `assets/images/portrait-cutout.webp` | Present and enabled; the `LD` initials fallback appears automatically if it fails to load |
| Theme logos | `assets/images/logo-redline.png` and `assets/images/logo-serene.png` | Present; `.webp`/`.svg` variants are also probed. Falls back to the `LD` badge per theme |
| Project preview images | `assets/images/` | Optional; project cards use styled placeholders until real screenshots exist |
| Favicon | `assets/icons/favicon.svg` | Present and linked from both pages |
| Open Graph cover | `assets/images/og-cover.webp` | Present and referenced by `og:image` / `twitter:image` |
| Contact email | `index.html` form `data-mailto-recipient` and direct `mailto:` link | Replace the placeholder before publishing |
| External form endpoint | `data-external-form-action` on the contact form | Optional; must be a documented HTTPS endpoint |
| Real GitHub URL | Footer/social links in `index.html` | Add only if a genuine Lasas Dias profile is available |
| Public project links | `links` arrays in `data/projects.js` | Empty until real public URLs exist |

Do not add secret API keys, private emails, authentication credentials, or private player/account data to public JavaScript or HTML.

## GitHub Pages deployment

This site is published from `lasasdias11-cell/portfolio` at `https://lasasdias11-cell.github.io/portfolio/`.

1. Create or open the GitHub repository that will host this project.
2. Copy `index.html`, `404.html`, `css/`, `js/`, `data/`, and the optional `assets/` folder into the repository root.
3. Commit and push the files to the repository's default branch.
4. Open the repository **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the default branch and `/ (root)`, then save.
7. Wait for the Pages deployment to finish and open the generated `https://<username>.github.io/<repository>/` URL (for this repo: `https://lasasdias11-cell.github.io/portfolio/`).
8. If the repository is self-hosted under a custom domain or project subpath, keep asset imports relative and test both `/index.html` and `/404.html`.
9. Before production use, replace the placeholder mailto address and, if desired, configure a documented external HTTPS form endpoint.

No build command or backend is required. ES modules must be served over HTTP(S); opening the project through `file://` may produce browser module restrictions.

## Structure

- `index.html` — semantic page sections, accessible controls, and static fallbacks.
- `css/` — shared tokens and the REDLINE / SERENE theme palettes.
- `js/` — navigation, hero HUD, skills interaction, project case studies, contact handling, theme-logo swapping, and initialization.
- `data/translations.js`, `js/theme.js`, `js/i18n.js` — bilingual copy and persisted theme/language state.
- `data/skills.js`, `data/projects.js` — bilingual portfolio content rendered by the modules.
- `assets/images/` — portrait cutout, `logo-redline` / `logo-serene` theme marks, and `og-cover.webp`; each has a designed fallback while absent.

Theme and language choices are stored locally when browser storage is available. The skills filters support keyboard arrows, Home, and End. Project case studies use a native modal dialog, including Escape handling and focus return.
Theme preference persists under `redline-serene-theme`; language preference persists under `redline-serene-language`. The theme falls back to the system light/dark preference only when no theme value is saved.

To change the portrait, replace `assets/images/portrait-cutout.webp`; the hero slot already has `data-portrait-enabled="true"`. If the image is missing or fails to decode, the framed `LD` placeholder stays visible automatically. The same opt-in pattern applies to the theme logos: drop `logo-redline.*` / `logo-serene.*` into `assets/images/` and `js/brand-logo.js` swaps them in on every theme change.

## Contact setup

The default form prepares a message in the visitor's email application; it does not claim delivery. Replace `data-mailto-recipient` on the form and the `mailto:` address on the direct email link in `index.html` with the portfolio email address. On completion, the form reports `MESSAGE PREPARED.` and explains that the visitor must send the message in their email app.

To use an external form service instead, set the form's `data-external-form-action` to its documented HTTPS endpoint. The endpoint must accept a `POST` with `FormData` and allow browser CORS requests. A thank-you status is shown only when the endpoint returns a successful HTTP response. Do not put private API credentials in this static site.

## Batch 4 motion and telemetry

`css/motion.css` and `css/responsive.css` add restrained reveal, pointer/scroll depth, editorial section markers, and breakpoint refinements. When enabled with a real transparent portrait asset, the hero blends its lower edge into the page with a gradient mask and theme-specific ambient glow; the initials fallback remains unchanged while the asset is absent. `js/motion.js` loads GSAP and Lenis only as optional CDN enhancements; the site keeps CSS reveal and native scrolling as fallbacks. `js/telemetry.js` shows only project and division counts from local data, active theme/language, and the visitor's local clock. `js/accessibility.js` manages landmark focus support and reduced-motion coordination.
