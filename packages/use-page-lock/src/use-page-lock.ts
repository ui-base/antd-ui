import { useEffect } from 'react';

/** 判断容器能否沿这个方向继续滚动。 */
function canScrollAxis(node: Element, delta: number, horizontal: boolean): boolean {
  if (delta === 0) return false;
  const max = horizontal
    ? node.scrollWidth - node.clientWidth
    : node.scrollHeight - node.clientHeight;
  if (max <= 1) return false;
  const style = getComputedStyle(node);
  if (!/auto|scroll/.test(horizontal ? style.overflowX : style.overflowY)) return false;
  // RTL 下 scrollLeft 为负值。
  const offset = Math.abs(horizontal ? node.scrollLeft : node.scrollTop);
  const forward = horizontal && style.direction === 'rtl' ? delta > 0 : delta < 0;
  return forward ? offset < max - 1 : offset > 0;
}

/** 收集触点到弹层根节点之间的元素。 */
function getOverlayPath(target: Element): Element[] {
  const path: Element[] = [];
  let end = 0;
  for (
    let node: Element | null = target;
    node && node !== document.body;
    node = node.parentElement
  ) {
    path.push(node);
    if (getComputedStyle(node).position === 'fixed') end = path.length;
  }
  // 弹层挂在页面的滚动容器里时，只查到最外层的 fixed 元素，避免把背景容器当成弹层内容。
  return end > 0 ? path.slice(0, end) : path;
}

function canScroll(path: Element[], dx: number, dy: number): boolean {
  // 起手偏斜时两个方向都检查，避免一次误判锁死整次滑动。
  const checkX = Math.abs(dx) * 2 >= Math.abs(dy);
  const checkY = Math.abs(dy) * 2 >= Math.abs(dx);
  return path.some(
    (node) =>
      (checkY && canScrollAxis(node, dy, false)) ||
      (checkX && canScrollAxis(node, dx, true)),
  );
}

/** 原生滑块和拖动文字选择手柄需要保留默认手势。 */
function needsNativeDrag(target: Element): boolean {
  if (target instanceof HTMLInputElement && target.type === 'range') return true;
  if (
    (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
    target === document.activeElement &&
    (target.selectionStart ?? 0) < (target.selectionEnd ?? 0)
  ) {
    return true;
  }
  const selection = window.getSelection();
  return (
    !!selection &&
    !selection.isCollapsed &&
    selection.getRangeAt(0).intersectsNode(target)
  );
}

/**
 * 拦截会带动背景页面的单指滑动，只放行弹层内还能滚动的区域。
 * iOS 在浏览器工具栏收起后，antd 自带的 `overflow-y: hidden` 拦不住触摸滚动。
 * 这里不改 `body` 的样式：把 `body` 设为 `position: fixed` 会让 iOS 上的遮罩盖不满，
 * 也会让 Safari 重新展开已收起的工具栏。
 */
function lockPageScroll(): () => void {
  let startX = 0;
  let startY = 0;
  let path: Element[] | null = null;
  const onStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    startX = touch.clientX;
    startY = touch.clientY;
    const target = event.target as Element;
    path = needsNativeDrag(target) ? null : getOverlayPath(target);
  };
  const onMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    // 保留双指缩放和放大后的平移。
    if (!path || !touch || !event.cancelable || event.touches.length > 1) return;
    if ((window.visualViewport?.scale ?? 1) > 1) return;
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    if (dx === 0 && dy === 0) return;
    if (!canScroll(path, dx, dy)) event.preventDefault();
  };
  // 在捕获阶段监听，内部元素阻止冒泡时也能收到事件。
  document.addEventListener('touchstart', onStart, { capture: true, passive: true });
  document.addEventListener('touchmove', onMove, { capture: true, passive: false });
  return () => {
    document.removeEventListener('touchstart', onStart, true);
    document.removeEventListener('touchmove', onMove, true);
  };
}

/** `open` 为 `true` 时锁住背景页面的触摸滚动，关闭或卸载后恢复。 */
export function usePageLock(open: boolean): void {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    return lockPageScroll();
  }, [open]);
}
