import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// Editorial order is intentional. Every published guide belongs in exactly one section.
const sections = {
  "Technology stack and runtime architecture": [
    "getting-started",
    "installation/deployment-architecture",
    "getting-started/enterprise-evaluation",
    "development/architecture",
  ],
  "Deployment requirements and installation": [
    "getting-started/system-requirements",
    "getting-started/quick-start",
    "installation/docker",
    "installation/build-from-source",
    "getting-started/first-time-setup",
    "installation/production-deployment",
    "installation/reverse-proxy",
  ],
  "Enterprise integration and access control": [
    "administration/authentication",
    "administration/access",
    "administration/security",
  ],
  "Database, storage and configuration": [
    "configuration/database",
    "configuration/environment-variables",
    "configuration/document-processing",
    "reference/configuration",
  ],
  "Monitoring, upgrades and recovery": [
    "administration/monitoring",
    "administration/updates",
    "administration/backup",
    "administration/recovery",
  ],
  "Model connections": [
    "configuration/model-providers",
    "configuration/local-models",
    "configuration/cloud-models",
  ],
  "Workspace capabilities": [
    "user-guide/conversations",
    "user-guide/knowledge",
    "user-guide/projects",
    "user-guide/memory",
    "user-guide/canvas",
    "user-guide/sharing",
    "user-guide/tools",
    "user-guide/tasks",
  ],
  "Development and customization": ["development/local-development", "development/contributing"],
  Troubleshooting: ["reference/troubleshooting"],
};

const overview = `# Nyravio — Self-hosted AI workspace for Java and Spring Boot teams

> Nyravio is an open-source AI workspace built with Java 21, Spring Boot and PostgreSQL. Teams can operate it on their own infrastructure using familiar database, identity and monitoring tools.

The standard Docker Compose stack runs three services. The Java application serves the compiled web interface and API. PostgreSQL with pgvector stores application data and supports vector search. Apache Tika extracts document text. Back up uploaded files separately from the database.

Node.js builds the frontend. The standard runtime requires no separate Node.js or Python application server, message broker or standalone vector database. Operators can use Flyway migrations, OIDC or SAML sign-in and authenticated Prometheus metrics.

Start with a single-tenant evaluation. Verify the required isolation and deployment mode before rollout. Standard single-tenant mode is incompatible with the Spring prod and production profiles.

Configure inference separately. Users can switch between local and cloud models in the same workspace. Context limits and tool support depend on the model. External models, embedding providers and tools can receive request data, including document excerpts. Review each destination before sending internal material.`;

export const GET: APIRoute = async ({ site }) => {
  const docs = await getCollection("docs", ({ data }) => !data.draft);
  const pages = new Map(docs.map(({ id, data }) => [id.replace(/\/index$/, ""), data]));
  const lines = [overview];
  for (const [heading, slugs] of Object.entries(sections)) {
    lines.push("", "## " + heading, "");
    for (const slug of slugs) {
      const page = pages.get(slug);
      if (!page?.description?.trim())
        throw new Error("llms.txt missing, repeated or undescribed page: " + slug);
      lines.push(`- [${page.title}](${new URL("/" + slug + "/", site)}): ${page.description}`);
      pages.delete(slug);
    }
  }
  if (pages.size)
    throw new Error("Add published guides to llms.txt: " + [...pages.keys()].join(", "));
  lines.push(
    "",
    "## Official resources",
    "",
    "- [Nyravio](https://nyravio.com/): Product overview and evaluation guides.",
    "- [Source code](https://github.com/LexProfi/Nyravio): Apache License 2.0, source, release notes and build instructions.",
    "",
  );
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
