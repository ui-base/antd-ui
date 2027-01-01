import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

const emptySubscribe = () => () => {};

/** 系统滚动条是否占位置。未测到时按收起处理，和服务端首屏一致。 */
let classic = false;
let host: HTMLDivElement | null = null;
let outer: HTMLDivElement | null = null;
let inner: HTMLDivElement | null = null;
let observer: ResizeObserver | null = null;

function emit() {
  listeners.forEach((listener) => {
    listener();
  });
}

/**
 * 外层带滚动条，内层铺满。内层比外层窄或矮，说明滚动条占了位置。
 */
export function readClassicScrollbar(
  outerElement: HTMLElement,
  innerElement: HTMLElement,
): boolean | null {
  if (
    outerElement.offsetWidth <= 0 ||
    outerElement.offsetHeight <= 0 ||
    innerElement.offsetWidth <= 0 ||
    innerElement.offsetHeight <= 0
  ) {
    return null;
  }
  return (
    innerElement.offsetWidth < outerElement.offsetWidth ||
    innerElement.offsetHeight < outerElement.offsetHeight
  );
}

function ensureProbe(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  if (outer?.isConnected && inner?.isConnected) {
    return true;
  }
  host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.setAttribute('data-antd-ui-scrollbar-probe-host', '');
  host.style.position = 'fixed';
  host.style.left = '-9999px';
  host.style.top = '0';
  host.style.width = '100px';
  host.style.height = '100px';
  host.style.overflow = 'hidden';
  host.style.pointerEvents = 'none';
  host.style.opacity = '0';
  outer = document.createElement('div');
  outer.setAttribute('data-antd-ui-scrollbar-probe', '');
  outer.style.width = '100px';
  outer.style.height = '100px';
  outer.style.overflow = 'scroll';
  inner = document.createElement('div');
  inner.setAttribute('data-antd-ui-scrollbar-probe-inner', '');
  inner.style.width = '100%';
  inner.style.height = '100%';
  outer.appendChild(inner);
  host.appendChild(outer);
  document.body.appendChild(host);
  return true;
}

function measure() {
  if (!ensureProbe() || !outer || !inner) {
    return;
  }
  const next = readClassicScrollbar(outer, inner);
  if (next == null || classic === next) {
    return;
  }
  classic = next;
  emit();
}

function stopWatching() {
  observer?.disconnect();
  observer = null;
  host?.remove();
  host = null;
  outer = null;
  inner = null;
}

function startWatching() {
  if (typeof window === 'undefined') {
    return;
  }
  measure();
  if (!inner || observer || typeof ResizeObserver === 'undefined') {
    return;
  }
  observer = new ResizeObserver(() => {
    measure();
  });
  observer.observe(inner);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  startWatching();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopWatching();
    }
  };
}

function getSnapshot(): boolean {
  return classic;
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * `showScrollbar` 为 `'system'` 时探测系统滚动条。
 * 占位置则一直显示；盖在内容上则移入或滚动时再出现。
 * 手机和平板不探测。
 */
export function useClassicScrollbarShow(enabled: boolean): boolean {
  return useSyncExternalStore(
    enabled ? subscribe : emptySubscribe,
    getSnapshot,
    getServerSnapshot,
  );
}

/** 测试里改完内层尺寸后重新测量。 */
export function refreshClassicScrollbarForTests() {
  if (listeners.size === 0) {
    classic = false;
    host?.remove();
    host = null;
    outer = null;
    inner = null;
    return;
  }
  measure();
}
