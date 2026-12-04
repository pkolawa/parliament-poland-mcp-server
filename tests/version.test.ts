import { jest } from "@jest/globals";
import { readFileSync } from "fs";
import { join } from "path";

const McpServer = jest.fn().mockImplementation(() => ({ registerTool: jest.fn() }));

jest.mock("@modelcontextprotocol/server", () => ({ McpServer }));

const readJson = (file: string) =>
  JSON.parse(readFileSync(join(__dirname, "..", file), "utf8"));

// The version lives in package.json; `npm version` copies it to src/server.ts and
// server.json with scripts/sync-version.mjs. These tests catch a bump that skipped it.
describe("version", () => {
  const { version } = readJson("package.json");

  it("is the version the server reports to MCP clients", async () => {
    await import("../src/server.js");

    expect(McpServer).toHaveBeenCalledTimes(1);
    expect(McpServer).toHaveBeenCalledWith(expect.objectContaining({ version }));
  });

  it("is the version of the registry manifest and of its packages", () => {
    const manifest = readJson("server.json");

    expect(manifest.version).toBe(version);
    expect(manifest.packages.length).toBeGreaterThan(0);
    for (const pkg of manifest.packages) {
      expect([pkg.identifier, pkg.version]).toEqual([pkg.identifier, version]);
    }
  });

  it("is the version of the lockfile", () => {
    const lock = readJson("package-lock.json");

    expect(lock.version).toBe(version);
    expect(lock.packages[""].version).toBe(version);
  });
});
