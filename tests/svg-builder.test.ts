import { describe, it, expect } from "vitest";
import { el, textEl, raw, svg } from "../src/core/svg-builder.js";

describe("svg-builder", () => {
  describe("el()", () => {
    it("creates void element without children", () => {
      expect(el("rect", { x: 0, y: 0, width: 100, height: 50 })).toBe(
        '<rect x="0" y="0" width="100" height="50"/>',
      );
    });

    it("creates element with children", () => {
      const result = el("g", { transform: "translate(10, 20)" }, "<rect/>");
      expect(result).toBe('<g transform="translate(10, 20)"><rect/></g>');
    });

    it("escapes attribute values", () => {
      expect(el("rect", { title: 'a"b<c>' })).toBe(
        '<rect title="a&quot;b&lt;c&gt;"/>',
      );
    });

    it("creates non-void element without children as open/close tags", () => {
      expect(el("g", {})).toBe("<g></g>");
    });
  });

  describe("textEl()", () => {
    it("creates text element with escaped content", () => {
      expect(textEl("text", { x: 0 }, "Hello <World>")).toBe(
        '<text x="0">Hello &lt;World&gt;</text>',
      );
    });
  });

  describe("raw()", () => {
    it("returns content as-is", () => {
      const path = '<path d="M0 0" fill="currentColor"/>';
      expect(raw(path)).toBe(path);
    });
  });

  describe("svg()", () => {
    it("creates svg element with xmlns", () => {
      const result = svg({ width: 200, height: 100 });
      expect(result).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(result).toContain('width="200"');
      expect(result).toContain('height="100"');
    });
  });
});
