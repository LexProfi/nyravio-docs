---
title: Contributing
description: Guidelines for contributing to the Nyravio project.
---

Nyravio welcomes contributions that make it more capable, reliable, secure, accessible, and useful.

## Ways to contribute

- Bug fixes and reliability improvements
- Performance and resource efficiency improvements
- Model providers, tools, and integrations
- User experience and accessibility
- Tests, documentation, and translations

Small, focused improvements are just as valuable as larger contributions.

## Getting started

1. Check [existing issues](https://github.com/LexProfi/Nyravio/issues) before starting work
2. Small fixes and documentation improvements generally do not require prior approval
3. For significant features, architectural changes, or new dependencies — open an issue first
4. Report security vulnerabilities privately (see [Security Policy](https://github.com/LexProfi/Nyravio/blob/main/SECURITY.md))

## Development workflow

Check the [product contribution guide](https://github.com/LexProfi/Nyravio/blob/main/CONTRIBUTING.md) and [CI workflow](https://github.com/LexProfi/Nyravio/blob/main/.github/workflows/ci.yml) for current requirements. Use [Local Development](/development/local-development/#verification-commands) to reproduce the relevant checks.

1. Fork the repository or create a working branch from `main`
2. Implement a focused change
3. Include appropriate tests and documentation
4. Run the relevant validation checks
5. Open a pull request targeting `main`
6. Accept the [Contributor License Agreement (CLA)](https://github.com/LexProfi/Nyravio/blob/main/CLA.md)
7. Address review feedback and failing checks

## Engineering standards

Contributions should:

- Follow established architecture and coding conventions
- Preserve security boundaries, data integrity, and backward compatibility
- Solve the underlying problem rather than introduce workarounds
- Avoid unnecessary abstractions, dependencies, and configuration complexity
- Include relevant unit, integration, or end-to-end tests
- Provide reproducible measurements for performance-sensitive changes
- Document changes to public interfaces, configuration, and user-visible behavior

## Pull requests

Describe the problem, your proposed solution, affected components, and how the change was validated.

Pull requests must pass the required automated checks before merging.

## AI-assisted development

AI-assisted development tools are welcome. All contributions must be reviewed, understood, and tested by the human contributor. Contributors are responsible for correctness, security, maintainability, and licensing.

Authorship must be attributed to the responsible human contributor. Do not attribute authorship or co-authorship to AI models or coding assistants.

## Contributor License Agreement

Contributions are submitted under [Apache License 2.0](https://github.com/LexProfi/Nyravio/blob/main/LICENSE), together with the rights granted under the [CLA](https://github.com/LexProfi/Nyravio/blob/main/CLA.md). You retain ownership of your intellectual property.

## Code of Conduct

All participants are expected to follow the [Code of Conduct](https://github.com/LexProfi/Nyravio/blob/main/CODE_OF_CONDUCT.md).

## Resources

- [GitHub Issues](https://github.com/LexProfi/Nyravio/issues)
- [Pull Requests](https://github.com/LexProfi/Nyravio/pulls)
- [Architecture Overview](/development/architecture/)
- [Local Development](/development/local-development/)
- [Roadmap](https://github.com/LexProfi/Nyravio/blob/main/ROADMAP.md)
