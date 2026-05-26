import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync as spawnSyncRaw } from "node:child_process";
import path from "node:path";

import {
  parseArgs,
  buildInitPlan,
  buildCreateRepoPlan,
  buildInstallPlan,
  buildUninstallPlan,
  buildDoctorReport,
  buildHelpText,
  detectProjectType,
  buildValidateReport,
  initGit,
} from "../src/cli.js";

test("parseArgs reads command, target path and flags", () => {
  const parsed = parseArgs([
    "init",
    "./demo",
    "--runner",
    "both",
    "--modules",
    "react,dotnet",
    "--dry-run",
  ]);

  assert.equal(parsed.command, "init");
  assert.equal(parsed.targetPath, "./demo");
  assert.equal(parsed.flags.runner, "both");
  assert.equal(parsed.flags.modules, "react,dotnet");
  assert.equal(parsed.flags["dry-run"], true);
});

test("buildInitPlan enables incremental scopes", () => {
  const plan = buildInitPlan({ git: true, codegraph: false, agents: true });
  assert.deepEqual(plan, {
    initGit: true,
    initCodegraph: false,
    initAgents: true,
    initHooks: false,
    initOpenCode: false,
    initClaude: false,
  });
});

test("detectProjectType identifies react and dotnet projects", () => {
  assert.equal(
    detectProjectType(["package.json", "src/App.tsx", "vite.config.ts"]),
    "react"
  );
  assert.equal(
    detectProjectType(["src/Core/Core.csproj", "Directory.Build.props"]),
    "dotnet"
  );
  assert.equal(detectProjectType(["README.md"]), "generic");
});

test("buildValidateReport detects missing sections", () => {
  const report = buildValidateReport({
    hasGit: true,
    hasCodegraph: false,
    hasAgents: true,
    hasOpenCode: false,
    hasClaude: true,
    hasHooks: false,
  });

  assert.equal(report.ok, false);
  assert.deepEqual(report.missing, ["codegraph", "opencode", "hooks"]);
});

test("buildCreateRepoPlan validates required repository name", () => {
  const missing = buildCreateRepoPlan({});
  assert.equal(missing.ok, false);
  assert.equal(missing.error, "missing repository name");

  const valid = buildCreateRepoPlan({ name: "my-repo", owner: "harold", private: true });
  assert.equal(valid.ok, true);
  assert.equal(valid.repoName, "my-repo");
  assert.equal(valid.owner, "harold");
  assert.equal(valid.private, true);
});

test("buildInstallPlan supports mac linux and windows", () => {
  const mac = buildInstallPlan("darwin");
  assert.equal(mac.command.includes("install.sh"), true);

  const linux = buildInstallPlan("linux");
  assert.equal(linux.command.includes("install.sh"), true);

  const win = buildInstallPlan("win32");
  assert.equal(win.command.includes("install.ps1"), true);
});

test("buildUninstallPlan supports mac linux and windows", () => {
  const mac = buildUninstallPlan("darwin");
  assert.equal(mac.command.includes("uninstall.sh"), true);

  const linux = buildUninstallPlan("linux");
  assert.equal(linux.command.includes("uninstall.sh"), true);

  const win = buildUninstallPlan("win32");
  assert.equal(win.command.includes("uninstall.ps1"), true);
});

test("buildDoctorReport marks status from checks", () => {
  const report = buildDoctorReport({
    hasNode: true,
    hasCliInPath: false,
    hasGlobalBinDir: true,
    hasTemplate: true,
  });

  assert.equal(report.ok, false);
  assert.deepEqual(report.issues, ["cli-not-in-path"]);
});

test("buildHelpText includes command docs and parameters", () => {
  const help = buildHelpText();
  assert.equal(help.includes("devagent help"), true);
  assert.equal(help.includes("create-repo"), true);
  assert.equal(help.includes("--name"), true);
  assert.equal(help.includes("--modules"), true);
  assert.equal(help.includes("devagent doctor [--strict]"), true);
});

test("parseArgs: module add sets subcommand field and extracts path correctly", () => {
  const parsed = parseArgs(["module", "add", ".", "--name", "react-quality"]);
  assert.equal(parsed.command, "module");
  assert.equal(parsed.subcommand, "add");
  assert.equal(parsed.targetPath, ".");
  assert.equal(parsed.flags.name, "react-quality");
});

test("parseArgs: module add defaults path to dot when no path given", () => {
  const parsed = parseArgs(["module", "add", "--name", "react-quality"]);
  assert.equal(parsed.subcommand, "add");
  assert.equal(parsed.targetPath, ".");
  assert.equal(parsed.flags.name, "react-quality");
});

test("parseArgs: module without subcommand leaves subcommand null", () => {
  const parsed = parseArgs(["module"]);
  assert.equal(parsed.command, "module");
  assert.equal(parsed.subcommand, null);
  assert.equal(parsed.targetPath, ".");
});

test("buildCreateRepoPlan rejects invalid repository names", () => {
  const traversal = buildCreateRepoPlan({ name: "../etc/passwd" });
  assert.equal(traversal.ok, false);
  assert.ok(traversal.error.includes("invalid"), `expected error to include 'invalid', got: ${traversal.error}`);

  const absolute = buildCreateRepoPlan({ name: "/tmp/evil" });
  assert.equal(absolute.ok, false);

  const spaces = buildCreateRepoPlan({ name: "my repo" });
  assert.equal(spaces.ok, false);

  const dotdot = buildCreateRepoPlan({ name: "..bad" });
  assert.equal(dotdot.ok, false);

  const valid = buildCreateRepoPlan({ name: "my-repo.v2" });
  assert.equal(valid.ok, true);

  const valid2 = buildCreateRepoPlan({ name: "My_Project-123" });
  assert.equal(valid2.ok, true);
});

test("initGit creates a real git repository where git status succeeds", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "devagent-initgit-"));
  try {
    const msg = initGit(dir);
    assert.ok(
      msg.includes("initialized"),
      `expected message to include 'initialized', got: ${msg}`
    );
    const status = spawnSyncRaw("git", ["status"], { cwd: dir, stdio: "pipe" });
    assert.equal(
      status.status,
      0,
      `git status should exit 0 in a real repo, got: ${status.status}\nstderr: ${status.stderr?.toString()}`
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
