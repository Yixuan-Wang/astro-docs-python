import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";
import type { StarlightUserConfig } from "@astrojs/starlight/types";
import type { StarlightPydocsOptions } from "starlight-pydocs";
import type starlightLlmsTxt from "starlight-llms-txt";
import type { PageActionsConfig } from "starlight-page-actions";
import type {
  StarlightSidebarTopicsUserConfig,
  StarlightSidebarTopicsUserOptions,
} from "starlight-sidebar-topics";

export type LlmsTxtOptions = NonNullable<Parameters<typeof starlightLlmsTxt>[0]>;

export interface SiteConfig {
  url?: string;
  title: StarlightUserConfig["title"];
  description?: StarlightUserConfig["description"];
  favicon?: StarlightUserConfig["favicon"];
  logo?: StarlightUserConfig["logo"];
  social?: StarlightUserConfig["social"];
  /** Package stylesheets, appended after the engine defaults. */
  styles?: string[];
  /** Markdown (mdast) plugins contributed by this package. */
  mdastPlugins?: SatteriProcessorOptions["mdastPlugins"];
  /** API-reference generation. Omit to disable. */
  pydocs?: StarlightPydocsOptions;
  /**
   * Site-wide `llms.txt`, `llms-full.txt` and `llms-small.txt`, merged over the
   * engine defaults. Needs `url`. `false` turns them off.
   */
  llmsTxt?: LlmsTxtOptions | false;
  /**
   * "Copy Markdown" and "Open in…" buttons under each page title, merged over
   * the engine defaults. `false` turns them off, and the `.md` copies of the
   * hand-written pages with them.
   */
  pageActions?: PageActionsConfig | false;
  /** Replaces sidebar. Include pydocsSidebarGroup in the desired topic for API pages. */
  sidebarTopics?: StarlightSidebarTopicsUserConfig;
  /** Glob assignments and exclusions for pages outside topic sidebars. */
  sidebarTopicsOptions?: StarlightSidebarTopicsUserOptions;
  sidebar?: StarlightUserConfig["sidebar"];
}
