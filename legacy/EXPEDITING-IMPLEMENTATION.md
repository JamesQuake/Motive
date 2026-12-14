# Expedited freight authority asset — completion report

**Current article:** see [approved copy replacement](EXPEDITING-APPROVED-COPY-UPDATE.md). The original article and SEO details below are historical.

For the subsequent keyword-research refinements, current metadata, restored H1, nine FAQs and audit findings, see [EXPEDITING-SEO-REFINEMENT.md](EXPEDITING-SEO-REFINEMENT.md). That report supersedes the initial SEO values and keyword-data limitation below.

Implemented December 11, 2026. **Not deployed.** Hero revision: uses the same mc-page / mc-hero components, shared stylesheet and viewport-sizing script as tow-truck-insurance-illinois.html, with the approved expediting headline and photograph. Desktop uses left copy and right photography; mobile uses an image-first, centered, viewport-fitted composition. The visible breadcrumbs remain removed and the hero button remains orange. Breadcrumb structured data retains the page's site hierarchy.

Layout revision: matched the tow-truck insurance reference's 1320px content width, 20px desktop gutters and 56px section spacing. Freight and vehicle photographs now sit beside their corresponding copy, with alternating vehicle layouts and a two-column readiness checklist. Features stack below 992px; mobile uses 12px gutters and 36px section spacing. Approved text and original photograph proportions remain intact.

- Page: [what-is-expediting-in-trucking.html](../what-is-expediting-in-trucking.html)
- Intended production URL: https://motivetoday.com/what-is-expediting-in-trucking.html
- Approved article: all headings, paragraphs, list items, table cells and FAQ answers preserved. Automated comparison against rendered text found zero missing lines.
- Reading time: 12 minutes, calculated from 2,622 words at 225 words per minute, excluding Markdown syntax and link destinations.

## Files

Created:

- `what-is-expediting-in-trucking.html`
- `expediting-guide.css` — scoped article layout and accessible skip link; reuses existing fonts, colors, editorial components and quote button styles.
- Fifteen optimized JPEG files listed below; original photographs remain unchanged.
- `EXPEDITING-IMPLEMENTATION.md`

Modified:

- `sitemap.xml` — one URL entry, last modified December 11, 2026.
- `index.html` and `commercial.html` — one entry each in the existing Insights & Blogs menu.
- `tow-truck-insurance-cost-illinois.html` — one card in the established More Insights rail.

No shared CSS or JavaScript was changed. No new runtime dependencies or article-specific JavaScript were added. Local verification scripts, rendered HTML, JSON results and screenshots are in the existing git-ignored `audit-expediting/` directory.

## Photography

All eight warehouse photographs were visually inspected. Supporting images retain their original composition and proportions, subject only to integer-pixel resizing. Each has accurate alt text, explicit dimensions, lazy loading, asynchronous decoding and 600/1200-pixel responsive sources. The hero is eager-loaded with high fetch priority; its display uses the shared reference hero framing and mobile fade.

All output paths below are under `images/`. File sizes are exact bytes.

| Original photograph | Placement | Optimized file | Dimensions | Bytes | Mobile derivative: dimensions / bytes |
|---|---|---|---|---:|---|
| `Warehouse Fleet hero.png` | Hero | `expediting-hero.jpg` | 2048 × 682 | 160,304 | — |
| `Loading Industrial Crate at Warehouse.png` | Types of freight | `expediting-industrial-crate.jpg` | 1200 × 675 | 136,516 | `expediting-industrial-crate-600.jpg`: 600 × 338 / 47,984 |
| `Modern Warehouse Fleet Lineup-5.png` | Vehicle overview | `expediting-fleet.jpg` | 1200 × 800 | 178,070 | `expediting-fleet-600.jpg`: 600 × 400 / 55,416 |
| `Warehouse Van Loading Inspection-2.png` | Sprinter and high-roof vans | `expediting-high-roof-van.jpg` | 1200 × 800 | 176,149 | `expediting-high-roof-van-600.jpg`: 600 × 400 / 56,484 |
| `Warehouse Loading Dock Delivery-3.png` | Box trucks | `expediting-box-truck.jpg` | 1200 × 800 | 178,580 | `expediting-box-truck-600.jpg`: 600 × 400 / 57,989 |
| `White Sleeper Truck at Loading Dock-4 (1).png` | Straight trucks | `expediting-sleeper-truck.jpg` | 1200 × 800 | 181,172 | `expediting-sleeper-truck-600.jpg`: 600 × 400 / 55,528 |
| `Warehouse Loading Dock Delivery-1.png` | How the expediting business works | `expediting-pickup.jpg` | 1200 × 800 | 175,770 | `expediting-pickup-600.jpg`: 600 × 400 / 57,643 |
| `Truck Driver Managing Delivery Routes-5.png` | Finding loads | `expediting-dispatch.jpg` | 1200 × 600 | 126,412 | `expediting-dispatch-600.jpg`: 600 × 300 / 44,781 |

