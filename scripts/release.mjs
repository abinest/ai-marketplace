#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function run(command) {
  console.log(`$ ${command}`);
  execSync(command, { stdio: "inherit" });
}

function capture(command) {
  return execSync(command, { encoding: "utf8" }).trim();
}

if (capture("git branch --show-current") !== "main") {
  console.error("Release from main.");
  process.exit(1);
}
if (capture("git status --porcelain")) {
  console.error("Working tree is not clean. Commit or stash changes before releasing.");
  process.exit(1);
}
run("git fetch origin main --tags");
if (capture("git rev-parse HEAD") !== capture("git rev-parse origin/main")) {
  console.error("Local main differs from origin/main. Pull or push first.");
  process.exit(1);
}

let released = 0;
for (const plugin of readdirSync("plugins", { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const dir = join("plugins", plugin.name);
  const { name, version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const tag = `${name}--v${version}`;

  if (version === "0.0.0" || capture(`git tag --list ${tag}`)) continue;

  run(`claude plugin tag ${dir} --message "Release ${name} %s" --push`);
  released += 1;
}

console.log(released > 0 ? `Released ${released} plugin(s)` : "Nothing to release");
