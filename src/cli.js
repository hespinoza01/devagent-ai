import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMPLATE_ROOT = path.resolve(__dirname, "../templates/template-v1");

const BASE_SCOPES = ["git", "codegraph", "agents", "hooks", "opencode", "claude"];

const SUBCOMMANDS = { module: ["add"] };

export function parseArgs(argv) {
  const args = [...argv];
  const command = args.shift() || "help";
  let subcommand = null;

  if (SUBCOMMANDS[command] && args[0] && SUBCOMMANDS[command].includes(args[0])) {
    subcommand = args.shift(); // consume "add" — not a path
  }

  const hasPath = args[0] !== undefined && !args[0].startsWith("--");
  const targetPath = hasPath ? args.shift() : ".";
  const flagArgs = args;

  const flags = {};
  for (let i = 0; i < flagArgs.length; i += 1) {
    const token = flagArgs[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = flagArgs[i + 1];
    if (!next || next.startsWith("--")) {
      flags[key] = true;
      continue;
    }
    flags[key] = next;
    i += 1;
  }

  return { command, subcommand, targetPath, flags };
}

export function buildInitPlan(flags) {
  const explicit = BASE_SCOPES.some((scope) => flags[scope] !== undefined);
  if (!explicit) {
    return {
      initGit: true,
      initCodegraph: true,
      initAgents: true,
      initHooks: true,
      initOpenCode: true,
      initClaude: true,
    };
  }

  return {
    initGit: Boolean(flags.git),
    initCodegraph: Boolean(flags.codegraph),
    initAgents: Boolean(flags.agents),
    initHooks: Boolean(flags.hooks),
    initOpenCode: Boolean(flags.opencode),
    initClaude: Boolean(flags.claude),
  };
}

export function detectProjectType(fileList) {
  const list = fileList.map((item) => item.toLowerCase());
  if (list.some((file) => file.endsWith("package.json"))) return "react";
  if (list.some((file) => file.endsWith(".csproj"))) return "dotnet";
  return "generic";
}

export function buildValidateReport(checks) {
  const missing = [];
  if (!checks.hasGit) missing.push("git");
  if (!checks.hasCodegraph) missing.push("codegraph");
  if (!checks.hasAgents) missing.push("agents");
  if (!checks.hasOpenCode) missing.push("opencode");
  if (!checks.hasClaude) missing.push("claude");
  if (!checks.hasHooks) missing.push("hooks");
  return { ok: missing.length === 0, missing };
}

export function buildCreateRepoPlan(flags) {
  const repoName = String(flags.name || "").trim();
  if (!repoName) {
    return { ok: false, error: "missing repository name" };
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(repoName) || repoName.startsWith(".")) {
    return { ok: false, error: "invalid repository name: only letters, numbers, hyphens, underscores, dots allowed" };
  }
  return {
    ok: true,
    repoName,
    owner: String(flags.owner || "").trim(),
    private: Boolean(flags.private),
    modules: String(flags.modules || "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean),
  };
}

export function buildInstallPlan(platform) {
  if (platform === "win32") {
    return {
      command: "powershell -ExecutionPolicy Bypass -File installers/install.ps1",
      shell: "powershell",
    };
  }
  return {
    command: "sh installers/install.sh",
    shell: "sh",
  };
}

export function buildUninstallPlan(platform) {
  if (platform === "win32") {
    return {
      command: "powershell -ExecutionPolicy Bypass -File installers/uninstall.ps1",
      shell: "powershell",
    };
  }
  return {
    command: "sh installers/uninstall.sh",
    shell: "sh",
  };
}

export function buildDoctorReport(checks) {
  const issues = [];
  if (!checks.hasNode) issues.push("node-missing");
  if (!checks.hasTemplate) issues.push("template-missing");
  if (!checks.hasGlobalBinDir) issues.push("global-bin-missing");
  if (!checks.hasCliInPath) issues.push("cli-not-in-path");
  return { ok: issues.length === 0, issues };
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyRecursive(source, target, options = {}) {
  if (!fs.existsSync(source)) return;
  const stat = fs.statSync(source);

  if (stat.isDirectory()) {
    ensureDir(target);
    for (const entry of fs.readdirSync(source)) {
      copyRecursive(path.join(source, entry), path.join(target, entry), options);
    }
    return;
  }

  if (fs.existsSync(target) && !options.overwrite) return;
  ensureDir(path.dirname(target));
  fs.copyFileSync(source, target);
}

function writeFileIfMissing(filePath, content) {
  if (fs.existsSync(filePath)) return;
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, "utf8");
}

function initGit(targetPath) {
  const gitDir = path.join(targetPath, ".git");
  if (fs.existsSync(gitDir)) return "git already initialized";
  fs.mkdirSync(gitDir, { recursive: true });
  writeFileIfMissing(path.join(gitDir, "HEAD"), "ref: refs/heads/main\n");
  writeFileIfMissing(path.join(gitDir, "config"), "[core]\n\trepositoryformatversion = 0\n\tbare = false\n\tlogallrefupdates = true\n");
  return "git initialized (filesystem bootstrap)";
}

function applyBaseTemplate(targetPath, plan) {
  if (plan.initAgents) {
    copyRecursive(path.join(TEMPLATE_ROOT, ".agents"), path.join(targetPath, ".agents"));
  }
  if (plan.initCodegraph) {
    copyRecursive(path.join(TEMPLATE_ROOT, ".codegraph"), path.join(targetPath, ".codegraph"));
  }
  if (plan.initOpenCode) {
    copyRecursive(path.join(TEMPLATE_ROOT, ".opencode"), path.join(targetPath, ".opencode"));
  }
  if (plan.initClaude) {
    copyRecursive(path.join(TEMPLATE_ROOT, ".claude"), path.join(targetPath, ".claude"));
  }
  if (plan.initHooks) {
    copyRecursive(path.join(TEMPLATE_ROOT, "scripts/hooks"), path.join(targetPath, "scripts/hooks"));
    writeFileIfMissing(
      path.join(targetPath, "Makefile.agent.mk"),
      fs.readFileSync(path.join(TEMPLATE_ROOT, "Makefile.agent.mk"), "utf8")
    );
  }
}

function listFilesRecursive(root) {
  if (!fs.existsSync(root)) return [];
  const output = [];
  const stack = [root];
  while (stack.length > 0) {
    const current = stack.pop();
    const stat = fs.statSync(current);
    if (stat.isDirectory()) {
      for (const item of fs.readdirSync(current)) {
        stack.push(path.join(current, item));
      }
    } else {
      output.push(path.relative(root, current));
    }
  }
  return output;
}

function applyModule(targetPath, moduleName) {
  const modulePath = path.join(TEMPLATE_ROOT, "modules", moduleName);
  if (!fs.existsSync(modulePath)) {
    throw new Error(`module not found: ${moduleName}`);
  }
  copyRecursive(modulePath, targetPath);
  return `module applied: ${moduleName}`;
}

function runInstallForCurrentOs(projectRoot) {
  const plan = buildInstallPlan(process.platform);
  if (plan.shell === "powershell") {
    const result = spawnSync(
      "powershell",
      ["-ExecutionPolicy", "Bypass", "-File", "installers/install.ps1"],
      { cwd: projectRoot, stdio: "inherit" }
    );
    if (result.status !== 0) throw new Error("install command failed");
    return;
  }
  const result = spawnSync("sh", ["installers/install.sh"], {
    cwd: projectRoot,
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error("install command failed");
}

function runUninstallForCurrentOs(projectRoot) {
  const plan = buildUninstallPlan(process.platform);
  if (plan.shell === "powershell") {
    const result = spawnSync(
      "powershell",
      ["-ExecutionPolicy", "Bypass", "-File", "installers/uninstall.ps1"],
      { cwd: projectRoot, stdio: "inherit" }
    );
    if (result.status !== 0) throw new Error("uninstall command failed");
    return;
  }
  const result = spawnSync("sh", ["installers/uninstall.sh"], {
    cwd: projectRoot,
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error("uninstall command failed");
}

function runDoctor(projectRoot) {
  const hasNode = spawnSync("node", ["--version"], { stdio: "ignore" }).status === 0;
  const hasTemplate = fs.existsSync(TEMPLATE_ROOT);
  const globalBinDir = process.platform === "win32"
    ? path.join(process.env.HOME || "", ".devagent", "bin")
    : path.join(process.env.HOME || "", ".local", "bin");
  const hasGlobalBinDir = fs.existsSync(globalBinDir);
  const command = process.platform === "win32" ? "where" : "which";
  const hasCliInPath = spawnSync(command, ["devagent"], { stdio: "ignore" }).status === 0;

  return {
    report: buildDoctorReport({ hasNode, hasTemplate, hasGlobalBinDir, hasCliInPath }),
    globalBinDir,
  };
}

function tryCreateGithubRepo(targetPath, plan) {
  const hasGh = spawnSync("gh", ["--version"], { stdio: "ignore" }).status === 0;
  if (!hasGh) {
    return "gh not found; skipped GitHub repo creation";
  }

  const repoRef = plan.owner ? `${plan.owner}/${plan.repoName}` : plan.repoName;
  const args = ["repo", "create", repoRef, "--source", targetPath, "--remote", "origin"];
  if (plan.private) args.push("--private");
  else args.push("--public");

  const result = spawnSync("gh", args, { stdio: "inherit" });
  if (result.status !== 0) {
    return "gh repo create failed";
  }
  return "github repo created";
}

function validateTarget(targetPath) {
  const checks = {
    hasGit: fs.existsSync(path.join(targetPath, ".git")),
    hasCodegraph: fs.existsSync(path.join(targetPath, ".codegraph/config.json")),
    hasAgents: fs.existsSync(path.join(targetPath, ".agents/START_HERE.md")),
    hasOpenCode: fs.existsSync(path.join(targetPath, ".opencode/opencode.json")),
    hasClaude: fs.existsSync(path.join(targetPath, ".claude/commands/agent-start.md")),
    hasHooks: fs.existsSync(path.join(targetPath, "scripts/hooks/pre-commit")),
  };
  return buildValidateReport(checks);
}

export function buildHelpText() {
  return `devagent help

Available commands:

- devagent help
  Show this help with command docs and parameters.

- devagent init [path] [--git] [--codegraph] [--agents] [--hooks] [--opencode] [--claude] [--modules <csv>]
  Initialize agentic template in target path.
  Parameters:
    --git         Initialize .git bootstrap
    --codegraph   Add .codegraph config
    --agents      Add .agents workflow files
    --hooks       Add scripts/hooks and Makefile.agent.mk
    --opencode    Add .opencode config
    --claude      Add .claude command files
    --modules     Comma-separated modules (react-quality,dotnet-quality)

- devagent adopt [path] [--modules <csv>]
  Add template files into existing project and infer module by project type.

- devagent module add [path] --name <module>
  Apply one module manually.
  Parameters:
    --name        Module name (react-quality or dotnet-quality)

- devagent create-repo --name <repo> [--owner <owner>] [--private] [--modules <csv>] [--github]
  Create new repo folder preinitialized with template.
  Parameters:
    --name        Repository folder name (required)
    --owner       GitHub owner/org for repo creation
    --private     Create private GitHub repository
    --modules     Comma-separated modules
    --github      Execute gh repo create flow

- devagent install
  Install CLI launcher in OS user bin.

- devagent uninstall
  Remove CLI launcher from OS user bin.

- devagent validate [path]
  Validate required template files in target path.

- devagent sync [path]
  Re-apply template files without initializing git.

- devagent doctor [--strict]
  Diagnose local CLI environment.
  Parameters:
    --strict      Exit code 2 when issues detected.`;
}

function printHelp() {
  console.log(buildHelpText());
}

export async function runCli(argv) {
  const parsed = parseArgs(argv);
  const targetPath = path.resolve(process.cwd(), parsed.targetPath || ".");
  ensureDir(targetPath);

  if (parsed.command === "help") {
    printHelp();
    return;
  }

  if (parsed.command === "init") {
    const plan = buildInitPlan(parsed.flags);
    const logs = [];
    if (plan.initGit) logs.push(initGit(targetPath));
    applyBaseTemplate(targetPath, plan);

    const modules = String(parsed.flags.modules || "").split(",").map((v) => v.trim()).filter(Boolean);
    for (const moduleName of modules) logs.push(applyModule(targetPath, moduleName));

    logs.push("init complete");
    console.log(logs.join("\n"));
    return;
  }

  if (parsed.command === "adopt") {
    const plan = buildInitPlan(parsed.flags);
    applyBaseTemplate(targetPath, plan);
    const files = listFilesRecursive(targetPath);
    const inferred = detectProjectType(files);
    if (inferred === "react") applyModule(targetPath, "react-quality");
    if (inferred === "dotnet") applyModule(targetPath, "dotnet-quality");
    console.log(`adopt complete (${inferred})`);
    return;
  }

  if (parsed.command === "module" && parsed.subcommand === "add") {
    const moduleName = parsed.flags.name;
    if (!moduleName) throw new Error("missing --name for module add");
    const result = applyModule(targetPath, moduleName);
    console.log(result);
    return;
  }

  if (parsed.command === "create-repo") {
    const plan = buildCreateRepoPlan(parsed.flags);
    if (!plan.ok) throw new Error(plan.error);

    const repoPath = path.resolve(process.cwd(), plan.repoName);
    ensureDir(repoPath);

    const initPlan = {
      initGit: true,
      initCodegraph: true,
      initAgents: true,
      initHooks: true,
      initOpenCode: true,
      initClaude: true,
    };
    initGit(repoPath);
    applyBaseTemplate(repoPath, initPlan);
    for (const moduleName of plan.modules) applyModule(repoPath, moduleName);

    const installHooksResult = spawnSync("sh", ["-c", "chmod +x scripts/hooks/pre-commit || true"], {
      cwd: repoPath,
      stdio: "ignore",
    });
    if (installHooksResult.status !== 0) {
      console.log("warning: unable to set hook executable bit");
    }

    if (parsed.flags.github) {
      console.log(tryCreateGithubRepo(repoPath, plan));
    }

    console.log(`create-repo complete: ${repoPath}`);
    return;
  }

  if (parsed.command === "install") {
    const projectRoot = path.resolve(__dirname, "..");
    runInstallForCurrentOs(projectRoot);
    console.log("install complete");
    return;
  }

  if (parsed.command === "uninstall") {
    const projectRoot = path.resolve(__dirname, "..");
    runUninstallForCurrentOs(projectRoot);
    console.log("uninstall complete");
    return;
  }

  if (parsed.command === "doctor") {
    const projectRoot = path.resolve(__dirname, "..");
    const { report, globalBinDir } = runDoctor(projectRoot);
    if (report.ok) {
      console.log("doctor: ok");
      console.log(`doctor: bin -> ${globalBinDir}`);
      return;
    }
    console.log(`doctor: issues -> ${report.issues.join(", ")}`);
    console.log(`doctor: expected bin -> ${globalBinDir}`);
    if (parsed.flags.strict) process.exitCode = 2;
    return;
  }

  if (parsed.command === "validate") {
    const report = validateTarget(targetPath);
    if (report.ok) {
      console.log("validate: ok");
      return;
    }
    console.log(`validate: missing -> ${report.missing.join(", ")}`);
    process.exitCode = 2;
    return;
  }

  if (parsed.command === "sync") {
    applyBaseTemplate(targetPath, {
      initGit: false,
      initCodegraph: true,
      initAgents: true,
      initHooks: true,
      initOpenCode: true,
      initClaude: true,
    });
    console.log("sync complete");
    return;
  }

  printHelp();
}
