import { useEffect, useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 输入区至少保留的宽度（以字号为单位），大约能放下 6 位验证码。 */
const MIN_INPUT_EM = 4;

/**
 * 完整倒计时文案会把输入区挤得过窄时返回 `true`。
 * `text` 为空表示不需要判断。
 */
export function useShortCountdown(
  buttonRef: RefObject<HTMLElement | null>,
  text: string,
): boolean {
  // 记下完整文案所需的容器宽度，容器变宽后再恢复。
  const [needed, setNeeded] = useState<{ shape: string; width: number }>();
  // 位数相同的文案宽度接近，避免每秒重新测量。
  const shape = text.replace(/\d/g, '0');
  const required = needed && needed.shape === shape ? needed.width : 0;

  useIsomorphicLayoutEffect(() => {
    const root = buttonRef.current?.closest<HTMLElement>('.antd-ui-verification-code');
    const input = root?.querySelector('input');
    if (!shape || !input || !root) {
      return;
    }
    const measure = () => {
      const width = root.clientWidth;
      if (!width) {
        return;
      }
      if (required) {
        if (width >= required) {
          setNeeded(undefined);
        }
        return;
      }
      const style = getComputedStyle(input);
      const available =
        input.clientWidth -
        (parseFloat(style.paddingLeft) || 0) -
        (parseFloat(style.paddingRight) || 0);
      const overflow = Math.max(0, root.scrollWidth - root.clientWidth);
      const missing =
        (parseFloat(style.fontSize) || 14) * MIN_INPUT_EM - available + overflow;
      if (missing > 0) {
        setNeeded({ shape, width: width + missing });
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [buttonRef, shape, required]);

  return required > 0;
}

/** 只含秒数的倒计时文案，如 `60s`。 */
export function formatShortSeconds(seconds: number, language: string): string {
  try {
    return new Intl.NumberFormat(language, {
      style: 'unit',
      unit: 'second',
      unitDisplay: 'narrow',
      numberingSystem: 'latn',
    }).format(seconds);
  } catch {
    return `${seconds}s`;
  }
}
