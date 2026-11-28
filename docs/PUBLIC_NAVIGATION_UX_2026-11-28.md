# Public navigation UX — first implementation package

Status: browser acceptance completed on 2026-11-28 with three findings fixed.
See [the browser acceptance report](PUBLIC_NAVIGATION_BROWSER_ACCEPTANCE_2026-11-28.md)
for the revised code/content pair, screenshots, preservation checks and limitations.
The implementation notes below retain the original preparation history.

## Scope

- Link the existing public logo to `index.html`, preserving the header node used by the mobile navigation.
- Keep the desktop navigation at the top while scrolling. Retain the existing fixed mobile header and drawer.
- Add a permanently available, 48 px back-to-top button. Respect reduced motion and keep the current URL on deep pages with a `<base>` element.
- Group the existing Contact and Feedback links under Contact when both pages are enabled. Preserve disabled-page behavior, configured labels and all other navigation order.

`index.html` is still the Dates page. The separate homepage, its photograph and its compatible Home/Dates migration belong to the next package. Map, footer social links and WordPress Instagram cards are also separate work. Resident publishing remains deferred until after the first general launch.

## Code and DOM ownership

| Source | Responsibility |
| --- | --- |
| `assets/site-navigation.js` | Existing public bootstrap; initializes page controls independently of the navigation configuration request. |
| `public/site/js/navigation-links.js` | Builds only the supplied navigation container; shares Contact/Feedback grouping, active states and disposable dropdown listeners. |
| `public/site/js/mobile-navigation.js` | Existing drawer, focus loop and logo mount/restore; excludes hidden submenu links from keyboard navigation. |
| `public/site/js/page-controls.js` | Existing `header.logo` and its own back-to-top button only; no editor/form/content replacement and no configuration request. |
| `assets/mobile-navigation.css` | Shared public navigation styles, dropdown, logo focus and scroll button; no change to page grid columns. |
| Public templates and Event/News/Resident renderers | Home-link markup and consistent navigation asset versions. |

The saved navigation model and JSON are unchanged. Real Staging has Feedback enabled, whereas the code fallback disables it. Browser acceptance must use the composed Staging content, otherwise the dropdown is intentionally absent.

Versions: `site-navigation-9`, `mobile-navigation-8` (CSS), `mobile-navigation-6` (module), `navigation-links-1`, `page-controls-1`. `mobile-foundation-4` remains unchanged.

## Bound content refresh

Base code: `6a87cb2ba06375cb8de9588025c2ce435dec6e07`.

Base content: `8adf08416db351bd4e1fb7a0f7ee0e99853b619e`.

Prepared content branch: `codex/public-navigation-content-20261128`.

Prepared content commit: `0ca784532c3f3da3f4058f22fab66f8e8fc78eca`.

The content candidate modifies 1,605 existing public HTML files, including 1,597 Event pages. Each file receives exactly three changes: wrap the existing logo image in the home link, advance the navigation script version and advance the navigation CSS version. Reversing those three replacements reproduces every original HTML byte. All 250 other files remain byte-identical. There are no added/deleted files and no data, media, sitemap, navigation-configuration or editorial changes. No Event regeneration or WordPress fetch was used.

This companion change is required because composition overlays generated content HTML on the code templates. The runtime logo fallback also handles older shells, but does not replace the explicit content refresh and cache-version check.

## Verification

The focused local suites cover navigation configuration, Contact/Feedback grouping, disabled pages, link destinations, logo integrity, page-control idempotence, reduced motion, Event/News/Resident generation, Gallery, WordPress pages, public webroot, headings, SEO and the existing Feedback form contract. The existing PR smoke workflow now also runs the public navigation and page-control suites. Its permissions and deployment triggers are unchanged.

The first PR CI run exposed a pre-existing test mismatch: `tests/content-deployment-workflow.test.mjs` still selected the display name `Reload container on vps03`, although the unchanged deployment workflow already names that step `Reload container on containerhost01 (test)`. Three name references in the test were aligned. All host, user, script, SHA, ordering and post-deploy verification assertions remain in place; the deployment workflow itself is unchanged.

```sh
node --test tests/navigation-links.test.mjs tests/site-navigation.test.mjs tests/mobile-navigation.test.mjs tests/public-logo.test.mjs tests/page-controls.test.mjs tests/public-headings.test.mjs tests/feedback-privacy.test.mjs tests/event-seo.test.mjs tests/headless-wordpress-news.test.mjs tests/public-seo-foundation.test.mjs tests/wordpress-pages.test.mjs tests/public-webroot.test.mjs tests/resident-seo.test.mjs tests/news-visual-design.test.mjs tests/gallery.test.mjs
git diff --check
```

An independent source review checked DOM ownership, lifecycle, dropdown focus, layering and asset inclusion. It identified a desktop submenu remaining open across viewport changes; the renderer now closes its submenus on breakpoint changes. Mobile-to-desktop switching also returns focus from the hidden drawer to a visible navigation control.

### Browser gate still required

The local Chromium process could not start in the current execution environment. The cloud browser could not reach the local preview; inspecting its error tab was blocked by the browser URL policy. No browser workaround or visual PASS is claimed.

Run the following checks in the project's permitted local Codex/browser environment against an isolated composition of the reviewed code and refreshed content:

1. Desktop: long Dates, Contact, a real Event detail and a News article. Scroll; ensure the navigation remains visible and the layout does not overflow.
2. Open Contact and select both links with mouse and keyboard. Escape closes the submenu first. Outside click and focus leaving the group close it.
3. Mobile at 390 px and 320 px: open/close the drawer, navigate with Tab/Shift+Tab, expand Contact, and verify hidden links are excluded from the focus loop.
4. Resize Desktop → Mobile → Desktop: one logo, one scroll button, no stale dropdown, no stuck scroll lock, visible keyboard focus.
5. On an Event/News deep URL, use back-to-top: scroll position changes, URL and displayed content remain the same. Verify reduced-motion behavior.
6. Open the month picker and Gallery lightbox: new controls remain below these dialogs.
7. Enter text in the Feedback form, operate navigation and scroll controls without leaving the page, and verify that fields and values are retained. Do not submit real feedback for this UI test.
8. Simulate a failed navigation-configuration response in the local test environment. Static links and the independent logo/back-to-top controls remain usable.
9. Check the browser console and resources for errors; confirm new script/style versions on generated and static pages.

## Publication boundary

Feature branch pushes and Draft PRs do not deploy the website. The PR smoke workflow performs isolated runner tests and a local container build. A merge into `main` does trigger the existing Staging image build and reload. Live deployment remains separate.

Before merging, complete browser acceptance, check the current base branches and verify the intended code/content pair again. If FileMaker or WordPress has changed Staging content in the meantime, update the HTML-only candidate against that current content and repeat its preservation checks. Coordinate the refreshed content with the code so a subsequent Staging deployment binds the reviewed pair.
