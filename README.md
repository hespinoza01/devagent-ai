# devagent-ai

CLI + template para inicializar repos con estructura de desarrollo agéntico.

## Qué incluye

- `.agents` para handoffs, estado y decisiones
- `.opencode/opencode.json` para override local OpenCode
- `.claude/commands/*` para comandos operativos Claude Code
- `.codegraph/config.json` base
- `scripts/hooks/pre-commit` + `Makefile.agent.mk`
- módulos opcionales:
  - `react-quality` (husky/lint-staged)
  - `dotnet-quality` (hook + scaffold SonarQube)

## Instalación CLI

### Opción A: local en repo

```bash
npm install
node bin/devagent.js install
```

### Opción B: global npm

```bash
npm install -g .
```

### Opción C: script directo

```bash
sh installers/install.sh
# o en Windows:
powershell -ExecutionPolicy Bypass -File installers/install.ps1
```

## Postinstall

`postinstall` ejecuta `scripts/postinstall.js`:

- corre `devagent doctor`
- si instalación global fuera CI, intenta `devagent install`
- no rompe `npm install` si falla una acción auxiliar

Para desactivar:

```bash
DEVAGENT_SKIP_POSTINSTALL=1 npm install
```

## Comandos

Ver ayuda completa:

```bash
devagent help
```

Flujos principales:

```bash
# Nuevo repo
devagent create-repo --name my-repo --modules react-quality,dotnet-quality

# Repo existente
devagent adopt .
devagent validate .

# Inicialización granular
devagent init . --git --codegraph --agents --hooks --opencode --claude --modules react-quality

# Operación CLI local
devagent doctor --strict
devagent install
devagent uninstall
```

## Desarrollo agéntico en este proyecto (dogfooding)

Este repo usa misma estructura que genera:

- inicio: leer `.agents/START_HERE.md`
- durante trabajo: actualizar `.agents/STATE.md`, `.agents/NEXT_STEPS.md`
- decisiones: registrar en `.agents/DECISIONS.md`
- handoff: usar `.agents/TEMPLATES/HANDOFF_TEMPLATE.md`
- hooks: `make -f Makefile.agent.mk hooks-install`

Guías detalladas en:

- `docs/commands-reference.md`
- `docs/project-structure.md`
- `docs/agentic-development.md`
- `docs/file-reference.md`
