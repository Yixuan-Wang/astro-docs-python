/**
 * Ids of the pages written as Markdown in `src/content/docs`, the ones
 * starlight-page-actions copies to `<path>.md`, with the home page as `index`. Computed once per process:
 * `getCollection` clones every entry on each call.
 */
import { getCollection } from "astro:content";

export const writtenPages = new Set(
  (await getCollection("docs")).map((entry) => entry.id || "index"),
);
