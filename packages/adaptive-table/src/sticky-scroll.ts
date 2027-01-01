/** 标记表头、汇总行的位移已交给浏览器按滚动进度驱动。 */
export const STICKY_SCROLL_ATTR = 'data-antd-ui-sticky-scroll';
/** 表身可横向滚动的距离。RTL 下为负数。 */
export const STICKY_SCROLL_DISTANCE = '--antd-ui-adaptive-table-scroll-distance';

function supportsScrollTimeline(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline', '--a') &&
    CSS.supports('timeline-scope', '--a')
  );
}

/** 表头和底部固定汇总行都是独立滚动容器。 */
function queryHolders(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      ':scope > .ant-table-header, :scope > div.ant-table-summary',
    ),
  );
}

/**
 * 固定列是否都贴着两侧。
 * 夹在中间的固定列要滑到边缘才开始吸附，不能按整段滚动距离反向位移。
 */
export function isEdgeFixedHeader(header: Element): boolean {
  return Array.from(header.querySelectorAll('tr')).every((row) => {
    let stage = 0;
    return Array.from(row.children).every((cell) => {
      const next = cell.classList.contains('ant-table-cell-fix-start')
        ? 0
        : cell.classList.contains('ant-table-cell-fix-end')
          ? 2
          : 1;
      const ordered = next >= stage;
      stage = next;
      return ordered;
    });
  });
}

/**
 * sticky 表格的表头、汇总行和表身是分开的滚动容器，antd 在 scroll 事件里同步。
 * 触摸滑动时表身先动，事件后到，表头和汇总行会慢一拍。
 * 这里量出滚动距离，交给样式里的滚动进度动画驱动。不支持时沿用 antd 的同步。
 */
export function bindStickyScroll(root: HTMLElement): (() => void) | undefined {
  const container = root.querySelector<HTMLElement>('.ant-table-container');
  const body = container?.querySelector<HTMLElement>(':scope > .ant-table-body');
  if (
    !container ||
    !body ||
    typeof ResizeObserver === 'undefined' ||
    !supportsScrollTimeline()
  ) {
    return undefined;
  }

  const reset = () => {
    container.removeAttribute(STICKY_SCROLL_ATTR);
    container.style.removeProperty(STICKY_SCROLL_DISTANCE);
  };

  const syncHolders = () => {
    const holders = queryHolders(container);
    for (const holder of holders) {
      holder.scrollLeft = body.scrollLeft;
    }
  };

  const update = () => {
    const holders = queryHolders(container);
    const distance = body.scrollWidth - body.clientWidth;
    if (
      holders.length === 0 ||
      distance <= 0 ||
      holders.some((holder) => !isEdgeFixedHeader(holder))
    ) {
      if (container.hasAttribute(STICKY_SCROLL_ATTR)) {
        reset();
        syncHolders();
      }
      return;
    }
    const rtl = getComputedStyle(body).direction === 'rtl';
    container.style.setProperty(
      STICKY_SCROLL_DISTANCE,
      `${rtl ? -distance : distance}px`,
    );
    container.setAttribute(STICKY_SCROLL_ATTR, '');
  };

  // 表头和汇总行不再是滚动容器，antd 读到的 scrollLeft 恒为 0，横滑改为直接滚表身。
  const onWheel = (event: WheelEvent) => {
    if (!event.deltaX || !container.hasAttribute(STICKY_SCROLL_ATTR)) {
      return;
    }
    const target = event.target as Node;
    if (!queryHolders(container).some((holder) => holder.contains(target))) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    body.scrollLeft += event.deltaX;
  };

  const observer = new ResizeObserver(update);
  observer.observe(body);
  if (body.firstElementChild) {
    observer.observe(body.firstElementChild);
  }
  // 汇总行可能后出现，节点增减时再量一次。
  const mutation = new MutationObserver(update);
  mutation.observe(container, { childList: true });
  container.addEventListener('wheel', onWheel, { capture: true, passive: false });
  update();

  return () => {
    observer.disconnect();
    mutation.disconnect();
    container.removeEventListener('wheel', onWheel, { capture: true });
    reset();
    syncHolders();
  };
}
