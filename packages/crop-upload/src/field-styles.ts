import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-crop-upload-field-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成字段布局使用的 CSS 变量。 */
export function createCropUploadFieldTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-crop-upload-field-radius': px(token.borderRadiusLG),
    '--antd-ui-crop-upload-field-border': token.colorBorder,
    '--antd-ui-crop-upload-field-bg': token.colorFillAlter,
    '--antd-ui-crop-upload-field-text': token.colorTextSecondary,
    '--antd-ui-crop-upload-field-heading': token.colorText,
    '--antd-ui-crop-upload-field-primary': token.colorPrimary,
    '--antd-ui-crop-upload-field-error': token.colorError,
    '--antd-ui-crop-upload-field-gap': px(token.marginSM),
    '--antd-ui-crop-upload-field-mask': token.colorBgMask,
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const cropUploadFieldCss = `
.antd-ui-crop-upload-field-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--antd-ui-crop-upload-field-gap, 12px);
  max-width: 100%;
}

.antd-ui-crop-upload-field-button {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--antd-ui-crop-upload-field-gap, 12px);
}

.antd-ui-crop-upload-field-button-item,
.antd-ui-crop-upload-field-previews {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--antd-ui-crop-upload-field-gap, 12px);
}

.antd-ui-crop-upload-thumb,
.antd-ui-crop-upload-preview-wrap {
  position: relative;
  display: inline-flex;
  overflow: visible;
}

.antd-ui-crop-upload-field-preview {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
  border: 1px dashed var(--antd-ui-crop-upload-field-border, #d9d9d9);
  background: var(--antd-ui-crop-upload-field-bg, #fafafa);
  color: var(--antd-ui-crop-upload-field-text, rgba(0, 0, 0, 0.45));
  border-radius: var(--antd-ui-crop-upload-field-radius, 8px);
  font-size: 18px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.02);
  transition: border-color 0.2s, color 0.2s, box-shadow 0.2s;
}

.antd-ui-crop-upload-field-preview:hover {
  border-color: var(--antd-ui-crop-upload-field-primary, #1677ff);
  color: var(--antd-ui-crop-upload-field-primary, #1677ff);
}

.antd-ui-crop-upload-field-preview-round {
  border-radius: 50%;
}

.antd-ui-crop-upload-field-preview img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.antd-ui-crop-upload-field-preview-clickable {
  cursor: pointer;
  border: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.antd-ui-crop-upload-field-preview-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: var(--antd-ui-crop-upload-field-mask, rgba(0, 0, 0, 0.45));
  opacity: 0;
  transition: opacity 0.2s;
  border-radius: inherit;
}

.antd-ui-crop-upload-field-preview-mask svg {
  font-size: 18px;
}

@media (hover: hover) {
  .antd-ui-crop-upload-field-preview-clickable:hover .antd-ui-crop-upload-field-preview-mask {
    opacity: 1;
  }
}

.antd-ui-crop-upload-thumb-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.2s, background 0.2s;
}

.antd-ui-crop-upload-thumb-remove:hover {
  background: var(--antd-ui-crop-upload-field-error, #ff4d4f);
}

@media (hover: hover) {
  .antd-ui-crop-upload-thumb:hover .antd-ui-crop-upload-thumb-remove {
    opacity: 1;
  }
}

@media (hover: none) {
  .antd-ui-crop-upload-thumb-remove {
    opacity: 1;
  }
}

.antd-ui-crop-upload-card-trigger {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  color: var(--antd-ui-crop-upload-field-text, rgba(0, 0, 0, 0.45));
  transition: color 0.2s;
}

.antd-ui-crop-upload-card-trigger-icon {
  font-size: 20px;
}

.antd-ui-crop-upload-card-trigger-text {
  font-size: 14px;
  line-height: 1;
}

[class*='-upload-select']:hover .antd-ui-crop-upload-card-trigger {
  color: var(--antd-ui-crop-upload-field-primary, #1677ff);
}

.antd-ui-crop-upload-select-wrap {
  display: inline-flex;
}

.antd-ui-crop-upload-select-card [class*='-upload-select'] {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--antd-ui-crop-upload-preview-width, 102px);
  height: var(--antd-ui-crop-upload-preview-height, 102px);
  margin: 0;
  border: 1px dashed var(--antd-ui-crop-upload-field-border, #d9d9d9);
  border-radius: var(--antd-ui-crop-upload-field-radius, 8px);
  background: var(--antd-ui-crop-upload-field-bg, #fafafa);
  cursor: pointer;
  transition: border-color 0.2s;
}

.antd-ui-crop-upload-select-card [class*='-upload-select'] > span {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
}

.antd-ui-crop-upload-select-card [class*='-upload-select']:hover {
  border-color: var(--antd-ui-crop-upload-field-primary, #1677ff);
}

.antd-ui-crop-upload-select-circle [class*='-upload-select'] {
  border-radius: 50%;
}

.antd-ui-crop-upload-field-dragger {
  display: flex;
  flex-direction: column;
  gap: var(--antd-ui-crop-upload-field-gap, 12px);
  width: 100%;
}

.antd-ui-crop-upload-field-dragger [class*='-upload-drag-icon'] {
  color: var(--antd-ui-crop-upload-field-primary, #1677ff);
  font-size: 48px;
  line-height: 1;
}

.antd-ui-crop-upload-field-dragger [class*='-upload-drag-icon'] svg {
  display: inline-block;
}

.antd-ui-crop-upload-field-dragger-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--antd-ui-crop-upload-field-gap, 12px);
}

.antd-ui-crop-upload-spin {
  animation: antd-ui-crop-upload-spin 0.8s linear infinite;
}

@keyframes antd-ui-crop-upload-spin {
  to {
    transform: rotate(360deg);
  }
}

.antd-ui-crop-upload-mobile-remove {
  position: absolute;
  top: -6px;
  right: -6px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: #fff;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 0 0 1px #fff;
}

.antd-ui-crop-upload-field-remove {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--antd-ui-crop-upload-field-text, rgba(0, 0, 0, 0.45));
  font-size: 14px;
  line-height: 1.4;
  cursor: pointer;
}

.antd-ui-crop-upload-field-remove:hover {
  color: var(--antd-ui-crop-upload-field-error, #ff4d4f);
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureCropUploadFieldStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = cropUploadFieldCss;
}
