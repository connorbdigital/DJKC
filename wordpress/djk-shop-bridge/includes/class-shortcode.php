<?php
/**
 * `[djk_catalogue]` — the catalogue as HTML a page can hold.
 *
 * Prices and titles come from the feed, never from the page: a shortcode that
 * holds its own copy of a price is a page that will be wrong within a month.
 * The markup is a `<ul>` of `<article>`s with no framework, because the theme
 * owns the look and this owns the facts.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

/**
 * The shortcode.
 */
final class DJK_Shop_Shortcode
{
    public const TAG = 'djk_catalogue';
    public const CACHE_KEY = 'djk_shop_bridge_catalogue_cache';
    public const CACHE_FOR = 600;

    public function hook(): void
    {
        add_shortcode(self::TAG, array($this, 'render'));
    }

    /**
     * @param array<string, mixed>|string $attributes
     */
    public function render($attributes = array()): string
    {
        $atts = shortcode_atts(array(
            'limit' => '6',
            'columns' => '3',
            'category' => '',
        ), is_array($attributes) ? $attributes : array(), self::TAG);

        $limit = max(1, min(24, (int) $atts['limit']));
        $columns = max(1, min(4, (int) $atts['columns']));
        $category = sanitize_text_field((string) $atts['category']);

        $catalogue = $this->catalogue();
        if (null === $catalogue) {
            /* Said in the page rather than a blank space: a shop that renders
               nothing and says nothing is worse than one that explains itself. */
            return '<p class="djk-catalogue-missing">' . esc_html__(
                'The catalogue could not be read just now, so no products are shown. Nothing has been changed; try again in a minute.',
                'djk-shop-bridge'
            ) . '</p>';
        }

        $products = $catalogue->products;
        if ('' !== $category) {
            $products = array_values(array_filter(
                $products,
                static fn(DJK_Shop_Product $product): bool => 0 === strcasecmp($product->category, $category)
            ));
        }
        $products = array_slice($products, 0, $limit);

        if (empty($products)) {
            return '<p class="djk-catalogue-empty">' . esc_html__('There is nothing in this part of the shop yet.', 'djk-shop-bridge') . '</p>';
        }

        $html = '<ul class="djk-catalogue" style="display:grid;grid-template-columns:repeat(' . esc_attr((string) $columns) . ',minmax(0,1fr));gap:1.25rem;list-style:none;padding:0;margin:0">';
        foreach ($products as $product) {
            $image = DJK_Shop_Catalogue::absolute_image($product->image, $catalogue->source);
            $html .= '<li class="djk-catalogue-item">';
            if ('' !== $image) {
                /* Not a link and not an upload: the shop's image, hot-linked from
                   where it is served, with the alt text the shop wrote. */
                $html .= '<img src="' . esc_url($image) . '" alt="' . esc_attr($product->image_alt) . '" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:4px" />';
            }
            $html .= '<h3 style="margin:.5rem 0 .25rem;font-size:1.05rem">' . esc_html($product->title) . '</h3>';
            $html .= '<p style="margin:0"><strong>' . esc_html(self::money($product)) . '</strong> ';
            $html .= '<span class="djk-availability">' . esc_html($product->availability_words()) . '</span></p>';
            if ('' !== $product->url) {
                $html .= '<p style="margin:.4rem 0 0"><a href="' . esc_url($product->url) . '">';
                $html .= esc_html__('See the whole listing', 'djk-shop-bridge') . '</a></p>';
            }
            $html .= '</li>';
        }
        $html .= '</ul>';

        return $html;
    }

    /** "£49.99" where the currency symbol is known, "49.99 GBP" where it is not. */
    public static function money(DJK_Shop_Product $product): string
    {
        $symbols = array('GBP' => '£', 'EUR' => '€', 'USD' => '$');
        $symbol = $symbols[$product->currency] ?? '';
        return '' !== $symbol
            ? $symbol . $product->price
            : $product->price . ' ' . $product->currency;
    }

    /**
     * The catalogue, cached for ten minutes.
     *
     * Ten minutes is short enough that a price change reaches the page and long
     * enough that a busy page does not fetch the feed on every view.
     */
    private function catalogue(): ?DJK_Shop_Catalogue
    {
        $cached = get_transient(self::CACHE_KEY);
        if (is_array($cached) && isset($cached['body'], $cached['source']) && is_string($cached['body'])) {
            return DJK_Shop_Catalogue::parse($cached['body'], (string) $cached['source']);
        }

        $importer = new DJK_Shop_Importer();
        $source = (string) get_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
        list($ok, $body, $error) = $importer->fetch($source);
        if (!$ok) {
            return null;
        }
        set_transient(self::CACHE_KEY, array('body' => $body, 'source' => $source), self::CACHE_FOR);
        return DJK_Shop_Catalogue::parse($body, $source);
    }
}
