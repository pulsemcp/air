import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawnSync } from "child_process";
import { join, resolve } from "path";
import { mkdtempSync, writeFileSync, rmSync } from "fs";
import { tmpdir } from "os";

const CLI = resolve(__dirname, "../src/index.ts");
const TSX = resolve(__dirname, "../../../node_modules/tsx/dist/cli.mjs");

let dir: string;

const run = (args: string[]) => {
  const result = spawnSync(process.execPath, [TSX, CLI, ...args], {
    encoding: "utf-8",
    cwd: dir,
    env: {
      ...process.env,
      HOME: dir,
      AIR_HOME: join(dir, ".air"),
      AIR_CONFIG: join(dir, "air.json"),
    },
  });
  return { stdout: result.stdout, stderr: result.stderr, exitCode: result.status };
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "air-excess-args-test-"));
  writeFileSync(join(dir, "air.json"), JSON.stringify({ name: "test" }));
  // `init` creates files on its first run only, so do that run up front.
  const init = run(["init", "--path", "initialized/air.json"]);
  expect(init.exitCode, init.stderr).toBe(0);
}, 30_000);

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

// Commander 13 made undeclared operands an error by default. Each entry is a
// complete invocation, so the operand appended below is always the excess one.
// The ones that exit 1 do so from inside the command's action, which is as far
// as this test needs to get, and before install, update or upgrade reach npm.
const invocations: Record<string, { args: string[]; exitCode: number }> = {
  validate: { args: ["air.json"], exitCode: 0 },
  start: { args: ["claude", "--dry-run"], exitCode: 0 },
  prepare: { args: ["claude", "--config", "missing"], exitCode: 1 },
  list: { args: ["skills"], exitCode: 0 },
  init: { args: ["--path", "initialized/air.json"], exitCode: 0 },
  install: { args: ["--config", "missing"], exitCode: 1 },
  update: { args: ["--git-protocol", "bad"], exitCode: 1 },
  upgrade: { args: ["--git-protocol", "bad"], exitCode: 1 },
  export: { args: ["cowork", "--output", "out", "--config", "missing"], exitCode: 1 },
  resolve: { args: ["--json"], exitCode: 0 },
  clean: { args: ["claude", "--dry-run"], exitCode: 0 },
};

describe("excess command arguments", () => {
  it("covers every command", () => {
    const listed = [...run(["--help"]).stdout.matchAll(/^ {2}([a-z][\w-]*) .*$/gm)]
      .map((match) => match[1])
      .filter((name) => name !== "help");
    expect(listed.sort()).toEqual(Object.keys(invocations).sort());
  }, 30_000);

  for (const [command, { args, exitCode }] of Object.entries(invocations)) {
    it(`air ${command} ignores them`, () => {
      const without = run([command, ...args]);
      const withExtra = run([command, ...args, "extra-operand"]);

      expect(without.exitCode, without.stderr).toBe(exitCode);
      expect(withExtra).toEqual(without);
    }, 30_000);
  }
});
