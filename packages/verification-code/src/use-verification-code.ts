import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { readDeadline, subscribeDeadline, writeDeadline } from './storage';
import type { VerificationCodeOptions, VerificationCodeState } from './types';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;
const DEFAULT_COUNTDOWN = 60;

function isSeconds(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function toRemaining(deadline: number): number {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

/**
 * 管理验证码的发送与倒计时。
 * 剩余时间按截止时间计算，页面切到后台再回来仍然准确。
 */
export function useVerificationCode(
  options: VerificationCodeOptions,
): VerificationCodeState {
  const optionsRef = useRef(options);
  useIsomorphicLayoutEffect(() => {
    optionsRef.current = options;
  });

  const { persistKey } = options;
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [sendingKeys, setSendingKeys] = useState<ReadonlySet<string>>(new Set());
  const [sent, setSent] = useState(false);
  const deadlineRef = useRef(0);
  const mountedRef = useRef(false);
  // 以下状态都按 persistKey 区分。进行中的请求用独立标记，reset 后旧结果失效。
  const busyRef = useRef(new Map<string, symbol>());
  const handledRef = useRef(new Set<string>());
  const slot = persistKey ?? '';
  const sending = sendingKeys.has(slot);

  const apply = useCallback((next: number) => {
    deadlineRef.current = next;
    setDeadline(next);
    setRemaining(next ? toRemaining(next) : 0);
  }, []);

  const markSending = useCallback((target: string, active: boolean) => {
    if (!mountedRef.current) {
      return;
    }
    setSendingKeys((prev) => {
      if (prev.has(target) === active) {
        return prev;
      }
      const next = new Set(prev);
      if (active) {
        next.add(target);
      } else {
        next.delete(target);
      }
      return next;
    });
  }, []);

  const begin = useCallback(
    (key: string | undefined, seconds: number) => {
      const next = seconds > 0 ? Date.now() + seconds * 1000 : 0;
      handledRef.current.add(key ?? '');
      if (key) {
        writeDeadline(key, next);
      }
      if (mountedRef.current && optionsRef.current.persistKey === key) {
        apply(next);
        setSent(true);
      }
    },
    [apply],
  );

  const resolveSeconds = (seconds: unknown) => {
    if (isSeconds(seconds)) {
      return seconds;
    }
    const fallback = optionsRef.current.countdown;
    return isSeconds(fallback) ? fallback : DEFAULT_COUNTDOWN;
  };

  const send = useCallback(async () => {
    const current = optionsRef.current;
    const key = current.persistKey;
    const target = key ?? '';
    const active = key ? readDeadline(key) : deadlineRef.current;
    if (current.sendDisabled || busyRef.current.has(target) || active > Date.now()) {
      return false;
    }
    const request = Symbol();
    busyRef.current.set(target, request);
    const stale = () => busyRef.current.get(target) !== request;
    try {
      if (current.beforeSend) {
        try {
          if ((await current.beforeSend()) === false) {
            return false;
          }
        } catch {
          return false;
        }
      }
      if (stale()) {
        return false;
      }
      markSending(target, true);
      let result: unknown;
      try {
        result = await current.onSend();
      } catch (error) {
        const { onError } = optionsRef.current;
        if (onError) {
          onError(error);
        } else {
          console.error('[useVerificationCode] 发送验证码失败', error);
        }
        return false;
      }
      if (result === false || stale()) {
        return false;
      }
      const seconds = resolveSeconds(result);
      begin(key, seconds);
      // 发送途中换了 key，结果只记在原来的 key 上。
      if (optionsRef.current.persistKey !== key) {
        return false;
      }
      optionsRef.current.onSent?.(seconds);
      return true;
    } finally {
      if (!stale()) {
        busyRef.current.delete(target);
        markSending(target, false);
      }
    }
  }, [begin, markSending]);

  const start = useCallback(
    (seconds?: number) => {
      begin(optionsRef.current.persistKey, resolveSeconds(seconds));
    },
    [begin],
  );

  const reset = useCallback(() => {
    const key = optionsRef.current.persistKey;
    busyRef.current.delete(key ?? '');
    if (key) {
      writeDeadline(key, 0);
    }
    apply(0);
    markSending(key ?? '', false);
    setSent(false);
  }, [apply, markSending]);

  useIsomorphicLayoutEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 在水合之后读取存储，避免与 SSR 输出不一致。
  const keyRef = useRef(persistKey);
  useIsomorphicLayoutEffect(() => {
    const changed = keyRef.current !== persistKey;
    keyRef.current = persistKey;
    if (changed) {
      apply(0);
      setSent(false);
    }
    if (!persistKey) {
      return;
    }
    const sync = () => {
      const next = readDeadline(persistKey);
      if (next) {
        handledRef.current.add(persistKey);
        setSent(true);
      }
      apply(next);
    };
    sync();
    return subscribeDeadline(persistKey, sync);
  }, [persistKey, apply]);

  useEffect(() => {
    if (!deadline) {
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    const tick = () => {
      clearTimeout(timer);
      if (done) {
        return;
      }
      const left = deadline - Date.now();
      if (left <= 0) {
        done = true;
        apply(0);
        if (persistKey) {
          readDeadline(persistKey);
        }
        optionsRef.current.onCountdownEnd?.();
        return;
      }
      setRemaining(Math.ceil(left / 1000));
      // 对齐到下一个整秒边界。
      timer = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    window.addEventListener('focus', tick);
    return () => {
      done = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
      window.removeEventListener('focus', tick);
    };
  }, [deadline, persistKey, apply]);

  const { autoSend, sendDisabled } = options;
  useEffect(() => {
    // 每个 key 只自动发送一次；已经发送过或恢复了倒计时的 key 跳过。
    if (!autoSend || sendDisabled || handledRef.current.has(slot)) {
      return;
    }
    handledRef.current.add(slot);
    void send();
  }, [autoSend, sendDisabled, send, slot]);

  return useMemo(
    () => ({
      sending,
      remaining,
      sent,
      canSend: !sendDisabled && !sending && remaining === 0,
      send,
      start,
      reset,
    }),
    [sending, remaining, sent, sendDisabled, send, start, reset],
  );
}
