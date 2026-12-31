import type { DrawerProps } from 'antd';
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
  /** 语义化节点 style。目前会合并到确认层 `body`。 */
  styles?: {
    body?: CSSProperties;
  };
  /**
   * 确认层最大高度，含标题栏。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 默认值：`70dvh`
   */
  maxHeight?: string;
  /**
   * 蒙层。传 `false` 隐藏蒙层；点空白处是否关闭写 `mask.closable`。
   * 默认值：点空白处关闭
   */
  mask?: DrawerProps['mask'];
  /** 关闭确认层。 */
  onClose: () => void;
  /** 点击确定。 */
  onOk: () => void;
  /** 禁用确定按钮。 */
  okDisabled?: boolean;
  children?: ReactNode;
};
