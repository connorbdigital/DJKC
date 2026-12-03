<?php
/**
 * Tools → Shop bridge.
 *
 * One screen, three panels, in the order somebody actually needs them: what the
 * feed says, what an import would do, and — only then — a button.
 *
 * The dry run is not a checkbox: the screen renders the plan on every load, and
 * the import is a separate form with a nonce and a confirmation. A person who
 * clicks the wrong thing gets a table, not thirty products.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

/**
 * The admin screen.
 */
final class DJK_Shop_Admin
{
    public const SLUG = 'djk-shop-bridge';
    public const NONCE = 'djk_shop_bridge_admin';

    public function hook(): void
    {
        add_action('admin_menu', array($this, 'menu'));
        add_action('admin_post_djk_shop_bridge_save', array($this, 'save_source'));
        add_action('admin_post_djk_shop_bridge_import', array($this, 'import'));
    }

    public function menu(): void
    {
        add_management_page(
            __('Shop bridge', 'djk-shop-bridge'),
            __('Shop bridge', 'djk-shop-bridge'),
            'manage_options',
            self::SLUG,
            array($this, 'render')
        );
    }

    /** Remember where the catalogue lives. Cheap, nonced, and nothing else. */
    public function save_source(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html__('This page needs an administrator.', 'djk-shop-bridge'), 403);
        }
        check_admin_referer(self::NONCE);

        $source = isset($_POST['source']) ? esc_url_raw(wp_unslash((string) $_POST['source'])) : '';
        if (!preg_match('#^https://#i', $source)) {
            wp_safe_redirect(add_query_arg(array('page' => self::SLUG, 'djk' => 'bad-url'), admin_url('tools.php')));
            exit;
        }

        update_option('djk_shop_bridge_source', $source, false);
        wp_safe_redirect(add_query_arg(array('page' => self::SLUG, 'djk' => 'saved'), admin_url('tools.php')));
        exit;
    }

    /** The import. Nonce, capability, and an explicit confirm field. */
    public function import(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html__('This page needs an administrator.', 'djk-shop-bridge'), 403);
        }
        check_admin_referer(self::NONCE);

        $confirmed = isset($_POST['confirm']) ? sanitize_text_field(wp_unslash((string) $_POST['confirm'])) : '';
        if ('yes' !== $confirmed) {
            wp_safe_redirect(add_query_arg(array('page' => self::SLUG, 'djk' => 'not-confirmed'), admin_url('tools.php')));
            exit;
        }

        $importer = new DJK_Shop_Importer();
        $source = (string) get_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
        list($ok, $body, $error) = $importer->fetch($source);

        if (!$ok) {
            set_transient('djk_shop_bridge_last_error', $error, 120);
            wp_safe_redirect(add_query_arg(array('page' => self::SLUG, 'djk' => 'fetch-failed'), admin_url('tools.php')));
            exit;
        }

        $catalogue = DJK_Shop_Catalogue::parse($body, $source);
        $result = $importer->apply($catalogue);
        set_transient('djk_shop_bridge_last_result', $result, 120);

        wp_safe_redirect(add_query_arg(array('page' => self::SLUG, 'djk' => 'imported'), admin_url('tools.php')));
        exit;
    }

    /** The screen. */
    public function render(): void
    {
        if (!current_user_can('manage_options')) {
            return;
        }

        $importer = new DJK_Shop_Importer();
        $source = (string) get_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
        list($ok, $body, $error) = $importer->fetch($source);
        $catalogue = $ok ? DJK_Shop_Catalogue::parse($body, $source) : null;
        $plan = $catalogue ? $importer->plan($catalogue) : null;
        $last = get_transient('djk_shop_bridge_last_result');
        $lastError = get_transient('djk_shop_bridge_last_error');
        $flag = isset($_GET['djk']) ? sanitize_text_field(wp_unslash((string) $_GET['djk'])) : '';

        echo '<div class="wrap">';
        echo '<h1>' . esc_html__('Shop bridge', 'djk-shop-bridge') . '</h1>';
        echo '<p style="max-width:52rem">' . esc_html__(
            'The catalogue the shop publishes is the truth. This screen reads it, says what an import would change, and then — if you ask it to — writes those products into WooCommerce. It never posts anything back, and it never deletes a product that has disappeared from the feed.',
            'djk-shop-bridge'
        ) . '</p>';

        if ('saved' === $flag) {
            echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__('The catalogue URL was saved.', 'djk-shop-bridge') . '</p></div>';
        }
        if ('bad-url' === $flag) {
            echo '<div class="notice notice-error is-dismissible"><p>' . esc_html__('That is not an https URL, so it was not saved.', 'djk-shop-bridge') . '</p></div>';
        }
        if ('not-confirmed' === $flag) {
            echo '<div class="notice notice-warning is-dismissible"><p>' . esc_html__('Nothing was imported: the confirmation box was not ticked.', 'djk-shop-bridge') . '</p></div>';
        }
        if ('fetch-failed' === $flag) {
            echo '<div class="notice notice-error is-dismissible"><p>' . esc_html__('The catalogue could not be fetched, so nothing was imported.', 'djk-shop-bridge');
            if (is_string($lastError) && '' !== $lastError) {
                echo ' ' . esc_html($lastError);
            }
            echo '</p></div>';
        }
        if ('imported' === $flag && is_array($last)) {
            echo '<div class="notice notice-success is-dismissible"><p>';
            echo esc_html(sprintf(
                /* translators: 1: created, 2: updated, 3: skipped, 4: failed. */
                __('Imported: %1$d created, %2$d updated, %3$d already in step, %4$d failed.', 'djk-shop-bridge'),
                (int) $last['created'],
                (int) $last['updated'],
                (int) $last['skipped'],
                (int) $last['failed']
            ));
            echo '</p></div>';
            if (!empty($last['errors']) && is_array($last['errors'])) {
                echo '<div class="notice notice-error"><p>' . esc_html(implode(' ', array_map('strval', $last['errors']))) . '</p></div>';
            }
        }

        /* ---------------------------------------------------------- the URL */
        echo '<h2>' . esc_html__('Where the catalogue lives', 'djk-shop-bridge') . '</h2>';
        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        wp_nonce_field(self::NONCE);
        echo '<input type="hidden" name="action" value="djk_shop_bridge_save" />';
        echo '<p><label for="djk-source">' . esc_html__('Catalogue URL', 'djk-shop-bridge') . '</label><br />';
        echo '<input type="url" class="regular-text code" id="djk-source" name="source" value="' . esc_attr($source) . '" required /></p>';
        submit_button(__('Save the URL', 'djk-shop-bridge'), 'secondary');
        echo '</form>';

        /* ------------------------------------------------------- the reading */
        echo '<h2>' . esc_html__('What the feed says', 'djk-shop-bridge') . '</h2>';
        if (!$ok || null === $catalogue) {
            echo '<p>' . esc_html__('The catalogue could not be read: ', 'djk-shop-bridge') . esc_html($error) . '</p>';
            echo '</div>';
            return;
        }

        echo '<p>' . esc_html($importer->freshness($catalogue)) . ' ';
        echo esc_html(sprintf(
            /* translators: %d: number of products. */
            _n('%d product read.', '%d products read.', $catalogue->count(), 'djk-shop-bridge'),
            $catalogue->count()
        )) . '</p>';

        if (!empty($catalogue->problems)) {
            echo '<div class="notice notice-warning"><p><strong>' . esc_html__('Worth reading before importing:', 'djk-shop-bridge') . '</strong></p><ul style="list-style:disc;margin-left:1.5rem">';
            foreach ($catalogue->problems as $problem) {
                echo '<li>' . esc_html((string) $problem) . '</li>';
            }
            echo '</ul></div>';
        }

        /* --------------------------------------------------------- the plan */
        $rows = array(
            __('Would be created', 'djk-shop-bridge') => $plan['create'] ?? array(),
            __('Would be updated', 'djk-shop-bridge') => $plan['update'] ?? array(),
            __('Already in step', 'djk-shop-bridge') => $plan['skip'] ?? array(),
        );

        echo '<h2>' . esc_html__('What an import would do', 'djk-shop-bridge') . '</h2>';
        echo '<p>' . esc_html__('This is the dry run. Nothing has been written.', 'djk-shop-bridge') . '</p>';

        foreach ($rows as $label => $list) {
            echo '<h3>' . esc_html((string) $label) . ' (' . esc_html((string) count($list)) . ')</h3>';
            if (empty($list)) {
                echo '<p>' . esc_html__('Nothing.', 'djk-shop-bridge') . '</p>';
                continue;
            }
            echo '<table class="widefat striped" style="max-width:52rem"><thead><tr>';
            echo '<th scope="col">' . esc_html__('SKU', 'djk-shop-bridge') . '</th>';
            echo '<th scope="col">' . esc_html__('Title', 'djk-shop-bridge') . '</th>';
            echo '<th scope="col">' . esc_html__('Price', 'djk-shop-bridge') . '</th>';
            echo '<th scope="col">' . esc_html__('Why', 'djk-shop-bridge') . '</th>';
            echo '</tr></thead><tbody>';
            foreach ($list as $row) {
                echo '<tr>';
                echo '<td><code>' . esc_html((string) $row['sku']) . '</code></td>';
                echo '<td>' . esc_html((string) $row['title']) . '</td>';
                echo '<td>' . esc_html((string) $row['price']) . '</td>';
                echo '<td>' . esc_html((string) $row['verdict']) . '</td>';
                echo '</tr>';
            }
            echo '</tbody></table>';
        }

        /* ------------------------------------------------------- the button */
        echo '<h2>' . esc_html__('Import', 'djk-shop-bridge') . '</h2>';
        if (!function_exists('wc_get_product')) {
            echo '<p>' . esc_html__('WooCommerce is not active, so the import button is not shown. Reading and counting still work.', 'djk-shop-bridge') . '</p>';
        } else {
            echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
            wp_nonce_field(self::NONCE);
            echo '<input type="hidden" name="action" value="djk_shop_bridge_import" />';
            echo '<p><label><input type="checkbox" name="confirm" value="yes" required /> ';
            echo esc_html__('I have read the plan above and want these products written into the shop.', 'djk-shop-bridge');
            echo '</label></p>';
            submit_button(__('Import the catalogue', 'djk-shop-bridge'), 'primary');
            echo '</form>';
        }

        /* ----------------------------------------------------- the counter */
        $readout = DJK_Shop_Counter::readout();
        echo '<h2>' . esc_html__('Page views', 'djk-shop-bridge') . '</h2>';
        echo '<p>' . esc_html($readout['scope']) . '</p>';
        echo '<table class="widefat striped" style="max-width:32rem"><thead><tr>';
        echo '<th scope="col">' . esc_html__('Day', 'djk-shop-bridge') . '</th>';
        echo '<th scope="col">' . esc_html__('Page views', 'djk-shop-bridge') . '</th>';
        echo '</tr></thead><tbody>';
        foreach ($readout['totals'] as $day => $total) {
            echo '<tr><td>' . esc_html((string) $day) . '</td><td>' . esc_html((string) $total) . '</td></tr>';
        }
        echo '</tbody></table>';

        echo '<h2>' . esc_html__('Catalogue shortcode', 'djk-shop-bridge') . '</h2>';
        echo '<p><code>[djk_catalogue limit="6" columns="3"]</code></p>';
        echo '</div>';
    }
}
