import { useIsMobile } from '@antd-ui/config-provider';
import { DatePicker } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';
import { MobilePicker } from './mobile-picker';
import type {
  DatePickerOwnProps,
  ModePickerOwnProps,
  RangePickerOwnProps,
} from './types';

function stripDrawerProps<T extends DatePickerOwnProps | RangePickerOwnProps>(props: T) {
  const { mobileDrawer, ...pickerProps } = props;
  return {
    title: mobileDrawer?.title,
    okText: mobileDrawer?.okText,
    cancelText: mobileDrawer?.cancelText,
    maxHeight: mobileDrawer?.maxHeight,
    pickerProps,
  };
}

const AdaptiveDatePickerBase: FC<DatePickerOwnProps> = (props) => {
  const isMobile = useIsMobile();
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? null);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const { title, okText, cancelText, maxHeight, pickerProps } = stripDrawerProps(props);

  if (!isMobile) {
    return (
      <DatePicker
        {...pickerProps}
        value={mergedValue}
        onChange={(value, dateString) => {
          if (props.value === undefined) {
            setInnerValue(value);
          }
          props.onChange?.(value, dateString);
        }}
      />
    );
  }

  return (
    <MobilePicker
      picker={DatePicker as never}
      pickerProps={pickerProps as never}
      mergedValue={mergedValue}
      range={false}
      title={title}
      okText={okText}
      cancelText={cancelText}
      maxHeight={maxHeight}
      onCommit={(value, dateString) => {
        if (props.value === undefined) {
          setInnerValue(value as typeof innerValue);
        }
        props.onChange?.(value as never, dateString as never);
      }}
    />
  );
};

/** 响应式区间日期选择。 */
export const AdaptiveRangePicker: FC<RangePickerOwnProps> = (props) => {
  const isMobile = useIsMobile();
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? null);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const { title, okText, cancelText, maxHeight, pickerProps } = stripDrawerProps(props);

  if (!isMobile) {
    return (
      <DatePicker.RangePicker
        {...pickerProps}
        value={mergedValue}
        onChange={(value, dateString) => {
          if (props.value === undefined) {
            setInnerValue(value);
          }
          props.onChange?.(value, dateString);
        }}
      />
    );
  }

  return (
    <MobilePicker
      picker={DatePicker.RangePicker as never}
      pickerProps={pickerProps as never}
      mergedValue={mergedValue}
      range
      title={title}
      okText={okText}
      cancelText={cancelText}
      maxHeight={maxHeight}
      onCommit={(value, dateString) => {
        if (props.value === undefined) {
          setInnerValue(value as typeof innerValue);
        }
        props.onChange?.(value as never, dateString as never);
      }}
    />
  );
};

function createModePicker(picker: NonNullable<DatePickerOwnProps['picker']>) {
  const ModePicker: FC<ModePickerOwnProps> = (props) => {
    return <AdaptiveDatePickerBase {...props} picker={picker} />;
  };
  return ModePicker;
}

/** 响应式日期选择。PC 使用 antd 面板；H5 使用底部抽屉。 */
export const AdaptiveDatePicker =
  AdaptiveDatePickerBase as typeof AdaptiveDatePickerBase & {
    RangePicker: typeof AdaptiveRangePicker;
    WeekPicker: FC<ModePickerOwnProps>;
    MonthPicker: FC<ModePickerOwnProps>;
    QuarterPicker: FC<ModePickerOwnProps>;
    YearPicker: FC<ModePickerOwnProps>;
  };

AdaptiveDatePicker.RangePicker = AdaptiveRangePicker;
AdaptiveDatePicker.WeekPicker = createModePicker('week');
AdaptiveDatePicker.MonthPicker = createModePicker('month');
AdaptiveDatePicker.QuarterPicker = createModePicker('quarter');
AdaptiveDatePicker.YearPicker = createModePicker('year');
