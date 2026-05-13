# iot-expo — Documentation Index

This documentation covers **iot-expo (AstreaIoT mobile app) implementation details only**.

For business context, AstreaIoT strategy, pricing, GTM, customer-facing materials, cross-repo features, and the API contract with iot-hub, see the product wiki:

**🔗 [github.com/AstreaTechnologies/astrea-iot-wiki](https://github.com/AstreaTechnologies/astrea-iot-wiki)**

Start at: [`wiki/concepts/astrea-iot-overview.md`](https://github.com/AstreaTechnologies/astrea-iot-wiki/blob/main/wiki/concepts/astrea-iot-overview.md) — the north-star single-read overview.

For canonical Astrea-wide documentation patterns used in every repo:

**🔗 [astrea-wiki/wiki/operations/documentation-patterns/](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/README.md)**

For the `docs/` folder structure this repo follows: [`03-code-repo-docs-schema.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/03-code-repo-docs-schema.md). For cross-repo coordination with iot-hub: [`05-cross-repo-coordination.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/05-cross-repo-coordination.md).

---

## Standardized structure (Phase 3 — being populated)

Per the canonical [code-repo `docs/` schema](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/03-code-repo-docs-schema.md), this repo's documentation is organized into these folders. The schema is platform-agnostic; mobile-specific adjustments are noted inline.

| Folder | Purpose | Mobile-specific notes |
|---|---|---|
| [setup/](setup/) | Clone, install, run locally (Expo dev client, simulator, physical device) | Include EAS account setup, env vars, native build instructions |
| [architecture/](architecture/) | Code organization: screens, navigation, state management, storage, API client | Mobile equivalent of "routing" is "screens" (`architecture/screens.md`); add `architecture/api-integration.md` documenting how this app consumes iot-hub's API |
| [features/](features/) | Per-feature implementation (cross-links UP to wiki feature pages) | One file per substantive feature — auth flow, push notifications, photo upload, offline queue, biometrics |
| [adr/](adr/) | Architecture Decision Records: library choices, framework versions, state-mgmt approach, native module decisions | Numbered sequentially `001-`, `002-`, ...; immutable once Accepted |
| [operations/](operations/) | Release process (App Store + Play Store), monitoring (Sentry / equivalent), runbooks | Include `operations/release-process.md` documenting EAS Build / EAS Submit workflow |
| [testing/](testing/) | Test strategy, device-test matrix (iOS versions, Android API levels, real-device QA) | Mobile testing has unique concerns: simulator vs physical device, app-store-build validation |
| [conventions/](conventions/) | Code style, git workflow, RN/SwiftUI patterns specific to this codebase | Includes prettier/eslint config rationale, component patterns, gesture/animation conventions |

All folders currently empty (with `.gitkeep` placeholders). Populated as the team writes content for each topic.

## Legacy structure (pre-Phase-3 — being reconciled in Phase 4)

The following files predate the standardized schema. They will be migrated/reconciled in Phase 4.

- [ARCHITECTURE.md](ARCHITECTURE.md) — Directory structure, navigation, state management, offline strategy. **Phase 4 disposition**: split — top-level overview to `architecture/overview.md`; specific topics (screens, state, offline) to focused files in `architecture/`.

- [BACKEND_SETUP.md](BACKEND_SETUP.md) — Setup instructions for the backend integration (Sanctum tokens, API endpoints, env vars). **Phase 4 disposition**: cross-link to relevant wiki/architecture page covering the iot-hub API contract; move setup-specific content to `setup/environment-variables.md`.

- [CUSTOMIZATION.md](CUSTOMIZATION.md) — How to customize this template for a specific product (theming, branding, navigation, screens). **Phase 4 disposition**: most content is generic Expo-template guidance, not AstreaIoT-specific; consider migrating to `conventions/` as a "how this codebase is structured for customization" reference, or retire if the template-origin framing no longer applies now that this IS the AstreaIoT mobile app.

## AI assistant guidance

- [`../CLAUDE.md`](../CLAUDE.md) — AI agent operating manual for this repo (Claude Code, etc.)

## Sibling repos

- **iot-hub** (web platform / backend): [`../iot-hub/`](../iot-hub) — provides the API this app consumes
- **astrea-iot-wiki** (product wiki): not a sibling in `astrea/astrea-iot/`; lives at `../astrea-iot-wiki/`
