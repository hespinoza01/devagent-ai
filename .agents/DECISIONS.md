# Technical Decisions

## 2026-05-25 - Parser con subcomandos explícitos
- Context: `module add` era interpretado como path (`targetPath=add`).
- Decision: introducir `subcommand` en `parseArgs` + mapa `SUBCOMMANDS`.
- Consequence: parsing correcto, base extensible para futuros subcomandos.

## 2026-05-25 - Inicialización git real
- Context: bootstrap manual de `.git` generaba repositorio inválido.
- Decision: usar `spawnSync("git", ["init", targetPath])` en `initGit`.
- Consequence: compatibilidad completa con `git status/log/commit`.

## 2026-05-25 - Endurecimiento de nombre de repositorio
- Context: `create-repo --name` aceptaba traversal/paths peligrosos.
- Decision: validar `repoName` con allow-list de caracteres + bloqueo de nombres que inicien con punto.
- Consequence: mitigado riesgo de path traversal en creación de repos.

## 2026-05-25 - Instalador Unix por wrapper absoluto
- Context: copiar `bin/devagent.js` a `~/.local/bin` rompía imports relativos.
- Decision: `install.sh` genera wrapper `exec node "<absolute>/bin/devagent.js" "$@"`.
- Consequence: launcher Unix funcional y alineado al enfoque de Windows.

## 2026-05-25 - Riesgos abiertos priorizados
- Context: revisión manual detectó findings HIGH/MEDIUM pendientes.
- Decision: priorizar hardening de `applyModule`, control de side-effects por `ensureDir`, validación de `owner`, y eliminación de `sh -c`.
- Consequence: próximo ciclo de trabajo enfocado en seguridad y robustez operativa.
