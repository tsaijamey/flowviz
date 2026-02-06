import { validate } from "./core/validate.js";
import { resolveAllIcons } from "./core/icon-resolver.js";
import { toElkGraph } from "./core/elk-transform.js";
import { layout } from "./core/layout.js";
import { renderSvg } from "./core/renderer.js";
import type { FlowVizInput } from "./types/index.js";

export type { FlowVizInput, Node, Edge } from "./types/index.js";
export { ValidationError } from "./core/validate.js";

export async function render(input: FlowVizInput): Promise<string> {
  validate(input);
  const iconIds = input.nodes.map((n) => n.icon);
  const icons = await resolveAllIcons(iconIds);
  const elkGraph = toElkGraph(input);
  const positioned = await layout(elkGraph);
  return renderSvg(positioned, icons, input);
}
