import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export const SCRIPTC_VERSION = "0.4.16";

const require = createRequire(import.meta.url);

// scriptc 0.4 ships a native command (bin/scriptc.exe on every platform)
// instead of a Node bootstrap script. Resolve it from the installed package so
// the CLI works whether scriptc is hoisted or nested under scriptc-raylib.
export function resolveScriptc() {
  let manifestPath;
  try {
    manifestPath = require.resolve("scriptc/package.json");
  } catch {
    return { error: `scriptc was not found. Install this package normally, or add scriptc ${SCRIPTC_VERSION} to the application.` };
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const bin = typeof manifest.bin === "string" ? manifest.bin : manifest.bin?.scriptc;
  const executable = bin ? join(dirname(manifestPath), bin) : undefined;
  if (!executable || !existsSync(executable)) {
    return { error: `the installed scriptc ${manifest.version ?? ""} has no native command; reinstall it with optional dependencies enabled.` };
  }
  return { executable, version: manifest.version };
}
