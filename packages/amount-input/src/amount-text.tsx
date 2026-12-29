import { useLanguage } from '@antd-ui/config-provider';
import { theme } from 'antd';
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { FC, ReactNode } from 'react';
import { useAmountConfig } from './use-amount-config';
import { isPositiveFactor } from './convert';
import { isInvalidTextAmount, toAmountParts } from './format-amount';
import type { AmountTextProps, AmountTextSemanticName } from './types';
import { useAmountTextStyle } from './use-amount-text-style';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;
const MIN_SHRINK = 0.5;

function hasNode(node: ReactNode): boolean {
  return node != null && node !== false && node !== true && node !== '';
}

function resolveCustomSymbol(symbol: ReactNode): string | undefined {
  if (symbol == null) {
    return undefined;
  }
  if (!hasNode(symbol)) {
    return '';
  }
  return typeof symbol === 'string' || typeof symbol === 'number' ? String(symbol) : '$';
}

/** 返回最小缩放比例；不启用时返回 `null`。 */
function resolveMinShrink(autoShrink: boolean | number | undefined): number | null {
  if (autoShrink === true) {
    return MIN_SHRINK;
  }
  if (typeof autoShrink === 'number' && autoShrink > 0 && autoShrink <= 1) {
    return autoShrink;
  }
  return null;
}

function px(value: string): number {
  return Number.parseFloat(value) || 0;
}

/** 按根节点可用宽度缩小内容。每次都从原字号重新测量。 */
function fitContent(root: HTMLElement, content: HTMLElement, min: number) {
  content.style.fontSize = '';
  const natural = content.getBoundingClientRect().width;
  const style = window.getComputedStyle(root);
  const available =
    root.getBoundingClientRect().width -
    px(style.paddingLeft) -
    px(style.paddingRight) -
    px(style.borderLeftWidth) -
    px(style.borderRightWidth);
  if (available <= 0 || natural <= available + 0.5) {
    return;
  }
  const ratio = Math.max(min, available / natural);
  content.style.fontSize = `${ratio}em`;
  // 固定像素的间距不随字号缩放，再校正一次。
  const fitted = content.getBoundingClientRect().width;
  if (fitted > available + 0.5 && ratio > min) {
    content.style.fontSize = `${Math.max(min, (ratio * available) / fitted)}em`;
  }
}

/**
 * 金额展示。接收记账金额，换算规则与 `AmountInput` 一致。
 * 字号和颜色默认继承外层。
 */
export const AmountText: FC<AmountTextProps> = (props) => {
  const language = useLanguage();
  const { token } = theme.useToken();
  useAmountTextStyle();
  const { scale, rate, precision, currency } = useAmountConfig(props);
  const {
    value,
    currencyDisplay,
    symbolPosition,
    signDisplay,
    grouped,
    trimTrailingZeros,
  } = props;
  const customSymbol = resolveCustomSymbol(props.symbol);

  const invalidFactor =
    scale != null && !isPositiveFactor(scale)
      ? 'scale'
      : rate != null && !isPositiveFactor(rate)
        ? 'rate'
        : null;
  const warning = invalidFactor
    ? `${invalidFactor} 必须是大于 0 的有限数字，收到 ${invalidFactor === 'scale' ? scale : rate}`
    : isInvalidTextAmount(value)
      ? `无法识别金额 ${String(value)}`
      : null;
  useEffect(() => {
    if (warning) {
      console.warn(`[AmountText] ${warning}`);
    }
  }, [warning]);

  const result = useMemo(
    () =>
      invalidFactor
        ? null
        : toAmountParts(
            value,
            language,
            {
              scale,
              rate,
              precision,
              currency,
              currencyDisplay,
              symbolPosition,
              signDisplay,
              grouped,
              trimTrailingZeros,
            },
            customSymbol,
          ),
    [
      invalidFactor,
      value,
      language,
      scale,
      rate,
      precision,
      currency,
      currencyDisplay,
      symbolPosition,
      signDisplay,
      grouped,
      trimTrailingZeros,
      customSymbol,
    ],
  );

  const rootRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const minShrink = result ? resolveMinShrink(props.autoShrink) : null;
  const fitKey =
    minShrink == null
      ? ''
      : JSON.stringify([
          result?.parts,
          props.style,
          props.styles,
          props.className,
          props.classNames,
          typeof props.prefix === 'object' ? null : props.prefix,
          typeof props.suffix === 'object' ? null : props.suffix,
        ]);
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (minShrink == null || !root || !content) {
      return;
    }
    let active = true;
    const fit = () => {
      if (active) {
        fitContent(root, content, minShrink);
      }
    };
    fit();
    void document.fonts?.ready.then(fit);
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(root.parentElement ?? root);
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [minShrink, fitKey]);

  function renderPart(name: AmountTextSemanticName, content: ReactNode) {
    return (
      <span
        key={name}
        className={[`antd-ui-amount-text-${name}`, props.classNames?.[name]]
          .filter(Boolean)
          .join(' ')}
        style={props.styles?.[name]}
      >
        {content}
      </span>
    );
  }

  let color: string | undefined;
  let content: ReactNode = props.fallback === undefined ? '-' : props.fallback;
  if (result) {
    if (props.colored && signDisplay !== 'never') {
      const colors = typeof props.colored === 'object' ? props.colored : {};
      if (result.display > 0) {
        color = colors.positive ?? token.colorSuccess;
      } else if (result.display < 0) {
        color = colors.negative ?? token.colorError;
      }
    }
    let body: ReactNode = result.parts.map((part, index) =>
      part.type === 'literal' ? (
        <Fragment key={`literal-${index}`}>{part.value}</Fragment>
      ) : (
        renderPart(
          part.type,
          part.type === 'symbol' ? (props.symbol ?? part.value) : part.value,
        )
      ),
    );
    if (result.fixed) {
      body = (
        <span className="antd-ui-amount-text-fixed" dir="ltr">
          {body}
        </span>
      );
    }
    content = (
      <>
        {hasNode(props.prefix) ? renderPart('prefix', props.prefix) : null}
        {body}
        {hasNode(props.suffix) ? renderPart('suffix', props.suffix) : null}
      </>
    );
    if (minShrink != null) {
      // 缩在内层，外层自定义的字号仍然生效。
      content = (
        <span ref={contentRef} className="antd-ui-amount-text-content">
          {content}
        </span>
      );
    }
  }

  return (
    <span
      ref={rootRef}
      id={props.id}
      className={[
        'antd-ui-amount-text',
        minShrink != null && 'antd-ui-amount-text-fit',
        props.className,
        props.classNames?.root,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...(color ? { color } : null), ...props.style, ...props.styles?.root }}
    >
      {content}
    </span>
  );
};
