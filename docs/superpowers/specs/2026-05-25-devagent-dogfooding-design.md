# Devagent Dogfooding Design

**Objetivo**
Aplicar en `devagent-ai` la misma estructura agentic que CLI genera y ampliar documentación operativa del proyecto.

## Alcance

1. Aplicar scaffold base agentic en root del proyecto.
2. Consolidar documentación funcional y operativa:
   - uso CLI
   - estructura del proyecto
   - workflow agentic diario
   - referencia de comandos

## Arquitectura

- Mantener `templates/template-v1` como origen de estructura.
- Usar CLI (`devagent init .`) para dogfooding en root.
- Mantener docs en `README.md` + `docs/*.md` por responsabilidad.

## Entregables

- Root con `.agents`, `.opencode`, `.claude`, `.codegraph`, hooks y make targets.
- Documentación ampliada en `README.md` y `docs/`.

## Criterios de éxito

- `npm test` pasa.
- `npm run lint` pasa.
- `devagent help` refleja catálogo de comandos/parámetros.
