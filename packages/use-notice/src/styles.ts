export const STYLE_ID = 'antd-ui-use-notice-style';

export const noticeCss = `
.ant-modal.antd-ui-notice-modal {
  border-radius: var(--antd-ui-notice-border-radius, 8px);
  overflow: hidden;
  background: var(--antd-ui-notice-color-bg, #fff);
  color: var(--antd-ui-notice-color-text, rgba(0, 0, 0, 0.88));
  font-family: var(--antd-ui-notice-font-family, inherit);
}

.ant-modal.antd-ui-notice-modal .ant-modal-container,
.antd-ui-notice-container {
  padding: 0;
  border-radius: var(--antd-ui-notice-border-radius, 8px);
  overflow: hidden;
  background: var(--antd-ui-notice-color-bg, #fff);
}

.ant-modal.antd-ui-notice-modal .ant-modal-body,
.antd-ui-notice-body {
  padding: 0;
}

.antd-ui-notice-modal .ant-modal-confirm-body-wrapper {
  display: flex;
  flex-direction: column;
}

.antd-ui-notice-modal .ant-modal-confirm-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--antd-ui-notice-margin-xs, 8px);
  padding: var(--antd-ui-notice-padding-md, 20px) var(--antd-ui-notice-padding, 16px)
    var(--antd-ui-notice-padding, 16px);
  text-align: center;
}

.antd-ui-notice-modal .ant-modal-confirm-paragraph {
  max-width: none;
  row-gap: var(--antd-ui-notice-margin-xs, 8px);
}

.antd-ui-notice-modal .ant-modal-confirm-title {
  margin: 0;
  color: var(--antd-ui-notice-color-text, rgba(0, 0, 0, 0.88));
  font-size: var(--antd-ui-notice-font-size-lg, 16px);
  font-weight: var(--antd-ui-notice-font-weight-strong, 600);
  line-height: var(--antd-ui-notice-line-height, 1.5);
  text-align: center;
}

.antd-ui-notice-modal .ant-modal-confirm-content {
  margin: 0;
  color: var(--antd-ui-notice-color-text, rgba(0, 0, 0, 0.88));
  font-size: var(--antd-ui-notice-font-size, 14px);
  line-height: var(--antd-ui-notice-line-height, 1.5);
  text-align: center;
}

.antd-ui-notice-actions {
  display: flex;
  border-top: 1px solid var(--antd-ui-notice-color-split, rgba(5, 5, 5, 0.06));
}

.antd-ui-notice-action-cancel,
.antd-ui-notice-action-info,
.antd-ui-notice-action-success,
.antd-ui-notice-action-warning,
.antd-ui-notice-action-error {
  flex: 1;
  min-height: var(--antd-ui-notice-control-height, 40px);
  margin: 0;
  border: 0;
  background: var(--antd-ui-notice-color-bg, #fff);
  padding: var(--antd-ui-notice-padding-sm, 12px) var(--antd-ui-notice-margin-xs, 8px);
  font-family: inherit;
  font-size: var(--antd-ui-notice-font-size-lg, 16px);
  font-weight: var(--antd-ui-notice-font-weight-strong, 600);
  line-height: var(--antd-ui-notice-line-height, 1.5);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.antd-ui-notice-action-cancel:active,
.antd-ui-notice-action-info:active,
.antd-ui-notice-action-success:active,
.antd-ui-notice-action-warning:active,
.antd-ui-notice-action-error:active {
  background: var(--antd-ui-notice-color-fill, rgba(0, 0, 0, 0.06));
}

.antd-ui-notice-action-cancel {
  color: var(--antd-ui-notice-color-text-secondary, rgba(0, 0, 0, 0.65));
  font-weight: 400;
}

.antd-ui-notice-action-info {
  color: var(--antd-ui-notice-color-info, #1677ff);
}

.antd-ui-notice-action-success {
  color: var(--antd-ui-notice-color-success, #52c41a);
}

.antd-ui-notice-action-warning {
  color: var(--antd-ui-notice-color-warning, #faad14);
}

.antd-ui-notice-action-error {
  color: var(--antd-ui-notice-color-error, #ff4d4f);
}

.antd-ui-notice-actions > button + button {
  border-left: 1px solid var(--antd-ui-notice-color-split, rgba(5, 5, 5, 0.06));
}

.antd-ui-notice-toast-root {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--antd-ui-notice-margin-xs, 8px);
  max-width: min(70vw, 280px);
  min-width: 120px;
  padding: var(--antd-ui-notice-padding, 16px) var(--antd-ui-notice-padding-md, 20px);
  border-radius: var(--antd-ui-notice-border-radius, 8px);
  background: var(--antd-ui-notice-toast-bg, rgba(0, 0, 0, 0.85));
  color: var(--antd-ui-notice-toast-color, #fff);
  font-family: var(--antd-ui-notice-font-family, inherit);
  font-size: var(--antd-ui-notice-font-size, 14px);
  line-height: var(--antd-ui-notice-line-height, 1.5);
  text-align: center;
  pointer-events: none;
  transform: translate(-50%, -50%) scale(0.96);
  opacity: 0;
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.antd-ui-notice-toast-visible {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

.antd-ui-notice-toast-icon {
  flex-shrink: 0;
  font-size: 28px;
}

.antd-ui-notice-toast-icon-info {
  color: var(--antd-ui-notice-color-info, #1677ff);
}

.antd-ui-notice-toast-icon-success {
  color: var(--antd-ui-notice-color-success, #52c41a);
}

.antd-ui-notice-toast-icon-warning {
  color: var(--antd-ui-notice-color-warning, #faad14);
}

.antd-ui-notice-toast-icon-error {
  color: var(--antd-ui-notice-color-error, #ff4d4f);
}

.antd-ui-notice-toast-text {
  word-break: break-word;
}

.ant-notification.ant-notification-top:has(.antd-ui-notice-mobile) {
  width: 100vw !important;
  max-width: 100vw !important;
  /* H5 通知贴近视口顶部；有刘海时避开安全区。 */
  padding-top: max(8px, env(safe-area-inset-top, 0px)) !important;
}

.ant-notification .ant-notification-notice.antd-ui-notice-mobile {
  width: min(420px, calc(100vw - 24px)) !important;
  max-width: min(420px, calc(100vw - 24px)) !important;
  margin-inline: 0 !important;
  border-radius: var(--antd-ui-notice-border-radius, 8px);
  box-shadow: var(--antd-ui-notice-box-shadow, 0 6px 16px 0 rgba(0, 0, 0, 0.08));
}
`;

/** 注入移动端反馈样式，重复调用只会插入一次。 */
export function ensureNoticeStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = noticeCss;
  document.head.appendChild(style);
}
