import type { SelectProps } from 'antd';
import type { ReactNode } from 'react';

/** H5 底部抽屉配置。PC 端忽略。 */
export type MobileDrawerProps = {
  /** 抽屉标题。未传时使用 `placeholder`。 */
  title?: ReactNode;
  /** 确定按钮文字。未传时跟随 antd locale，再回退 `确定`。 */
  okText?: ReactNode;
  /** 取消按钮文字。未传时跟随 antd locale，再回退 `取消`。 */
  cancelText?: ReactNode;
  /**
   * 确认层最大高度，含标题栏。未传时跟随 AdaptiveSelectOverlay 默认值。
   * 默认值：`70dvh`
   */
  maxHeight?: string;
};

export type OwnProps = SelectProps & {
  /** H5 底部抽屉配置。PC 端忽略。 */
  mobileDrawer?: MobileDrawerProps;
};

export type SelectOption = {
  value: string | number;
  label: ReactNode;
  disabled?: boolean;
  searchText: string;
};
