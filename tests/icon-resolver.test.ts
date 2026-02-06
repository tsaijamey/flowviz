import { describe, it, expect } from "vitest";
import { resolveIcon, resolveAllIcons } from "../src/core/icon-resolver.js";

describe("icon-resolver", () => {
  it("resolves a known mdi icon", async () => {
    const icon = await resolveIcon("mdi:account");
    expect(icon.body).toContain("path");
    expect(icon.viewBox).toMatch(/^0 0 \d+ \d+$/);
  });

  it("rejects unknown icon name", async () => {
    await expect(resolveIcon("mdi:nonexistent-icon-xyz")).rejects.toThrow(
      "not found in mdi icon set",
    );
  });

  it("rejects non-mdi prefix", async () => {
    await expect(resolveIcon("lucide:heart")).rejects.toThrow(
      "Only 'mdi:' is supported",
    );
  });

  it("resolves multiple icons via resolveAllIcons", async () => {
    const map = await resolveAllIcons(["mdi:account", "mdi:server"]);
    expect(map.size).toBe(2);
    expect(map.get("mdi:account")!.body).toContain("path");
    expect(map.get("mdi:server")!.body).toContain("path");
  });
});
