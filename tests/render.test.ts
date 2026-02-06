import { describe, it, expect } from "vitest";
import { render } from "../src/index.js";

describe("render", () => {
  it("renders minimal example to SVG", async () => {
    const svg = await render({
      nodes: [
        { id: "user", icon: "mdi:account", label: "User" },
        { id: "server", icon: "mdi:server", label: "Server" },
      ],
      edges: [{ from: "user", to: "server" }],
    });

    expect(svg).toMatchSnapshot();
  });

  it("output starts with <svg", async () => {
    const svg = await render({
      nodes: [
        { id: "user", icon: "mdi:account", label: "User" },
        { id: "server", icon: "mdi:server", label: "Server" },
      ],
      edges: [{ from: "user", to: "server" }],
    });

    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain("</svg>");
  });

  it("contains node labels", async () => {
    const svg = await render({
      nodes: [
        { id: "a", icon: "mdi:account", label: "User" },
        { id: "b", icon: "mdi:server", label: "Server" },
      ],
      edges: [{ from: "a", to: "b" }],
    });

    expect(svg).toContain(">User<");
    expect(svg).toContain(">Server<");
  });

  it("contains arrowhead marker", async () => {
    const svg = await render({
      nodes: [
        { id: "a", icon: "mdi:account", label: "A" },
        { id: "b", icon: "mdi:server", label: "B" },
      ],
      edges: [{ from: "a", to: "b" }],
    });

    expect(svg).toContain('id="flowviz-arrowhead"');
    expect(svg).toContain('marker-end="url(#flowviz-arrowhead)"');
  });

  it("contains icon SVG paths", async () => {
    const svg = await render({
      nodes: [{ id: "a", icon: "mdi:account", label: "A" }],
      edges: [],
    });

    expect(svg).toContain("currentColor");
  });
});
