const VOID_ELEMENTS = new Set([
  "rect",
  "circle",
  "ellipse",
  "line",
  "polygon",
  "polyline",
  "path",
  "use",
  "image",
]);

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function el(
  tag: string,
  attrs: Record<string, string | number>,
  ...children: string[]
): string {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${escapeAttr(String(v))}"`)
    .join("");

  if (children.length === 0 && VOID_ELEMENTS.has(tag)) {
    return `<${tag}${attrStr}/>`;
  }

  return `<${tag}${attrStr}>${children.join("")}</${tag}>`;
}

export function textEl(
  tag: string,
  attrs: Record<string, string | number>,
  text: string,
): string {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${escapeAttr(String(v))}"`)
    .join("");

  return `<${tag}${attrStr}>${escapeText(text)}</${tag}>`;
}

export function raw(content: string): string {
  return content;
}

export function svg(
  attrs: Record<string, string | number>,
  ...children: string[]
): string {
  return el("svg", { xmlns: "http://www.w3.org/2000/svg", ...attrs }, ...children);
}
