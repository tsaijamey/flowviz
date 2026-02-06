import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/cli/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  banner({ format }) {
    if (format === "esm") {
      return {};
    }
    return {};
  },
});
