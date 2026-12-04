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
- `data/` — localized skills, projects, and interface copy.
- `assets/` — reserve for the optional portrait and future project previews.

## Asset and input checklist

Before publishing, review these user-supplied values:

| Item | Path or location | Status |
| --- | --- | --- |
| Portrait cutout | `assets/images/portrait-cutout.webp` | Optional; the initials fallback is intentional while absent |
| Project preview images | `assets/images/` | Optional; no invented previews are bundled |
| Favicon | `assets/favicon.svg` (or root `favicon.svg`) | Optional; currently uses an empty data-URI icon |
| Open Graph cover | `assets/images/og-cover.webp` | Optional; add with `og:image` meta tag when ready |
| Contact email | `index.html` form `data-mailto-recipient` and direct `mailto:` link | Replace the placeholder before publishing |
| External form endpoint | `data-external-form-action` on the contact form | Optional; must be a documented HTTPS endpoint |
| Real GitHub URL | Footer/social links in `index.html` | Add only if a genuine Lasas Dias profile is available |
| Public project links | `links` arrays in `data/projects.js` | Empty until real public URLs exist |

Do not add secret API keys, private emails, authentication credentials, or private player/account data to public JavaScript or HTML.

## GitHub Pages deployment

1. Create or open the GitHub repository that will host this project.
2. Copy `index.html`, `404.html`, `css/`, `js/`, `data/`, and the optional `assets/` folder into the repository root.
3. Commit and push the files to the repository's default branch.
4. Open the repository **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the default branch and `/ (root)`, then save.
7. Wait for the Pages deployment to finish and open the generated `https://<username>.github.io/<repository>/` URL.
8. If the repository is self-hosted under a custom domain or project subpath, keep asset imports relative and test both `/index.html` and `/404.html`.
9. Before production use, replace the placeholder mailto address and, if desired, configure a documented external HTTPS form endpoint.

No build command or backend is required. ES modules must be served over HTTP(S); opening the project through `file://` may produce browser module restrictions.

## Structure

- `index.html` — semantic page sections, accessible controls, and static fallbacks.
- `css/` — shared tokens and the REDLINE / SERENE theme palettes.
- `js/` — navigation, hero HUD, skills interaction, project case studies, contact handling, and initialization.
- `data/translations.js`, `js/theme.js`, `js/i18n.js` — bilingual copy and persisted theme/language state.
- `data/skills.js`, `data/projects.js` — bilingual portfolio content rendered by the modules.
- `assets/images/portrait-cutout.webp` — optional portrait; the initials placeholder remains by default.

Theme and language choices are stored locally when browser storage is available. The skills filters support keyboard arrows, Home, and End. Project case studies use a native modal dialog, including Escape handling and focus return.
Theme preference persists under `redline-serene-theme`; language preference persists under `redline-serene-language`. The theme falls back to the system light/dark preference only when no theme value is saved.

To load the portrait, add the image at `assets/images/portrait-cutout.webp` and change `data-portrait-enabled="false"` to `"true"` on the hero portrait slot. This opt-in avoids a failed request while the image is absent; if the enabled image cannot load, the initials fallback stays visible.

## Contact setup

The default form prepares a message in the visitor's email application; it does not claim delivery. Replace `data-mailto-recipient` on the form and the `mailto:` address on the direct email link in `index.html` with the portfolio email address. On completion, the form reports `MESSAGE PREPARED.` and explains that the visitor must send the message in their email app.

To use an external form service instead, set the form's `data-external-form-action` to its documented HTTPS endpoint. The endpoint must accept a `POST` with `FormData` and allow browser CORS requests. A thank-you status is shown only when the endpoint returns a successful HTTP response. Do not put private API credentials in this static site.

## Batch 4 motion and telemetry

`css/motion.css` and `css/responsive.css` add restrained reveal, pointer/scroll depth, editorial section markers, and breakpoint refinements. When enabled with a real transparent portrait asset, the hero blends its lower edge into the page with a gradient mask and theme-specific ambient glow; the initials fallback remains unchanged while the asset is absent. `js/motion.js` loads GSAP and Lenis only as optional CDN enhancements; the site keeps CSS reveal and native scrolling as fallbacks. `js/telemetry.js` shows only project and division counts from local data, active theme/language, and the visitor's local clock. `js/accessibility.js` manages landmark focus support and reduced-motion coordination.
