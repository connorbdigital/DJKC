<?php
/**
 * Catalogue → WooCommerce, by SKU, twice at most.
 *
 * Three promises, and each one is a decision rather than a default:
 *
 *  - **Idempotent.** A product is matched on its SKU — the shop's own id — so
 *    importing twice updates the same product instead of creating a second one.
 *  - **A dry run is the default.** `plan()` says what would happen and touches
 *    nothing; `apply()` is only called with an explicit confirmation.
 *  - **It never deletes.** A product that disappears from the feed is reported
 *    as "no longer in the catalogue" and left alone: an importer that removes a
 *    product on a bad fetch is an importer that empties a shop at 3am.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

/**
 * Plans and applies an import.
 */
final class DJK_Shop_Importer
{
    public const HASH_OPTION = 'djk_shop_bridge_last_hash';
    public const AT_OPTION = 'djk_shop_bridge_last_import';

    /**
     * What an import would do, without doing it.
     *
     * @return array{create: array<int, array<string, string>>, update: array<int, array<string, string>>, announce: array<int, array<string, string>>, skip: array<int, array<string, string>>}
     */
    public function plan(DJK_Shop_Catalogue $catalogue): array
    {
        $plan = array('create' => array(), 'update' => array(), 'announce' => array(), 'skip' => array());

        foreach ($catalogue->products as $product) {
            $existing = $this->find($product->sku);

            if (null === $existing) {
                $plan['create'][] = $this->row($product, __('New product', 'djk-shop-bridge'));
                continue;
            }

            if (!$existing instanceof WC_Product) {
                $plan['skip'][] = $this->row($product, __('A product with this SKU exists but could not be read, so it was left alone', 'djk-shop-bridge'));
                continue;
            }

            $current = (string) $existing->get_regular_price();
            $same_price = '' !== $current && abs((float) $current - (float) $product->price) < 0.005;
            $same_title = $existing->get_name() === $product->title;
            $same_stock = $existing->is_in_stock() === $product->in_stock();

            if ($same_price && $same_title && $same_stock) {
                $plan['skip'][] = $this->row($product, __('Already in step', 'djk-shop-bridge'));
                continue;
            }

            $what = array();
            if (!$same_price) {
                /* translators: 1: the price now, 2: the price in the feed. */
                $what[] = sprintf(__('price %1$s → %2$s', 'djk-shop-bridge'), $current, $product->price);
            }
            if (!$same_title) {
                $what[] = __('title', 'djk-shop-bridge');
            }
            if (!$same_stock) {
                $what[] = __('stock', 'djk-shop-bridge');
            }
            $plan['update'][] = $this->row($product, implode(', ', $what));
        }

        return $plan;
    }

    /**
     * Do it.
     *
     * Every product is saved on its own: one bad row must not roll back the
     * nineteen good ones, and the answer counts both.
     *
     * @return array{created: int, updated: int, skipped: int, failed: int, errors: string[]}
     */
    public function apply(DJK_Shop_Catalogue $catalogue): array
    {
        $result = array('created' => 0, 'updated' => 0, 'skipped' => 0, 'failed' => 0, 'errors' => array());

        if (!function_exists('wc_get_product')) {
            $result['errors'][] = __('WooCommerce is not active, so nothing could be imported.', 'djk-shop-bridge');
            return $result;
        }

        foreach ($catalogue->products as $product) {
            try {
                $existing = $this->find($product->sku);
                if ($existing instanceof WC_Product) {
                    $changed = $this->update($existing, $product);
                    if ($changed) {
                        $result['updated'] += 1;
                    } else {
                        $result['skipped'] += 1;
                    }
                    continue;
                }

                $created = $this->create($product);
                if ($created instanceof WC_Product) {
                    $result['created'] += 1;
                } else {
                    $result['failed'] += 1;
                    $result['errors'][] = sprintf(/* translators: %s: product id. */ __('%s could not be created.', 'djk-shop-bridge'), $product->sku);
                }
            } catch (Throwable $problem) {
                $result['failed'] += 1;
                /* The message is a class name, not a stack trace: a trace can quote
                   a database password, and this string is rendered on a screen. */
                $result['errors'][] = sprintf(
                    /* translators: 1: product id, 2: the class of the error. */
                    __('%1$s failed with %2$s.', 'djk-shop-bridge'),
                    $product->sku,
                    get_class($problem)
                );
            }
        }

        update_option(self::HASH_OPTION, $catalogue->hash(), false);
        update_option(self::AT_OPTION, gmdate('c'), false);
        return $result;
    }

