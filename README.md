# astro-docs-python

Build Python documentation within JavaScript land.

Python documentation is extracted with [Griffe](https://github.com/mkdocstrings/griffe) and then rendered within [Astro](https://docs.astro.build/)
stack using [Starlight](https://starlight.astro.build/) and [`starlight-pydocs`](https://github.com/Yixuan-Wang/starlight-pydocs).

## Usage

The engine is a container image that takes three volumes:

| Volume  | Container mount         | Contents                                                    |
| ------- | ----------------------- | ----------------------------------------------------------- |
| site    | `/app/docs/site`        | `config.ts` (see `src/site.ts`), plugins, styles, `public/` |
| content | `/app/src/content/docs` | Starlight Markdown pages                                    |
| source  | `/app/source`           | The Python project; sources are read from `src/` via Griffe |

```sh
SITE_DIR=path/to/site CONTENT_DIR=path/to/content ./build.sh path/to/python-project [OUT_DIR]
```

See [`example/`](./example) for a minimal working set of inputs.

## Sidebar topics

To give each section its own sidebar, replace `sidebar` in `docs/site/config.ts` with
`sidebarTopics`. The engine passes this array and the optional `sidebarTopicsOptions`
to [starlight-sidebar-topics](https://starlight-sidebar-topics.netlify.app/docs/configuration/).

For a site with Python API docs, put `pydocsSidebarGroup` in the topic that should
show the generated tree. Map the package's base path to that topic's ID so nested
API pages select it too. See the [working example](./example/site/config.ts).

```ts
import { pydocsSidebarGroup } from "starlight-pydocs";

export default {
  title: "Example",
  pydocs: { packages: [{ name: "example_pkg", search: ["./source/src"] }] },
  sidebarTopics: [
    { label: "Guide", link: "/getting-started/", items: ["getting-started"] },
    { id: "api", label: "API", link: "/api/example_pkg/", items: [pydocsSidebarGroup] },
  ],
  sidebarTopicsOptions: { topics: { api: ["/api/example_pkg/**"] } },
};
```

For an unlisted Markdown page, set `topic: api` in its frontmatter to use the API
sidebar. Sites that omit `sidebarTopics` keep the single sidebar with the API
tree appended automatically.
