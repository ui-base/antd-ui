import { createCache, StyleContext, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider as AntdConfigProvider, type ConfigProviderProps } from 'antd';
import { useContext, useMemo, useRef } from 'react';
import type { FC } from 'react';
import { CssinjsStyle } from './cssinjs-style';
import { InlineStyle } from './inline-style';
import { mergeHostTheme, resolveHostFontSize } from './merge-theme';
import { PageStyle } from './page-style';
import { acquireRootFontSize, releaseRootFontSize } from './root-font-size';
import { hoverTransformer, MOBILE_CLASS } from './touch-hover';
import { acquireHoverStyleWatch, releaseHoverStyleWatch } from './touch-hover-watch';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

type OwnProps = ConfigProviderProps & {
  isMobile: boolean;
  /** 是否为最外层。触屏反馈和页面级副作用只在最外层处理。 */
  root: boolean;
  /** 是否启用触屏反馈，仅最外层生效。 */
  touchFeedback: boolean;
};

const STYLE_ID = 'antd-ui-touch-feedback-style';

function getTouchFeedbackCss(prefixCls: string): string {
  const btn = `.${prefixCls}-btn`;
  return `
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

function ensureTouchStyles(prefixCls: string): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }

  style.textContent = getTouchFeedbackCss(prefixCls);
}

const TouchStyle: FC<{ prefixCls: string }> = (props) => {
  return <InlineStyle id={STYLE_ID} css={getTouchFeedbackCss(props.prefixCls)} />;
};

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

/** 页面级副作用：触屏样式、hover 改写、`html` 上的移动端 class 和根字号。 */
function usePageEffects(options: {
  enabled: boolean;
  touch: boolean;
  isMobile: boolean;
  prefixCls: string;
  fontSize: number;
}): void {
  const { enabled, touch, isMobile, prefixCls, fontSize } = options;
  const rootFontSizeId = useRef(Symbol('antd-ui-root-font-size'));

  useIsomorphicLayoutEffect(() => {
    if (touch) {
      ensureTouchStyles(prefixCls);
    }
  }, [touch, prefixCls]);

  useIsomorphicLayoutEffect(() => {
    if (!touch || typeof document === 'undefined' || !acquireHoverStyleWatch()) {
      return;
    }
    return () => {
      releaseHoverStyleWatch();
    };
  }, [touch]);

  useIsomorphicLayoutEffect(() => {
    if (!enabled || !isMobile || typeof document === 'undefined') {
      return;
    }
    acquireTouchMode();
    return () => {
      releaseTouchMode();
    };
  }, [enabled, isMobile]);

  useIsomorphicLayoutEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      return;
    }
    const id = rootFontSizeId.current;
    acquireRootFontSize(id, fontSize);
    return () => {
      releaseRootFontSize(id);
    };
  }, [enabled, fontSize]);
}

/**
 * 全局 antd 外观与触屏交互。
 * 每一层都透传 antd `ConfigProvider` 参数，补上默认主题，并在 H5 下放大字号和控件。
 * 触屏反馈和页面级副作用只在最外层处理，内层沿用外层的设置。
 */
export const MobileAntdHost: FC<OwnProps> = (props) => {
  const { isMobile, root, touchFeedback, componentSize, wave, children, ...antdProps } =
    props;
  const touch = root && touchFeedback;
  const antdConfig = useContext(AntdConfigProvider.ConfigContext);
  const styleContext = useContext(StyleContext);
  const hostTheme = useMemo(
    () =>
      mergeHostTheme({
        isMobile,
        theme: props.theme,
        parentTheme: antdConfig.theme,
      }),
    [isMobile, props.theme, antdConfig.theme],
  );
  const transformers = useMemo(() => {
    const parent = styleContext.transformers ?? [];
    return !touch || parent.includes(hoverTransformer)
      ? parent
      : [...parent, hoverTransformer];
  }, [touch, styleContext.transformers]);
  const ownedCache = useMemo(() => createCache(), []);
  const prefixCls = antdConfig.getPrefixCls();
  const fontSize = resolveHostFontSize({
    isMobile,
    theme: props.theme,
    parentTheme: antdConfig.theme,
  });

  usePageEffects({
    enabled: root,
    touch,
    isMobile,
    prefixCls,
    fontSize,
  });

  const host = (
    <AntdConfigProvider
      {...antdProps}
      componentSize={isMobile ? 'middle' : componentSize}
      theme={hostTheme}
      wave={touch && isMobile ? { disabled: true } : wave}
    >
      {root ? <PageStyle fontSize={fontSize} isMobile={isMobile} /> : null}
      {touch ? <TouchStyle prefixCls={prefixCls} /> : null}
      {children}
    </AntdConfigProvider>
  );

  return root ? (
    <StyleProvider
      cache={styleContext.defaultCache ? ownedCache : styleContext.cache}
      transformers={transformers}
    >
      {host}
      <CssinjsStyle />
    </StyleProvider>
  ) : (
    host
  );
};
