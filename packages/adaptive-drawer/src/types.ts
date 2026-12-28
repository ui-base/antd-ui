import type { CSSProperties, ReactNode } from 'react';

export type OwnProps = {
  /** 是否打开抽屉。 */
  open: boolean;
  /** 抽屉标题。 */
  title?: ReactNode;
  /** 确定按钮文字。未传时跟随 antd locale，再回退 `确定`。 */
  okText?: ReactNode;
  /** 取消按钮文字。未传时跟随 antd locale，再回退 `取消`。 */
  cancelText?: ReactNode;
  /** 抽屉根节点额外 class。 */
  className?: string;
  /** 合并到抽屉 body 的样式，可用于写入业务 CSS 变量。 */
  bodyStyle?: CSSProperties;
  /**
   * 抽屉最大高度，含标题栏。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 默认值：`70dvh`
   */
  maxHeight?: string;
  /**
   * 点击蒙层是否关闭。
   * 默认值：`true`
   */
  maskClosable?: boolean;
  /** 关闭抽屉。 */
  onClose: () => void;
  /** 点击确定。 */
  onOk: () => void;
  children?: ReactNode;
};
