import test from "node:test";
import assert from "node:assert/strict";
import { buildPostinstallPlan } from "../src/postinstall.js";

test("buildPostinstallPlan skips when DEVAGENT_SKIP_POSTINSTALL=1", () => {
  const plan = buildPostinstallPlan({ DEVAGENT_SKIP_POSTINSTALL: "1" });
  assert.equal(plan.skip, true);
  assert.equal(plan.runDoctor, false);
  assert.equal(plan.runInstall, false);
});

test("buildPostinstallPlan runs doctor only in local install", () => {
  const plan = buildPostinstallPlan({ npm_config_global: "false" });
  assert.equal(plan.skip, false);
  assert.equal(plan.runDoctor, true);
  assert.equal(plan.runInstall, false);
});

test("buildPostinstallPlan runs install for global install outside CI", () => {
  const plan = buildPostinstallPlan({ npm_config_global: "true", CI: "false" });
  assert.equal(plan.skip, false);
  assert.equal(plan.runDoctor, true);
  assert.equal(plan.runInstall, true);
});

test("buildPostinstallPlan disables install in CI", () => {
  const plan = buildPostinstallPlan({ npm_config_global: "true", CI: "true" });
  assert.equal(plan.runInstall, false);
});

test("buildPostinstallPlan provides skip hint", () => {
  const plan = buildPostinstallPlan({});
  assert.equal(typeof plan.skipHint, "string");
  assert.equal(plan.skipHint.includes("DEVAGENT_SKIP_POSTINSTALL=1"), true);
});
