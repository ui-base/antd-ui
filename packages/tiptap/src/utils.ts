import type { CSSProperties } from 'react';

/** 合并 className。 */
export function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

/** 合并 style。 */
export function mergeStyle(
  ...parts: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = parts.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}
