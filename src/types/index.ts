export interface Node {
  id: string;
  icon: string;
  label: string;
}

export interface Edge {
  from: string;
  to: string;
}

export interface FlowVizInput {
  nodes: Node[];
  edges: Edge[];
}

export interface ResolvedIcon {
  body: string;
  viewBox: string;
}

export interface PositionedNode {
  id: string;
  icon: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EdgePoint {
  x: number;
  y: number;
}

export interface PositionedEdge {
  id: string;
  from: string;
  to: string;
  startPoint: EdgePoint;
  endPoint: EdgePoint;
  bendPoints: EdgePoint[];
}
