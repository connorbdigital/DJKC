<?php
/**
 * Plugin Name:       DJK Shop Bridge
 * Plugin URI:        https://github.com/connorbdigital/DJKC/tree/main/wordpress/djk-shop-bridge
 * Description:       Reads the catalogue the shop already publishes (products.json) and keeps WooCommerce in step with it, counts page views without a cookie, and renders the catalogue with a shortcode. Nothing here writes back to the shop.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      8.1
 * Author:            SiteBuildup
 * Author URI:        https://www.sitebuildup.co.uk/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       djk-shop-bridge
 * Domain Path:       /languages
 *
 * Why this exists: the catalogue is generated as data by the shop and is the
 * only copy of the truth. WordPress is where a client wants to *sell* it. So the
 * direction of travel is one way — shop → WooCommerce — and there is no code here
 * that posts a product, a price or an order back, because two masters of a price
 * is the one bug a shop cannot recover from.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

define('DJK_SHOP_BRIDGE_VERSION', '1.0.0');
define('DJK_SHOP_BRIDGE_FILE', __FILE__);
define('DJK_SHOP_BRIDGE_DIR', plugin_dir_path(__FILE__));

require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-catalogue.php';
require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-counter.php';
require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-importer.php';
require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-rest.php';
require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-shortcode.php';

if (is_admin()) {
    require_once DJK_SHOP_BRIDGE_DIR . 'includes/class-admin.php';
}

/**
 * Where the catalogue lives until somebody says otherwise.
 *
 * The default is the deployment this plugin was written beside. It is a constant
 * rather than a setting because a shop that silently follows a URL is a shop
 * whose prices can be changed from somewhere else.
 */
const DJK_SHOP_BRIDGE_DEFAULT_SOURCE = 'https://ecommerce-two-psi-13.vercel.app/products.json';

/**
 * Start.
 *
 * The order matters: the counter is the only thing that runs on every page view,
 * so it registers first and does nothing else.
 */
function djk_shop_bridge_boot(): void
{
    (new DJK_Shop_Counter())->hook();
    (new DJK_Shop_Shortcode())->hook();
    (new DJK_Shop_Rest())->hook();

    if (is_admin()) {
        (new DJK_Shop_Admin())->hook();
    }
}
add_action('plugins_loaded', 'djk_shop_bridge_boot');

/**
 * On activation: nothing is imported, deliberately.
 *
 * A plugin that writes 32 products into somebody's shop the moment it is
 * activated is a plugin that surprises them before they have read a single
 * screen. The screen opens with a dry run instead.
 */
function djk_shop_bridge_activate(): void
{
    if (!function_exists('wc_get_product')) {
        set_transient('djk_shop_bridge_needs_woocommerce', 1, 60);
    }
    add_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
    add_option('djk_shop_bridge_counter', array(), '', false);
}
register_activation_hook(__FILE__, 'djk_shop_bridge_activate');

/**
 * The WooCommerce gap, said once, where somebody will see it.
 *
 * Without WooCommerce the plugin still reads the catalogue and still counts page
 * views — those are useful on their own — so this is a notice, not a refusal.
 */
function djk_shop_bridge_notices(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }
    if (function_exists('wc_get_product')) {
        return;
    }
    $screen = get_current_screen();
    if ($screen && 'tools_page_djk-shop-bridge' === $screen->id) {
        echo '<div class="notice notice-info"><p>';
        echo esc_html__(
            'WooCommerce is not active, so the catalogue can be read and previewed but not imported. Everything else on this screen works.',
            'djk-shop-bridge'
        );
        echo '</p></div>';
    }
}
add_action('admin_notices', 'djk_shop_bridge_notices');
