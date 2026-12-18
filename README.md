# Feelven Studio

[Studio](https://feel11ng.github.io/) · [Apps](https://feel11ng.github.io/apps/) · [Русская версия](https://feel11ng.github.io/ru/)

Static English and Russian pages for the Feelven software catalog. The product site at [ExitEcho](https://feel11ng.github.io/ExitEcho/) is deployed independently from the [ExitEcho gh-pages branch](https://github.com/Feel11ng/ExitEcho/tree/gh-pages). Keep its case-sensitive URL stable.

## Add an app

1. Publish the product site on GitHub Pages with an English landing page at its project path and a Russian page at the same path followed by `ru/`.
2. Copy the icon and the two screenshots into `static/`. Append one entry to `apps.json` using the existing keys. Use the same order for localized fields, English followed by Russian. Use the exact repository name and a path with both leading and trailing slashes.
3. Run `python build.py` from this folder. This regenerates the catalog, filters, structured data and sitemap. Review the diff, then publish the updated static files with the source files. For a local preview run `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/). Product routes need their own local copies.
4. The home page features the ExitEcho interactive demonstration. The catalog displays all listed products. Each page loads release data only when the corresponding card comes into view. GitHub download totals count installer and archive requests, including repeat downloads. The last configured version and release link remain available when the API is unavailable.

Manrope is self-hosted under the [SIL Open Font License](static/LICENSE).

## Studio, catalog and support

The studio home features four linked keycaps, a scroll-driven gallery and a draggable studio pass. The local WebP layers work without WebGL. Each key works as an ordinary link when JavaScript is unavailable. The film only loads on request. The gallery reads the History and Game mode screenshots from the associated ExitEcho Pages project.

The catalog offers search, filters, screenshots and links to the latest release files. Keep the exact installer and portable asset names in apps.json. The support page pairs each external payment address with a matching QR code. Check both the QR and copy actions whenever an address changes. All payment processing stays on the provider's site.

The language switch saves a deliberate choice on this browser. On the root URL, a Russian browser preference opens the Russian page immediately. Otherwise the first visit may request the two-letter country code from [GeoJS](https://www.geojs.io/docs/v1/endpoints/country/). This request exposes the connection IP address to GeoJS. It omits credentials and the referring page. The site stores only the language, never the address or location. The lookup is limited to 1.05 seconds and cannot change the page after interaction. The Russian address works directly. To select English or Russian explicitly, use [English](https://feel11ng.github.io/?lang=en) or [Русский](https://feel11ng.github.io/?lang=ru).

Run `python build.py` after editing `static/locale.js`. The generator embeds it in the document head to select the language before starting the animation. All routes under this repository share the switch. Product pages are deployed independently.
