import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

/**
 * The WordPress plugin, held to the rules a WordPress plugin is actually judged
 * by — without a WordPress to run it in.
 *
 * These are static checks on purpose. A PHP test suite would need a PHP, a
 * database and a WooCommerce, none of which belong in a site repo's CI; what
 * *can* go wrong here, and does go wrong in real plugins, is a missing ABSPATH
 * guard, an unescaped echo, a REST route with no permission callback, a cookie
 * nobody meant to set, and a `$wpdb` query written by hand. All five are
 * visible in the source, so all five are checked in the source.
 *
 * The catalogue contract — that the fields the plugin reads are the fields the
 * shop writes — is checked where the generated file exists: `commerce/src/
 * wordpressContract.test.ts`.
 */

const PLUGIN = path.join(process.cwd(), "wordpress", "djk-shop-bridge");

/** php-parser ships a CommonJS Engine and a `declare module` with no default
 *  export, so it is required rather than imported, with the one shape used here. */
type PhpEngine = { parseCode: (code: string, file: string) => unknown };
const PhpParser = createRequire(import.meta.url)("php-parser") as new (options: unknown) => PhpEngine;

const phpFiles = (dir: string): string[] => {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...phpFiles(full));
    else if (entry.endsWith(".php")) found.push(full);
  }
  return found;
};

const files = phpFiles(PLUGIN);
const read = (file: string) => readFileSync(file, "utf8");
const rel = (file: string) => path.relative(process.cwd(), file);

describe("the plugin's shape", () => {
  it("is a plugin WordPress will accept", () => {
    const main = read(path.join(PLUGIN, "djk-shop-bridge.php"));
    for (const header of [
      "Plugin Name:",
      "Description:",
      "Version:",
      "Requires at least:",
      "Requires PHP:",
      "License:",
      "Text Domain:",
    ]) {
      expect(main, header).toContain(header);
    }
    expect(/Text Domain:\s+djk-shop-bridge/.test(main)).toBe(true);
    /* The version appears twice, and they have to agree. */
    const version = /Version:\s*([\d.]+)/.exec(main)?.[1];
    expect(version).toBe("1.0.0");
    expect(main).toContain(`DJK_SHOP_BRIDGE_VERSION', '${version}'`);
  });

  it("guards every file against being opened directly", () => {
    for (const file of files) {
      const source = read(file);
      const guarded = source.includes("defined('ABSPATH') || exit;") || source.includes("defined('WP_UNINSTALL_PLUGIN') || exit;");
      expect(guarded, `${rel(file)} needs an ABSPATH guard`).toBe(true);
      expect(source, rel(file)).toContain("declare(strict_types=1);");
    }
  });

  it("ships a readme that answers the questions a shop owner asks", () => {
    const readme = read(path.join(PLUGIN, "readme.txt"));
    expect(readme).toContain("=== DJK Shop Bridge ===");
    expect(readme).toContain("Stable tag: 1.0.0");
    for (const question of ["Does it change anything on the shop", "Does the counter follow people", "What happens to products when I uninstall"]) {
      expect(readme, question).toContain(question);
    }
  });
});

describe("syntax", () => {
  /**
   * A real PHP parser, so a missing brace or a bad arrow function fails here
   * rather than on somebody's live site. It checks syntax, not behaviour — there
   * is no WordPress in this repo to run the rest against, and saying that plainly
   * is better than a green tick that means less than it looks.
   */
  it("parses as PHP 8, file by file", () => {
    const engine = new PhpParser({ parser: { extractDoc: true }, ast: { withPositions: true } });
    for (const file of files) {
      expect(() => engine.parseCode(read(file), rel(file)), rel(file)).not.toThrow();
    }
  });

  it("declares no namespace, because WordPress plugins do not", () => {
    for (const file of files) {
      expect(/^namespace\s/m.test(read(file)), rel(file)).toBe(false);
    }
  });
});

