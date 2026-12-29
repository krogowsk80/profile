# krogowsk80 — personal professional profile

Krzysztof Rogowski's personal site: a Jekyll site rebuilt from the stock Agency
theme for GitHub Pages. Hand-written CSS and vanilla JS — no Bootstrap, no jQuery,
no external fonts, no build-time plugins.

- **Purpose:** canonical profile for recruiters, peers and professional enquiries.
- **Displayed title:** Senior Data Architect (20+ years).
- **Visual direction:** Refreshed Agency — navy `#0b1324` hero, amber accent, light
  editorial sections, system sans + mono.
- **Live:** https://krogowsk80.github.io/profile/ (the site was cut over from the
  `/pubPortfolio/` preview on 2026-12-29).

## Preview locally

```bash
cd site
JEKYLL_NO_BUNDLER_REQUIRE=true ruby -e 'gem "jekyll"; load Gem.bin_path("jekyll","jekyll")' serve
# → http://127.0.0.1:4000/profile/
```

(Or `bundle exec jekyll serve` if the `github-pages` bundle is installed.)

The build uses `baseurl: /profile/` and `url: https://krogowsk80.github.io`.
Every internal link goes through `relative_url` / `absolute_url`; to render a
preview under the old `/pubPortfolio/` path, override with `--baseurl /pubPortfolio/`.

Production build (enables GA4):

```bash
JEKYLL_ENV=production JEKYLL_NO_BUNDLER_REQUIRE=true \
  ruby -e 'gem "jekyll"; load Gem.bin_path("jekyll","jekyll")' build
```

## Layout

| Path | What it is |
|---|---|
| `index.html` | Home: hero → proof strip → capabilities → selected work → about → currently → selected writing → sectors → start a conversation → contact teaser → footer |
| `_data/profile.yml` | All editable home/contact/footer/SEO copy, proof figures, pillars, principles, timeline, Currently cards, contact subjects |
| `_work/*.md` | Three case studies (layout: `work`, permalink `/work/:name/`) |
| `_insights/*.md` | Four articles (layout: `insight`, permalink `/insights/:name/`) |
| `_includes/` | `head`, `jsonld`, `icon`, `header`, `footer`, `scripts`, and the home sections |
| `_layouts/` | `default`, `home`, `page`, `work`, `insight`, `redirect` |
| `work/index.html`, `insights/index.html`, `contact/index.html` | Index and contact pages |
| `privacy/index.md`, `terms/index.md` | Plain-language privacy policy and terms |
| `redirects/*.html` | Redirect stubs for every retired URL (see below) |
| `assets/css/main.css` | All styles |
| `assets/js/main.js` | Mobile nav, scroll state, subtle reveal, GA4 click events |
| `assets/img/` | Headshot, 4 work diagrams, 3 insight diagrams, favicons, OG card |
| `sitemap.xml`, `robots.txt`, `404.html` | Generated sitemap (redirects excluded), robots, 404 |

## Editing content

- Home copy, proof strip, pillars, principles, timeline and contact subjects live in
  `_data/profile.yml`.
- A case study is one Markdown file in `_work/`. Front matter supplies the card and
  hero data (`short_title`, `card_metric`, `card_summary`, `diagram*`, `metrics`), the
  Technology stack (`stack`), and the four "leadership layer" blocks (`scope`,
  `tradeoff`, `business_outcome`, `after_me`).
- An article is one Markdown file in `_insights/` with `topic`, `reading_time`,
  `order` and `description`.
- Images: put files in `assets/img/...` and reference them with
  `{{ '/assets/img/...' | relative_url }}`.

## Redirects (retired URLs)

All stubs are `noindex`, excluded from the sitemap, and use meta refresh + JS
(so any `#fragment` is preserved).

