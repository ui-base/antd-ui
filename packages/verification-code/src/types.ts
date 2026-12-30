import type { ButtonProps, InputProps } from 'antd';
import type { CSSProperties, FocusEventHandler, ReactNode, Ref } from 'react';

/**
 * 发送结果。
 * 返回数字时作为本次倒计时秒数；返回 `false` 表示取消，不开始倒计时；其余情况使用 `countdown`。
 */
export type SendCodeResult = number | boolean | void;

/** 发送与倒计时的配置。 */
export type VerificationCodeOptions = {
  /**
   * 发送验证码。成功后开始倒计时；抛出错误或返回被拒绝的 Promise 时不开始倒计时。
   */
  onSend: () => SendCodeResult | Promise<SendCodeResult>;
  /**
   * 发送前的检查，例如校验手机号。返回 `false` 或抛出错误时不发送。
   */
  beforeSend?: () => boolean | void | Promise<boolean | void>;
  /**
   * 倒计时秒数。
   * 默认值：`60`
   */
  countdown?: number;
  /**
   * 传入后把倒计时截止时间存进 `localStorage`，刷新或重新挂载后继续计时。
   * 相同的 key 会共享倒计时，可按场景或手机号区分，如 `login:13800000000`。
   */
  persistKey?: string;
  /**
   * 自动发送一次，每个 `persistKey` 分别计算。
   * 已经发送成功过或存在尚未结束的倒计时时不发送。
   * 默认值：`false`
   */
  autoSend?: boolean;
  /**
   * 禁止发送。
   * 默认值：`false`
   */
  sendDisabled?: boolean;
  /**
   * 发送成功后触发，参数是本次倒计时秒数。
   * 发送途中 `persistKey` 变化时，倒计时记在原来的 key 上，不触发该回调。
   */
  onSent?: (seconds: number) => void;
  /** 发送失败时触发。未传时错误会输出到控制台。 */
  onError?: (error: unknown) => void;
  /** 倒计时自然结束时触发。 */
  onCountdownEnd?: () => void;
};

/** 可主动调用的操作。 */
export type VerificationCodeActions = {
  /**
   * 发送验证码，成功返回 `true`。
   * 发送中、倒计时中、被禁止或发送途中 `persistKey` 变化时返回 `false`。
   */
  send: () => Promise<boolean>;
  /** 不经过发送，直接开始倒计时。未传秒数时使用 `countdown`。 */
  start: (seconds?: number) => void;
  /** 清除倒计时和已发送状态。 */
  reset: () => void;
};

/** 发送与倒计时的状态。 */
export type VerificationCodeState = VerificationCodeActions & {
  /** 是否正在发送。 */
  sending: boolean;
  /** 剩余秒数，`0` 表示不在倒计时。 */
  remaining: number;
  /** 是否已经发送过。 */
  sent: boolean;
  /** 当前能否发送。 */
  canSend: boolean;
};

type ButtonTextProps = {
  /** 首次发送的按钮文字。未传时使用内置文案。 */
  sendText?: ReactNode;
  /** 再次发送的按钮文字。未传时使用内置文案。 */
  resendText?: ReactNode;
  /**
   * 倒计时中的按钮文字。未传时使用内置文案。
   * 内置文案在输入框空间不足时只显示秒数，自定义文案始终原样显示。
   */
  countdownText?: (seconds: number) => ReactNode;
  /**
   * 透传给发送按钮的 antd `Button` 参数。
   * `icon` 默认为发送图标，传 `null` 可隐藏。
   */
  buttonProps?: Omit<ButtonProps, 'onClick' | 'loading' | 'children' | 'htmlType'>;
};

/** `VerificationCodeButton` 自身 props。 */
export type VerificationCodeButtonProps = VerificationCodeOptions &
  ButtonTextProps & {
    /** 操作句柄。 */
    actionRef?: Ref<VerificationCodeActions>;
  };

/** 可输入的字符：`numeric` 仅数字，`alphanumeric` 字母和数字，`any` 不限制。 */
export type VerificationCodeCharset = 'numeric' | 'alphanumeric' | 'any';

/** 布局：`compact` 紧贴，`separate` 分开，`inline` 按钮在输入框内，`otp` 分格输入且按钮在下方。 */
export type VerificationCodeLayout = 'compact' | 'separate' | 'inline' | 'otp';

/** 可覆盖样式的语义化节点。`otp` 布局下 `input` 作用于每个格子。 */
export type VerificationCodeSemanticName = 'root' | 'input' | 'button';

/** `VerificationCodeInput` 自身 props。可直接放进 `Form.Item`。 */
export type OwnProps = VerificationCodeOptions &
  ButtonTextProps & {
    /** 当前验证码。传入该属性即为受控，`undefined` 或 `null` 视为空。 */
    value?: string | null;
    /** 非受控初始值。 */
    defaultValue?: string;
    /** 验证码变化时触发。 */
    onChange?: (value: string) => void;
    /** 输入达到 `length` 位时触发。 */
    onComplete?: (value: string) => void;
    /** 验证码位数。未传时不限制，`otp` 布局下默认为 `6`。 */
    length?: number;
    /**
     * 可输入的字符。粘贴时会自动去掉不符合的字符。
     * 默认值：`numeric`
     */
    charset?: VerificationCodeCharset;
    /**
     * 布局。
     * 默认值：`compact`
     */
    layout?: VerificationCodeLayout;
    /**
     * 发送成功后聚焦输入框并激活键盘。
     * 默认值：`true`
     */
    focusAfterSend?: boolean;
    /** 操作句柄。 */
    actionRef?: Ref<VerificationCodeActions>;
    /** 占位文字。`otp` 布局下不生效。 */
    placeholder?: string;
    /** 输入框前缀。`otp` 布局下不生效。 */
    prefix?: ReactNode;
    /** 禁用输入和发送，包括自动发送和 `actionRef.send()`。未传时跟随全局。 */
    disabled?: boolean;
    /** 尺寸。未传时跟随全局。 */
    size?: InputProps['size'];
    /** 校验状态。 */
    status?: InputProps['status'];
    /** 形态变体。 */
    variant?: InputProps['variant'];
    /**
     * 是否允许清空。`otp` 布局下不生效。
     * 默认值：`false`
     */
    allowClear?: boolean;
    /** 自动聚焦。 */
    autoFocus?: boolean;
    /**
     * 原生 `autocomplete`。默认标记为一次性验证码，支持填入短信验证码，并减少浏览器提示历史输入。
     * 默认值：`one-time-code`
     */
    autoComplete?: string;
    /** 输入框 `id`，便于 `Form.Item` 关联 label。 */
    id?: string;
    /** 原生 `name`。 */
    name?: string;
    /** 失焦。 */
    onBlur?: FocusEventHandler<HTMLInputElement>;
    /** 聚焦。 */
    onFocus?: FocusEventHandler<HTMLInputElement>;
    /** 根节点额外 class。 */
    className?: string;
    /** 根节点额外 style。 */
    style?: CSSProperties;
    /** 语义化节点 className。 */
    classNames?: Partial<Record<VerificationCodeSemanticName, string>>;
    /** 语义化节点 style。 */
    styles?: Partial<Record<VerificationCodeSemanticName, CSSProperties>>;
  };
