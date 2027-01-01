import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-adaptive-table-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成表格拖动手柄使用的 CSS 变量。 */
export function createAdaptiveTableTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-adaptive-table-drag-color': token.colorTextTertiary,
    '--antd-ui-adaptive-table-drag-color-hover': token.colorText,
    '--antd-ui-adaptive-table-drag-color-disabled': token.colorTextDisabled,
    '--antd-ui-adaptive-table-drag-size': px(token.fontSizeLG),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveTableCss = `
.antd-ui-adaptive-table-wrap,
.antd-ui-adaptive-table {
  width: 100%;
  max-width: 100%;
}

.antd-ui-adaptive-table-mobile .ant-table-content,
.antd-ui-adaptive-table-mobile .ant-table-body {
  -webkit-overflow-scrolling: touch;
}

/* 表头、汇总行是另一个容器，不会跟着表身回弹。关掉横向回弹，滑到边缘时两边才不会错开。 */
.antd-ui-adaptive-table .ant-table-sticky-holder ~ .ant-table-body {
  overscroll-behavior-x: none;
}

/*
 * sticky 表头、汇总行跟随表身横滑。
 * 这里用了较新的滚动进度动画：它们和表身分属不同容器，用 scroll 事件同步总会慢一拍，没有更老的写法能让两者同帧移动。
 * 属性只在浏览器支持时由 sticky-scroll.ts 写上，其它浏览器仍走 antd 的同步。
 */
.ant-table-container[data-antd-ui-sticky-scroll] {
  timeline-scope: --antd-ui-adaptive-table-x;
}

.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-body {
  scroll-timeline: --antd-ui-adaptive-table-x inline;
}

/* 改成 clip 后不能滚动，antd 写入的 scrollLeft 不会和位移叠加。 */
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header,
.ant-table-container[data-antd-ui-sticky-scroll] > div.ant-table-summary {
  overflow: clip !important;
}

.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table,
.ant-table-container[data-antd-ui-sticky-scroll] > div.ant-table-summary > table {
  animation: antd-ui-adaptive-table-header-x linear both;
  animation-timeline: --antd-ui-adaptive-table-x;
}

/* 固定列反向位移，抵消整张表的移动。汇总行贴顶时在表头 table 的 tfoot 里。 */
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > thead > tr > .ant-table-cell-fix-start,
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > thead > tr > .ant-table-cell-fix-end,
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > tfoot > tr > .ant-table-cell-fix-start,
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > tfoot > tr > .ant-table-cell-fix-end,
.ant-table-container[data-antd-ui-sticky-scroll] > div.ant-table-summary > table > tfoot > tr > .ant-table-cell-fix-start,
.ant-table-container[data-antd-ui-sticky-scroll] > div.ant-table-summary > table > tfoot > tr > .ant-table-cell-fix-end {
  position: relative;
  inset-inline: auto !important;
  animation: antd-ui-adaptive-table-fix-start-x linear both;
  animation-timeline: --antd-ui-adaptive-table-x;
}

.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > thead > tr > .ant-table-cell-fix-end,
.ant-table-container[data-antd-ui-sticky-scroll] > .ant-table-header > table > tfoot > tr > .ant-table-cell-fix-end,
.ant-table-container[data-antd-ui-sticky-scroll] > div.ant-table-summary > table > tfoot > tr > .ant-table-cell-fix-end {
  animation-name: antd-ui-adaptive-table-fix-end-x;
}

@keyframes antd-ui-adaptive-table-header-x {
  from { transform: translateX(0); }
  to { transform: translateX(calc(var(--antd-ui-adaptive-table-scroll-distance) * -1)); }
}

@keyframes antd-ui-adaptive-table-fix-start-x {
  from { transform: translateX(0); }
  to { transform: translateX(var(--antd-ui-adaptive-table-scroll-distance)); }
}

@keyframes antd-ui-adaptive-table-fix-end-x {
  from { transform: translateX(calc(var(--antd-ui-adaptive-table-scroll-distance) * -1)); }
  to { transform: translateX(0); }
}

/* 列少时铺满容器，中间滑动列吃掉剩余宽度；列多时按内容撑开并在表格内横滑。 */
.antd-ui-adaptive-table-mobile .ant-table-container table {
  min-width: 100%;
}

/* 手机上改用 AdaptivePagination，表格自带的页码条藏起来，但仍留给 Table 做分页计算。 */
/* antd 的 .ant-table-wrapper .ant-table-pagination 与单层选择器优先级相同，后插入时会盖掉隐藏。 */
.antd-ui-adaptive-table-wrap .antd-ui-adaptive-table-mobile .ant-table-pagination {
  display: none;
}

.antd-ui-adaptive-table-wrap .antd-ui-adaptive-pagination-mobile {
  margin-top: 16px;
}

.antd-ui-adaptive-table-drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--antd-ui-adaptive-table-drag-color, rgba(0, 0, 0, 0.45));
  font-size: var(--antd-ui-adaptive-table-drag-size, 16px);
  line-height: 1;
  cursor: move;
  touch-action: none;
}

.antd-ui-adaptive-table-drag-handle:hover:not(:disabled) {
  color: var(--antd-ui-adaptive-table-drag-color-hover, rgba(0, 0, 0, 0.88));
}

.antd-ui-adaptive-table-drag-handle:disabled {
  color: var(--antd-ui-adaptive-table-drag-color-disabled, rgba(0, 0, 0, 0.25));
  cursor: not-allowed;
}

.antd-ui-adaptive-table-mobile .antd-ui-adaptive-table-drag-handle {
  min-width: 44px;
  min-height: 44px;
}

.antd-ui-adaptive-table-row-dragging > td {
  background: inherit;
}

@media (hover: none) {
  .antd-ui-adaptive-table-mobile .antd-ui-adaptive-table-drag-handle:hover:not(:disabled) {
    color: var(--antd-ui-adaptive-table-drag-color, rgba(0, 0, 0, 0.45));
  }
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveTableStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveTableCss;
}
