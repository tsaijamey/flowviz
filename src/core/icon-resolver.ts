import { getIconData, iconToSVG } from "@iconify/utils";
import type { IconifyJSON } from "@iconify/utils";
import type { ResolvedIcon } from "../types/index.js";

let mdiIconSet: IconifyJSON | null = null;

async function loadMdiSet(): Promise<IconifyJSON> {
  if (mdiIconSet) return mdiIconSet;
  const mod = await import("@iconify-json/mdi");
  mdiIconSet = mod.icons as IconifyJSON;
  return mdiIconSet;
}

export async function resolveIcon(iconId: string): Promise<ResolvedIcon> {
  const match = iconId.match(/^mdi:(.+)$/);
  if (!match) {
    throw new Error(`Icon '${iconId}' has invalid prefix. Only 'mdi:' is supported in v0.0.1`);
  }

  const name = match[1];
  const iconSet = await loadMdiSet();
  const data = getIconData(iconSet, name);

  if (!data) {
    throw new Error(`Icon '${iconId}' not found in mdi icon set`);
  }

  const result = iconToSVG(data, { height: 32 });
  const width = result.attributes.width ?? 32;
  const height = result.attributes.height ?? 32;
  const viewBox = `0 0 ${width} ${height}`;

  return {
    body: result.body,
    viewBox,
  };
}

export async function resolveAllIcons(
  iconIds: string[],
): Promise<Map<string, ResolvedIcon>> {
  const map = new Map<string, ResolvedIcon>();
  for (const id of iconIds) {
    if (!map.has(id)) {
      map.set(id, await resolveIcon(id));
    }
  }
  return map;
}
