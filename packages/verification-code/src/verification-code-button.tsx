import { SendOutlined } from '@ant-design/icons';
import { useLanguage, useTranslate } from '@antd-ui/config-provider';
import { Button } from 'antd';
import { useImperativeHandle, useRef } from 'react';
import type { FC, MouseEvent, ReactNode } from 'react';
import { i18n } from './i18n/index';
import type { VerificationCodeButtonProps, VerificationCodeState } from './types';
import { formatShortSeconds, useShortCountdown } from './use-short-countdown';
import { useVerificationCodeStyle } from './use-style';
import { useVerificationCode } from './use-verification-code';

type SendButtonProps = Pick<
  VerificationCodeButtonProps,
  'sendText' | 'resendText' | 'countdownText' | 'buttonProps'
> & {
  state: VerificationCodeState;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** 与输入框在同一行。空间不足时内置倒计时文案只显示秒数。 */
  fitInput?: boolean;
};

/** 由外部状态驱动的发送按钮。 */
export const SendButton: FC<SendButtonProps> = (props) => {
  const translate = useTranslate(i18n);
  useVerificationCodeStyle();
  const language = useLanguage();
  const { state, buttonProps } = props;
  const countdown =
    state.remaining > 0 && !props.countdownText
      ? translate('countdown', { seconds: state.remaining })
      : '';
  const buttonRef = useRef<HTMLButtonElement>(null);
  const short = useShortCountdown(buttonRef, props.fitInput ? countdown : '');

  let text: ReactNode;
  if (state.remaining > 0) {
    if (props.countdownText) {
      text = props.countdownText(state.remaining);
    } else {
      text = short ? formatShortSeconds(state.remaining, language) : countdown;
    }
  } else if (state.sent) {
    text = props.resendText ?? translate('resend');
  } else {
    text = props.sendText ?? translate('send');
  }

  return (
    <Button
      aria-label={short ? countdown : undefined}
      {...buttonProps}
      ref={buttonRef}
      icon={
        buttonProps && 'icon' in buttonProps ? (
          buttonProps.icon
        ) : (
          <SendOutlined aria-hidden />
        )
      }
      className={['antd-ui-verification-code-button', buttonProps?.className]
        .filter(Boolean)
        .join(' ')}
      // 发送中只显示加载态，antd 会拦住重复点击。
      disabled={
        buttonProps?.disabled ||
        (!state.canSend && !state.sending) ||
        buttonProps?.disabled
      }
      loading={state.sending}
      onClick={(event) => {
        if (props.onClick) {
          props.onClick(event);
        } else {
          void state.send();
        }
      }}
    >
      {text}
    </Button>
  );
};

/** 独立的发送验证码按钮，可搭配 `Input.OTP` 等任意输入组件。 */
export const VerificationCodeButton: FC<VerificationCodeButtonProps> = (props) => {
  const state = useVerificationCode(props);
  const { send, start, reset } = state;
  useImperativeHandle(props.actionRef, () => ({ send, start, reset }), [
    send,
    start,
    reset,
  ]);
  return (
    <SendButton
      state={state}
      sendText={props.sendText}
      resendText={props.resendText}
      countdownText={props.countdownText}
      buttonProps={props.buttonProps}
    />
  );
};
