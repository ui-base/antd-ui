import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-tabs-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成标签页使用的 CSS 变量。 */
export function createAdaptiveTabsTokenStyle(token: GlobalToken): CSSProperties {
  const tabMinHeight = Math.max(token.controlHeightLG, 44);
  return {
    '--antd-ui-adaptive-tabs-tab-min-height': px(tabMinHeight),
    '--antd-ui-adaptive-tabs-tab-padding-inline': px(token.padding),
    '--antd-ui-adaptive-tabs-tab-padding-block': px(token.paddingXS),
    '--antd-ui-adaptive-tabs-color-text': token.colorText,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveTabsCss = `
.antd-ui-adaptive-tabs {
  width: 100%;
}

/*
 * H5 顶部 / 底部标签栏改走原生横向滚动，点击标签后才能用 scrollIntoView 滚到中间。
 * 覆盖 antd 写在 nav-list 上的行内 transform，避免和 scrollLeft 叠在一起。
 * 更多菜单按 transform 计算可见范围，和原生滚动对不上，所以这里藏掉。
 */
.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-wrap,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-wrap {
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-wrap::-webkit-scrollbar,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-wrap::-webkit-scrollbar {
  display: none;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-wrap::before,
.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-wrap::after,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-wrap::before,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-wrap::after {
  display: none;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-list,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-list {
  transform: none !important;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-operations,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-operations {
  display: none;
}

/* PC 普通模式：标签贴齐，间距改由左右 padding 提供。卡片模式保留 antd 默认 gutter。 */
.antd-ui-adaptive-tabs:not(.antd-ui-adaptive-tabs-mobile):not(.ant-tabs-card) .ant-tabs-tab {
  margin: 0 !important;
}

.antd-ui-adaptive-tabs:not(.antd-ui-adaptive-tabs-mobile).ant-tabs-top:not(.ant-tabs-card)
  .ant-tabs-tab,
.antd-ui-adaptive-tabs:not(.antd-ui-adaptive-tabs-mobile).ant-tabs-bottom:not(.ant-tabs-card)
  .ant-tabs-tab {
  padding-inline: var(--antd-ui-adaptive-tabs-tab-padding-inline, 16px);
}

.antd-ui-adaptive-tabs-mobile .ant-tabs-tab {
  min-height: var(--antd-ui-adaptive-tabs-tab-min-height, 44px);
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav,
.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-wrap,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-wrap {
  width: 100%;
}

/*
 * 标签少时铺满并均分；标签多时按内容撑开。
 * 不能只写 min-width: 100%，否则会覆盖 flex 默认 min-width: auto，列表被压成容器宽，溢出滑动失效。
 */
.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-nav-list,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-nav-list {
  flex-shrink: 0;
  width: max-content;
  min-width: 100%;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-tab,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-tab {
  flex: 1 0 auto;
  justify-content: center;
  margin: 0 !important;
  padding-top: var(--antd-ui-adaptive-tabs-tab-padding-block, 8px) !important;
  padding-bottom: var(--antd-ui-adaptive-tabs-tab-padding-block, 8px) !important;
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top:not(.ant-tabs-card) .ant-tabs-tab,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom:not(.ant-tabs-card) .ant-tabs-tab {
  padding-inline: var(--antd-ui-adaptive-tabs-tab-padding-inline, 16px);
}

.antd-ui-adaptive-tabs-mobile.ant-tabs-top .ant-tabs-tab-btn,
.antd-ui-adaptive-tabs-mobile.ant-tabs-bottom .ant-tabs-tab-btn {
  text-align: center;
}

.antd-ui-adaptive-tabs-mobile .ant-tabs-nav-more {
  min-width: var(--antd-ui-adaptive-tabs-tab-min-height, 44px);
  min-height: var(--antd-ui-adaptive-tabs-tab-min-height, 44px);
}

.antd-ui-adaptive-tabs-mobile .ant-tabs-body-holder,
.antd-ui-adaptive-tabs-mobile .ant-tabs-content-holder {
  touch-action: pan-y;
}

@media (hover: none) {
  .antd-ui-adaptive-tabs-mobile .ant-tabs-tab:not(.ant-tabs-tab-disabled):hover {
    color: var(--antd-ui-adaptive-tabs-color-text, rgba(0, 0, 0, 0.88));
  }
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveTabsStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveTabsCss;
}
