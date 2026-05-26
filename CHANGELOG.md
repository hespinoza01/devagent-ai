# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-05-25

### Added

- Core CLI commands for agentic repo bootstrap:
  - `init`, `adopt`, `module add`, `create-repo`, `validate`, `sync`
  - `install`, `uninstall`, `doctor`, `help`
- OS installers:
  - `installers/install.sh`, `installers/install.ps1`
  - `installers/uninstall.sh`, `installers/uninstall.ps1`
- Postinstall flow:
  - `scripts/postinstall.js`, `src/postinstall.js`
  - doctor check on install, optional auto-install on global non-CI install
  - skip switch: `DEVAGENT_SKIP_POSTINSTALL=1`
- Template baseline (`templates/template-v1`) with:
  - `.agents`, `.opencode`, `.claude`, `.codegraph`
  - `scripts/hooks/pre-commit`, `Makefile.agent.mk`
  - modules: `react-quality`, `dotnet-quality`
- Dogfooding structure applied to this repo root:
  - `.agents`, `.opencode`, `.claude`, `.codegraph`, hooks, make targets
- Documentation set:
  - `README.md`
  - `docs/file-reference.md`
  - `docs/commands-reference.md`
  - `docs/agentic-development.md`
  - `docs/project-structure.md`

### Changed

- Expanded CLI help output with per-command docs and parameters.
- Extended npm scripts with install/uninstall/doctor/postinstall workflows.

### Quality

- Test suite expanded for install/uninstall/doctor/help/postinstall behavior.
- Verification passed:
  - `npm test`
  - `npm run lint`
