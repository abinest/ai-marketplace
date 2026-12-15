#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { PLUGIN_MANIFESTS } from "./plugin-manifests.mjs";

for (const plugin of readdirSync("plugins", { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const dir = join("plugins", plugin.name);
  const { version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));

  for (const file of PLUGIN_MANIFESTS) {
    const path = join(dir, file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    if (JSON.parse(text).version === version) continue;
    writeFileSync(path, text.replace(/("version"\s*:\s*)"[^"]*"/, `$1"${version}"`));
    console.log(`${path}: ${version}`);
  }
}
