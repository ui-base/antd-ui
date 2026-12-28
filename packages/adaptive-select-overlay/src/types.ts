import type { CSSProperties, ReactNode } from 'react';

export type OwnProps = {
  /** 是否打开确认层。 */
  open: boolean;
  /** 确认层标题。 */
  title?: ReactNode;
  /** 确定按钮文字。未传时跟随 antd locale，再回退 `确定`。 */
  okText?: ReactNode;
  /** 取消按钮文字。未传时跟随 antd locale，再回退 `取消`。 */
  cancelText?: ReactNode;
  /** 确认层根节点额外 class。 */
  className?: string;
  /** 合并到确认层 body 的样式，可用于写入业务 CSS 变量。 */
  bodyStyle?: CSSProperties;
  /**
   * 确认层最大高度，含标题栏。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 默认值：`70dvh`
   */
  maxHeight?: string;
  /**
   * 点击蒙层是否关闭。
   * 默认值：`true`
   */
  maskClosable?: boolean;
  /** 关闭确认层。 */
  onClose: () => void;
  /** 点击确定。 */
  onOk: () => void;
  /** 禁用确定按钮。 */
  okDisabled?: boolean;
  children?: ReactNode;
};
