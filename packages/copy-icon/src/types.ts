import type { AdaptiveTooltipMobile } from '@antd-ui/adaptive-tooltip';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';

/** 要复制的文本。可以是字符串，或返回字符串的函数（支持异步）。 */
export type CopyIconText = string | (() => string | Promise<string>);

/** `CopyIcon` 语义化节点。 */
export type CopyIconSemanticName = 'root' | 'icon' | 'trigger';

/** 复制成功时的回调。 */
export type CopyIconCopyHandler = (event?: MouseEvent<HTMLElement>) => void;

/** `CopyIcon` 自身 props。 */
export type OwnProps = {
  /**
   * 要复制的内容。未传时点击不会写入剪贴板。
   */
  text?: CopyIconText;
  /**
   * 自定义触发节点，例如 `Button`。
   * 未传时显示 Typography 复制图标。
   * 组件内部会用 `span` 包住触发节点，再套 `@antd-ui/adaptive-tooltip`。
   */
  children?: ReactNode;
  /**
   * 默认图标模式下的自定义图标。可传单个节点，或 `[复制, 已复制]`。
   */
  icon?: ReactNode | [ReactNode, ReactNode];
  /**
   * 是否展示 tooltip。关闭后仍可复制，H5 长按提示和 toast 也不再展示。
   * `tooltips` 为 `false` 时同样不展示。
   * 默认值：`true`
   */
  tooltip?: boolean;
  /**
   * 提示文案。`false` 时隐藏。可传单个节点，或 `[复制, 已复制]`。
   * 未传时使用内置 i18n。
   */
  tooltips?: false | ReactNode | [ReactNode, ReactNode];
  /**
   * H5 提示方式。
   * 未传时默认长按出提示，复制成功后仍 toast。
   * `toast` 只在复制成功后 toast，`longpress` 只长按出提示，`press` 按下后出提示，`hidden` 不展示提示。
   * 默认值：长按提示，复制成功后 toast
   */
  mobile?: AdaptiveTooltipMobile;
  /**
   * 打勾、tooltip 与 H5 toast 的展示时长，单位毫秒。
   * 默认值：`800`
   */
  duration?: number;
  /** 复制成功后触发。 */
  onCopy?: CopyIconCopyHandler;
  /** 剪贴板 MIME。 */
  format?: 'text/plain' | 'text/html';
  /** 禁用复制。 */
  disabled?: boolean;
  /** 复制按钮的 tabIndex。自定义 `children` 时作用在隐藏的 Typography 按钮上，默认 `-1`。 */
  tabIndex?: number;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<CopyIconSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<CopyIconSemanticName, CSSProperties>>;
};