| Old URL | New target |
|---|---|
| `/insights.html` | `/insights/` |
| `/architectural-case-studies.html` | `/work/` |
| `/solutions-and-capabilities.html` | `/#capabilities` |
| `/work-with-me.html` | `/#start-a-conversation` |
| `/contact.html` | `/contact/` |
| `/privacy-policy/`, `/terms-service/` | `/privacy/`, `/terms/` |
| `/Databricks_HandleDataQuality.html` | `/insights/data-quality-databricks-pipelines/` |
| `/pages/case_studies/case-study-{1,2,3}.html` | `/work/{security-first-cloud-migration,modernising-market-intelligence,rescuing-national-housing-platform}/` |
| `/pages/insights/insight-{1,2,3}.html` | `/insights/{scd-type-1-and-2,star-schema-design,engineering-led-architect}/` |
| `/pages/Databricks/Databricks_HandleDataQuality.html` | `/insights/data-quality-databricks-pipelines/` |
| `/pages/solutions/solution-{1,2,3,4}.html` | `/#databricks-lakehouse`, `/#on-prem-warehouse`, `/#data-pipelines`, `/#classic-dw-bi` |
| `/pages/sample_page.html` | `/` |

## Analytics and consent

The GA4 measurement ID (`_config.yml` → `ga4_id`, `G-3LGNXMWLWJ`) is wired in **only**
when `JEKYLL_ENV=production` (GitHub Pages builds set this), never in local preview:
`_includes/scripts.html` adds `data-ga4-id` to the main script in production.

**Google Analytics is consent-gated.** The gtag script is not in the HTML: it is
injected by `assets/js/main.js` only after the visitor clicks **Accept** in the cookie
banner (`_includes/consent.html`, styled in `assets/css/main.css`, shown site-wide by
`_layouts/default.html`).

- **Accept** stores `kr-consent=granted` in `localStorage` and loads gtag.
- **Reject** stores `kr-consent=denied`; no Google script, cookie or request is made.
- Rejecting after accepting sets `ga-disable-<id>` and removes `_ga*` cookies.
- **Cookie settings** in the footer reopens the banner to change the choice.
- Without JavaScript no banner is shown and no analytics loads.

When consent is granted, `assets/js/main.js` sends:

| Event | Where |
|---|---|
| `cta_click` (`cta_id`) | Hero, conversation sections, case-study and index CTAs with `data-cta` |
| `contact_email_click` (`enquiry_type`) | Contact subject cards (`role`, `project`, `general`), direct email (`direct`), footer email |
| `linkedin_click` | Any link with `data-social="linkedin"` |
| `case_study_open` (`case_study`) | Work cards and "more work" links |
| `insight_open` (`insight`) | Writing cards and "more writing" links |
| `resume_download` | Ready for when a resume PDF is supplied (no resume link at launch) |

All events carry `link_url`, `link_text` and `link_location`.

## Deferred / pending owner inputs

- **No resume link at launch** — add when the new PDF exists.
- **LinkedIn recommendations** — slot not yet rendered; only add with permission.
- **Booking slot** — hidden. Set `booking_url` in `_config.yml` to show it.
- **February–March 2027 review** — title ("Manager of Architecture" only if in role
  and appropriate), Snowflake certification status, whether "Currently" is still true.
- Deferred: separate `/capabilities/` and `/work-with-me/` pages, draw.io diagram
  redraws, new headshot, resume PDF, personal domain / pro email.

## Cutover record (2026-12-29)

1. Disabled the `profile-src` workflow "Build and Deploy to Public Profile" (it pushed the old site to `krogowsk80/profile`).
2. Renamed `krogowsk80/profile` → `krogowsk80/profile-archive`, then made it private.
3. Set `_config.yml` `baseurl` to `/profile/`, committed and pushed; renamed `krogowsk80/pubPortfolio` → `krogowsk80/profile`.
4. GitHub Pages serves the new site at `https://krogowsk80.github.io/profile/` from `gh-pages` root.
5. Search Console: submit `https://krogowsk80.github.io/profile/sitemap.xml`; check old resume URLs are de-indexed and request removal if indexed.

## Known upstream and licence

This repository began as a fork of `y7kim/agency-jekyll-theme` (Agency Bootstrap
theme); the original theme files were removed in the redesign. The Apache-2.0
`LICENSE` applies only to theme-derived code. All site content (text, case studies,
articles, diagrams, images and the custom design) is © Krzysztof Rogowski and is not
licensed for reuse — see `NOTICE` for details and for the Simple Icons (CC0) credit
for the LinkedIn/GitHub glyphs.
