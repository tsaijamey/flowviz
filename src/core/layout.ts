import ELK from "elkjs";
import type { ElkGraph } from "./elk-transform.js";

const elk = new ELK();

export interface LayoutResult {
  width: number;
  height: number;
  nodes: LayoutNode[];
  edges: LayoutEdge[];
}

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutPoint {
  x: number;
  y: number;
}

export interface LayoutEdge {
  id: string;
  startPoint: LayoutPoint;
  endPoint: LayoutPoint;
  bendPoints: LayoutPoint[];
}

export async function layout(graph: ElkGraph): Promise<LayoutResult> {
  const result = await elk.layout(graph);

  const nodes: LayoutNode[] = (result.children ?? []).map((child) => ({
    id: child.id,
    x: child.x ?? 0,
    y: child.y ?? 0,
    width: child.width ?? 120,
    height: child.height ?? 80,
  }));

  const edges: LayoutEdge[] = (result.edges ?? []).map((edge) => {
    const section = edge.sections?.[0];
    return {
      id: edge.id,
      startPoint: section?.startPoint ?? { x: 0, y: 0 },
      endPoint: section?.endPoint ?? { x: 0, y: 0 },
      bendPoints: (section?.bendPoints as LayoutPoint[]) ?? [],
    };
  });

  return {
    width: result.width ?? 0,
    height: result.height ?? 0,
    nodes,
    edges,
  };
}
