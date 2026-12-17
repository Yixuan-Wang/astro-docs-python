// @ts-check
import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import starlightPydocs, { pydocsSidebarGroup } from "starlight-pydocs";
import siteInput from "./docs/site/config";

const site = /** @type {import("./src/site").SiteConfig} */ (siteInput);

/** Flexoki's VS Code themes (MIT, see src/styles/themes/LICENSE-flexoki). */
const flexoki = /** @param {"dark" | "light"} scheme */ (scheme) =>
  JSON.parse(
    readFileSync(new URL(`./src/styles/themes/flexoki-${scheme}.json`, import.meta.url), "utf8"),
  );
const flexokiDark = flexoki("dark");
const flexokiLight = flexoki("light");

const plugins = [];
const sidebar = [...(site.sidebar ?? [])];

if (site.pydocs) {
  plugins.push(starlightPydocs(site.pydocs));
  sidebar.push(pydocsSidebarGroup);
}

// https://astro.build/config
export default defineConfig({
  site: site.url,
  publicDir: "./docs/site/public",
  markdown: {
    processor: satteri({
      features: { directive: true },
      mdastPlugins: site.mdastPlugins ?? [],
    }),
    // Read by starlight-pydocs to colour signatures.
    shikiConfig: { themes: { light: flexokiLight, dark: flexokiDark } },
  },
  integrations: [
    starlight({
      title: site.title,
      description: site.description,
      favicon: site.favicon,
      logo: site.logo,
      components: {
        PageTitle: "./src/components/PageTitle.astro",
      },
      expressiveCode: {
        themes: [flexokiDark, flexokiLight],
        useStarlightUiThemeColors: true,
      },
      // base.css must stay first: it fixes the cascade-layer order.
      customCss: [
        "./src/styles/base.css",
        "./src/styles/palette.css",
        "./src/styles/layout.css",
        "./src/styles/content.css",
        "./src/styles/code.css",
        "./src/styles/pydocs.css",
        "@fontsource-variable/ibm-plex-sans/wght.css",
        "@fontsource-variable/ibm-plex-sans/wght-italic.css",
        "@fontsource-variable/jetbrains-mono/wght.css",
        "@fontsource-variable/jetbrains-mono/wght-italic.css",
        ...(site.styles ?? []),
      ],
      social: site.social,
      plugins,
      sidebar,
    }),
  ],
});
