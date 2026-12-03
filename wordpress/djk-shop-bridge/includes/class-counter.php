<?php
/**
 * The page counter, without a cookie.
 *
 * The same contract as the shop's `/api/hit`: one number per page per day, no
 * identifier of any kind, Do Not Track honoured, and a public readout that says
 * what it is counting and what it is not.
 *
 * It is in this plugin rather than a bespoke snippet because the alternative —
 * Google Analytics in a footer — is the thing the shop's privacy page promises
 * does not happen.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

/**
 * Counts page views, and nothing else.
 */
final class DJK_Shop_Counter
{
    public const OPTION = 'djk_shop_bridge_counter';
    public const KEEP_DAYS = 120;

    public function hook(): void
    {
        add_action('wp_enqueue_scripts', array($this, 'enqueue'));
        add_action('wp_ajax_nopriv_djk_hit', array($this, 'ajax'));
        add_action('wp_ajax_djk_hit', array($this, 'ajax'));
    }

    /**
     * One inline script, no dependency, no cookie.
     *
     * `navigator.sendBeacon` where it exists so the count survives a tab closing
     * mid-page; `fetch` with `keepalive` otherwise. DNT and GPC return before any
     * request, which is the part most counters get wrong.
     */
    public function enqueue(): void
    {
        if (is_admin() || is_preview()) {
            return;
        }

        $js = <<<'JS'
(function () {
  try {
    var n = navigator;
    if (n.doNotTrack === "1" || window.doNotTrack === "1" || n.globalPrivacyControl === true) return;
    var path = location.pathname.replace(/\/index\.html$/, "/");
    if (!/\.html?$|\/$/.test(path)) return;
    var body = new URLSearchParams();
    body.set("action", "djk_hit");
    body.set("path", path);
    if (n.sendBeacon) { n.sendBeacon(DJK_SHOP_URL, body); return; }
    fetch(DJK_SHOP_URL, { method: "POST", body: body, keepalive: true, credentials: "same-origin" });
  } catch (e) {}
})();
JS;

        wp_register_script('djk-shop-counter', '', array(), DJK_SHOP_BRIDGE_VERSION, true);
        wp_enqueue_script('djk-shop-counter');
        wp_add_inline_script(
            'djk-shop-counter',
            'var DJK_SHOP_URL = ' . wp_json_encode(admin_url('admin-ajax.php')) . ';' . $js
        );
    }

    /**
     * Take one hit.
     *
     * No nonce, on purpose, and it is worth saying why: a page-cached nonce is
     * either wrong or a cache hit per visitor, and the count would then be a
     * count of cache misses. This endpoint accepts one integer and one path from
     * anyone — the same contract as the shop's own beacon — and stores no
     * identifier with it, so there is nothing for a forged request to steal.
     * The worst a forger can do is make a number wrong, which the note above the
     * table already admits.
     */
    public function ajax(): void
    {
        $path = isset($_POST['path']) && is_string($_POST['path']) ? sanitize_text_field(wp_unslash($_POST['path'])) : '';
        $path = self::page_path($path);

        if ('' === $path) {
            wp_send_json(array('ok' => true, 'counted' => false, 'why' => 'not a page'), 200);
        }

        $agent = isset($_SERVER['HTTP_USER_AGENT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT'])) : '';
        if (self::looks_automated($agent)) {
            wp_send_json(array('ok' => true, 'counted' => false, 'why' => 'a crawler'), 200);
        }

        $this->add($path);
        wp_send_json(array('ok' => true, 'counted' => true), 200);
    }

    /**
     * A path this counter is willing to keep.
     *
     * Query strings are dropped before they ever reach storage: on a shop a query
     * is a search term, and a log of what people typed is exactly what not to keep.
     */
    public static function page_path(string $path): string
    {
        $path = trim($path);
        if ('' === $path) {
            return '';
        }
        $path = (string) preg_replace('/[?#].*$/', '', $path);
        if ('' === $path || '/' !== $path[0]) {
            return '';
        }
        if (preg_match('/\.(png|jpe?g|gif|webp|svg|css|js|json|xml|txt|ico|woff2?)$/i', $path)) {
            return '';
        }
        if (!preg_match('#^(/[a-z0-9\-_/]*)(\.html?)?$#i', $path)) {
            return '';
        }
        $path = (string) preg_replace('#/index\.html?$#i', '/', $path);
        return substr($path, 0, 200);
    }

    /** Best effort, and named as best effort: a bot that says it is a browser wins. */
    public static function looks_automated(string $agent): bool
    {
        if ('' === $agent) {
            return true;
        }
        return 1 === preg_match('/bot|crawl|spider|slurp|headless|python-requests|curl\/|wget/i', $agent);
    }

    /** Daily totals, pruned to the last 120 days, one option row. */
    public function add(string $path): void
    {
        $day = gmdate('Y-m-d');
        $counts = get_option(self::OPTION, array());
        if (!is_array($counts)) {
            $counts = array();
        }

        $key = $day . '|' . $path;
        $counts[$key] = (int) ($counts[$key] ?? 0) + 1;
        $total = $day . '|*';
        $counts[$total] = (int) ($counts[$total] ?? 0) + 1;

        $counts = self::prune($counts, $day);
        update_option(self::OPTION, $counts, false);
    }

    /**
     * Keep the last 120 days.
     *
     * An option that grows forever is a slow database, and the whole point of a
     * cookieless counter is that it costs nothing to run.
     */
    public static function prune(array $counts, string $today): array
    {
        $oldest = gmdate('Y-m-d', strtotime($today . ' -' . self::KEEP_DAYS . ' days') ?: time());
        foreach (array_keys($counts) as $key) {
            $day = substr((string) $key, 0, 10);
            if ($day < $oldest) {
                unset($counts[$key]);
            }
        }
        return $counts;
    }

    /**
     * The readout: totals for the last seven days, and for one path.
     *
     * @return array{totals: array<string, int>, pages: array<string, int>, scope: string}
     */
    public static function readout(string $path = ''): array
    {
        $counts = get_option(self::OPTION, array());
        if (!is_array($counts)) {
            $counts = array();
        }
        $totals = array();
        $pages = array();

        for ($i = 6; $i >= 0; $i -= 1) {
            $day = gmdate('Y-m-d', strtotime('-' . $i . ' days') ?: time());
            $totals[$day] = (int) ($counts[$day . '|*'] ?? 0);
            if ('' !== $path) {
                $pages[$day] = (int) ($counts[$day . '|' . $path] ?? 0);
            }
        }

        return array(
            'totals' => $totals,
            'pages' => $pages,
            'scope' => __('This site only: one row per page per day, no visitor identifiers, and a browser asking not to be tracked is not counted.', 'djk-shop-bridge'),
        );
    }
}
