const PREFIX = 'antd-ui-verification-code:';

// localStorage 不可用时退回内存，保证同一页面内仍能共享。
const memory = new Map<string, number>();
const listeners = new Map<string, Set<() => void>>();

/** 读取尚未到期的截止时间，没有时返回 `0`。 */
export function readDeadline(key: string): number {
  let deadline = memory.get(key) ?? 0;
  if (!deadline && typeof window !== 'undefined') {
    try {
      deadline = Number(window.localStorage.getItem(PREFIX + key)) || 0;
    } catch {
      deadline = 0;
    }
  }
  if (deadline > Date.now()) {
    return deadline;
  }
  if (deadline) {
    remove(key);
  }
  return 0;
}

function remove(key: string) {
  memory.delete(key);
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // 存储不可用时忽略。
  }
}

/** 写入截止时间并通知同一页面内的其他实例。传 `0` 表示清除。 */
export function writeDeadline(key: string, deadline: number): void {
  if (typeof window === 'undefined') {
    return;
  }
  remove(key);
  if (deadline > 0) {
    try {
      window.localStorage.setItem(PREFIX + key, String(deadline));
    } catch {
      memory.set(key, deadline);
    }
  }
  listeners.get(key)?.forEach((listener) => listener());
}

/** 订阅同一 key 的变化，包括其他标签页。 */
export function subscribeDeadline(key: string, listener: () => void): () => void {
  const group = listeners.get(key) ?? new Set();
  group.add(listener);
  listeners.set(key, group);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PREFIX + key) {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    group.delete(listener);
    if (group.size === 0) {
      listeners.delete(key);
    }
    window.removeEventListener('storage', onStorage);
  };
}
