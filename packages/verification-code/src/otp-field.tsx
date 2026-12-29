import { ConfigProvider, Form, theme } from 'antd';
import { createContext, useContext, useRef, useState } from 'react';
import type { GlobalToken, InputProps } from 'antd';
import type {
  AriaAttributes,
  Context,
  CSSProperties,
  FC,
  FocusEventHandler,
  Ref,
} from 'react';
import { normalizeCode } from './normalize';
import type { VerificationCodeCharset } from './types';

type FormStatusContext = Context<{ status?: string }>;

// `Form.Item.useStatus()` 在表单外调用会告警，这里直接读它附带的上下文。
const formStatusContext: FormStatusContext =
  (Form.Item.useStatus as { Context?: FormStatusContext }).Context ??
  createContext<{ status?: string }>({});

type OwnProps = AriaAttributes & {
  inputRef: Ref<HTMLInputElement>;
  id?: string;
  name?: string;
  value: string;
  length: number;
  charset: VerificationCodeCharset;
  disabled?: boolean;
  size?: InputProps['size'];
  status?: InputProps['status'];
  variant?: InputProps['variant'];
  autoFocus?: boolean;
  autoComplete: string;
  className?: string;
  style?: CSSProperties;
  onChange: (value: string) => void;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
};

function statusColors(token: GlobalToken, status: string | undefined) {
  if (status === 'error') {
    return {
      color: token.colorError,
      hover: token.colorErrorBorderHover,
      outline: token.colorErrorOutline,
      bg: token.colorErrorBg,
      hoverBg: token.colorErrorBgHover,
      text: token.colorErrorText,
    };
  }
  if (status === 'warning') {
    return {
      color: token.colorWarning,
      hover: token.colorWarningBorderHover,
      outline: token.colorWarningOutline,
      bg: token.colorWarningBg,
      hoverBg: token.colorWarningBgHover,
      text: token.colorWarningText,
    };
  }
  return undefined;
}

/** 按 antd 输入框的形态和状态生成格子用到的 CSS 变量。 */
function cellVars(
  token: GlobalToken,
  size: InputProps['size'],
  variant: InputProps['variant'],
  status: string | undefined,
  disabled: boolean,
): CSSProperties {
  const [cellSize, fontSize, radius] =
    size === 'small'
      ? [token.controlHeightSM, token.fontSize, token.borderRadiusSM]
      : size === 'large'
        ? [token.controlHeightLG, token.fontSizeLG, token.borderRadiusLG]
        : [token.controlHeight, token.fontSize, token.borderRadius];
  const tone = statusColors(token, status);
  const none = 'transparent';
  const line = `${token.lineWidth}px`;
  const active = tone?.color ?? token.colorPrimary;
  const shadow = `0 0 0 ${token.controlOutlineWidth}px ${tone?.outline ?? token.controlOutline}`;

  let look = {
    color: token.colorText,
    bg: token.colorBgContainer,
    border: tone?.color ?? token.colorBorder,
    hoverBg: token.colorBgContainer,
    hoverBorder: tone?.hover ?? token.colorPrimaryHover,
    activeBg: token.colorBgContainer,
    activeBorder: active,
    activeShadow: shadow,
    borderWidth: line,
    radius: `${radius}px`,
  };
  if (variant === 'filled') {
    look = {
      ...look,
      color: tone?.text ?? token.colorText,
      bg: tone?.bg ?? token.colorFillTertiary,
      border: none,
      hoverBg: tone?.hoverBg ?? token.colorFillSecondary,
      hoverBorder: none,
      activeShadow: 'none',
    };
  } else if (variant === 'borderless') {
    look = {
      ...look,
      color: tone?.color ?? token.colorText,
      bg: none,
      border: none,
      hoverBg: none,
      hoverBorder: none,
      activeBg: none,
      activeShadow: 'none',
    };
  } else if (variant === 'underlined') {
    look = {
      ...look,
      borderWidth: `0 0 ${line}`,
      radius: '0',
      activeShadow: 'none',
    };
  }
  if (disabled) {
    const plain = variant === 'borderless' || variant === 'underlined';
    const bg = plain ? look.bg : token.colorBgContainerDisabled;
    const border = plain ? look.border : (tone?.color ?? token.colorBorderDisabled);
    look = { ...look, color: token.colorTextDisabled, bg, border, hoverBg: bg };
    look.hoverBorder = border;
  }

  const vars: Record<string, string> = {
    'cell-gap': `${token.paddingXS}px`,
    'cell-size': `${cellSize}px`,
    'cell-font': token.fontFamily,
    'cell-font-size': `${fontSize}px`,
    'cell-color': look.color,
    'cell-bg': look.bg,
    'cell-border': look.border,
    'cell-border-width': look.borderWidth,
    'cell-radius': look.radius,
    'cell-hover-bg': look.hoverBg,
    'cell-hover-border': look.hoverBorder,
    'cell-active-bg': look.activeBg,
    'cell-active-border': look.activeBorder,
    'cell-active-shadow': look.activeShadow,
    'cell-selected-bg': token.colorPrimaryBg,
    'caret-width': line,
    'duration': token.motionDurationMid,
  };
  return Object.fromEntries(
    Object.entries(vars).map(([key, value]) => [
      `--antd-ui-verification-code-${key}`,
      value,
    ]),
  );
}

