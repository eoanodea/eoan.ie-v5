import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://eoan.ie",
  trailingSlash: "ignore",
  redirects: { "/research": "/publications/" },
  integrations: [mdx(), sitemap()],
});