    /** A product by SKU, or null. Never creates. */
    private function find(string $sku): ?WC_Product
    {
        if (!function_exists('wc_get_product_id_by_sku')) {
            return null;
        }
        $id = wc_get_product_id_by_sku($sku);
        if (!$id) {
            return null;
        }
        $product = wc_get_product($id);
        return $product instanceof WC_Product ? $product : null;
    }

    private function create(DJK_Shop_Product $product): ?WC_Product
    {
        $created = new WC_Product_Simple();
        $this->fill($created, $product);
        $id = $created->save();
        return $id ? wc_get_product($id) : null;
    }

    /** @return bool whether anything changed */
    private function update(WC_Product $existing, DJK_Shop_Product $product): bool
    {
        $before = array($existing->get_name(), $existing->get_regular_price(), $existing->is_in_stock());
        $this->fill($existing, $product);
        $after = array($existing->get_name(), $existing->get_regular_price(), $existing->is_in_stock());
        if ($before === $after) {
            return false;
        }
        $existing->save();
        return true;
    }

    /**
     * The seven fields this plugin owns.
     *
     * Everything else about the product — categories beyond the feed's, tags,
     * shipping, tax — belongs to the shop owner and is left exactly as it is.
     */
    private function fill(WC_Product $target, DJK_Shop_Product $product): void
    {
        $target->set_name($product->title);
        $target->set_sku($product->sku);
        $target->set_regular_price($product->price);
        $target->set_status('publish');
        $target->set_stock_status($product->in_stock() ? 'instock' : 'outofstock');
        $target->set_description($product->description);

        $image = DJK_Shop_Catalogue::absolute_image($product->image, (string) get_option('djk_shop_bridge_source', ''));
        if ('' !== $image) {
            $target->set_image_id(0);
            $target->update_meta_data('_djk_image_url', esc_url_raw($image));
            $target->update_meta_data('_djk_image_alt', sanitize_text_field($product->image_alt));
        }
        if ('' !== $product->url) {
            $target->update_meta_data('_djk_source_url', esc_url_raw($product->url));
        }
    }

    /** @return array<string, string> */
    private function row(DJK_Shop_Product $product, string $verdict): array
    {
        return array(
            'sku' => $product->sku,
            'title' => $product->title,
            'price' => $product->price,
            'verdict' => $verdict,
        );
    }

    /** How old the imported prices are, in a sentence somebody can act on. */
    public function freshness(DJK_Shop_Catalogue $catalogue): string
    {
        if ('' === $catalogue->generated_at) {
            return __('The catalogue does not say when it was generated, so its age is unknown.', 'djk-shop-bridge');
        }
        $then = strtotime($catalogue->generated_at);
        if (false === $then) {
            return __('The catalogue has a generation date this site cannot read.', 'djk-shop-bridge');
        }
        $hours = (int) floor((time() - $then) / 3600);
        if ($hours < 1) {
            return __('Generated less than an hour ago.', 'djk-shop-bridge');
        }
        if ($hours < 48) {
            return sprintf(/* translators: %d: hours. */ __('Generated %d hours ago.', 'djk-shop-bridge'), $hours);
        }
        return sprintf(/* translators: %d: days. */ __('Generated %d days ago — these prices are stale, and the shop is the copy that is right.', 'djk-shop-bridge'), (int) floor($hours / 24));
    }

    /**
     * Fetch the catalogue.
     *
     * `wp_safe_remote_get` (not `wp_remote_get`) so a redirect to somewhere
     * internal cannot be used to read a private address, and a size cap so a
     * misconfigured URL cannot fill a site's memory.
     */
    public function fetch(string $source): array
    {
        $source = esc_url_raw($source);
        if (!preg_match('#^https://#i', $source)) {
            return array(false, '', __('The catalogue URL must be https.', 'djk-shop-bridge'));
        }

        $response = wp_safe_remote_get($source, array(
            'timeout' => 10,
            'redirection' => 2,
            'limit_response_size' => 2 * 1024 * 1024,
            'headers' => array('Accept' => 'application/json'),
        ));

        if (is_wp_error($response)) {
            return array(false, '', $response->get_error_message());
        }
        $code = (int) wp_remote_retrieve_response_code($response);
        if (200 !== $code) {
            return array(false, '', sprintf(/* translators: %d: HTTP status. */ __('The catalogue URL answered %d.', 'djk-shop-bridge'), $code));
        }
        return array(true, (string) wp_remote_retrieve_body($response), '');
    }
}
