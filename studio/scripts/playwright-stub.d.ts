/**
 * Playwright is not a dependency of the Studio — it is installed by the `Sandbox`
 * workflow for the length of one job, because a browser is a sandbox's tool and
 * not a thing this app should need in order to build.
 *
 * But `npm run typecheck:scripts` should still check the script that uses it.
 * This is the slice of the API that script touches, declared so the checker can
 * see it without a 40 MB download. If the script starts using more of Playwright
 * than this, the checker says so — which is the point.
 */
declare module "playwright" {
  export interface Page {
    goto(url: string, options?: { waitUntil?: "load" | "domcontentloaded" | "networkidle" | "commit"; timeout?: number }): Promise<unknown>;
    waitForTimeout(milliseconds: number): Promise<void>;
    setExtraHTTPHeaders(headers: Record<string, string>): Promise<void>;
    url(): string;
    title(): Promise<string>;
    screenshot(options: {
      path: string;
      fullPage?: boolean;
      type?: "png" | "jpeg";
      quality?: number;
    }): Promise<Buffer>;
  }
  export interface Browser {
    newPage(options?: { viewport?: { width: number; height: number }; deviceScaleFactor?: number }): Promise<Page>;
    close(): Promise<void>;
  }
  export const chromium: {
    launch(options?: { args?: string[] }): Promise<Browser>;
  };
}
