import { useIsMobile } from '@antd-ui/config-provider';
import { StyleContext, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider as AntdConfigProvider } from 'antd';
import { useContext, useEffect, useLayoutEffect, useMemo } from 'react';
import type { FC, ReactNode } from 'react';
import { hoverTransformer, TOUCH_CLASS } from './hover.ts';

export type OwnProps = {
  children?: ReactNode;
};

const STYLE_ID = 'antd-ui-touch-feedback-style';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

function ensureTouchStyles(prefixCls: string): void {
  if (typeof document === 'undefined') {
    return;
  }

  const btn = `.${prefixCls}-btn`;
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }

  style.textContent = `
html.${TOUCH_CLASS} {
  -webkit-tap-highlight-color: transparent;
}

html.${TOUCH_CLASS} a:active:not([disabled]):not([aria-disabled='true']):not([class*='-disabled']) {
  opacity: 0.8;
}

html.${TOUCH_CLASS} ${btn} {
  transition: none;
}

html.${TOUCH_CLASS} ${btn}::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #000;
  opacity: 0;
  pointer-events: none;
}

html.${TOUCH_CLASS} ${btn}:not(:disabled):not(${btn}-disabled):active::after {
  opacity: 0.08;
}

html.${TOUCH_CLASS} button:not(${btn}):not([class*='antd-ui-notice-action']):not(:disabled):active,
html.${TOUCH_CLASS} label:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${TOUCH_CLASS} summary:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${TOUCH_CLASS} [role='button']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${TOUCH_CLASS} [role='tab']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${TOUCH_CLASS} [role='menuitem']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${TOUCH_CLASS} [role='option']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${TOUCH_CLASS} .${prefixCls}-tabs-tab:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-tabs-tab-disabled):active,
html.${TOUCH_CLASS} .${prefixCls}-menu-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-menu-item-disabled):active,
html.${TOUCH_CLASS} .${prefixCls}-menu-submenu-title:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${TOUCH_CLASS} .${prefixCls}-pagination-item:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${TOUCH_CLASS} .${prefixCls}-select-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-select-item-option-disabled):active,
html.${TOUCH_CLASS} .${prefixCls}-dropdown-menu-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-dropdown-menu-item-disabled):active,
html.${TOUCH_CLASS} .${prefixCls}-picker:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-picker-disabled):active {
  opacity: 0.72;
}
`;
}

let touchCount = 0;
let stopIosActiveFix: (() => void) | null = null;

function startIosActiveFix(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  const onTouchStart = () => {};
  document.addEventListener('touchstart', onTouchStart, true);
  return () => {
    document.removeEventListener('touchstart', onTouchStart, true);
  };
}

function acquireTouchMode(): void {
  if (typeof document === 'undefined') {
    return;
  }
  if (touchCount === 0) {
    document.documentElement.classList.add(TOUCH_CLASS);
    stopIosActiveFix = startIosActiveFix();
  }
  touchCount += 1;
}

function releaseTouchMode(): void {
  if (typeof document === 'undefined') {
    return;
  }
  touchCount = Math.max(0, touchCount - 1);
  if (touchCount === 0) {
    document.documentElement.classList.remove(TOUCH_CLASS);
    stopIosActiveFix?.();
    stopIosActiveFix = null;
  }
}

/**
 * antd 触屏交互。移动端去掉 hover 粘滞和点击水波纹，按下反馈接近 antd-mobile。
 * 建议包在 `@antd-ui/config-provider` 内部，以便跟随 `isMobile`。
 */
export const TouchFeedback: FC<OwnProps> = (props) => {
  const touch = useIsMobile();
  const { getPrefixCls } = useContext(AntdConfigProvider.ConfigContext);
  const styleContext = useContext(StyleContext);
  const prefixCls = getPrefixCls();
  const transformers = useMemo(() => {
    const parent = styleContext.transformers ?? [];
    return parent.includes(hoverTransformer) ? parent : [...parent, hoverTransformer];
  }, [styleContext.transformers]);

  useIsomorphicLayoutEffect(() => {
    ensureTouchStyles(prefixCls);
  }, [prefixCls]);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined' || !touch) {
      return;
    }

    acquireTouchMode();
    return () => {
      releaseTouchMode();
    };
  }, [touch]);

  return (
    <StyleProvider transformers={transformers}>
      <AntdConfigProvider wave={touch ? { disabled: true } : undefined}>
        {props.children}
      </AntdConfigProvider>
    </StyleProvider>
  );
};
