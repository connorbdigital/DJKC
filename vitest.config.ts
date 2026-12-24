import { defineConfig } from "vitest/config";

/* The studio, commerce and SiteBuildUp app have their own vitest runs — keep them out of the
   site's suite. sitebuildup/app is the Anything export: it has 40-odd test files of its own,
   and they need the app's 1,200 packages installed to even import. */
export default defineConfig({
  test: {
    exclude: ["**/node_modules/**", "**/dist/**", "studio/**", "commerce/**", "sitebuildup/app/**", "anything-projects/**/apps/mobile/**"],
    setupFiles: ["tests/setup.ts"],
  },
});
