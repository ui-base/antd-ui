import type { ReactNode } from 'react';

/** 从 `label` / `name` 取出可用于校验文案的字段名。 */
export function resolveFieldLabel(label: ReactNode, name?: unknown): string | undefined {
  const fromLabel = readNodeText(label);
  if (fromLabel) return fromLabel;
  if (typeof name === 'string' || typeof name === 'number') {
    const text = String(name).trim();
    return text || undefined;
  }
  if (Array.isArray(name) && name.length > 0) {
    return name.map(String).join('.');
  }
  return undefined;
}

function readNodeText(node: ReactNode): string | undefined {
  if (node == null || typeof node === 'boolean') return undefined;
  if (typeof node === 'string' || typeof node === 'number') {
    const text = String(node).trim();
    return text || undefined;
  }
  if (Array.isArray(node)) {
    const text = node
      .map((item) => readNodeText(item) ?? '')
      .join('')
      .trim();
    return text || undefined;
  }
  if (typeof node === 'object' && 'props' in node) {
    return readNodeText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return undefined;
}
