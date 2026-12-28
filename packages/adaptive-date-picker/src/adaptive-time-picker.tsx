import { useIsMobile } from '@antd-ui/config-provider';
import { TimePicker } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';
import { MobilePicker } from './mobile-picker.tsx';
import type { TimePickerOwnProps, TimeRangePickerOwnProps } from './types.ts';

function stripDrawerProps<T extends TimePickerOwnProps | TimeRangePickerOwnProps>(
  props: T,
) {
  const { title, okText, cancelText, maxHeight, ...pickerProps } = props;
  return { title, okText, cancelText, maxHeight, pickerProps };
}

const AdaptiveTimePickerBase: FC<TimePickerOwnProps> = (props) => {
  const isMobile = useIsMobile();
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? null);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const { title, okText, cancelText, maxHeight, pickerProps } = stripDrawerProps(props);

  if (!isMobile) {
    return (
      <TimePicker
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
      picker={TimePicker as never}
      pickerProps={{ ...pickerProps, picker: 'time' } as never}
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

/** 响应式区间时间选择。 */
export const AdaptiveTimeRangePicker: FC<TimeRangePickerOwnProps> = (props) => {
  const isMobile = useIsMobile();
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? null);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const { title, okText, cancelText, maxHeight, pickerProps } = stripDrawerProps(props);

  if (!isMobile) {
    return (
      <TimePicker.RangePicker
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
      picker={TimePicker.RangePicker as never}
      pickerProps={{ ...pickerProps, picker: 'time' } as never}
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

/** 响应式时间选择。PC 使用 antd 面板；H5 使用底部抽屉。 */
export const AdaptiveTimePicker =
  AdaptiveTimePickerBase as typeof AdaptiveTimePickerBase & {
    RangePicker: typeof AdaptiveTimeRangePicker;
  };

AdaptiveTimePicker.RangePicker = AdaptiveTimeRangePicker;
