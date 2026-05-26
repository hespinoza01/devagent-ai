# File Reference

## CLI
- `bin/devagent.js`: executable entrypoint.
- `src/cli.js`: parser + comandos core (`help/init/adopt/module/create-repo/install/uninstall/validate/sync/doctor`).
- `src/postinstall.js`: plan y ejecución de postinstall.
- `scripts/postinstall.js`: wrapper ejecutado por npm `postinstall`.
- `test/cli.test.js`: core CLI behavior tests.
- `test/postinstall.test.js`: tests de plan postinstall.

## Installers
- `installers/install.sh`: linux/macos installer.
- `installers/install.ps1`: windows installer.
- `installers/uninstall.sh`: linux/macos uninstall.
- `installers/uninstall.ps1`: windows uninstall.

## Template Root
- `templates/template-v1/agent-template.json`: template manifest.
- `templates/template-v1/Makefile.agent.mk`: shared make targets.

## Base Agentic Files
- `.agents/START_HERE.md`
- `.agents/STATE.md`
- `.agents/NEXT_STEPS.md`
- `.agents/DECISIONS.md`
- `.agents/AGENT_BOOTSTRAP_PROMPT.md`
- `.agents/TEMPLATES/HANDOFF_TEMPLATE.md`
- `.agents/TEMPLATES/DECISION_TEMPLATE.md`

## Runner Support
- `.opencode/opencode.json`: repo override for OpenCode.
- `.claude/commands/agent-start.md`: Claude Code startup command.
- `.claude/commands/agent-end.md`: Claude Code close session command.

## CodeGraph
- `.codegraph/config.json`: default include/exclude config.

## Hooks
- `scripts/hooks/pre-commit`: reminder for missing `.agents` updates.

## Modules
- `modules/react-quality/.husky/pre-commit`
- `modules/react-quality/docs/react-quality.md`
- `modules/dotnet-quality/scripts/pre-commit-dotnet.sh`
- `modules/dotnet-quality/sonarqube/sonar-project.properties`

## Generación por comando (resumen)

- `devagent init <path>`
  - genera base agentic según flags de scope
- `devagent adopt <path>`
  - aplica base y detecta tipo de proyecto para módulos
- `devagent module add <path> --name <module>`
  - aplica módulo explícito
- `devagent create-repo --name <repo>`
  - crea carpeta repo + base completa + módulos opcionales
- `devagent install` / `devagent uninstall`
  - instala/remueve launcher del SO actual
- `devagent doctor`
  - diagnóstico ambiente CLI
