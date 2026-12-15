#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// allowed-tools is in the Agent Skills spec, but tool names differ per agent, so it is kept out.
const PORTABLE_KEYS = new Set(["name", "description", "license", "compatibility", "metadata"]);
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY_LINES = 500;

const root = process.cwd();
const errors = [];

function report(file, message) {
  errors.push(`${relative(root, file)}: ${message}`);
}

function parseFrontmatter(text) {
  const lines = text.split("\n");
  if (lines[0] !== "---") return null;
  const end = lines.indexOf("---", 1);
  if (end === -1) return null;

  const fields = {};
  let current = null;
  for (const line of lines.slice(1, end)) {
    const match = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    const item = /^\s+-\s+(.+)$/.exec(line);
    if (match) {
      current = match[1];
      fields[current] = match[2].replace(/^(["'])(.*)\1$/, "$2");
    } else if (current && item) {
      fields[current] = [...(Array.isArray(fields[current]) ? fields[current] : []), item[1].trim()];
    } else if (current && /^\s+\S/.test(line)) {
      fields[current] = `${fields[current]} ${line.trim()}`.trim();
    }
  }
  return { fields, body: lines.slice(end + 1) };
}

function skillDirs(base) {
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .map((entry) => join(base, entry))
    .filter((path) => statSync(path).isDirectory());
}

function lintSkill(dir) {
  const file = join(dir, "SKILL.md");
  if (!existsSync(file)) {
    report(dir, "missing SKILL.md");
    return;
  }

  const parsed = parseFrontmatter(readFileSync(file, "utf8"));
  if (!parsed) {
    report(file, "missing YAML frontmatter between --- lines");
    return;
  }

  const { fields, body } = parsed;
  for (const key of Object.keys(fields)) {
    if (!PORTABLE_KEYS.has(key)) {
      report(file, `frontmatter key "${key}" is not part of the Agent Skills standard`);
    }
  }

  const folder = dir.split("/").at(-1);
  const name = fields.name ?? "";
  if (!NAME_PATTERN.test(name) || name.length > 64) {
    report(file, `name "${name}" must be lowercase words joined by hyphens, at most 64 characters`);
  }
  if (name !== folder) {
    report(file, `name "${name}" must equal the folder name "${folder}"`);
  }

  const description = fields.description ?? "";
  if (description.length === 0 || description.length > 1024) {
    report(file, `description must be 1-1024 characters (has ${description.length})`);
  }
  if (!description.includes("Use when")) {
    report(file, 'description must say "Use when ..."');
  }
  if (!description.includes("Does not")) {
    report(file, 'description must say "Does not ..." to separate the skill from its nearest neighbour');
  }

  if (body.join("").trim().length === 0) {
    report(file, "body is empty");
  }
  if (body.length > MAX_BODY_LINES) {
    report(file, `body has ${body.length} lines; move reference material to references/ (limit ${MAX_BODY_LINES})`);
  }
}

function lintAgent(file, skillsDir) {
  const parsed = parseFrontmatter(readFileSync(file, "utf8"));
  if (!parsed) {
    report(file, "missing YAML frontmatter between --- lines");
    return;
  }
  for (const key of ["name", "description"]) {
    if (!parsed.fields[key]) report(file, `missing ${key}`);
  }
  // Claude Code skips a preloaded skill it cannot find and only logs it in debug output.
  const skills = parsed.fields.skills ?? [];
  for (const skill of Array.isArray(skills) ? skills : [skills]) {
    if (!existsSync(join(skillsDir, skill, "SKILL.md"))) {
      report(file, `skill "${skill}" does not exist in ${relative(root, skillsDir)}`);
    }
  }
}

const targets = process.argv.slice(2);
const skillRoots =
  targets.length > 0
    ? targets
    : skillDirs("plugins").map((plugin) => join(plugin, "skills"));

let count = 0;
for (const base of skillRoots) {
  for (const dir of skillDirs(base)) {
    lintSkill(dir);
    count += 1;
  }
}

if (targets.length === 0) {
  for (const plugin of skillDirs("plugins")) {
    const agents = join(plugin, "agents");
    if (!existsSync(agents)) continue;
    for (const entry of readdirSync(agents).filter((name) => name.endsWith(".md"))) {
      lintAgent(join(agents, entry), join(plugin, "skills"));
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  console.error(`\n${errors.length} problem(s) in ${count} skill(s)`);
  process.exit(1);
}
console.log(`${count} skill(s) passed`);
