# Current State

## Snapshot
- Last update: 2026-05-25
- Overall status: functional, con riesgos de seguridad abiertos

## Implemented
- CLI `devagent` operativo con comandos: `init`, `adopt`, `module add`, `create-repo`, `install`, `uninstall`, `validate`, `sync`, `doctor`.
- Bugfixes críticos completados:
  - `parseArgs` corrige subcomando `module add`.
  - `buildCreateRepoPlan` valida `repoName` para evitar traversal.
  - `initGit` usa `git init` real.
  - `install.sh` usa wrapper absoluto (evita import relativo roto).
- Suite de pruebas actual verde: `19/19`.
- Lint/parse checks verdes para `src/` y `bin/`.

## Pending
- Aplicar hardening de seguridad en `applyModule` (validación estricta de `moduleName`).
- Restringir creación de directorios solo a comandos de escritura (evitar side-effects en `help`, `doctor`, etc.).
- Validar `owner` en flujo GitHub (`tryCreateGithubRepo`).
- Eliminar uso de `sh -c` innecesario para `chmod`.
- Endurecer fallback de HOME con `os.homedir()`.

## Open Risks
- HIGH: posible path traversal en `moduleName` vía `applyModule` (`src/cli.js`).
- MEDIUM: `ensureDir(targetPath)` se ejecuta para todos los comandos (creación accidental de directorios).
- MEDIUM: `owner` de GitHub sin validación de formato.
- LOW: patrón `sh -c` presente (riesgo futuro si se parametriza).

## Quick Validation
- `node --test test/cli.test.js test/postinstall.test.js`
- `node --check src/cli.js src/postinstall.js bin/devagent.js scripts/postinstall.js`
