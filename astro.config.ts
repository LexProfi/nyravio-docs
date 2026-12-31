import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
import { readFileSync } from "node:fs";

const site = "https://docs.nyravio.com";
const GA4_MEASUREMENT_ID =
  import.meta.env.GA4_MEASUREMENT_ID ?? process.env.GA4_MEASUREMENT_ID ?? "";

// Only sitemap serialization needs the generated data. Dev and type checks
// can still run without a build. Missing input must fail the static build.
let lastmodMap: Record<string, string> | undefined;

export default defineConfig({
  site,
  trailingSlash: "always",
  build: {
    assets: "_assets",
  },
  vite: {
    define: {
      __GA4_MEASUREMENT_ID__: JSON.stringify(GA4_MEASUREMENT_ID),
    },
  },
  integrations: [
    sitemap({
      serialize(item) {
        lastmodMap ??= JSON.parse(readFileSync("src/content/_sitemap-lastmod.json", "utf-8"));
        const path = new URL(item.url).pathname;
        const date = lastmodMap?.[path];
        if (!date) throw new Error("Missing Git lastmod for " + path);
        item.lastmod = date;
        return item;
      },
    }),
    starlight({
      title: "Nyravio Docs",
      logo: {
        src: "./src/assets/logo.svg",
        replacesTitle: false,
      },
      favicon: "/favicon.svg",
      customCss: ["./src/styles/custom.css"],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/LexProfi/Nyravio",
        },
        {
          icon: "external",
          label: "nyravio.com",
          href: "https://nyravio.com",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/LexProfi/nyravio-docs/edit/main/",
      },
      head: [
        { tag: "link", attrs: { rel: "describedby", href: "/llms.txt" } },
        {
          tag: "meta",
          attrs: {
            name: "theme-color",
            content: "#c82828",
            media: "(prefers-color-scheme: light)",
          },
        },
        {
          tag: "meta",
          attrs: {
            name: "theme-color",
            content: "#141210",
            media: "(prefers-color-scheme: dark)",
          },
        },
        {
          tag: "meta",
          attrs: {
            property: "og:image",
            content: `${site}/og-default.png`,
          },
        },
        {
          tag: "meta",
          attrs: {
            property: "og:image:width",
            content: "1200",
          },
        },
        {
          tag: "meta",
          attrs: {
            property: "og:image:height",
            content: "630",
          },
        },
        {
          tag: "meta",
          attrs: {
            name: "twitter:image",
            content: `${site}/og-default.png`,
          },
        },
      ],
      components: {
        SiteTitle: "./src/components/SiteTitle.astro",
        Head: "./src/components/Head.astro",
        Footer: "./src/components/Footer.astro",
        SkipLink: "./src/components/SkipLink.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
      },
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Introduction", slug: "getting-started" },
            { label: "Enterprise Evaluation", slug: "getting-started/enterprise-evaluation" },
            {
              label: "System Requirements",
              slug: "getting-started/system-requirements",
            },
            { label: "Quick Start", slug: "getting-started/quick-start" },
            {
              label: "First-Time Setup",
              slug: "getting-started/first-time-setup",
            },
          ],
        },
        {
          label: "User Guide",
          items: [
            { label: "Conversations", slug: "user-guide/conversations" },
            { label: "Knowledge & Collections", slug: "user-guide/knowledge" },
            { label: "Projects & Access", slug: "user-guide/projects" },
            { label: "Memory", slug: "user-guide/memory" },
            { label: "Canvas", slug: "user-guide/canvas" },
            { label: "Sharing", slug: "user-guide/sharing" },
            { label: "Tools & MCP", slug: "user-guide/tools" },
            { label: "Tasks & Agent Mode", slug: "user-guide/tasks" },
          ],
        },
        {
          label: "Installation",
          items: [
            { label: "Docker Installation", slug: "installation/docker" },
            { label: "Deployment Architecture", slug: "installation/deployment-architecture" },
            {
              label: "Build from Source",
              slug: "installation/build-from-source",
            },
            {
              label: "Production Deployment",
              slug: "installation/production-deployment",
            },
            {
              label: "Reverse Proxy & HTTPS",
              slug: "installation/reverse-proxy",
            },
          ],
        },
        {
          label: "Configuration",
          items: [
            {
              label: "Environment Variables",
              slug: "configuration/environment-variables",
            },
            {
              label: "Model Providers",
              slug: "configuration/model-providers",
            },
            {
              label: "Connect Ollama",
              slug: "configuration/local-models",
            },
            { label: "Cloud Models", slug: "configuration/cloud-models" },
            {
              label: "Database",
              slug: "configuration/database",
            },
            {
              label: "Document Processing",
              slug: "configuration/document-processing",
            },
          ],
        },
        {
          label: "Administration",
          items: [
            { label: "Security", slug: "administration/security" },
            { label: "Users, Groups & Permissions", slug: "administration/access" },
            { label: "Authentication", slug: "administration/authentication" },
            { label: "Monitoring & Operations", slug: "administration/monitoring" },
            { label: "Updates", slug: "administration/updates" },
            { label: "Backup", slug: "administration/backup" },
            { label: "Recovery", slug: "administration/recovery" },
          ],
        },
        {
          label: "Development",
          items: [
            {
              label: "Architecture Overview",
              slug: "development/architecture",
            },
            {
              label: "Local Development",
              slug: "development/local-development",
            },
            { label: "Contributing", slug: "development/contributing" },
          ],
        },
        {
          label: "Reference",
          items: [
            {
              label: "Configuration Reference",
              slug: "reference/configuration",
            },
            {
              label: "Troubleshooting",
              slug: "reference/troubleshooting",
            },
          ],
        },
      ],
    }),
  ],
});
