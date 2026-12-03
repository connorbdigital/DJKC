<?php
/**
 * Uninstall: leave nothing behind.
 *
 * The counter and the last import hash are this plugin's own bookkeeping, and
 * they go. The products do not: they are the shop's products now, they may have
 * been edited, and an uninstall that deletes thirty products because a plugin
 * was removed is a destructive act disguised as a clean-up.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('WP_UNINSTALL_PLUGIN') || exit;

delete_option('djk_shop_bridge_source');
delete_option('djk_shop_bridge_counter');
delete_option('djk_shop_bridge_last_hash');
delete_option('djk_shop_bridge_last_import');
delete_transient('djk_shop_bridge_catalogue_cache');
delete_transient('djk_shop_bridge_last_result');
delete_transient('djk_shop_bridge_last_error');
delete_transient('djk_shop_bridge_needs_woocommerce');

/*
 * The products stay, and so does the meta that says where each one came from —
 * `_djk_source_url` is how somebody finds them again after this plugin is gone.
 */
