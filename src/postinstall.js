import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildPostinstallPlan(env = process.env) {
  const ci = String(env.CI || "").toLowerCase() === "true";
  const skip = String(env.DEVAGENT_SKIP_POSTINSTALL || "") === "1";
  const globalInstall = String(env.npm_config_global || "").toLowerCase() === "true";

  return {
    skip,
    runDoctor: !skip,
    runInstall: !skip && !ci && globalInstall,
    skipHint: "Set DEVAGENT_SKIP_POSTINSTALL=1 to skip postinstall checks",
  };
}

export function executePostinstall(env = process.env) {
  const plan = buildPostinstallPlan(env);
  if (plan.skip) return 0;

  console.log(`[devagent:postinstall] ${plan.skipHint}`);

  const projectRoot = path.resolve(__dirname, "..");
  const cliPath = path.join(projectRoot, "bin", "devagent.js");

  const doctor = spawnSync(process.execPath, [cliPath, "doctor"], {
    cwd: projectRoot,
    stdio: "inherit",
  });

  if (doctor.status !== 0) return 0;
  if (!plan.runInstall) return 0;

  const install = spawnSync(process.execPath, [cliPath, "install"], {
    cwd: projectRoot,
    stdio: "inherit",
  });

  if (install.status !== 0) return 0;
  return 0;
}
