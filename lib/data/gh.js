/**
 * The GitHub CLI adapter.
 *
 * Reads GitHub through the `gh` executable already signed in on this machine,
 * so the plugin never stores a token itself. Nothing above this file knows how
 * the bytes are fetched.
 */
import { execFile } from "node:child_process";
import { GH_MAX_BUFFER, GH_TIMEOUT_MS } from "../config.js";

/** Standard POSIX directories where Homebrew or user-installed `gh` may live when launched from a GUI. */
const EXTRA_POSIX_PATHS = ["/opt/homebrew/bin", "/usr/local/bin"];

/** Keep credentials and harness internals away from the child process. */
function ghEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/KEY|PASSWORD|SECRET|TOKEN/i.test(key)) delete env[key];
  }
  if (process.platform !== "win32") {
    const parts = (env.PATH ?? "").split(":").filter((entry) => entry.length > 0);
    for (const dir of EXTRA_POSIX_PATHS) {
      if (!parts.includes(dir)) parts.push(dir);
    }
    env.PATH = parts.join(":");
  }
  return Object.assign(env, {
    GH_PROMPT_DISABLED: "1",
    GH_NO_UPDATE_NOTIFIER: "1",
    GH_PAGER: "cat",
    NO_COLOR: "1",
    CLICOLOR: "0",
  });
}

/**
 * Run one `gh` command and return its trimmed stdout.
 *
 * @param args - argument vector, without the executable.
 * @returns stdout text.
 */
export function runGh(args) {
  return new Promise((resolve, reject) => {
    execFile(
      "gh",
      args,
      {
        env: ghEnv(),
        timeout: GH_TIMEOUT_MS,
        maxBuffer: GH_MAX_BUFFER,
        encoding: "utf8",
      },
      (error, stdout, stderr) => {
        if (error !== null) {
          const line = String(stderr || error.message || "")
            .split("\n")
            .map((entry) => entry.trim())
            .find((entry) => entry.length > 0);
          reject(new Error(line ?? "gh failed"));
          return;
        }
        resolve(String(stdout).trim());
      },
    );
  });
}

/**
 * Parse one `gh api` answer.
 *
 * @param args - argument vector for `gh`.
 * @returns the decoded JSON value, or null for an empty answer.
 */
export async function ghJson(args) {
  const out = await runGh(args);
  return out === "" ? null : JSON.parse(out);
}

/**
 * Read every page of one REST endpoint. `--slurp` makes `gh` print one JSON
 * document per page, which is flattened here.
 *
 * @param path - REST path including its query string.
 * @returns the concatenated rows of every page.
 */
export async function ghPages(path) {
  const pages = await ghJson(["api", "--paginate", "--slurp", path]);
  const rows = [];
  for (const page of Array.isArray(pages) ? pages : []) {
    if (Array.isArray(page)) rows.push(...page);
    else if (page !== null && typeof page === "object") rows.push(page);
  }
  return rows;
}
