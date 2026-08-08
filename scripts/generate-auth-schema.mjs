/**
 * Regenerates database/auth-schema.ts from the better-auth config in auth.ts.
 *
 * The better-auth CLI needs a real SQLite file to introspect, which for local
 * development is the D1 database Miniflare keeps under .wrangler. This script
 * locates that file, loads .dev.vars, runs the CLI, and formats the result.
 *
 * It replaces a shell one-liner that used `find` and therefore only ran on
 * Unix-like shells. That version also took the first *.sqlite match, which
 * could be Miniflare's metadata.sqlite rather than the actual database.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const D1_STATE_DIR = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject";
const DEV_VARS_FILE = ".dev.vars";
const OUTPUT_FILE = "database/auth-schema.ts";

const LINE_SPLIT = /\r?\n/;
const ENV_LINE = /^\s*([\w.-]+)\s*=\s*(.*)\s*$/;
const SURROUNDING_QUOTES = /^(['"])(.*)\1$/;

/** Finds the local D1 SQLite file, ignoring Miniflare's own bookkeeping db. */
function findLocalDatabase() {
  let entries;

  try {
    entries = readdirSync(D1_STATE_DIR);
  } catch (error) {
    throw new Error(
      `No local D1 state found at ${D1_STATE_DIR}. Run "npm run db:migrate" first.`,
      { cause: error }
    );
  }

  const candidates = entries
    .filter((name) => name.endsWith(".sqlite") && name !== "metadata.sqlite")
    .map((name) => join(D1_STATE_DIR, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);

  const [database] = candidates;

  if (!database) {
    throw new Error(
      `No D1 database file in ${D1_STATE_DIR}. Run "npm run db:migrate" first.`
    );
  }

  return database;
}

/**
 * Minimal .env parser. `.dev.vars` uses the same KEY=value shape, and reading
 * it directly avoids depending on a CLI wrapper just to set a few variables.
 */
function readDevVars() {
  let contents;

  try {
    contents = readFileSync(DEV_VARS_FILE, "utf8");
  } catch (error) {
    throw new Error(
      `Missing ${DEV_VARS_FILE}. Copy .env.example to .dev.vars and fill it in.`,
      { cause: error }
    );
  }

  const vars = {};

  for (const line of contents.split(LINE_SPLIT)) {
    const match = line.match(ENV_LINE);

    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    vars[key] = rawValue.replace(SURROUNDING_QUOTES, "$2");
  }

  return vars;
}

/** Runs a command through the shell so npx resolves on Windows too. */
function run(command, args) {
  const result = spawnSync(command, args, {
    shell: true,
    stdio: "inherit",
  });

  if (result.status !== 0) {
    throw new Error(
      `"${command} ${args.join(" ")}" exited with ${result.status}`
    );
  }
}

const localDbPath = findLocalDatabase();

process.env = {
  ...process.env,
  ...readDevVars(),
  LOCAL_DB_PATH: localDbPath,
};

run("npx", ["@better-auth/cli", "generate", "--output", OUTPUT_FILE, "--y"]);

run("npx", ["biome", "check", "--fix", OUTPUT_FILE]);
