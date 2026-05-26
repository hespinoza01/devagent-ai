# Devagent Dogfooding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar estructura agentic en root de `devagent-ai` y completar documentación integral del proyecto.

**Architecture:** Reusar plantilla oficial (`templates/template-v1`) vía CLI para garantizar paridad. Completar documentación en archivos dedicados por responsabilidad para operación, comandos y estructura.

**Tech Stack:** Node.js ESM, npm scripts, markdown docs.

---

### Task 1: Dogfood structure in root

**Files:**
- Modify: `.agents/**`, `.opencode/**`, `.claude/**`, `.codegraph/**`, `scripts/hooks/pre-commit`, `Makefile.agent.mk`

- [ ] **Step 1: Apply full template to root**

Run: `node bin/devagent.js init .`

- [ ] **Step 2: Verify generated structure exists**

Run: `node bin/devagent.js validate .`
Expected: `validate: ok`

### Task 2: Project documentation

**Files:**
- Modify: `README.md`, `docs/file-reference.md`
- Create: `docs/commands-reference.md`, `docs/agentic-development.md`, `docs/project-structure.md`

- [ ] **Step 1: Update main README**
- [ ] **Step 2: Expand file reference**
- [ ] **Step 3: Add command reference**
- [ ] **Step 4: Add agentic workflow doc**
- [ ] **Step 5: Add project structure doc**

### Task 3: Verification

**Files:**
- Test: `test/cli.test.js`, `test/postinstall.test.js`

- [ ] **Step 1: Run tests**

Run: `npm test`
Expected: all pass

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: syntax checks pass
