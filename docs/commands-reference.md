# Commands Reference

## `devagent help`

Muestra comandos disponibles, documentación y parámetros.

## `devagent init [path] [flags]`

Inicializa estructura agentic en `path`.

Flags:
- `--git`
- `--codegraph`
- `--agents`
- `--hooks`
- `--opencode`
- `--claude`
- `--modules <csv>`

Ejemplo:

```bash
devagent init . --git --codegraph --agents --hooks --opencode --claude --modules react-quality
```

## `devagent adopt [path] [--modules <csv>]`

Aplica estructura en repos existentes. Detecta tipo de proyecto (`react`/`dotnet`) automáticamente.

## `devagent module add [path] --name <module>`

Aplica módulo explícito.

Módulos válidos:
- `react-quality`
- `dotnet-quality`

## `devagent create-repo --name <repo> [options]`

Crea carpeta de repo ya inicializada.

Parámetros:
- `--name <repo>` (requerido)
- `--owner <owner>`
- `--private`
- `--modules <csv>`
- `--github` (intenta `gh repo create`)

Ejemplo:

```bash
devagent create-repo --name my-repo --owner my-org --private --modules react-quality,dotnet-quality --github
```

## `devagent install`

Instala launcher de CLI para SO actual.

- macOS/Linux: `~/.local/bin/devagent`
- Windows: `%USERPROFILE%/.devagent/bin/devagent.cmd`

## `devagent uninstall`

Remueve launcher de CLI para SO actual.

## `devagent validate [path]`

Valida presencia de archivos base (`.agents/.opencode/.claude/.codegraph/hooks/.git`).

## `devagent sync [path]`

Reaplica template base sin inicializar git.

## `devagent doctor [--strict]`

Diagnóstico de entorno local:
- node disponible
- template accesible
- bin global esperada
- CLI en PATH

`--strict` retorna exit code `2` si detecta issues.

## Errores comunes

- `missing repository name`
  - falta `--name` en `create-repo`
- `module not found: <name>`
  - módulo inválido
- `install command failed` / `uninstall command failed`
  - revisar permisos de escritura en bin global
