import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { theme } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType, FC, ReactNode } from 'react';
import { formatPickerValue } from './format.ts';
import { MobilePanel } from './mobile-panel.tsx';
import type { DisabledDate, DisabledTime } from './panel-utils.ts';
import {
  createAdaptiveDatePickerTokenStyle,
  ensureAdaptiveDatePickerStyles,
} from './styles.ts';

type PickerLikeProps = {
  value?: unknown;
  defaultValue?: unknown;
  format?: unknown;
  picker?: string;
  showTime?: unknown;
  disabled?: boolean;
  open?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  disabledDate?: DisabledDate;
  disabledTime?: DisabledTime;
  minDate?: unknown;
  maxDate?: unknown;
  showNow?: boolean;
  showToday?: boolean;
  onOpenChange?: (open: boolean) => void;
  onChange?: (value: unknown, dateString: unknown) => void;
  inputReadOnly?: boolean;
};

export type OwnProps = {
  picker: ComponentType<PickerLikeProps>;
  pickerProps: PickerLikeProps;
  mergedValue: unknown;
  range?: boolean;
  title?: ReactNode;
  okText?: ReactNode;
  cancelText?: ReactNode;
  maxHeight?: string;
  onCommit: (value: unknown, dateString: unknown) => void;
};

function isRangeComplete(value: unknown): boolean {
  return Array.isArray(value) && !!value[0] && !!value[1];
}

/** H5 日期时间选择：输入框触发底部抽屉，面板内改 draft，确定后提交。 */
export const MobilePicker: FC<OwnProps> = (props) => {
  const Picker = props.picker;
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createAdaptiveDatePickerTokenStyle(token), [token]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<unknown>(props.mergedValue);
  const [draftString, setDraftString] = useState<unknown>('');
  const {
    onChange: _onChange,
    onOpenChange,
    open: _open,
    value: _value,
    defaultValue: _defaultValue,
    ...panelProps
  } = props.pickerProps;
  void _onChange;
  void _open;
  void _value;
  void _defaultValue;

  useEffect(() => {
    ensureAdaptiveDatePickerStyles();
  }, []);

  const close = () => {
    setOpen(false);
    onOpenChange?.(false);
  };

  return (
    <>
      <Picker
        {...panelProps}
        value={props.mergedValue}
        open={false}
        inputReadOnly
        onOpenChange={(nextOpen) => {
          if (props.pickerProps.disabled) {
            return;
          }
          if (nextOpen) {
            setDraft(props.mergedValue ?? (props.range ? [null, null] : null));
            setDraftString(
              formatPickerValue(
                props.mergedValue,
                props.pickerProps.format as never,
                props.pickerProps.picker,
                props.pickerProps.showTime,
              ),
            );
            setOpen(true);
            onOpenChange?.(true);
          }
        }}
      />
      <AdaptiveSelectOverlay
        className="antd-ui-adaptive-date-picker-drawer"
        open={open}
        title={props.title}
        okText={props.okText}
        cancelText={props.cancelText}
        bodyStyle={tokenStyle}
        maxHeight={props.maxHeight ?? '100dvh'}
        onClose={close}
        onOk={() => {
          if (props.range && !isRangeComplete(draft)) {
            return;
          }
          props.onCommit(draft, draftString);
          close();
        }}
      >
        {open ? (
          <MobilePanel
            value={draft}
            range={props.range}
            picker={props.pickerProps.picker}
            showTime={props.pickerProps.showTime}
            format={props.pickerProps.format}
            hourStep={props.pickerProps.hourStep}
            minuteStep={props.pickerProps.minuteStep}
            secondStep={props.pickerProps.secondStep}
            disabledDate={props.pickerProps.disabledDate}
            disabledTime={props.pickerProps.disabledTime}
            minDate={props.pickerProps.minDate}
            maxDate={props.pickerProps.maxDate}
            showNow={props.pickerProps.showNow}
            showToday={props.pickerProps.showToday}
            onChange={(next) => {
              setDraft(next);
              setDraftString(
                formatPickerValue(
                  next,
                  props.pickerProps.format as never,
                  props.pickerProps.picker,
                  props.pickerProps.showTime,
                ),
              );
            }}
          />
        ) : null}
      </AdaptiveSelectOverlay>
    </>
  );
};
