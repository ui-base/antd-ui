import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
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
    return <CheckCircleOutlined aria-hidden className={className} style={props.style} />;
  }
  if (props.type === 'warning') {
    return (
      <ExclamationCircleOutlined aria-hidden className={className} style={props.style} />
    );
  }
  if (props.type === 'error') {
    return <CloseCircleOutlined aria-hidden className={className} style={props.style} />;
  }
  return <InfoCircleOutlined aria-hidden className={className} style={props.style} />;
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
  duration = 2000,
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
  el.removeAttribute('style');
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
    mobileToastTimer = null;
  }
  // duration 为 0 时与 antd Message 一致：不自动关闭。
  if (duration === 0) {
    return;
  }
  mobileToastTimer = setTimeout(() => {
    el?.classList.remove('antd-ui-notice-toast-visible');
  }, duration);
}
