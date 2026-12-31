import { InlineStyle, useLanguage } from '@antd-ui/config-provider';
import { InputNumber, theme } from 'antd';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { FC } from 'react';
import { useAmountConfig } from './use-amount-config';
import {
  addAmount,
  clampStoredAmount,
  isInvertedRange,
  isPositiveFactor,
  isStoredOutOfRange,
  readAmount,
  resolveConvertOptions,
  resolvePrecision,
  toDisplayAmount,
  toStoredAmount,
} from './convert';
import { resolveCurrencyMeta } from './currency';
import {
  adaptTypedDecimal,
  canAcceptDisplayInput,
  formatDisplayAmount,
  formatDraftAmount,
  parseDisplayAmount,
  toPlainNumberText,
} from './format';
import { measureClampHintLeft } from './measure';
import { amountInputCss, ensureAmountInputStyles, STYLE_ID } from './styles';
import type { AmountInputValue, OwnProps } from './types';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 编辑中的草稿。 */
type Draft = {
  text: string;
  /**
   * 草稿由已有金额或步进生成时，记下精确的记账金额，避免往返换算产生偏差。
   * 用户改动文本后清空。
   */
  stored?: number;
};

function isInvalidFactor(value: number | undefined): boolean {
  return value != null && !isPositiveFactor(value);
}

/**
 * 金额输入。输入框按展示金额编辑，`value` / `onChange` 使用记账金额。
 * 编辑过程只接受能转成 Number 的文本，默认可输入科学计数，失焦后再回填格式化后的真值。
 */
