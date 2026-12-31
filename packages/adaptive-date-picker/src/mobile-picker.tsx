import { InlineStyle } from '@antd-ui/config-provider';
import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { theme } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType, FC, ReactNode } from 'react';
import { formatPickerValue } from './format';
import { MobilePanel } from './mobile-panel';
import { asDayjs } from './panel-utils';
import type { DisabledDate, DisabledTime } from './panel-utils';
import {
  adaptiveDatePickerCss,
  createAdaptiveDatePickerTokenStyle,
  ensureAdaptiveDatePickerStyles,
  STYLE_ID,
} from './styles';

type PickerLikeProps = {
  value?: unknown;
  defaultValue?: unknown;
  format?: unknown;
  picker?: string;
  showTime?: unknown;
  disabled?: boolean | boolean[];
  allowClear?: boolean;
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
  use12Hours?: boolean;
  defaultOpenValue?: unknown;
  order?: boolean;
  multiple?: boolean;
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

function isPickerDisabled(disabled: PickerLikeProps['disabled']): boolean {
  if (Array.isArray(disabled)) {
    return disabled.length > 0 && disabled.every(Boolean);
  }
  return Boolean(disabled);
}

function isEmptyPickerValue(value: unknown): boolean {
  if (value == null) {
    return true;
  }
  return Array.isArray(value) && value.every((item) => item == null);
}

function resolveOpenDraft(props: OwnProps): unknown {
  if (!isEmptyPickerValue(props.mergedValue)) {
    return props.mergedValue;
  }
  const isTime = props.pickerProps.picker === 'time';
  if (!isTime) {
    return props.range ? [null, null] : props.pickerProps.multiple ? [] : null;
  }
  const fallback =
    asDayjs(props.pickerProps.defaultOpenValue) ??
    asDayjs(new Date())?.hour(0).minute(0).second(0).millisecond(0) ??
    null;
  if (props.pickerProps.multiple) {
    return [];
  }
  return props.range ? [fallback, fallback] : fallback;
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
      <InlineStyle id={STYLE_ID} css={adaptiveDatePickerCss} />
      <Picker
        {...panelProps}
        value={props.mergedValue}
        open={false}
        inputReadOnly
        onChange={(next, dateString) => {
          if (props.pickerProps.allowClear === false) {
            return;
          }
          if (isEmptyPickerValue(next)) {
            props.onCommit(null, dateString);
          }
        }}
        onOpenChange={(nextOpen) => {
          if (isPickerDisabled(props.pickerProps.disabled)) {
            return;
          }
          if (nextOpen) {
            const nextDraft = resolveOpenDraft(props);
            setDraft(nextDraft);
            setDraftString(
              formatPickerValue(
                nextDraft,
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
        styles={{ body: tokenStyle }}
        maxHeight={props.maxHeight ?? '100dvh'}
        okDisabled={props.range && !isRangeComplete(draft)}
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
            use12Hours={props.pickerProps.use12Hours}
            order={props.pickerProps.order}
            multiple={props.pickerProps.multiple}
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
