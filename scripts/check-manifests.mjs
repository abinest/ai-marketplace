#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PLUGIN_MANIFESTS } from "./plugin-manifests.mjs";

const SHARED_FIELDS = ["name", "version", "description", "license"];

const errors = [];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    errors.push(`${path}: ${error.message}`);
    return null;
  }
}

const marketplacePath = ".claude-plugin/marketplace.json";
const marketplace = readJson(marketplacePath);

for (const entry of marketplace?.plugins ?? []) {
  const where = `${marketplacePath} plugin "${entry.name}"`;
  if (typeof entry.source !== "string" || !entry.source.startsWith("./")) {
    errors.push(`${where}: source must be a relative path starting with ./`);
    continue;
  }
  if (!existsSync(entry.source)) {
    errors.push(`${where}: source ${entry.source} does not exist`);
    continue;
  }
  if ("version" in entry) {
    errors.push(`${where}: set the version in the plugin manifest, not in the marketplace`);
  }

  const manifests = PLUGIN_MANIFESTS.map((file) => join(entry.source, file)).filter((path) => existsSync(path));
  if (manifests.length === 0) {
    errors.push(`${where}: no plugin manifest found`);
    continue;
  }

  const [primaryPath, ...others] = manifests;
  const primary = readJson(primaryPath);
  if (!primary) continue;

  if (primary.name !== entry.name) {
    errors.push(`${primaryPath}: name "${primary.name}" differs from the marketplace entry "${entry.name}"`);
  }
  for (const field of SHARED_FIELDS) {
    if (!primary[field]) errors.push(`${primaryPath}: missing ${field}`);
  }
  if (entry.description && entry.description !== primary.description) {
    errors.push(`${where}: description differs from ${primaryPath}`);
  }

  const packagePath = join(entry.source, "package.json");
  const pkg = existsSync(packagePath) ? readJson(packagePath) : null;
  if (!existsSync(packagePath)) {
    errors.push(`${where}: missing package.json, which changesets versions`);
  } else if (pkg) {
    for (const field of ["name", "version"]) {
      if (pkg[field] !== primary[field]) {
        errors.push(`${packagePath}: ${field} differs from ${primaryPath}; run pnpm changeset:version`);
      }
    }
  }

  for (const path of others) {
    const manifest = readJson(path);
    if (!manifest) continue;
    for (const field of SHARED_FIELDS) {
      if (manifest[field] !== primary[field]) {
        errors.push(`${path}: ${field} differs from ${primaryPath}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${marketplace.plugins.length} plugin(s) passed`);
