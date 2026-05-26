# Agentic Development Workflow

Este proyecto usa la misma estructura agéntica que su CLI genera.

## Ciclo diario

1. Abrir `.agents/START_HERE.md`.
2. Revisar contexto en `.agents/STATE.md` y `.agents/NEXT_STEPS.md`.
3. Implementar cambios.
4. Ejecutar validación local:
   - `npm test`
   - `npm run lint`
   - `node bin/devagent.js doctor --strict`
5. Registrar:
   - estado actual en `.agents/STATE.md`
   - siguientes pasos en `.agents/NEXT_STEPS.md`
   - decisiones en `.agents/DECISIONS.md`
6. Crear handoff en `.agents/HANDOFFS/` usando `.agents/TEMPLATES/HANDOFF_TEMPLATE.md`.

## Reglas operativas

- Si cambias comportamiento, actualiza `.agents/DECISIONS.md`.
- Si dejas trabajo parcial, actualiza `.agents/NEXT_STEPS.md`.
- Mantén `STATE.md` sincronizado con estado real de build/test.
- No cerrar sesión sin handoff si hay trabajo abierto.

## Hooks y automatización

- Instalar hook:

```bash
make -f Makefile.agent.mk hooks-install
```

- Hook `scripts/hooks/pre-commit` recuerda actualizar `.agents` cuando hay cambios de código.

## Relación con runners

- OpenCode: `.opencode/opencode.json`
- Claude Code: `.claude/commands/agent-start.md` y `agent-end.md`
- CodeGraph: `.codegraph/config.json`
