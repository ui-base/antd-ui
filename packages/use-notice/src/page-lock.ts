type PageLockSnapshot = {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyWidth: string;
  scrollY: number;
};

type PageLockState = {
  count: number;
  snapshot: PageLockSnapshot | null;
};

const PAGE_LOCK_STATE_KEY = '__antdUiPageLockState';

function readPageLockState(): PageLockState {
  const root = document as Document & {
    [PAGE_LOCK_STATE_KEY]?: PageLockState;
  };
  if (!root[PAGE_LOCK_STATE_KEY]) {
    root[PAGE_LOCK_STATE_KEY] = { count: 0, snapshot: null };
  }
  return root[PAGE_LOCK_STATE_KEY];
}

function applyPageLock(state: PageLockState): void {
  const html = document.documentElement;
  const body = document.body;
  state.snapshot = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyWidth: body.style.width,
    scrollY: window.scrollY,
  };
  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  body.style.position = 'fixed';
  body.style.top = `-${state.snapshot.scrollY}px`;
  body.style.width = '100%';
}

function restorePageLock(state: PageLockState): void {
  if (!state.snapshot) {
    return;
  }
  const html = document.documentElement;
  const body = document.body;
  html.style.overflow = state.snapshot.htmlOverflow;
  body.style.overflow = state.snapshot.bodyOverflow;
  body.style.position = state.snapshot.bodyPosition;
  body.style.top = state.snapshot.bodyTop;
  body.style.width = state.snapshot.bodyWidth;
  window.scrollTo(0, state.snapshot.scrollY);
  state.snapshot = null;
}

/** 弹层打开时锁住页面滚动。多层叠加时等最后一层关闭再解锁。 */
export function acquirePageLock(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const state = readPageLockState();
  if (state.count === 0) {
    applyPageLock(state);
  }
  state.count += 1;
}

/** 弹层关闭后恢复页面滚动。 */
export function releasePageLock(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const state = readPageLockState();
  state.count = Math.max(0, state.count - 1);
  if (state.count === 0) {
    restorePageLock(state);
  }
}

/** 打开时加锁，返回只执行一次的解锁函数，供 `afterClose` 使用。 */
export function lockPageScroll(): () => void {
  acquirePageLock();
  let released = false;
  return () => {
    if (released) {
      return;
    }
    released = true;
    releasePageLock();
  };
}

/** 测试结束后清掉残留锁，避免用例互相影响。 */
export function resetPageLock(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const state = readPageLockState();
  state.count = 0;
  restorePageLock(state);
}
