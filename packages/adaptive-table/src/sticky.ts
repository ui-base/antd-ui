import type { TableProps } from 'antd';

function isScrollableOverflow(value: string): boolean {
  return value === 'auto' || value === 'scroll' || value === 'overlay';
}

/** 从当前节点向上找最近一层能纵向滚动的容器。找不到时回到窗口。 */
export function findScrollParent(start: HTMLElement | null): HTMLElement | Window | null {
  if (typeof window === 'undefined') {
    return null;
  }

  let node = start?.parentElement ?? null;
  while (node && node !== document.documentElement) {
    const style = getComputedStyle(node);
    if (isScrollableOverflow(style.overflowY) || isScrollableOverflow(style.overflow)) {
      return node;
    }
    node = node.parentElement;
  }

  return window;
}

/** 调用方没传 getContainer 时，把 sticky 绑到最近的滚动容器。 */
export function mergeSticky(
  sticky: TableProps['sticky'],
  container: HTMLElement | Window | null,
): TableProps['sticky'] {
  if (!sticky || !container) {
    return sticky;
  }
  if (sticky === true) {
    return { getContainer: () => container };
  }
  if (sticky.getContainer) {
    return sticky;
  }
  return {
    ...sticky,
    getContainer: () => container,
  };
}
