import type { NoticeSemanticName, NoticeStyleConfig } from '@antd-ui/config-provider';
import type { CSSProperties } from 'react';

function mergeClassName(...values: Array<string | undefined>): string | undefined {
  const className = values.filter(Boolean).join(' ');
  return className || undefined;
}

function mergeStyle(
  ...values: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = values.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}

/** 合并同一语义节点及其兼容别名上的 className。 */
export function pickSemanticClass(
  classNames: NoticeStyleConfig['classNames'],
  ...names: NoticeSemanticName[]
): string | undefined {
  return mergeClassName(...names.map((name) => classNames?.[name]));
}

/** 合并同一语义节点及其兼容别名上的 style。 */
export function pickSemanticStyle(
  styles: NoticeStyleConfig['styles'],
  ...names: NoticeSemanticName[]
): CSSProperties | undefined {
  return mergeStyle(...names.map((name) => styles?.[name]));
}

/** H5 对话框默认宽度；`styles.root` / `styles.modal` 可覆盖。 */
export function resolveMobileDialogWidth(
  styles: NoticeStyleConfig['styles'],
): string | number {
  const width = pickSemanticStyle(styles, 'root', 'modal')?.width;
  if (typeof width === 'number' || typeof width === 'string') {
    return width;
  }
  return 'min(72vw, 300px)';
}
