// @ts-check
import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import starlightLlmsTxt from "starlight-llms-txt";
import starlightPageActions from "starlight-page-actions";
import starlightPydocs, { pydocsSidebarGroup } from "starlight-pydocs";
import starlightSidebarTopics from "starlight-sidebar-topics";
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
if (site.sidebarTopics && site.sidebar) {
  throw new Error("Configure either sidebar or sidebarTopics in docs/site/config.ts.");
}
const sidebar = site.sidebarTopics ? undefined : [...(site.sidebar ?? [])];

if (site.sidebarTopics) {
  plugins.push(starlightSidebarTopics(site.sidebarTopics, site.sidebarTopicsOptions));
}

if (site.pydocs) {
  plugins.push(starlightPydocs(site.pydocs));
  sidebar?.push(pydocsSidebarGroup);
}

// Site-wide llms.txt for the hand-written pages. The API pages are injected
// routes the plugin cannot see, so each package's own llms.txt (served by
// starlight-pydocs) is linked under `## Optional` instead.
if (site.llmsTxt !== false && site.url) {
  const origin = site.url.replace(/\/+$/, "");
  const apiLinks =
    site.pydocs && site.pydocs.llmsTxt !== false
      ? site.pydocs.packages.map((pkg) => ({
          label: `${pkg.label ?? pkg.name} API reference (Markdown)`,
          url: `${origin}/${(pkg.base ?? `api/${pkg.name}`).replace(/^\/+|\/+$/g, "")}/llms.txt`,
          description: `The whole public API of \`${pkg.name}\` as one Markdown file.`,
        }))
      : [];
  plugins.push(
    starlightLlmsTxt({
      ...site.llmsTxt,
      optionalLinks: [...apiLinks, ...(site.llmsTxt?.optionalLinks ?? [])],
    }),
  );
}

// "Copy Markdown" and "View in Markdown" under the page title. The buttons fetch
// `<pathname>.md`: this plugin writes those for the hand-written pages and
// starlight-pydocs serves them for the API pages. `baseUrl` stays unset, or
// this plugin writes its own llms.txt over starlight-llms-txt's.
const pageActions = site.pageActions !== false;
if (site.pageActions !== false) {
  const about = [site.title, site.description].filter((part) => typeof part === "string");
  plugins.push(
    starlightPageActions({
      position: "page-title",
      prompt: `Read {url}, from the documentation for ${about.join(": ")}. I want to ask questions about it.`,
      ...site.pageActions,
      actions: {
        chatgpt: false,
        claude: false,
        cursor: false,
        githubCopilot: false,
        markdown: true,
        ...site.pageActions?.actions,
      },
    }),
  );
}

// https://astro.build/config
export default defineConfig({
  site: site.url,
  vite: {
    // Read by `src/components/Head.astro`: the `.md` copies exist only with page-actions.
    define: { "import.meta.env.ENGINE_PAGE_MARKDOWN": JSON.stringify(pageActions) },
    resolve: {
      alias: {
        // The title `src/components/PageTitle.astro` wraps: page-actions' own,
        // which adds the buttons, only while that plugin (and the virtual
        // module its component imports) is present.
        "virtual:engine/PageTitle.astro": pageActions
          ? "starlight-page-actions/overrides/PageTitle.astro"
          : "@astrojs/starlight/components/PageTitle.astro",
      },
    },
  },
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
        Head: "./src/components/Head.astro",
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
