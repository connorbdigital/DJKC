=== DJK Shop Bridge ===
Contributors: sitebuildup
Tags: woocommerce, catalogue, import, privacy, counter
Requires at least: 6.4
Tested up to: 6.7
Requires PHP: 8.1
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Reads the catalogue the shop already publishes and keeps WooCommerce in step with it — one way, by SKU, with a dry run first. Counts page views without a cookie.

== Description ==

The shop at ecommerce-two-psi-13.vercel.app publishes `products.json`: every
product, its price, its availability and its image. This plugin reads that file
and does three things with it.

**1. Keeps WooCommerce in step.** Match on SKU, create what is missing, update
what has changed, skip what already agrees. A dry run is on every screen load,
and the import is a second, confirmed action. It never deletes a product: one
that disappears from the feed is reported and left alone.

**2. Counts page views without a cookie.** One number per page per day, no
identifier of any kind, Do Not Track and Global Privacy Control honoured, and a
readout that says what it is. There is nothing here to consent to, so there is no
banner asking for consent it would not use.

**3. Renders the catalogue.** `[djk_catalogue limit="6" columns="3"]` — prices
and titles read from the feed, never typed into the page.

== Direction of travel ==

Shop → WordPress, only. Nothing in this plugin posts a product, a price or an
order back, because two masters of a price is the one bug a shop cannot recover
from. The feed is the truth; this is a reader.

== Installation ==

1. Upload the `djk-shop-bridge` folder to `/wp-content/plugins/`.
2. Activate it in **Plugins**.
3. Open **Tools → Shop bridge**, paste the catalogue URL, save.
4. Read the dry run, tick the box, import.

Nothing is imported on activation. Without WooCommerce the plugin still reads the
feed and still counts page views; only the import button disappears.

== Frequently asked questions ==

= Does it change anything on the shop? =

No. It makes one `GET` per fetch, cached for ten minutes, and writes only to
this WordPress site.

= What if a price in the feed is wrong? =

The feed is the shop's price, and the shop is the copy that is right. Fix it
there; the next import carries it here. That is the whole point of one direction.

= Does the counter follow people between pages? =

No. Each view is one row: day, path, count. There is no visitor id, no cookie, no
IP stored, and query strings are dropped before anything is written — on a shop a
query is a search term.

= What happens to products when I uninstall? =

They stay. The counter, the settings and the caches go. An uninstall that deletes
thirty products because a plugin was removed is a destructive act disguised as a
clean-up.

== Changelog ==

= 1.0.0 =
First version: the importer, the counter, the shortcode and three REST routes.
