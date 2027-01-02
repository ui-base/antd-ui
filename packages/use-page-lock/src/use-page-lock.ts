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

/** 收集触点到弹层根节点之间的元素。触点不在 fixed 弹层里时返回空，表示这是背景页。 */
function getOverlayPath(target: Element): Element[] | null {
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
  return end > 0 ? path.slice(0, end) : null;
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

/** 路径上是否有可滚动容器。有的话滑动应尽量交给浏览器，系统滚动条才会出现。 */
function hasScrollable(path: Element[]): boolean {
  return path.some((node) => {
    const style = getComputedStyle(node);
    const scrollY =
      /auto|scroll/.test(style.overflowY) && node.scrollHeight - node.clientHeight > 1;
    const scrollX =
      /auto|scroll/.test(style.overflowX) && node.scrollWidth - node.clientWidth > 1;
    return scrollX || scrollY;
  });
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

/** 起手位移小于这个值时先不拦截，避免方向还没稳定就锁死整次滑动。 */
const MOVE_SLOP = 10;

let lockCount = 0;
let lockedX = 0;
let lockedY = 0;
let pinning = false;
let pinFrame = 0;
let seenX = 0;
let seenY = 0;
let stableFrames = 0;

function readScroll(): { x: number; y: number } {
  return {
    x: Math.round(window.scrollX),
    y: Math.round(window.scrollY),
  };
}

/**
 * iOS 边缘滑动经常不派发触摸事件，页面仍会被带走。
 * 这里只把滚动位置钉回去，不改 overflow，避免抽屉高度被算错。
 * 滑动过程中立刻 `scrollTo` 时，Safari 可能把页面画成白屏，所以等位置停稳再钉。
 */
function pinScroll(): void {
  if (pinning || lockCount === 0) return;
  const { x, y } = readScroll();
  if (x === lockedX && y === lockedY) return;
  pinning = true;
  window.scrollTo(lockedX, lockedY);
  pinning = false;
}

function watchScrollPin(): void {
  const { x, y } = readScroll();
  if (x === lockedX && y === lockedY) {
    stableFrames = 0;
  } else if (x === seenX && y === seenY) {
    stableFrames += 1;
    if (stableFrames >= 2) pinScroll();
  } else {
    stableFrames = 0;
  }
  seenX = x;
  seenY = y;
  pinFrame = window.requestAnimationFrame(watchScrollPin);
}

function acquireScrollPin(): void {
  if (lockCount === 0) {
    const pos = readScroll();
    lockedX = pos.x;
    lockedY = pos.y;
    seenX = pos.x;
    seenY = pos.y;
    stableFrames = 0;
    pinFrame = window.requestAnimationFrame(watchScrollPin);
  }
  lockCount += 1;
}

function releaseScrollPin(): void {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  window.cancelAnimationFrame(pinFrame);
  pinFrame = 0;
  stableFrames = 0;
}

/**
 * 拦截会带动背景页面的单指滑动，只放行弹层内还能滚动的区域。
 * iOS 在浏览器工具栏收起后，antd 自带的 `overflow-y: hidden` 拦不住触摸滚动。
 * 这里不改 `body` 的样式：把页面变成不能滚，会让滚动位置回到顶部，
 * iOS 上遮罩会盖不满，Safari 也会重新展开已收起的工具栏。
 */
function lockPageScroll(): () => void {
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let path: Element[] | null = null;
  let scrollable = false;
  let decided = false;
  let blocked = false;
  const onStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    startX = touch.clientX;
    startY = touch.clientY;
    lastX = startX;
    lastY = startY;
    decided = false;
    blocked = false;
    const target = event.target;
    const element =
      target instanceof Element
        ? target
        : target instanceof Node
          ? target.parentElement
          : null;
    if (!element || needsNativeDrag(element)) {
      path = null;
      scrollable = false;
      return;
    }
    path = getOverlayPath(element);
    // 触点落在背景页上时一律拦住，避免边缘滑动把页面带走。
    if (!path) {
      path = [];
      scrollable = false;
      return;
    }
    scrollable = hasScrollable(path);
  };
  const onMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    // 保留双指缩放和放大后的平移。
    if (!path || !touch || event.touches.length > 1) return;
    if ((window.visualViewport?.scale ?? 1) > 1) return;
    const stepX = touch.clientX - lastX;
    const stepY = touch.clientY - lastY;
    lastX = touch.clientX;
    lastY = touch.clientY;
    if (!event.cancelable) return;
    // 遮罩、标题、背景页这类不能滚的地方直接拦住，避免带动背景。
    if (!scrollable) {
      event.preventDefault();
      return;
    }
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    // 用当前这一步的方向判断，来回甩时才能发现已经顶到头。
    const moveX = stepX === 0 && stepY === 0 ? dx : stepX;
    const moveY = stepX === 0 && stepY === 0 ? dy : stepY;
    if (!decided) {
      // 已经顶到头时立刻拦住，避免首帧滑动漏到页面上。
      if (!canScroll(path, moveX, moveY) && (moveX !== 0 || moveY !== 0)) {
        event.preventDefault();
        // 还在抖动范围内时先不锁死整次手势，后面改方向仍可交给弹层内部滚动。
        if (Math.abs(dx) >= MOVE_SLOP || Math.abs(dy) >= MOVE_SLOP) {
          decided = true;
          blocked = true;
        }
        return;
      }
      // 真机起手常有几像素抖动。这里先放行，等方向明确再决定是否拦截。
      if (Math.abs(dx) < MOVE_SLOP && Math.abs(dy) < MOVE_SLOP) return;
      decided = true;
      blocked = !canScroll(path, moveX, moveY);
    } else if (!blocked && !canScroll(path, moveX, moveY)) {
      // 内部滚动过程中顶到头或反向顶到头，继续滑会带动背景。
      blocked = true;
    }
    if (blocked) event.preventDefault();
  };
  // iOS 边缘滑动有时到不了 document，要挂在 window 上。
  window.addEventListener('touchstart', onStart, { capture: true, passive: true });
  window.addEventListener('touchmove', onMove, { capture: true, passive: false });
  acquireScrollPin();
  return () => {
    window.removeEventListener('touchstart', onStart, true);
    window.removeEventListener('touchmove', onMove, true);
    releaseScrollPin();
  };
}

/** `open` 为 `true` 时锁住背景页面的触摸滚动，关闭或卸载后恢复。 */
export function usePageLock(open: boolean): void {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    return lockPageScroll();
  }, [open]);
}
