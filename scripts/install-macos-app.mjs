#!/usr/bin/env node
/**
 * Generate a lightweight macOS `.app` bundle that launches the local
 * CodandoTV Monitor desktop app from Spotlight or the Dock.
 *
 * Default destination: ~/Applications/CodandoTV Monitor.app
 * Override with: node scripts/install-macos-app.mjs --dest "/path/to/App.app"
 */
import { chmod, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "darwin") {
  console.error("install-macos-app.mjs only runs on macOS.");
  process.exit(1);
}

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const launcherScript = path.join(rootDir, "bin/codando-monitor.mjs");
const nodeBinary = process.execPath;

const destFlagIndex = process.argv.indexOf("--dest");
const appDir =
  destFlagIndex !== -1 && process.argv[destFlagIndex + 1]
    ? path.resolve(process.argv[destFlagIndex + 1])
    : path.join(os.homedir(), "Applications", "CodandoTV Monitor.app");

const contentsDir = path.join(appDir, "Contents");
const macosDir = path.join(contentsDir, "MacOS");
const resourcesDir = path.join(contentsDir, "Resources");

await mkdir(macosDir, { recursive: true });
await mkdir(resourcesDir, { recursive: true });

const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>CodandoTV Monitor</string>
  <key>CFBundleDisplayName</key>
  <string>CodandoTV Monitor</string>
  <key>CFBundleIdentifier</key>
  <string>dev.codandotv.monitor</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>CFBundleShortVersionString</key>
  <string>0.5.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleExecutable</key>
  <string>codando-monitor</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
`;

const executable = `#!/bin/sh
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
NODE_BIN=${JSON.stringify(nodeBinary)}
if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN="$(command -v node)"
fi
nohup "$NODE_BIN" ${JSON.stringify(launcherScript)} >> /tmp/codando-monitor.log 2>&1 </dev/null &
`;

const executablePath = path.join(macosDir, "codando-monitor");
await writeFile(path.join(contentsDir, "Info.plist"), infoPlist, "utf8");
await writeFile(executablePath, executable, "utf8");
await chmod(executablePath, 0o755);

console.log(`Installed macOS launcher at: ${appDir}`);
console.log("You can now open CodandoTV Monitor from Spotlight or pin it to the Dock.");