export const AmountInput: FC<OwnProps> = (props) => {
  const language = useLanguage();
  const { scale, rate, precision, currency } = useAmountConfig(props);
  const currencyMeta = useMemo(
    () => resolveCurrencyMeta(currency, language),
    [currency, language],
  );

  const invalidFactor = isInvalidFactor(scale)
    ? 'scale'
    : isInvalidFactor(rate)
      ? 'rate'
      : null;
  const convertOptions = useMemo(() => {
    if (invalidFactor) {
      return resolveConvertOptions();
    }
    return resolveConvertOptions({
      scale,
      rate,
      precision: resolvePrecision(precision, currencyMeta.precision),
      valuePrecision: props.valuePrecision,
    });
  }, [
    invalidFactor,
    scale,
    rate,
    precision,
    props.valuePrecision,
    currencyMeta.precision,
  ]);

  const invertedRange = isInvertedRange(props.min, props.max);
  const min = invertedRange ? undefined : props.min;
  const max = invertedRange ? undefined : props.max;
  const invalidStep = isInvalidFactor(props.step);
  const step = invalidStep ? undefined : props.step;

  const warning = invalidFactor
    ? `${invalidFactor} 必须是大于 0 的有限数字，收到 ${invalidFactor === 'scale' ? scale : rate}，输入框已停用`
    : invertedRange
      ? `max 不能小于 min，收到 min=${props.min}、max=${props.max}，已忽略上下限`
      : invalidStep
        ? `step 必须是大于 0 的有限数字，收到 ${props.step}，已使用默认步进`
        : null;

  const allowEmpty = props.allowEmpty ?? true;
  const allowExponent = props.allowExponent ?? true;
  const changeOnBlur = props.changeOnBlur ?? false;
  const clamp = props.clamp ?? 'blur';
  const grouped = props.grouped ?? false;
  const showClampHint = props.showClampHint ?? true;
  const disabled = (props.disabled ?? false) || invalidFactor != null;
  const readOnly = props.readOnly ?? false;
  const prefix = props.prefix ?? props.symbol ?? currencyMeta.symbol;
  const { token } = theme.useToken();
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const [hintLeft, setHintLeft] = useState<number | null>(null);

  const [innerValue, setInnerValue] = useState<AmountInputValue>(() =>
    readAmount(props.defaultValue),
  );
  const controlled = 'value' in props;
  const mergedValue = controlled ? readAmount(props.value) : innerValue;
  const lastValidRef = useRef<number | null>(mergedValue);
  const draftRef = useRef<Draft | null>(null);
  const [draft, setDraftState] = useState<Draft | null>(null);

  function setDraft(next: Draft | null) {
    draftRef.current = next;
    setDraftState(next);
  }

  function toDisplay(stored: AmountInputValue): AmountInputValue {
    return stored == null || invalidFactor
      ? null
      : readAmount(toDisplayAmount(stored, convertOptions));
  }

  function toStored(display: AmountInputValue): AmountInputValue {
    return display == null ? null : readAmount(toStoredAmount(display, convertOptions));
  }

  function parse(text: string): AmountInputValue {
    return parseDisplayAmount(text, language, allowExponent);
  }

  /** 草稿对应的记账金额，未夹紧。 */
  function draftStored(current: Draft): AmountInputValue {
    return current.stored ?? toStored(parse(current.text));
  }

  function draftFromStored(stored: AmountInputValue, keepPrecision = false): Draft {
    const display = toDisplay(stored);
    if (stored == null || display == null) {
      return { text: '' };
    }
    return {
      text: keepPrecision
        ? formatDisplayAmount(display, language, convertOptions.precision, false)
        : formatDraftAmount(display, language),
      stored,
    };
  }

  function beginEditing(): Draft | null {
    if (disabled || readOnly) {
      return null;
    }
    if (!draftRef.current) {
      setDraft(draftFromStored(mergedValue, !grouped));
    }
    return draftRef.current;
  }

  function emitStored(next: AmountInputValue) {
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

  function emitDraft(next: Draft) {
    if (next.text.trim() === '') {
      props.onDisplayChange?.(null);
      if (!changeOnBlur && allowEmpty) {
        emitStored(null);
      }
      return;
    }
    const display = parse(next.text);
    const stored = draftStored(next);
    if (display == null || stored == null) {
      // `-`、`.`、`1e` 这类未完成输入先留在框里，不改背后的真值。
      return;
    }
    props.onDisplayChange?.(display);
    if (!changeOnBlur) {
      emitStored(clamp === 'change' ? clampStoredAmount(stored, min, max) : stored);
    }
  }

  function handleInput(text: string) {
    const current = beginEditing();
    if (!current) {
      return;
    }
    const next = adaptTypedDecimal(current.text, text, language);
    const display = parse(next);
    if (
      !canAcceptDisplayInput(next, language, allowExponent) ||
      (display != null && toStored(display) == null)
    ) {
      // 换一个新的草稿对象，让内部 InputNumber 重新取回草稿文本。
      setDraft({ ...current });
      return;
    }
    const updated = { text: next };
    setDraft(updated);
    emitDraft(updated);
  }

  function handleStep(direction: 1 | -1, times: number) {
    const current = beginEditing();
    if (!current) {
      return;
    }
    let stored: AmountInputValue;
    if (step != null) {
      stored = readAmount(
        addAmount(
          draftStored(current) ?? 0,
          step * times * direction,
          convertOptions.valuePrecision,
        ),
      );
    } else {
      stored = toStored(
        addAmount(parse(current.text) ?? 0, times * direction, convertOptions.precision),
      );
    }
    if (stored == null || toDisplay(stored) == null) {
      return;
    }
    const updated = draftFromStored(
      clamp === 'change' ? clampStoredAmount(stored, min, max) : stored,
    );
    setDraft(updated);
    emitDraft(updated);
  }

  function restoreEmpty() {
    if (allowEmpty) {
      emitStored(null);
      return;
    }
    const fallback = lastValidRef.current ?? readAmount(min) ?? 0;
    emitStored(clampStoredAmount(fallback, min, max));
  }

  function finishEditing() {
    const current = draftRef.current;
    if (!current) {
      return;
    }
    setDraft(null);
    if (invalidFactor) {
      return;
    }
    const stored = draftStored(current);
    if (current.text.trim() === '') {
      restoreEmpty();
    } else if (stored == null) {
      if (lastValidRef.current != null) {
        emitStored(lastValidRef.current);
      } else {
        restoreEmpty();
      }
    } else {
      emitStored(clamp !== false ? clampStoredAmount(stored, min, max) : stored);
    }
  }

  useEffect(() => {
    ensureAmountInputStyles();
  }, []);

  useEffect(() => {
    if (warning) {
      console.warn(`[AmountInput] ${warning}`);
    }
  }, [warning]);

  useEffect(() => {
    if (mergedValue != null) {
      lastValidRef.current = mergedValue;
    }
  }, [mergedValue]);

  const configKey = [
    invalidFactor,
    language,
    convertOptions.scale,
    convertOptions.rate,
    convertOptions.precision,
    convertOptions.valuePrecision,
  ].join('|');
  const configKeyRef = useRef(configKey);
  useIsomorphicLayoutEffect(() => {
    if (configKeyRef.current === configKey) {
      return;
    }
    configKeyRef.current = configKey;
    // 换算参数或语言变化时，按当前记账金额重算草稿。
    if (draftRef.current) {
      setDraft(invalidFactor ? null : draftFromStored(mergedValue));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  const activeDraft = invalidFactor ? null : draft;
  const displayValue = activeDraft ? parse(activeDraft.text) : toDisplay(mergedValue);
  const storedValue = activeDraft
    ? draftStored(activeDraft)
    : displayValue == null
      ? null
      : mergedValue;
  const shownText = activeDraft
    ? activeDraft.text
    : displayValue == null
      ? ''
      : formatDisplayAmount(displayValue, language, convertOptions.precision, grouped);
  const outOfRange = isStoredOutOfRange(storedValue, min, max);

  // 内部 InputNumber 只接收标准数字，显示什么完全由这里决定。
  // 依赖 draft 对象，草稿被替换时会重新同步文本。
  const formatInput = useCallback(
    () => shownText,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shownText, draft],
  );

  const clampedStored =
    storedValue == null ? null : clampStoredAmount(storedValue, min, max);
  const clampHintValue =
    showClampHint &&
    clamp !== false &&
    !disabled &&
    !readOnly &&
    clampedStored !== storedValue
      ? toDisplay(clampedStored)
      : null;
  const clampHintText =
    clampHintValue == null
      ? null
      : formatDisplayAmount(clampHintValue, language, convertOptions.precision, false);

  useIsomorphicLayoutEffect(() => {
    const wrap = wrapRef.current;
    const input = wrap?.querySelector('input');
    const measure = measureRef.current;
    const hint = hintRef.current;
    if (clampHintText == null || !wrap || !input || !measure || !hint) {
      setHintLeft(null);
      return;
    }

    const updateHintLeft = () => {
      setHintLeft(measureClampHintLeft(wrap, input, measure, hint));
    };

    updateHintLeft();
    // 不能在原生 input 事件里同步 setState。提示出现后，小数点这类中间态
    // 还没交给 React，就会被受控值回写成旧文本，0.01 会变成 01。
    const frame = window.requestAnimationFrame(updateHintLeft);
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateHintLeft);
    observer?.observe(input);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [
    clampHintText,
    shownText,
    prefix,
    props.suffix,
    props.size,
    props.controls,
    language,
  ]);

  return (
    <div
      ref={wrapRef}
      className={
        props.className
          ? `antd-ui-amount-input-wrap ${props.className}`
          : 'antd-ui-amount-input-wrap'
      }
      style={{ width: '100%', ...props.style }}
      onFocusCapture={() => {
        beginEditing();
      }}
    >
      <InlineStyle id={STYLE_ID} css={amountInputCss} />
      <InputNumber<string>
        id={props.id}
        name={props.name}
        className="antd-ui-amount-input"
        style={{ width: '100%' }}
        classNames={props.classNames}
        styles={props.styles}
        prefix={prefix}
        suffix={props.suffix}
        stringMode
        value={displayValue == null ? '' : toPlainNumberText(displayValue)}
        disabled={disabled}
        readOnly={readOnly}
        size={props.size}
        status={props.status ?? (outOfRange || invalidFactor ? 'error' : undefined)}
        variant={props.variant}
        placeholder={props.placeholder}
        changeOnBlur={false}
        keyboard={props.keyboard ?? true}
        autoFocus={props.autoFocus}
        controls={props.controls ?? false}
        inputMode={convertOptions.precision > 0 ? 'decimal' : 'numeric'}
        formatter={formatInput}
        onFocus={(event) => {
          beginEditing();
          props.onFocus?.(event);
        }}
        onInput={handleInput}
        onStep={(_, info) => {
          handleStep(info.type === 'up' ? 1 : -1, Number(info.offset) || 1);
        }}
        onBlur={(event) => {
          finishEditing();
          props.onBlur?.(event);
        }}
      />
      <span ref={measureRef} className="antd-ui-amount-input-measure" aria-hidden />
      {clampHintText != null ? (
        <span
          ref={hintRef}
          className="antd-ui-amount-input-clamp-hint"
          aria-hidden
          style={{
            color: token.colorTextQuaternary,
            fontSize: token.fontSize,
            left: hintLeft ?? 0,
            visibility: hintLeft == null ? 'hidden' : 'visible',
          }}
        >
          {clampHintText}
        </span>
      ) : null}
    </div>
  );
};
