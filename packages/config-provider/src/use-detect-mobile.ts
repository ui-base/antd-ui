import { useLayoutEffect, useState } from 'react';

/** 按视口宽度判断是否为移动端。 */
export function useDetectMobile(breakpoint: number): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useLayoutEffect(() => {
    const media = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => {
      setIsMobile(media.matches);
    };
    update();
    media.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
    };
  }, [breakpoint]);

  return isMobile;
}
