import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { InlineStyle, useIsMobile, useTranslate } from '@antd-ui/config-provider';
import { useNotice } from '@antd-ui/use-notice';
import { CheckOutlined, CopyOutlined } from '@ant-design/icons';
import { Typography, theme } from 'antd';
import {
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, FC, MouseEvent, ReactElement, ReactNode } from 'react';
import { i18n } from './i18n/index';
import { copyCss, createCopyTokenStyle, ensureCopyStyles, STYLE_ID } from './styles';
import type { OwnProps } from './types';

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

function tooltipTitle(
  tooltips: OwnProps['tooltips'],
  copied: boolean,
  copyLabel: string,
  copiedLabel: string,
): ReactNode {
  if (tooltips === false) {
    return undefined;
  }
  if (tooltips == null) {
    return copied ? copiedLabel : copyLabel;
  }
  if (Array.isArray(tooltips)) {
    return copied ? (tooltips[1] ?? tooltips[0]) : tooltips[0];
  }
  return tooltips;
}

function copiedTitle(tooltips: OwnProps['tooltips'], copiedLabel: string): ReactNode {
  if (Array.isArray(tooltips)) {
    return tooltips[1] ?? tooltips[0];
  }
  if (tooltips != null && tooltips !== false) {
    return tooltips;
  }
  return copiedLabel;
}

function disableChild(children: ReactNode, disabled: boolean): ReactNode {
  if (!disabled || !isValidElement(children)) {
    return children;
  }
  return cloneElement(children as ReactElement<{ disabled?: boolean }>, {
    disabled: true,
  });
}

function resolveCopyIcon(icon: OwnProps['icon'], copied: boolean): ReactNode {
  if (Array.isArray(icon)) {
    return copied ? (icon[1] ?? icon[0]) : icon[0];
  }
  if (copied) {
    return <CheckOutlined aria-hidden />;
  }
  return icon ?? <CopyOutlined aria-hidden />;
}

/** 复制成功后打勾、tooltip 与 toast 的默认展示时长，单位毫秒。 */
const DEFAULT_DURATION = 800;

function resolveDuration(duration: number | undefined): number {
  if (duration == null || Number.isNaN(duration)) {
    return DEFAULT_DURATION;
  }
  return Math.max(0, duration);
}

/**
 * 基于 Typography 的复制控件。
 * 默认渲染复制图标；传入 `children` 时由自定义节点触发复制，例如 `Button`。
 * 复制成功后打勾展示时长由 `duration` 控制，默认 800 毫秒。
 * 内部用 `span` 包住触发节点，再套 `@antd-ui/adaptive-tooltip`。
 * `tooltip` 默认打开，设为 `false` 时关闭提示。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。H5 默认长按出 tooltip，复制成功后仍 toast，需要放在 antd `App` 内。
 */
export const Copy: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const translate = useTranslate(i18n);
  const notice = useNotice();
  const { token } = theme.useToken();
  const disabled = props.disabled ?? false;
  const canCopy = props.text != null;
  const hasTrigger = props.children != null;
  const mobile = props.mobile;
  const tooltipMobile = mobile ?? 'longpress';
  const duration = resolveDuration(props.duration);
  const tooltipEnabled = (props.tooltip ?? true) && props.tooltips !== false;
  const toastMode = isMobile && tooltipEnabled && (mobile == null || mobile === 'toast');
  const skipTooltip = !tooltipEnabled || (isMobile && mobile === 'toast');
  const tokenStyle = useMemo(() => createCopyTokenStyle(token), [token]);
  const rootRef = useRef<HTMLSpanElement>(null);
  const hostRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const copyLabel = translate('copy');
  const copiedLabel = translate('copied');
  const title = tooltipTitle(props.tooltips, copied, copyLabel, copiedLabel);

  useEffect(() => {
    ensureCopyStyles();
    return () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || hasTrigger) {
      return;
    }
    // Typography 的 disabled 只改文字样式，不会禁用复制按钮。
    root.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
      button.disabled = disabled || !canCopy;
    });
  });

  function markCopied() {
    setCopied(true);
    if (toastMode) {
      notice.toast({
        content: copiedTitle(props.tooltips, copiedLabel),
        type: 'success',
        duration,
      });
    }
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, duration);
  }

  const copyable = {
    text: props.text,
    format: props.format,
    icon: props.icon,
    tooltips: false,
    tabIndex: -1,
    onCopy: (event?: MouseEvent<HTMLButtonElement>) => {
      markCopied();
      props.onCopy?.(event);
    },
  };

  const typography = (
    <Typography.Text
      className="antd-ui-copy-typography"
      disabled={disabled || !canCopy}
      copyable={canCopy ? copyable : false}
    />
  );

  function triggerCopy(event: MouseEvent<HTMLElement>) {
    event.stopPropagation();
    if (disabled || !canCopy || event.defaultPrevented) {
      return;
    }
    hostRef.current?.querySelector('button')?.click();
  }

  const trigger = (
    <span
      className={mergeClassName('antd-ui-copy-trigger', props.classNames?.trigger)}
      style={props.styles?.trigger}
      onClick={hasTrigger ? triggerCopy : undefined}
    >
      {hasTrigger ? (
        disableChild(props.children, disabled)
      ) : (
        <button
          type="button"
          className={mergeClassName(
            'antd-ui-copy-btn',
            copied ? 'antd-ui-copy-btn-copied' : undefined,
            props.classNames?.icon,
          )}
          style={props.styles?.icon}
          disabled={disabled || !canCopy}
          tabIndex={props.tabIndex}
          aria-label={copied ? copiedLabel : copyLabel}
          onClick={triggerCopy}
        >
          {resolveCopyIcon(props.icon, copied)}
        </button>
      )}
    </span>
  );

  const triggerNode = skipTooltip ? (
    trigger
  ) : (
    <AdaptiveTooltip title={title} mobile={tooltipMobile} duration={duration}>
      {trigger}
    </AdaptiveTooltip>
  );

  return (
    <span
      ref={rootRef}
      className={mergeClassName(
        'antd-ui-copy',
        isMobile ? 'antd-ui-copy-mobile' : undefined,
        disabled ? 'antd-ui-copy-disabled' : undefined,
        props.className,
        props.classNames?.root,
      )}
      style={mergeStyle(tokenStyle, props.style, props.styles?.root)}
    >
      <InlineStyle id={STYLE_ID} css={copyCss} />
      {triggerNode}
      <span ref={hostRef} className="antd-ui-copy-host" aria-hidden inert>
        {typography}
      </span>
    </span>
  );
};
