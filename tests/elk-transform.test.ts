import { describe, it, expect } from "vitest";
import { toElkGraph } from "../src/core/elk-transform.js";

describe("elk-transform", () => {
  it("transforms FlowViz input to elkjs graph", () => {
    const result = toElkGraph({
      nodes: [
        { id: "a", icon: "mdi:account", label: "A" },
        { id: "b", icon: "mdi:server", label: "B" },
      ],
      edges: [{ from: "a", to: "b" }],
    });

    expect(result.id).toBe("root");
    expect(result.layoutOptions["elk.algorithm"]).toBe("layered");
    expect(result.layoutOptions["elk.direction"]).toBe("DOWN");

    expect(result.children).toHaveLength(2);
    expect(result.children[0]).toEqual({ id: "a", width: 120, height: 80 });
    expect(result.children[1]).toEqual({ id: "b", width: 120, height: 80 });

    expect(result.edges).toHaveLength(1);
    expect(result.edges[0]).toEqual({
      id: "e0",
      sources: ["a"],
      targets: ["b"],
    });
  });

  it("handles multiple edges", () => {
    const result = toElkGraph({
      nodes: [
        { id: "a", icon: "mdi:account", label: "A" },
        { id: "b", icon: "mdi:server", label: "B" },
        { id: "c", icon: "mdi:database", label: "C" },
      ],
      edges: [
        { from: "a", to: "b" },
        { from: "b", to: "c" },
      ],
    });

    expect(result.edges).toHaveLength(2);
    expect(result.edges[1].id).toBe("e1");
  });
});
