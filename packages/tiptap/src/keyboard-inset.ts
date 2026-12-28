import { useEffect, useRef } from 'react';

/**
 * 把虚拟键盘占用高度写到 CSS 变量，避免 React 重渲染造成工具栏闪烁。
 * 优先 VirtualKeyboard API，否则回退 visualViewport。
 */
export function useKeyboardInset(
  enabled: boolean,
  target: { current: HTMLElement | null },
): void {
  const lastHeightRef = useRef(0);

  useEffect(() => {
    const node = target.current;
    if (!enabled || !node || typeof window === 'undefined') {
      return;
    }

    const write = (height: number) => {
      const next = Math.max(0, Math.round(height));
      lastHeightRef.current = next > 50 ? next : lastHeightRef.current;
      node.style.setProperty('--antd-ui-tiptap-keyboard-inset', `${next}px`);
    };

    const readVisualViewport = () => {
      const viewport = window.visualViewport;
      if (!viewport) {
        write(0);
        return;
      }
      if (viewport.scale > 1) {
        write(0);
        return;
      }
      write(window.innerHeight - viewport.height - viewport.offsetTop);
    };

    const virtualKeyboard = (
      navigator as Navigator & {
        virtualKeyboard?: {
          overlaysContent: boolean;
          boundingRect: DOMRect;
          addEventListener: (type: 'geometrychange', listener: () => void) => void;
          removeEventListener: (type: 'geometrychange', listener: () => void) => void;
        };
      }
    ).virtualKeyboard;

    if (virtualKeyboard) {
      const previousOverlaysContent = virtualKeyboard.overlaysContent;
      virtualKeyboard.overlaysContent = true;
      const onGeometry = () => {
        write(virtualKeyboard.boundingRect.height);
      };
      onGeometry();
      virtualKeyboard.addEventListener('geometrychange', onGeometry);
      return () => {
        virtualKeyboard.removeEventListener('geometrychange', onGeometry);
        virtualKeyboard.overlaysContent = previousOverlaysContent;
        node.style.setProperty('--antd-ui-tiptap-keyboard-inset', '0px');
      };
    }

    const viewport = window.visualViewport;
    const onFocusIn = (event: FocusEvent) => {
      const focused = event.target;
      if (!(focused instanceof HTMLElement) || !focused.isContentEditable) {
        return;
      }
      if (lastHeightRef.current > 0) {
        write(lastHeightRef.current);
      }
    };
    const onFocusOut = () => {
      write(0);
    };

    readVisualViewport();
    viewport?.addEventListener('resize', readVisualViewport);
    viewport?.addEventListener('scroll', readVisualViewport);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);

    return () => {
      viewport?.removeEventListener('resize', readVisualViewport);
      viewport?.removeEventListener('scroll', readVisualViewport);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      node.style.setProperty('--antd-ui-tiptap-keyboard-inset', '0px');
    };
  }, [enabled, target]);
}
