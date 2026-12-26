import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export const SCRIPTC_VERSION = "0.6.0";

const require = createRequire(import.meta.url);

// scriptc 0.6 ships a Node launcher (launcher.mjs) that sets up its native
// compiler on first use, so it needs no install script. Resolve it from the
// installed package so the CLI works whether scriptc is hoisted or nested under
// scriptc-raylib, and run it with this Node: Windows cannot execute a .mjs file.
export function resolveScriptc() {
  let manifestPath;
  try {
    manifestPath = require.resolve("scriptc/package.json");
  } catch {
    return { error: `scriptc was not found. Install this package normally, or add scriptc ${SCRIPTC_VERSION} to the application.` };
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const bin = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.scriptc;
  const launcher = bin ? join(dirname(manifestPath), bin) : undefined;
  if (!launcher || !existsSync(launcher)) {
    return { error: `the installed scriptc ${manifest.version ?? ""} has no launcher; reinstall this package.` };
  }
  return { executable: process.execPath, args: [launcher], version: manifest.version };
}
