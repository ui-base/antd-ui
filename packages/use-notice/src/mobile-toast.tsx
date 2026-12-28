import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import { createRoot, type Root } from 'react-dom/client';
import type { CSSProperties, FC, ReactNode } from 'react';
import { pickSemanticClass, pickSemanticStyle } from './semantic.ts';
import { applyNoticeTokenStyle } from './token.ts';
import type { NoticeType } from './types.ts';
import { ensureNoticeStyles } from './styles.ts';

type ToastIconProps = {
  type: NoticeType;
  className?: string;
  style?: CSSProperties;
};

const ToastIcon: FC<ToastIconProps> = (props) => {
  const className = [
    'antd-ui-notice-toast-icon',
    `antd-ui-notice-toast-icon-${props.type}`,
    props.className,
  ]
    .filter(Boolean)
    .join(' ');
  if (props.type === 'success') {
    return (
      <svg
        className={className}
        style={props.style}
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M8 12.5 10.8 15 16 9.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (props.type === 'warning') {
    return (
      <svg
        className={className}
        style={props.style}
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 4.5 21 19.5H3L12 4.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M12 10v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="16.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (props.type === 'error') {
    return (
      <svg
        className={className}
        style={props.style}
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M9 9l6 6M15 9l-6 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      className={className}
      style={props.style}
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="8" r="1" fill="currentColor" />
    </svg>
  );
};

type MobileToastContentProps = {
  content: ReactNode;
  type: NoticeType;
  classNames?: NoticeStyleConfig['classNames'];
  styles?: NoticeStyleConfig['styles'];
};

const MobileToastContent: FC<MobileToastContentProps> = (props) => {
  return (
    <>
      <ToastIcon
        type={props.type}
        className={pickSemanticClass(props.classNames, 'icon', 'toastIcon')}
        style={pickSemanticStyle(props.styles, 'icon', 'toastIcon')}
      />
      <span
        className={[
          'antd-ui-notice-toast-text',
          pickSemanticClass(props.classNames, 'title', 'toastContent'),
        ]
          .filter(Boolean)
          .join(' ')}
        style={pickSemanticStyle(props.styles, 'title', 'toastContent')}
      >
        {props.content}
      </span>
    </>
  );
};

export type ShowMobileToastOptions = NoticeStyleConfig & {
  tokenStyle: CSSProperties;
};

let mobileToastTimer: ReturnType<typeof setTimeout> | null = null;
let mobileToastRoot: Root | null = null;

/** 在移动端展示居中轻提示。 */
export function showMobileToast(
  content: ReactNode,
  type: NoticeType,
  duration = 2,
  options?: ShowMobileToastOptions,
): void {
  if (typeof document === 'undefined') {
    return;
  }

  ensureNoticeStyles();

  let el = document.getElementById('antd-ui-notice-mobile-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'antd-ui-notice-mobile-toast';
    document.body.appendChild(el);
    mobileToastRoot = createRoot(el);
  }
  mobileToastRoot ??= createRoot(el);

  el.className = [
    'antd-ui-notice-toast-root',
    options?.className,
    pickSemanticClass(options?.classNames, 'root', 'toast'),
  ]
    .filter(Boolean)
    .join(' ');
  el.classList.remove('antd-ui-notice-toast-visible');
  if (options?.tokenStyle) {
    applyNoticeTokenStyle(el, options.tokenStyle);
  }
  Object.assign(el.style, pickSemanticStyle(options?.styles, 'root', 'toast'));

  mobileToastRoot.render(
    <MobileToastContent
      content={content}
      type={type}
      classNames={options?.classNames}
      styles={options?.styles}
    />,
  );

  requestAnimationFrame(() => {
    el?.classList.add('antd-ui-notice-toast-visible');
  });

  if (mobileToastTimer) {
    clearTimeout(mobileToastTimer);
  }
  mobileToastTimer = setTimeout(() => {
    el?.classList.remove('antd-ui-notice-toast-visible');
  }, duration * 1000);
}