describe("escaping", () => {
  /** Every `echo` must hand its output to an escaping function or a literal. */
  const ESCAPES = [
    "'",
    '"',
    "esc_html(",
    "esc_attr(",
    "esc_url(",
    "esc_html__(",
    "esc_html_x(",
    "wp_kses_post(",
    "wp_nonce_field(",
    "submit_button(",
    "number_format_i18n(",
  ];

  it("echoes nothing that has not been escaped", () => {
    const offences: string[] = [];
    for (const file of files) {
      read(file)
        .split("\n")
        .forEach((line, index) => {
          const trimmed = line.trim();
          if (!/^echo\s/.test(trimmed)) return;
          const argument = trimmed.slice(5);
          if (!ESCAPES.some((escape) => argument.startsWith(escape))) {
            offences.push(`${rel(file)}:${index + 1}: ${trimmed.slice(0, 80)}`);
          }
        });
    }
    expect(offences).toEqual([]);
  });

  it("never reads a superglobal without unslashing and sanitising it", () => {
    const offences: string[] = [];
    for (const file of files) {
      read(file)
        .split("\n")
        .forEach((line, index) => {
          const usesSuperglobal = /\$_(POST|GET|REQUEST|SERVER|COOKIE)\[/.test(line);
          if (!usesSuperglobal) return;
          /* A literal key read on its own line is fine only when the same line
             washes it; anything else is a value out of somebody's browser. */
          if (/sanitize_|esc_url_raw|wp_unslash|absint|wp_verify_nonce|check_admin_referer|check_ajax_referer/.test(line)) return;
          offences.push(`${rel(file)}:${index + 1}: ${line.trim().slice(0, 80)}`);
        });
    }
    expect(offences).toEqual([]);
  });

  it("uses the safe HTTP function, and says why in the source", () => {
    const importer = read(path.join(PLUGIN, "includes", "class-importer.php"));
    expect(importer).toContain("wp_safe_remote_get");
    /* `wp_remote_get` without the "safe_" reaches internal addresses; the regex
       has to look for the bare call, not the safe one. */
    expect(/(?<!safe_)wp_remote_get\(/.test(importer)).toBe(false);
  });
});

describe("permissions", () => {
  it("registers every REST route with a permission callback", () => {
    const rest = read(path.join(PLUGIN, "includes", "class-rest.php"));
    const routes = rest.split("register_rest_route(").slice(1);
    expect(routes.length).toBe(3);
    for (const route of routes) {
      expect(route).toContain("'permission_callback'");
    }
    /* The write route is administrators only, and a dry run is the default. */
    expect(rest).toContain("current_user_can('manage_options')");
    expect(rest).toContain("'confirm'");
  });

  it("checks a nonce and a capability before any admin action", () => {
    const admin = read(path.join(PLUGIN, "includes", "class-admin.php"));
    const handlers = admin.split("public function ").filter((block) => block.includes("current_user_can"));
    expect(handlers.length).toBeGreaterThanOrEqual(3);
    expect(admin).toContain("check_admin_referer(self::NONCE)");
    const save = admin.slice(admin.indexOf("public function save_source"), admin.indexOf("public function import"));
    expect(save.indexOf("current_user_can")).toBeLessThan(save.indexOf("check_admin_referer"));
    expect(save.indexOf("check_admin_referer")).toBeLessThan(save.indexOf("$_POST"));
  });

  it("imports nothing on activation", () => {
    const main = read(path.join(PLUGIN, "djk-shop-bridge.php"));
    const activation = main.slice(main.indexOf("function djk_shop_bridge_activate"), main.indexOf("register_activation_hook"));
    expect(activation).not.toContain("apply(");
    expect(activation).not.toContain("DJK_Shop_Importer");
  });
});

describe("the counter", () => {
  const counter = read(path.join(PLUGIN, "includes", "class-counter.php"));

  it("sets no cookie and stores no address", () => {
    expect(counter).not.toContain("setcookie");
    expect(counter).not.toContain("document.cookie");
    expect(counter).not.toContain("REMOTE_ADDR");
    expect(counter).not.toContain("HTTP_X_FORWARDED_FOR");
    expect(counter).not.toContain("session_start");
  });

  it("honours both opt-outs before it sends anything", () => {
    const script = counter.slice(counter.indexOf("$js = <<<'JS'"), counter.indexOf("wp_register_script"));
    expect(script).toContain("doNotTrack");
    expect(script).toContain("globalPrivacyControl");
    expect(script.indexOf("return")).toBeLessThan(script.indexOf("sendBeacon"));
  });

  it("drops the query string and refuses anything that is not a page", () => {
    expect(counter).toContain("preg_replace('/[?#].*$/'");
    expect(counter).toContain("png|jpe?g|gif|webp|svg|css|js|json|xml|txt|ico|woff2?");
    expect(counter).toContain("index\\.html");
    expect(counter).toContain("KEEP_DAYS = 120");
  });
});

describe("the importer", () => {
  const importer = read(path.join(PLUGIN, "includes", "class-importer.php"));

  it("matches on SKU, so importing twice does not double the shop", () => {
    expect(importer).toContain("wc_get_product_id_by_sku");
    expect(importer).toContain("update_option(self::HASH_OPTION");
  });

  it("never deletes, and says so in the code", () => {
    expect(importer).not.toContain("->delete(");
    expect(importer).not.toContain("wp_delete_post");
    expect(importer).not.toContain("wp_trash_post");
    expect(importer).toContain("never deletes");
  });

  it("touches only the fields the feed owns", () => {
    const fill = importer.slice(importer.indexOf("private function fill"), importer.indexOf("private function row"));
    for (const setter of ["set_name", "set_sku", "set_regular_price", "set_status", "set_stock_status", "set_description"]) {
      expect(fill, setter).toContain(setter);
    }
    /* Categories, tags, shipping and tax belong to the shop owner. */
    for (const forbidden of ["set_category_ids", "set_tag_ids", "set_shipping_class_id", "set_tax_class"]) {
      expect(fill, forbidden).not.toContain(forbidden);
    }
  });
});

describe("the catalogue reader", () => {
  const catalogue = read(path.join(PLUGIN, "includes", "class-catalogue.php"));

  it("calls no WordPress function in the parsing rules", () => {
    const parse = catalogue.slice(catalogue.indexOf("public static function parse"), catalogue.indexOf("public static function price"));
    for (const wp of ["get_option(", "wp_remote", "current_user_can", "wpdb"]) {
      expect(parse, wp).not.toContain(wp);
    }
  });

  it("refuses a price it cannot read rather than importing at zero", () => {
    expect(catalogue).toContain("imported at zero");
    expect(catalogue).toContain("'/^-?\\d+(\\.\\d{1,2})?$/'");
    expect(catalogue).toContain("$value <= 0");
  });

  it("resolves the feed's relative image paths against the feed's own host", () => {
    expect(catalogue).toContain("absolute_image");
    expect(catalogue).toContain("preg_replace('#/[^/]*$#', '/'");
  });
});
