# WordPress: the shop bridge

One plugin, in `djk-shop-bridge/`, that lets a WordPress site sell what this
repository already publishes.

It exists because the catalogue is generated here and is the only copy of the
truth about a product, while WordPress/WooCommerce is where a client actually
wants to take money. So the plugin **reads** `products.json` and does three
things with it:

| | |
|---|---|
| **Import** | Creates and updates WooCommerce products, matched on SKU, with a dry run on every screen load and a confirmed import as a second action. |
| **Count** | Page views, one number per page per day, no cookie, Do Not Track honoured — the same contract as the shop's own `/api/hit`. |
| **Render** | `[djk_catalogue limit="6" columns="3"]`, with prices and titles read from the feed rather than typed into a page. |

**It never writes back.** No product, price or order leaves WordPress for the
shop, because two masters of a price is the one bug a shop cannot recover from.

## Install

No build step: it is PHP and one inline script.

```bash
# from the repository root
cd wordpress
zip -r djk-shop-bridge.zip djk-shop-bridge
# then: WordPress → Plugins → Add New → Upload Plugin → choose the zip → Activate
```

Or copy the folder straight into `wp-content/plugins/` (SFTP, or your host's file
manager) and activate it in **Plugins**.

Then: **Tools → Shop bridge** → paste the catalogue URL → **Save the URL** →
read the dry run → tick the box → **Import the catalogue**.

## What is checked, and what cannot be

`tests/wordpress.test.ts` (root suite) holds the plugin to the things that
actually go wrong in WordPress code, checked as source rather than run:

- a real PHP parser (`php-parser`) parses every file, so a missing brace fails CI;
- every file has an `ABSPATH` guard and `declare(strict_types=1)`;
- every `echo` hands its output to an escaping function;
- every superglobal is unslashed and sanitised on the line that reads it;
- every REST route has a `permission_callback`, and the write route is
  `manage_options` with `confirm: true`;
- no cookie, no `REMOTE_ADDR`, no `session_start` anywhere near the counter;
- `wp_safe_remote_get`, never the bare one;
- the importer never deletes, and touches only the fields the feed owns.

`commerce/src/wordpressContract.test.ts` checks the other direction: that the
`products.json` this repo generates still has every field the plugin reads, that
prices match the plugin's money rule, and that availability uses the four words
it can translate. If the feed is renamed, that test fails here rather than
importing blanks on a client's site.

**What is not checked:** behaviour inside a live WordPress. There is no PHP, no
database and no WooCommerce in this repository's CI. The first run on a real
site should be the dry run, which is free.
