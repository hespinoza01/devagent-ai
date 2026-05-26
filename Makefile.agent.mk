.PHONY: hooks-install agent-handoff agent-start agent-end agent-save cg-status

hooks-install:
	@mkdir -p .git/hooks
	@cp scripts/hooks/pre-commit .git/hooks/pre-commit
	@chmod +x .git/hooks/pre-commit
	@echo "hooks installed"

agent-handoff:
	@mkdir -p .agents/HANDOFFS
	@today=$$(date +%F); target=.agents/HANDOFFS/$$today.md; \
	if [ ! -f $$target ]; then sed "s/YYYY-MM-DD/$$today/g" .agents/TEMPLATES/HANDOFF_TEMPLATE.md > $$target; fi

agent-start:
	@cat .agents/AGENT_BOOTSTRAP_PROMPT.md

agent-end:
	@echo "Update .agents/STATE.md, NEXT_STEPS.md, DECISIONS.md and handoff"

agent-save: agent-handoff
	@echo "Agent context saved"

cg-status:
	@echo "Run your codegraph status command from your MCP client"
