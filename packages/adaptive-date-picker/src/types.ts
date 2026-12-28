import type { DatePickerProps, TimePickerProps, TimeRangePickerProps } from 'antd';
import type { DatePicker } from 'antd';
import type { ComponentProps, ReactNode } from 'react';

type DrawerTextProps = {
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

export type DatePickerOwnProps = DatePickerProps & DrawerTextProps;
export type RangePickerOwnProps = ComponentProps<typeof DatePicker.RangePicker> &
  DrawerTextProps;
export type TimePickerOwnProps = TimePickerProps & DrawerTextProps;
export type TimeRangePickerOwnProps = TimeRangePickerProps & DrawerTextProps;
export type ModePickerOwnProps = Omit<DatePickerOwnProps, 'picker'>;
