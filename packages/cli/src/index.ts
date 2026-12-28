#!/usr/bin/env node

import { createRequire } from "node:module";
import { Command } from "commander";
import { validateCommand } from "./commands/validate.js";
import { startCommand } from "./commands/start.js";
import { prepareCommand } from "./commands/prepare.js";
import { listCommand } from "./commands/list.js";
import { initCommand } from "./commands/init.js";
import { installCommand } from "./commands/install.js";
import { updateCommand, upgradeCommand } from "./commands/update.js";
import { exportCommand } from "./commands/export.js";
import { resolveCommand } from "./commands/resolve.js";
import { cleanCommand } from "./commands/clean.js";

const require = createRequire(import.meta.url);
const { version } = require("../package.json");

const program = new Command();

program
  .name("air")
  .description("AIR \u2014 Agent Infrastructure Repository CLI")
  .version(version);

program.addCommand(validateCommand());
program.addCommand(startCommand());
program.addCommand(prepareCommand());
program.addCommand(listCommand());
program.addCommand(initCommand());
program.addCommand(installCommand());
program.addCommand(updateCommand());
program.addCommand(upgradeCommand());
program.addCommand(exportCommand());
program.addCommand(resolveCommand());
program.addCommand(cleanCommand());

// Commander 13 rejects operands a command did not declare. `air start` needs
// them for everything after `--`, and `air prepare` for the values of flags
// contributed by extensions; both read them from process.argv. The other
// commands have always ignored extras, so scripts may rely on that.
for (const command of program.commands) {
  command.allowExcessArguments(true);
}

program.parseAsync();
