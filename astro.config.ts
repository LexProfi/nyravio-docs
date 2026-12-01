import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

const site = "https://docs.nyravio.com";
const GA4_MEASUREMENT_ID =
  import.meta.env.GA4_MEASUREMENT_ID ?? process.env.GA4_MEASUREMENT_ID ?? "";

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
      },
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Introduction", slug: "getting-started" },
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
          label: "Installation",
          items: [
            { label: "Docker Installation", slug: "installation/docker" },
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
              label: "Local Models",
              slug: "configuration/local-models",
            },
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
