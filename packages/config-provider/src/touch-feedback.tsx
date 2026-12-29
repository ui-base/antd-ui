import { StyleContext, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider as AntdConfigProvider, type ConfigProviderProps } from 'antd';
import { useContext, useMemo, useRef } from 'react';
import type { FC } from 'react';
import { mergeHostTheme, resolveHostFontSize } from './merge-theme';
import { acquireRootFontSize, releaseRootFontSize } from './root-font-size';
import { hoverTransformer, MOBILE_CLASS } from './touch-hover';
import { acquireHoverStyleWatch, releaseHoverStyleWatch } from './touch-hover-watch';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

type OwnProps = ConfigProviderProps & {
  isMobile: boolean;
};

const STYLE_ID = 'antd-ui-touch-feedback-style';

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
/* 去掉浏览器和 antd 的焦点 outline。antd 的 :focus-visible 特异性更高，这里用 !important。 */
:focus,
:focus-visible {
  outline: none !important;
}

/* 点击高亮要写到每个节点上。只写在 html 上时，部分 WebKit 不会稳定继承。
   先写 rgba 再写 transparent：旧 iOS 认全透明色，新 iOS 会忽略 rgba，只认 transparent。 */
html.${MOBILE_CLASS},
html.${MOBILE_CLASS} * {
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
  -webkit-tap-highlight-color: transparent;
}

html.${MOBILE_CLASS} a:active:not([disabled]):not([aria-disabled='true']):not([class*='-disabled']) {
  opacity: 0.8;
}

html.${MOBILE_CLASS} ${btn} {
  transition: none;
}

html.${MOBILE_CLASS} ${btn}::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #000;
  opacity: 0;
  pointer-events: none;
}

html.${MOBILE_CLASS} ${btn}:not(:disabled):not(${btn}-disabled):active::after {
  opacity: 0.08;
}

html.${MOBILE_CLASS} button:not(${btn}):not([class*='antd-ui-notice-action']):not(:disabled):not([aria-selected='true']):active,
html.${MOBILE_CLASS} label:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${MOBILE_CLASS} summary:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${MOBILE_CLASS} [role='button']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${MOBILE_CLASS} [role='tab']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${MOBILE_CLASS} [role='menuitem']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):active,
html.${MOBILE_CLASS} [role='option']:not(${btn}):not([class*='antd-ui-notice-action']):not([aria-disabled='true']):not([aria-selected='true']):active,
html.${MOBILE_CLASS} .${prefixCls}-tabs-tab:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-tabs-tab-disabled):active,
html.${MOBILE_CLASS} .${prefixCls}-menu-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-menu-item-disabled):active,
html.${MOBILE_CLASS} .${prefixCls}-menu-submenu-title:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${MOBILE_CLASS} .${prefixCls}-pagination-item:not(${btn}):not([class*='antd-ui-notice-action']):active,
html.${MOBILE_CLASS} .${prefixCls}-select-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-select-item-option-disabled):active,
html.${MOBILE_CLASS} .${prefixCls}-dropdown-menu-item:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-dropdown-menu-item-disabled):active,
html.${MOBILE_CLASS} .${prefixCls}-picker:not(${btn}):not([class*='antd-ui-notice-action']):not(.${prefixCls}-picker-disabled):active {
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
    document.documentElement.classList.add(MOBILE_CLASS);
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
    document.documentElement.classList.remove(MOBILE_CLASS);
    stopIosActiveFix?.();
    stopIosActiveFix = null;
  }
}

/**
 * 全局 antd 外观与触屏交互。
 * 透传 antd `ConfigProvider` 参数；未配置动画时长时写入加快后的默认值。
 * H5 再放大默认字号和控件，并去掉 hover 粘滞和点击水波纹。
 */
export const MobileAntdHost: FC<OwnProps> = (props) => {
  const antdConfig = useContext(AntdConfigProvider.ConfigContext);
  const { getPrefixCls } = antdConfig;
  const styleContext = useContext(StyleContext);
  const prefixCls = getPrefixCls();
  const hostTheme = useMemo(
    () =>
      mergeHostTheme({
        isMobile: props.isMobile,
        theme: props.theme,
        parentTheme: antdConfig.theme,
      }),
    [props.isMobile, props.theme, antdConfig.theme],
  );
  const hostFontSize = resolveHostFontSize({
    isMobile: props.isMobile,
    theme: props.theme,
    parentTheme: antdConfig.theme,
  });
  const rootFontSizeId = useRef(Symbol('antd-ui-root-font-size'));
  const transformers = useMemo(() => {
    const parent = styleContext.transformers ?? [];
    return parent.includes(hoverTransformer) ? parent : [...parent, hoverTransformer];
  }, [styleContext.transformers]);
  const { isMobile, componentSize, wave, children, ...antdProps } = props;

  useIsomorphicLayoutEffect(() => {
    ensureTouchStyles(prefixCls);
  }, [prefixCls]);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    if (!acquireHoverStyleWatch()) {
      return;
    }

    return () => {
      releaseHoverStyleWatch();
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined' || !isMobile) {
      return;
    }

    acquireTouchMode();
    return () => {
      releaseTouchMode();
    };
  }, [isMobile]);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const id = rootFontSizeId.current;
    acquireRootFontSize(id, hostFontSize);
    return () => {
      releaseRootFontSize(id);
    };
  }, [hostFontSize]);

  return (
    <StyleProvider transformers={transformers}>
      <AntdConfigProvider
        {...antdProps}
        componentSize={isMobile ? 'middle' : componentSize}
        theme={hostTheme}
        wave={isMobile ? { disabled: true } : wave}
      >
        {children}
      </AntdConfigProvider>
    </StyleProvider>
  );
};
