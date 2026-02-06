#!/usr/bin/env node
import { Command } from "commander";
import { readFileSync, writeFileSync } from "node:fs";
import { render } from "../index.js";
import { ValidationError } from "../core/validate.js";

const program = new Command();

program
  .name("agent-flowviz")
  .description("JSON-in, SVG-out diagram framework with icon-first design")
  .version("0.0.1");

program
  .command("render")
  .description("Render a FlowViz JSON file to SVG")
  .argument("[file]", "Input JSON file (reads from stdin if omitted)")
  .option("-o, --output <path>", "Output SVG file (writes to stdout if omitted)")
  .action(async (file: string | undefined, opts: { output?: string }) => {
    try {
      let jsonStr: string;

      if (file) {
        try {
          jsonStr = readFileSync(file, "utf-8");
        } catch {
          process.stderr.write(`[ERROR] Cannot read file: ${file}\n`);
          return process.exit(1);
        }
      } else {
        jsonStr = readFileSync(0, "utf-8");
      }

      let input: unknown;
      try {
        input = JSON.parse(jsonStr);
      } catch {
        process.stderr.write("[ERROR] Invalid JSON input\n");
        return process.exit(1);
      }

      const svg = await render(input as Parameters<typeof render>[0]);

      if (opts.output) {
        writeFileSync(opts.output, svg, "utf-8");
      } else {
        process.stdout.write(svg);
      }
    } catch (err) {
      if (err instanceof ValidationError) {
        for (const e of err.errors) {
          process.stderr.write(`[ERROR] ${e}\n`);
        }
        process.exit(1);
      }
      process.stderr.write(
        `[ERROR] ${err instanceof Error ? err.message : String(err)}\n`,
      );
      process.exit(1);
    }
  });

program.parse();
