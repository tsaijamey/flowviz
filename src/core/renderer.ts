import { el, textEl, raw, svg } from "./svg-builder.js";
import type { LayoutResult } from "./layout.js";
import type { ResolvedIcon } from "../types/index.js";
import type { FlowVizInput } from "../types/index.js";

const CANVAS_PADDING = 40;

const NODE_FILL = "#1e293b";
const NODE_STROKE = "#334155";
const NODE_STROKE_WIDTH = 1;
const NODE_RX = 12;

const ICON_SIZE = 32;
const ICON_X = 44; // (120 - 32) / 2
const ICON_Y = 14;
const ICON_COLOR = "#e2e8f0";

const LABEL_X = 60;
const LABEL_Y = 64;
const LABEL_FONT_FAMILY = "Arial, Helvetica, sans-serif";
const LABEL_FONT_SIZE = 13;
const LABEL_FILL = "#e2e8f0";

const EDGE_STROKE = "#64748b";
const EDGE_STROKE_WIDTH = 2.5;

function renderArrowheadDef(): string {
  return el(
    "defs",
    {},
    el(
      "marker",
      {
        id: "flowviz-arrowhead",
        markerWidth: 10,
        markerHeight: 7,
        refX: 10,
        refY: 3.5,
        orient: "auto-start-reverse",
      },
      el("polygon", { points: "0 0, 10 3.5, 0 7", fill: EDGE_STROKE }),
    ),
  );
}

function renderNode(
  node: { id: string; x: number; y: number; width: number; height: number },
  label: string,
  icon: ResolvedIcon,
): string {
  return el(
    "g",
    { transform: `translate(${node.x}, ${node.y})` },
    el("rect", {
      width: node.width,
      height: node.height,
      rx: NODE_RX,
      fill: NODE_FILL,
      stroke: NODE_STROKE,
      "stroke-width": NODE_STROKE_WIDTH,
    }),
    el(
      "svg",
      {
        x: ICON_X,
        y: ICON_Y,
        width: ICON_SIZE,
        height: ICON_SIZE,
        viewBox: icon.viewBox,
        color: ICON_COLOR,
      },
      raw(icon.body),
    ),
    textEl(
      "text",
      {
        x: LABEL_X,
        y: LABEL_Y,
        "text-anchor": "middle",
        "font-family": LABEL_FONT_FAMILY,
        "font-size": LABEL_FONT_SIZE,
        fill: LABEL_FILL,
      },
      label,
    ),
  );
}

function renderEdge(edge: {
  startPoint: { x: number; y: number };
  endPoint: { x: number; y: number };
  bendPoints: { x: number; y: number }[];
}): string {
  let d = `M ${edge.startPoint.x} ${edge.startPoint.y}`;
  for (const bp of edge.bendPoints) {
    d += ` L ${bp.x} ${bp.y}`;
  }
  d += ` L ${edge.endPoint.x} ${edge.endPoint.y}`;

  return el("path", {
    d,
    stroke: EDGE_STROKE,
    "stroke-width": EDGE_STROKE_WIDTH,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    fill: "none",
    "marker-end": "url(#flowviz-arrowhead)",
  });
}

export function renderSvg(
  layoutResult: LayoutResult,
  icons: Map<string, ResolvedIcon>,
  input: FlowVizInput,
): string {
  const totalWidth = layoutResult.width + CANVAS_PADDING * 2;
  const totalHeight = layoutResult.height + CANVAS_PADDING * 2;

  const nodeMap = new Map(input.nodes.map((n) => [n.id, n]));

  const edgeElements = layoutResult.edges
    .map((edge) => renderEdge(edge))
    .join("");

  const nodeElements = layoutResult.nodes
    .map((ln) => {
      const inputNode = nodeMap.get(ln.id)!;
      const icon = icons.get(inputNode.icon)!;
      return renderNode(ln, inputNode.label, icon);
    })
    .join("");

  return svg(
    {
      viewBox: `0 0 ${totalWidth} ${totalHeight}`,
      width: totalWidth,
      height: totalHeight,
    },
    renderArrowheadDef(),
    el(
      "g",
      { transform: `translate(${CANVAS_PADDING}, ${CANVAS_PADDING})` },
      el("g", { class: "flowviz-edges" }, edgeElements),
      el("g", { class: "flowviz-nodes" }, nodeElements),
    ),
  );
}
