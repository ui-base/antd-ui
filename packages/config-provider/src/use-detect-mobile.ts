import { useSyncExternalStore } from 'react';

function getMobileQuery(breakpoint: number): string {
  return `(max-width: ${breakpoint - 1}px)`;
}

/** 按视口宽度判断是否为移动端。SSR 与水合阶段回退为 `false`。 */
export function useDetectMobile(breakpoint: number): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(getMobileQuery(breakpoint));
      media.addEventListener('change', onStoreChange);
      return () => {
        media.removeEventListener('change', onStoreChange);
      };
    },
    () => window.matchMedia(getMobileQuery(breakpoint)).matches,
    () => false,
  );
}
