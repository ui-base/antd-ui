import { useEffect, useLayoutEffect } from 'react';

/** 浏览器里用 layout effect，SSR 时退回 effect，避免 React 警告。 */
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;
