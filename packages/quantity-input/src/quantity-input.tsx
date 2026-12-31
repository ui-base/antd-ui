import { InlineStyle, useTranslate } from '@antd-ui/config-provider';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, InputNumber, Space, theme } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FC } from 'react';
import { i18n } from './i18n/index';
import {
  canDecrease,
  canIncrease,
  resolveMin,
  resolvePrecision,
  resolveStep,
  snapQuantity,
} from './normalize';
import {
  createQuantityInputTokenStyle,
  ensureQuantityInputStyles,
  quantityInputCss,
  STYLE_ID,
} from './styles';
import type { OwnProps, QuantityInputValue } from './types';

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function mergeStyle(
  ...parts: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = parts.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}

function readNumber(value: QuantityInputValue | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * 电商数量输入。左侧减少、中间数字、右侧增加。
 * 失焦时按 `step` 对齐，并夹在 `min` / `max` 之间。
 */
export const QuantityInput: FC<OwnProps> = (props) => {
  const translate = useTranslate(i18n);
  const { token } = theme.useToken();
  const min = resolveMin(props.min);
  const step = resolveStep(props.step);
  const precision = resolvePrecision(props.precision, step);
  const max = props.max;
  const disabled = props.disabled ?? false;
  const readOnly = props.readOnly ?? false;
  const allowEmpty = props.allowEmpty ?? false;
  const size = props.size ?? 'medium';
  const tokenStyle = useMemo(() => createQuantityInputTokenStyle(token), [token]);

  const [innerValue, setInnerValue] = useState<QuantityInputValue>(() => {
    if (props.defaultValue === null && (props.allowEmpty ?? false)) {
      return null;
    }
    return readNumber(props.defaultValue) ?? min;
  });
  const [inputKey, setInputKey] = useState(0);
  const controlled = 'value' in props;
  const mergedValue = controlled
    ? (readNumber(props.value) ?? (allowEmpty ? null : (innerValue ?? min)))
    : innerValue;
  const lastValidRef = useRef<number>(mergedValue ?? min);
  const restoringRef = useRef(false);

  useEffect(() => {
    ensureQuantityInputStyles();
  }, []);

  useEffect(() => {
    if (mergedValue != null) {
      lastValidRef.current = mergedValue;
    }
  }, [mergedValue]);

  useEffect(() => {
    // Form.Item 未设 initialValue 时 value 为 undefined，把展示中的默认数量写回表单。
    if (controlled && props.value == null && !allowEmpty) {
      props.onChange?.(innerValue ?? min);
    }
    // 只在挂载时同步一次默认展示值。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function commit(next: QuantityInputValue) {
    if (!controlled) {
      setInnerValue(next);
    }
    if (next !== mergedValue) {
      props.onChange?.(next);
    }
    if (next != null) {
      lastValidRef.current = next;
    }
  }

  function commitSnapped(raw: number) {
    commit(snapQuantity(raw, min, max, step, precision));
  }

  function restoreIfEmpty() {
    if (restoringRef.current) {
      return;
    }
    restoringRef.current = true;
    queueMicrotask(() => {
      restoringRef.current = false;
    });
    if (mergedValue != null || allowEmpty) {
      if (mergedValue != null) {
        commitSnapped(mergedValue);
      }
    } else {
      commit(snapQuantity(lastValidRef.current, min, max, step, precision));
    }
    // 输入框可能仍显示未对齐的草稿。值没变时也要重建，才能把展示拉回有效值。
    setInputKey((value) => value + 1);
  }

  function stepBy(direction: -1 | 1) {
    if (disabled || readOnly) {
      return;
    }
    if (mergedValue == null) {
      commitSnapped(min);
      return;
    }
    commitSnapped(mergedValue + direction * step);
  }

  const decreaseDisabled = disabled || readOnly || !canDecrease(mergedValue, min, step);
  const increaseDisabled =
    disabled || readOnly || !canIncrease(mergedValue, min, max, step);

  return (
    <>
      <InlineStyle id={STYLE_ID} css={quantityInputCss} />
      <Space.Compact
        className={mergeClassName(
          'antd-ui-quantity-input',
          props.className,
          props.classNames?.root,
        )}
        style={mergeStyle(tokenStyle, props.style, props.styles?.root)}
        onClick={(event) => {
          event.stopPropagation();
        }}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next instanceof Node && event.currentTarget.contains(next)) {
            return;
          }
          restoreIfEmpty();
        }}
      >
        <Button
          className={props.classNames?.decrease}
          style={props.styles?.decrease}
          size={size}
          disabled={decreaseDisabled}
          icon={<MinusOutlined aria-hidden />}
          aria-label={translate('decrease')}
          onClick={() => {
            stepBy(-1);
          }}
        />
        <InputNumber
          key={inputKey}
          id={props.id}
          className={props.classNames?.input}
          style={props.styles?.input}
          classNames={{ input: 'antd-ui-quantity-input-field' }}
          value={mergedValue}
          min={min}
          max={max}
          step={step}
          precision={precision}
          disabled={disabled}
          readOnly={readOnly}
          size={size}
          status={props.status}
          variant={props.variant}
          placeholder={props.placeholder}
          changeOnBlur={props.changeOnBlur ?? false}
          keyboard={props.keyboard ?? true}
          autoFocus={props.autoFocus}
          controls={false}
          inputMode={precision > 0 ? 'decimal' : 'numeric'}
          onChange={(next) => {
            if (next == null) {
              if (allowEmpty) {
                commit(null);
              }
              return;
            }
            if (typeof next === 'number') {
              commit(next);
            }
          }}
          onBlur={(event) => {
            const raw = event.target.value.trim();
            const parsed = Number(raw);
            if (raw !== '' && Number.isFinite(parsed)) {
              commitSnapped(parsed);
              setInputKey((value) => value + 1);
            } else {
              restoreIfEmpty();
            }
            props.onBlur?.(event);
          }}
          onFocus={props.onFocus}
        />
        <Button
          className={props.classNames?.increase}
          style={props.styles?.increase}
          size={size}
          disabled={increaseDisabled}
          icon={<PlusOutlined aria-hidden />}
          aria-label={translate('increase')}
          onClick={() => {
            stepBy(1);
          }}
        />
      </Space.Compact>
    </>
  );
};
