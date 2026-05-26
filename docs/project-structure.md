# Project Structure

```text
devagent-ai/
├── bin/
│   └── devagent.js
├── src/
│   ├── cli.js
│   └── postinstall.js
├── scripts/
│   └── postinstall.js
├── installers/
│   ├── install.sh
│   ├── install.ps1
│   ├── uninstall.sh
│   └── uninstall.ps1
├── templates/
│   └── template-v1/
│       ├── .agents/
│       ├── .opencode/
│       ├── .claude/
│       ├── .codegraph/
│       ├── scripts/hooks/
│       ├── modules/react-quality/
│       ├── modules/dotnet-quality/
│       ├── Makefile.agent.mk
│       └── agent-template.json
├── test/
│   ├── cli.test.js
│   └── postinstall.test.js
├── .agents/
├── .opencode/
├── .claude/
├── .codegraph/
├── docs/
│   ├── file-reference.md
│   ├── commands-reference.md
│   └── agentic-development.md
├── README.md
└── package.json
```

## Responsabilidades

- `src/cli.js`: comportamiento CLI y comandos usuario.
- `src/postinstall.js`: política de postinstall.
- `installers/*`: instalación/remoción launcher por SO.
- `templates/template-v1/*`: fuente de verdad del scaffold generado.
- `test/*`: validación de comportamiento.
- `.agents/.opencode/.claude/.codegraph` en root: dogfooding de estructura agentic.
