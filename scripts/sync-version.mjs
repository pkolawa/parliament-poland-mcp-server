#!/usr/bin/env node

import { readFileSync, writeFileSync } from "fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const version = pkg.version;

// The version literal passed to `new McpServer({ name, version })`.
const SERVER_VERSION = /(new McpServer\(\{[^}]*?\bversion:\s*)(["'])[^"']*\2/;

const serverTs = readFileSync("src/server.ts", "utf8");
if (!SERVER_VERSION.test(serverTs)) {
  console.error(
    "sync-version: no `version` literal found in the McpServer options of src/server.ts; nothing was synced"
  );
  process.exit(1);
}
writeFileSync(
  "src/server.ts",
  serverTs.replace(SERVER_VERSION, (_match, prefix, quote) => `${prefix}${quote}${version}${quote}`)
);

const serverJson = JSON.parse(readFileSync("server.json", "utf8"));
serverJson.version = version;
for (const p of serverJson.packages ?? []) {
  p.version = version;
}
writeFileSync("server.json", JSON.stringify(serverJson, null, 2) + "\n");

console.log(`Synced version ${version} to server.ts and server.json`);
