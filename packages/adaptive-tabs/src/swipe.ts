import { useEffect, useRef } from 'react';

const SWIPE_DISTANCE = 48;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
  );
}

function findScrollableX(
  start: EventTarget | null,
  root: HTMLElement,
): HTMLElement | null {
  let node = start instanceof HTMLElement ? start : null;
  while (node && node !== root) {
    const overflowX = window.getComputedStyle(node).overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth + 1
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function canScrollFurther(node: HTMLElement, dx: number): boolean {
  if (dx < 0) {
    return node.scrollLeft + node.clientWidth < node.scrollWidth - 1;
  }
  return node.scrollLeft > 1;
}

function findSwipeRoot(root: HTMLElement): HTMLElement {
  return (
    root.querySelector<HTMLElement>(':scope > .ant-tabs-body-holder') ??
    root.querySelector<HTMLElement>(':scope > .ant-tabs-content-holder') ??
    root
  );
}

function isInsideNestedTabs(target: EventTarget | null, root: HTMLElement): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  const nested = target.closest('.antd-ui-adaptive-tabs');
  return nested !== null && nested !== root;
}

type SwipeSession = {
  pointerId: number;
  startX: number;
  startY: number;
  scrollable: HTMLElement | null;
};

/**
 * H5 在内容区左右滑动切换标签。
 * 纵向滚动、输入控件和内部横向滚动优先，避免误切。
 */
export function useTabSwipe(
  enabled: boolean,
  root: HTMLElement | null,
  onSwipe: (direction: -1 | 1) => void,
): void {
  const onSwipeRef = useRef(onSwipe);
  onSwipeRef.current = onSwipe;

  useEffect(() => {
    if (!enabled || !root || typeof window === 'undefined') {
      return;
    }

    const tabsRoot = root;
    const swipeRoot = findSwipeRoot(tabsRoot);
    let session: SwipeSession | null = null;

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
      }
      if (isEditableTarget(event.target) || isInsideNestedTabs(event.target, tabsRoot)) {
        return;
      }
      session = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        scrollable: findScrollableX(event.target, swipeRoot),
      };
    }

    function onPointerUp(event: PointerEvent) {
      if (!session || event.pointerId !== session.pointerId) {
        return;
      }
      const dx = event.clientX - session.startX;
      const dy = event.clientY - session.startY;
      const scrollable = session.scrollable;
      session = null;

      if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) {
        return;
      }
      if (scrollable && canScrollFurther(scrollable, dx)) {
        return;
      }
      onSwipeRef.current(dx < 0 ? 1 : -1);
    }

    function onPointerCancel(event: PointerEvent) {
      if (session && event.pointerId === session.pointerId) {
        session = null;
      }
    }

    swipeRoot.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    return () => {
      swipeRoot.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [enabled, root]);
}
