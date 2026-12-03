<?php
/**
 * Three routes, each with the permission it actually needs.
 *
 *  - `GET  /djk/v1/catalogue`  public: what the site is selling, from the feed.
 *  - `GET  /djk/v1/counter`    public: the counts, and the sentence about what
 *                              they are. A number nobody can check is a claim.
 *  - `POST /djk/v1/import`     `manage_options`, and a nonce: it writes products.
 *
 * The counter's POST deliberately does not live here. It is `admin-ajax.php`,
 * because that is a URL a beacon can reach without a REST nonce dance on a page
 * that may be cached — and a counter that only works for logged-in users is not
 * a counter.
 *
 * @package DJK_Shop_Bridge
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

/**
 * The plugin's REST surface.
 */
final class DJK_Shop_Rest
{
    public const NAMESPACE = 'djk/v1';

    public function hook(): void
    {
        add_action('rest_api_init', array($this, 'routes'));
    }

    public function routes(): void
    {
        register_rest_route(self::NAMESPACE, '/catalogue', array(
            'methods' => WP_REST_Server::READABLE,
            'callback' => array($this, 'catalogue'),
            'permission_callback' => '__return_true',
        ));

        register_rest_route(self::NAMESPACE, '/counter', array(
            'methods' => WP_REST_Server::READABLE,
            'callback' => array($this, 'counter'),
            'permission_callback' => '__return_true',
            'args' => array(
                'path' => array(
                    'type' => 'string',
                    'required' => false,
                    'sanitize_callback' => 'sanitize_text_field',
                ),
            ),
        ));

        register_rest_route(self::NAMESPACE, '/import', array(
            'methods' => WP_REST_Server::CREATABLE,
            'callback' => array($this, 'import'),
            /* Writing products is an administrator's act, not an editor's, and
               not something a logged-in subscriber can trigger. */
            'permission_callback' => static fn(): bool => current_user_can('manage_options'),
            'args' => array(
                'confirm' => array(
                    'type' => 'boolean',
                    'required' => true,
                ),
            ),
        ));
    }

    /** The catalogue as this site would import it. */
    public function catalogue(WP_REST_Request $request): WP_REST_Response
    {
        $importer = new DJK_Shop_Importer();
        $source = (string) get_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
        list($ok, $body, $error) = $importer->fetch($source);

        if (!$ok) {
            return new WP_REST_Response(array('ok' => false, 'error' => $error), 502);
        }

        $catalogue = DJK_Shop_Catalogue::parse($body, $source);
        $products = array_map(static fn(DJK_Shop_Product $product): array => array(
            'sku' => $product->sku,
            'title' => $product->title,
            'price' => $product->price,
            'currency' => $product->currency,
            'availability' => $product->availability,
            'url' => $product->url,
        ), $catalogue->products);

        return new WP_REST_Response(array(
            'ok' => true,
            'generatedAt' => $catalogue->generated_at,
            'count' => $catalogue->count(),
            'problems' => $catalogue->problems,
            'products' => $products,
        ), 200);
    }

    /** The counts, and what they are not. */
    public function counter(WP_REST_Request $request): WP_REST_Response
    {
        $path = DJK_Shop_Counter::page_path((string) $request->get_param('path'));
        $readout = DJK_Shop_Counter::readout($path);
        return new WP_REST_Response(array(
            'ok' => true,
            'totals' => $readout['totals'],
            'pages' => $readout['pages'],
            'note' => $readout['scope'],
        ), 200);
    }

    /** The import, which is the only route that changes anything. */
    public function import(WP_REST_Request $request): WP_REST_Response
    {
        if (true !== $request->get_param('confirm')) {
            return new WP_REST_Response(array(
                'ok' => false,
                'error' => __('Send confirm: true to import. Without it this route is a dry run, and it does not exist to be a dry run — the admin screen is.', 'djk-shop-bridge'),
            ), 400);
        }

        $importer = new DJK_Shop_Importer();
        $source = (string) get_option('djk_shop_bridge_source', DJK_SHOP_BRIDGE_DEFAULT_SOURCE);
        list($ok, $body, $error) = $importer->fetch($source);

        if (!$ok) {
            return new WP_REST_Response(array('ok' => false, 'error' => $error), 502);
        }

        $catalogue = DJK_Shop_Catalogue::parse($body, $source);
        $result = $importer->apply($catalogue);

        return new WP_REST_Response(array(
            'ok' => 0 === $result['failed'],
            'result' => $result,
            'problems' => $catalogue->problems,
            'freshness' => $importer->freshness($catalogue),
        ), 200);
    }
}
