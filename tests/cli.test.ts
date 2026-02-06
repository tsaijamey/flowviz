import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

describe("cli", () => {
  it("renders JSON file to SVG file", () => {
    const dir = mkdtempSync(join(tmpdir(), "flowviz-"));
    const inputPath = join(dir, "input.json");
    const outputPath = join(dir, "output.svg");

    writeFileSync(
      inputPath,
      JSON.stringify({
        nodes: [
          { id: "user", icon: "mdi:account", label: "User" },
          { id: "server", icon: "mdi:server", label: "Server" },
        ],
        edges: [{ from: "user", to: "server" }],
      }),
    );

    execSync(
      `node --import tsx/esm src/cli/index.ts render ${inputPath} -o ${outputPath}`,
      { cwd: process.cwd() },
    );

    const svg = readFileSync(outputPath, "utf-8");
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain("</svg>");

    rmSync(dir, { recursive: true });
  });

  it("renders JSON from stdin to stdout", () => {
    const input = JSON.stringify({
      nodes: [{ id: "a", icon: "mdi:account", label: "A" }],
      edges: [],
    });

    const result = execSync(
      `echo '${input}' | node --import tsx/esm src/cli/index.ts render`,
      { cwd: process.cwd(), encoding: "utf-8" },
    );

    expect(result).toMatch(/^<svg /);
  });

  it("exits with code 1 on invalid input", () => {
    try {
      execSync(
        `echo '{"nodes":[]}' | node --import tsx/esm src/cli/index.ts render`,
        { cwd: process.cwd(), encoding: "utf-8", stdio: "pipe" },
      );
      expect.fail("should have thrown");
    } catch (err: unknown) {
      const e = err as { status: number; stderr: string };
      expect(e.status).toBe(1);
      expect(e.stderr.toString()).toContain("[ERROR]");
    }
  });
});
