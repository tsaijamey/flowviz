import type { FlowVizInput } from "../types/index.js";

const NODE_WIDTH = 120;
const NODE_HEIGHT = 80;

export interface ElkGraph {
  id: string;
  layoutOptions: Record<string, string>;
  children: ElkNode[];
  edges: ElkEdge[];
}

export interface ElkNode {
  id: string;
  width: number;
  height: number;
}

export interface ElkEdge {
  id: string;
  sources: string[];
  targets: string[];
}

export function toElkGraph(input: FlowVizInput): ElkGraph {
  return {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.spacing.nodeNode": "40",
      "elk.layered.spacing.nodeNodeBetweenLayers": "60",
      "elk.padding": "[top=0,left=0,bottom=0,right=0]",
      "elk.edgeRouting": "ORTHOGONAL",
    },
    children: input.nodes.map((node) => ({
      id: node.id,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    })),
    edges: input.edges.map((edge, i) => ({
      id: `e${i}`,
      sources: [edge.from],
      targets: [edge.to],
    })),
  };
}
