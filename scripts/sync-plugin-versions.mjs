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
    const manifest = JSON.parse(readFileSync(path, "utf8"));
    if (manifest.version === version) continue;
    manifest.version = version;
    writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`${path}: ${version}`);
  }
}
