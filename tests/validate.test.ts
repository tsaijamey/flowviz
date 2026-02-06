import { describe, it, expect } from "vitest";
import { validate, ValidationError } from "../src/core/validate.js";

describe("validate", () => {
  const validInput = {
    nodes: [
      { id: "user", icon: "mdi:account", label: "User" },
      { id: "server", icon: "mdi:server", label: "Server" },
    ],
    edges: [{ from: "user", to: "server" }],
  };

  it("passes valid input", () => {
    expect(() => validate(validInput)).not.toThrow();
  });

  it("passes valid input with no edges", () => {
    expect(() =>
      validate({ nodes: [{ id: "a", icon: "mdi:account", label: "A" }], edges: [] }),
    ).not.toThrow();
  });

  describe("structural errors", () => {
    it("rejects missing nodes", () => {
      expect(() => validate({})).toThrow(ValidationError);
      expect(() => validate({})).toThrow("nodes is required");
    });

    it("rejects empty nodes array", () => {
      expect(() => validate({ nodes: [] })).toThrow("nodes must be a non-empty array");
    });

    it("rejects missing node.id", () => {
      expect(() =>
        validate({ nodes: [{ icon: "mdi:account", label: "A" }], edges: [] }),
      ).toThrow("nodes[0].id is required");
    });

    it("rejects missing node.icon", () => {
      expect(() =>
        validate({ nodes: [{ id: "a", label: "A" }], edges: [] }),
      ).toThrow("nodes[0].icon is required");
    });

    it("rejects missing node.label", () => {
      expect(() =>
        validate({ nodes: [{ id: "a", icon: "mdi:account" }], edges: [] }),
      ).toThrow("nodes[0].label is required");
    });

    it("rejects duplicate node ids", () => {
      expect(() =>
        validate({
          nodes: [
            { id: "a", icon: "mdi:account", label: "A" },
            { id: "a", icon: "mdi:server", label: "B" },
          ],
          edges: [],
        }),
      ).toThrow("nodes[1].id is duplicate: 'a' already exists at nodes[0]");
    });

    it("rejects invalid icon format", () => {
      expect(() =>
        validate({
          nodes: [{ id: "a", icon: "invalid", label: "A" }],
          edges: [],
        }),
      ).toThrow("invalid format");
    });

    it("rejects missing edge.from", () => {
      expect(() =>
        validate({
          nodes: [{ id: "a", icon: "mdi:account", label: "A" }],
          edges: [{ to: "a" }],
        }),
      ).toThrow("edges[0].from is required");
    });
  });

  describe("semantic errors", () => {
    it("rejects edge referencing non-existent node", () => {
      expect(() =>
        validate({
          nodes: [{ id: "a", icon: "mdi:account", label: "A" }],
          edges: [{ from: "a", to: "b" }],
        }),
      ).toThrow("edges[0].to references 'b' which is not a valid node id");
    });

    it("rejects self-loop", () => {
      expect(() =>
        validate({
          nodes: [{ id: "a", icon: "mdi:account", label: "A" }],
          edges: [{ from: "a", to: "a" }],
        }),
      ).toThrow("edges[0] has self-loop: from and to are both 'a'");
    });
  });
});
