export const STYLE_ID = 'antd-ui-adaptive-tooltip-style';

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const adaptiveTooltipCss = `
.antd-ui-adaptive-tooltip-longpress {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureAdaptiveTooltipStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = adaptiveTooltipCss;
}
