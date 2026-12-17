/// <reference types="astro/client" />

declare module "virtual:engine/PageTitle.astro" {
  const PageTitle: typeof import("@astrojs/starlight/components/PageTitle.astro").default;
  export default PageTitle;
}

interface ImportMetaEnv {
  /** Whether starlight-page-actions writes `<path>.md` for the hand-written pages. */
  readonly ENGINE_PAGE_MARKDOWN: boolean;
}
