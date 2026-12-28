import type { TooltipProps } from 'antd';
import type { ReactNode } from 'react';

/** H5 提示方式。 */
export type AdaptiveTooltipMobile = 'longpress' | 'toast' | 'press' | 'hidden';

/** `AdaptiveTooltip` 自身 props。 */
export type OwnProps = {
  /** 提示内容。为空时不展示。 */
  title?: ReactNode;
  /** 触发节点。需要能接收 ref 与指针事件。 */
  children?: ReactNode;
  /**
   * H5 提示方式。
   * `longpress` 长按出 Tooltip，`toast` 点击后以 toast 展示，`press` 按下后出 Tooltip，`hidden` 不展示提示。
   * PC 端始终悬停展示。
   */
  mobile: AdaptiveTooltipMobile;
  /**
   * 提示展示时长，单位毫秒。
   * H5 `longpress` 松开后、`press` 出现后，以及 `toast` 都使用该时长。
   * 默认值：`1500`
   */
  duration?: number;
  /**
   * 气泡位置。PC 与 H5 长按、按下 Tooltip 生效。
   * 默认值：`top`
   */
  placement?: TooltipProps['placement'];
};
