import type { FlowVizInput } from "../types/index.js";

const ICON_PATTERN = /^mdi:[a-z0-9]+(-[a-z0-9]+)*$/;

export class ValidationError extends Error {
  public readonly errors: string[];

  constructor(errors: string[]) {
    super(errors.join("\n"));
    this.name = "ValidationError";
    this.errors = errors;
  }
}

export function validate(input: unknown): asserts input is FlowVizInput {
  const structuralErrors = validateStructural(input);
  if (structuralErrors.length > 0) {
    throw new ValidationError(structuralErrors);
  }

  const semanticErrors = validateSemantic(input as FlowVizInput);
  if (semanticErrors.length > 0) {
    throw new ValidationError(semanticErrors);
  }
}

function validateStructural(input: unknown): string[] {
  const errors: string[] = [];

  if (input === null || typeof input !== "object") {
    return ["input must be an object"];
  }

  const obj = input as Record<string, unknown>;

  if (!("nodes" in obj)) {
    errors.push("nodes is required");
    return errors;
  }

  if (!Array.isArray(obj.nodes) || obj.nodes.length === 0) {
    errors.push("nodes must be a non-empty array");
    return errors;
  }

  const seenIds = new Map<string, number>();

  for (let i = 0; i < obj.nodes.length; i++) {
    const node = obj.nodes[i];
    if (node === null || typeof node !== "object") {
      errors.push(`nodes[${i}] must be an object`);
      continue;
    }

    const n = node as Record<string, unknown>;

    if (!n.id || typeof n.id !== "string") {
      errors.push(`nodes[${i}].id is required`);
    } else {
      const prevIndex = seenIds.get(n.id);
      if (prevIndex !== undefined) {
        errors.push(
          `nodes[${i}].id is duplicate: '${n.id}' already exists at nodes[${prevIndex}]`,
        );
      } else {
        seenIds.set(n.id, i);
      }
    }

    if (!n.icon || typeof n.icon !== "string") {
      errors.push(`nodes[${i}].icon is required`);
    } else if (!ICON_PATTERN.test(n.icon)) {
      errors.push(
        `nodes[${i}].icon '${n.icon}' has invalid format. Expected 'mdi:{name}'`,
      );
    }

    if (!n.label || typeof n.label !== "string") {
      errors.push(`nodes[${i}].label is required`);
    }
  }

  if ("edges" in obj && obj.edges !== undefined) {
    if (!Array.isArray(obj.edges)) {
      errors.push("edges must be an array");
    } else {
      for (let i = 0; i < obj.edges.length; i++) {
        const edge = obj.edges[i];
        if (edge === null || typeof edge !== "object") {
          errors.push(`edges[${i}] must be an object`);
          continue;
        }

        const e = edge as Record<string, unknown>;

        if (!e.from || typeof e.from !== "string") {
          errors.push(`edges[${i}].from is required`);
        }
        if (!e.to || typeof e.to !== "string") {
          errors.push(`edges[${i}].to is required`);
        }
      }
    }
  }

  return errors;
}

function validateSemantic(input: FlowVizInput): string[] {
  const errors: string[] = [];
  const nodeIds = new Set(input.nodes.map((n) => n.id));

  for (let i = 0; i < input.edges.length; i++) {
    const edge = input.edges[i];

    if (!nodeIds.has(edge.from)) {
      errors.push(
        `edges[${i}].from references '${edge.from}' which is not a valid node id`,
      );
    }

    if (!nodeIds.has(edge.to)) {
      errors.push(
        `edges[${i}].to references '${edge.to}' which is not a valid node id`,
      );
    }

    if (edge.from === edge.to) {
      errors.push(
        `edges[${i}] has self-loop: from and to are both '${edge.from}'`,
      );
    }
  }

  return errors;
}
