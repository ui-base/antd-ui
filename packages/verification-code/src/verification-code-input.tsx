import { useConfig } from '@antd-ui/config-provider';
import { ConfigProvider, Input, Space, theme } from 'antd';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { InputRef } from 'antd';
import type { AriaAttributes, ChangeEvent, FC } from 'react';
import { holdSoftKeyboard } from './focus-input';
import { normalizeCode, resolveLength } from './normalize';
import { OtpField } from './otp-field';
import type { OwnProps } from './types';
import { useVerificationCodeStyle } from './use-style';
import { useVerificationCode } from './use-verification-code';
import { SendButton } from './verification-code-button';

const DEFAULT_OTP_LENGTH = 6;

/** 取出 `Form.Item` 注入的无障碍属性。 */
function pickAria(props: object): AriaAttributes {
  return Object.fromEntries(
    Object.entries(props).filter(([key]) => key.startsWith('aria-')),
  );
}

/**
 * 验证码输入。输入框和发送按钮共用一套发送与倒计时状态，可直接放进 `Form.Item`。
 */
export const VerificationCodeInput: FC<OwnProps> = (props) => {
  const { token } = theme.useToken();
  const { isMobile } = useConfig();
  useVerificationCodeStyle();
  const { componentDisabled } = ConfigProvider.useConfig();
  const disabled = props.disabled ?? componentDisabled;
  // 禁用时同样拦住自动发送和 actionRef.send()。
  const state = useVerificationCode({
    ...props,
    sendDisabled: props.sendDisabled || disabled,
  });
  const { send, start, reset } = state;
  useImperativeHandle(props.actionRef, () => ({ send, start, reset }), [
    send,
    start,
    reset,
  ]);

  const inputRef = useRef<InputRef>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? '');
  // Form.Item 重置字段后 value 为 undefined，仍按受控处理。
  const controlled = 'value' in props;
  const value = String((controlled ? props.value : innerValue) ?? '');
  const charset = props.charset ?? 'numeric';
  const layout = props.layout ?? 'compact';
  const length =
    resolveLength(props.length) ?? (layout === 'otp' ? DEFAULT_OTP_LENGTH : undefined);
  const linkButton = layout === 'inline' || layout === 'otp';
  const aria = pickAria(props);
  const focusAfterSend = props.focusAfterSend ?? true;
  const releaseHoldRef = useRef<(handover: boolean) => void>(() => {});

  useEffect(() => {
    return () => {
      releaseHoldRef.current(false);
    };
  }, []);

  function nativeCodeInput() {
    return otpRef.current ?? inputRef.current?.input ?? null;
  }

  function focusCodeInput() {
    if (otpRef.current) {
      otpRef.current.focus();
      return;
    }
    inputRef.current?.focus({ cursor: 'end' });
  }

  function change(next: string) {
    const normalized = normalizeCode(next, charset, length);
    if (!controlled) {
      setInnerValue(normalized);
    }
    if (normalized !== value) {
      props.onChange?.(normalized);
    }
    if (
      length != null &&
      Array.from(normalized).length === length &&
      normalized !== value
    ) {
      props.onComplete?.(normalized);
    }
  }

  const button = (
    <SendButton
      state={state}
      fitInput={layout !== 'otp'}
      sendText={props.sendText}
      resendText={props.resendText}
      countdownText={props.countdownText}
      buttonProps={{
        ...props.buttonProps,
        type: props.buttonProps?.type ?? (linkButton ? 'link' : 'default'),
        size: props.buttonProps?.size ?? props.size,
        disabled: props.buttonProps?.disabled || disabled,
        className: [
          linkButton && 'antd-ui-verification-code-inline-button',
          props.buttonProps?.className,
          props.classNames?.button,
        ]
          .filter(Boolean)
          .join(' '),
        style: props.styles?.button
          ? { ...props.buttonProps?.style, ...props.styles.button }
          : props.buttonProps?.style,
        onMouseDown: (event) => {
          props.buttonProps?.onMouseDown?.(event);
          // inline 的按钮在输入框里，按下时不要让 Input 抢焦点。
          if (layout === 'inline') {
            event.preventDefault();
          }
        },
        onPointerDown: (event) => {
          props.buttonProps?.onPointerDown?.(event);
          if (layout === 'inline') {
            event.stopPropagation();
          }
        },
      }}
      onClick={(event) => {
        // 点在 suffix 上时，antd Input 会在 click 里聚焦，键盘会提前出来。
        if (layout === 'inline') {
          event.stopPropagation();
        }
        releaseHoldRef.current(false);
        const release = focusAfterSend ? holdSoftKeyboard(nativeCodeInput()) : () => {};
        releaseHoldRef.current = release;
        void (async () => {
          const ok = await send();
          release(ok && focusAfterSend);
          if (ok && focusAfterSend) {
            focusCodeInput();
          }
        })();
      }}
    />
  );

  const input = (
    <Input
      {...aria}
      ref={inputRef}
      id={props.id}
      name={props.name}
      className={['antd-ui-verification-code-input', props.classNames?.input]
        .filter(Boolean)
        .join(' ')}
      style={props.styles?.input}
      value={value}
      prefix={props.prefix}
      suffix={layout === 'inline' ? button : undefined}
      placeholder={props.placeholder}
      disabled={props.disabled}
      size={props.size}
      status={props.status}
      variant={props.variant}
      allowClear={props.allowClear ?? false}
      autoFocus={props.autoFocus}
      autoComplete={props.autoComplete ?? 'one-time-code'}
      inputMode={charset === 'numeric' ? 'numeric' : 'text'}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        change(event.target.value);
      }}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
    />
  );

  const rootClass = [
    'antd-ui-verification-code',
    layout === 'separate' && 'antd-ui-verification-code-separate',
    layout === 'otp' && 'antd-ui-verification-code-otp',
    props.className,
    props.classNames?.root,
  ]
    .filter(Boolean)
    .join(' ');
  const rootStyle = {
    ...(layout === 'separate'
      ? { '--antd-ui-verification-code-gap': `${token.paddingXS}px` }
      : null),
    ...(layout === 'otp'
      ? { '--antd-ui-verification-code-gap': `${token.marginXXS}px` }
      : null),
    ...props.style,
    ...props.styles?.root,
  };

  if (layout === 'otp') {
    return (
      <div className={rootClass} style={rootStyle}>
        <OtpField
          {...aria}
          inputRef={otpRef}
          id={props.id}
          name={props.name}
          value={value}
          length={length ?? DEFAULT_OTP_LENGTH}
          charset={charset}
          disabled={props.disabled}
          size={props.size}
          status={props.status}
          variant={props.variant}
          autoFocus={props.autoFocus}
          autoComplete={props.autoComplete ?? 'one-time-code'}
          className={props.classNames?.input}
          style={props.styles?.input}
          onChange={change}
          onFocus={props.onFocus}
          onBlur={props.onBlur}
        />
        {button}
      </div>
    );
  }

  if (layout === 'inline') {
    return (
      <div className={rootClass} style={rootStyle}>
        {input}
      </div>
    );
  }
  if (layout === 'separate') {
    return (
      <div className={rootClass} style={rootStyle}>
        {input}
        {button}
      </div>
    );
  }
  return (
    <Space.Compact
      block
      className={rootClass}
      style={rootStyle}
      size={props.size ?? (isMobile ? 'medium' : undefined)}
    >
      {input}
      {button}
    </Space.Compact>
  );
};
