import type { DatePickerProps, TimePickerProps, TimeRangePickerProps } from 'antd';
import type { DatePicker } from 'antd';
import type { ComponentProps, ReactNode } from 'react';

/** H5 底部抽屉配置。PC 端忽略。 */
export type MobileDrawerProps = {
  /** 抽屉标题。 */
  title?: ReactNode;
  /** 确定按钮文字。未传时跟随 antd locale，再回退 `确定`。 */
  okText?: ReactNode;
  /** 取消按钮文字。未传时跟随 antd locale，再回退 `取消`。 */
  cancelText?: ReactNode;
  /**
   * 抽屉最大高度，含标题栏。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 默认值：`100dvh`
   */
  maxHeight?: string;
};

type DrawerConfigProps = {
  /** H5 底部抽屉配置。PC 端忽略。 */
  mobileDrawer?: MobileDrawerProps;
};

export type DatePickerOwnProps = DatePickerProps & DrawerConfigProps;
export type RangePickerOwnProps = ComponentProps<typeof DatePicker.RangePicker> &
  DrawerConfigProps;
export type TimePickerOwnProps = TimePickerProps & DrawerConfigProps;
export type TimeRangePickerOwnProps = TimeRangePickerProps & DrawerConfigProps;
export type ModePickerOwnProps = Omit<DatePickerOwnProps, 'picker'>;
