export default {
  ci: {
    collect: {
      startServerCommand: "npx serve dist -l 4323 -s",
      startServerReadyPattern: "Accepting connections",
      url: [
        "http://localhost:4323/getting-started/",
        "http://localhost:4323/installation/docker/",
        "http://localhost:4323/configuration/environment-variables/",
      ],
      numberOfRuns: 1,
      settings: {
        preset: "desktop",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
  },
};