The three other new files were inspected and excluded: `pexels-davegarcia-35831390.jpg` shows a passenger van; `pexels-pavel-danilyuk-6407433.jpg` shows parcel delivery; `pexels-plato-terentev-3804555-5827290.jpg` shows laboratory work. Their relationship to this freight article was unconfirmed, and the supplied warehouse set already covers the relevant subjects. No substitute or generated photography was used.

## Internal links and conversions

Verified against repository destinations:

- `commercial-van.html` — cargo vans.
- `box-truck-insurance-quote.html` — box trucks.
- `commercial.html` — commercial auto coverage and breadcrumb.
- `commercial-truck.html` — commercial truck and motor truck cargo coverage. The existing truck page covers both; no cargo URL was invented.
- `medical-courier-insurance.html` — approved healthcare freight reference.
- `how-to-start-a-box-truck-business-illinois.html` — approved startup guide reference.
- `about-us.html` — organization byline.
- Existing site navigation and shared footer destinations.

Three in-article CTAs use the established `#quoteModal` and `data-quote-choice-opener` flow: hero, insurance coverage discussion and final section. Browser testing opened the modal and selected Trucking Insurance, which loaded the existing NowCerts survey URL ending in `qjuynuDi5uLhptxzWksw`. No inquiry was submitted.

## SEO and structured data

- Exact requested SEO title, H1 and description; one H1.
- Self-referencing canonical, index/follow robots metadata, Open Graph and Twitter large-image metadata, image dimensions and social alt text.
- Semantic article, 14 linked article sections, logical H2/H3 hierarchy and eight visible FAQs. Visible breadcrumbs removed at the user's request.
- Organization author and publisher: Motive Insurance, matching the existing site attribution.
- JSON-LD: `InsuranceAgency`, `Article`, `BreadcrumbList`, `FAQPage`.
- JSON parsing passed. Article identity, author/publisher references, breadcrumb order and all eight FAQ question/answer pairs were checked locally against visible content. No external Schema.org validator or Google Rich Results Test was run; FAQ rich-result eligibility is not claimed.
- `dateCreated` and `dateModified`: December 11, 2026. `datePublished` is deliberately absent because the page has not been published. Set the actual launch date when deployment is authorized; update modification dates if edited later.
- Sitemap inclusion and existing authority listings updated.

## Browser and content verification

Rendered in headless Chrome at desktop 1440 × 1000, tablet 768 × 1024 and mobile 390 × 844. Inspected hero, editorial sections, images, tables and final conversion presentation. Checks passed for:

- Full approved article text, all four tables and ten interactive checklist items.
- All eight article images loaded, no broken local destinations or in-page anchors, one H1, and no page-level horizontal overflow at tested widths.
- Mobile navigation, keyboard-operated table of contents and checklist controls.
- Exact agreement between FAQ structured data and visible answers.
- Shared quote modal and existing trucking survey destination.
- No NEMT or passenger language in the article; rendered page check also found neither term.
- Profitability example: 500 + 150 = 650 miles; $900 / 500 = $1.80; $900 / 650 rounds to $1.38; 650 × $1.10 = $715; $900 − $715 = $185.

Two-column tables fit mobile widths; the three-column vehicle comparison has a keyboard-focusable horizontal scroll container. Supporting imagery uses no cropping.

Screenshots:

- [Desktop, full page](audit-expediting/desktop.png) · [Desktop viewport](audit-expediting/desktop-viewport.png)
- [Tablet, full page](audit-expediting/tablet.png) · [Tablet viewport](audit-expediting/tablet-viewport.png)
- [Mobile, full page](audit-expediting/mobile.png) · [Mobile viewport](audit-expediting/mobile-viewport.png)
- [Profitability](audit-expediting/profitability.png) · [Insurance](audit-expediting/insurance.png) · [Final conversion](audit-expediting/closing.png) · [Mobile table](audit-expediting/mobile-table.png)
- [Content and layout check results](audit-expediting/results.json) · [Interaction check results](audit-expediting/interaction.json)

## Outstanding limitations

- No verified named reviewer, credentials or completed review record was available. The established Motive Insurance byline is present; no reviewer or qualification was fabricated. Add verified reviewer attribution after an actual review.
- No keyword mapping document or Google Search Console dataset was available in the repository/session. Cannibalization review therefore used the existing pages and their topics, not query-level performance data.
- Set the actual publication date upon authorized launch. Production URL status and deployed behavior remain untested because deployment was expressly excluded.
- Testing used Chrome at three viewport sizes, not physical devices or additional browser engines. Existing Bootstrap, Font Awesome, analytics and external quote services retain their existing network dependencies.
- Original new image files were already untracked before this work and remain untouched. This report and local screenshots are not a deployment action.