/**
 * 光标固定在末尾，输入和删除都按顺序进行。
 * 允许时保留全选，便于一次清空或复制。返回当前是否全选。
 */
function normalizeSelection(input: HTMLInputElement, allowAll: boolean): boolean {
  const end = input.value.length;
  if (allowAll && end > 0 && input.selectionStart === 0 && input.selectionEnd === end) {
    return true;
  }
  if (input.selectionStart !== end || input.selectionEnd !== end) {
    input.setSelectionRange(end, end);
  }
  return false;
}

/** 分格输入。一个透明输入框接收全部输入，格子只负责展示。 */
export const OtpField: FC<OwnProps> = (props) => {
  const {
    inputRef,
    id,
    name,
    value,
    length,
    charset,
    disabled: customDisabled,
    size,
    status,
    variant,
    autoFocus,
    autoComplete,
    className,
    style,
    onChange,
    onFocus,
    onBlur,
    ...aria
  } = props;
  const { token } = theme.useToken();
  const config = useContext(ConfigProvider.ConfigContext);
  const { componentDisabled, componentSize } = ConfigProvider.useConfig();
  const formStatus = useContext(formStatusContext).status;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>();
  const [selected, setSelected] = useState(false);
  // 用 Tab 聚焦时浏览器会自动全选，只保留聚焦之后由用户触发的全选。
  const interactedRef = useRef(false);

  const disabled = customDisabled ?? componentDisabled ?? false;
  const mergedStatus =
    status ??
    formStatus ??
    (String(aria['aria-invalid']) === 'true' ? 'error' : undefined);
  const mergedVariant =
    variant ?? config.otp?.variant ?? config.input?.variant ?? config.variant;
  const chars = Array.from(value).slice(0, length);
  const activeIndex = focused && !disabled ? Math.min(chars.length, length - 1) : -1;

  return (
    <div
      className="antd-ui-verification-code-cells"
      style={cellVars(
        token,
        size ?? componentSize,
        mergedVariant,
        mergedStatus,
        disabled,
      )}
    >
      {Array.from({ length }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={[
            'antd-ui-verification-code-cell',
            index === activeIndex && 'antd-ui-verification-code-cell-active',
            selected &&
              focused &&
              chars[index] != null &&
              'antd-ui-verification-code-cell-selected',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          style={style}
        >
          {chars[index]}
        </span>
      ))}
      <input
        {...aria}
        aria-invalid={aria['aria-invalid'] ?? (mergedStatus === 'error' || undefined)}
        ref={inputRef}
        id={id}
        name={name}
        type="text"
        value={draft ?? value}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode={charset === 'numeric' ? 'numeric' : 'text'}
        onChange={(event) => {
          setSelected(false);
          if (draft != null) {
            setDraft(event.target.value);
          } else {
            onChange(event.target.value);
          }
        }}
        onCompositionStart={(event) => {
          if (charset !== 'numeric') {
            setDraft(event.currentTarget.value);
          }
        }}
        onCompositionEnd={(event) => {
          if (charset === 'numeric') {
            return;
          }
          setDraft(undefined);
          onChange(event.currentTarget.value);
        }}
        onPaste={(event) => {
          // 粘贴完整验证码时直接替换已有内容。
          const pasted = normalizeCode(
            event.clipboardData.getData('text'),
            charset,
            undefined,
          );
          if (Array.from(pasted).length >= length) {
            event.preventDefault();
            setSelected(false);
            onChange(pasted);
          }
        }}
        onKeyDown={(event) => {
          interactedRef.current = true;
          // 全选后按方向键回到末尾。
          if (selected && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            setSelected(normalizeSelection(event.currentTarget, false));
          }
        }}
        onPointerDown={() => {
          if (focused) {
            interactedRef.current = true;
          }
        }}
        onContextMenu={() => {
          interactedRef.current = true;
        }}
        onSelect={(event) => {
          if (draft == null) {
            setSelected(normalizeSelection(event.currentTarget, interactedRef.current));
          }
        }}
        onFocus={(event) => {
          setFocused(true);
          normalizeSelection(event.currentTarget, interactedRef.current);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          interactedRef.current = false;
          setSelected(false);
          setFocused(false);
          onBlur?.(event);
        }}
      />
    </div>
  );
};
