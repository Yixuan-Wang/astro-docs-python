import path from "node:path";
import { pydocsSidebarGroup } from "starlight-pydocs";

const sourceRoot = process.env.DOCS_SOURCE_ROOT ?? "./example/source";

const site = {
  title: "Example",
  description: "Smoke-test site for astro-docs-python.",
  pydocs: {
    packages: [
      {
        name: "example_pkg",
        base: "api/example_pkg",
        docstringStyle: "google",
        search: [path.join(sourceRoot, "src")],
        sidebar: { label: "Reference" },
      },
    ],
    inventories: ["python"],
  },
  sidebarTopics: [
    { label: "Guide", link: "/getting-started/", items: ["getting-started"] },
    { id: "api", label: "API", link: "/api/example_pkg/", items: [pydocsSidebarGroup] },
  ],
  sidebarTopicsOptions: { topics: { api: ["/api/example_pkg/**"] } },
};

export default site;
