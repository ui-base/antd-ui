import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

export const STYLE_ID = 'antd-ui-crop-upload-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成裁剪上传使用的 CSS 变量。 */
export function createCropUploadTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-crop-upload-color-text': token.colorText,
    '--antd-ui-crop-upload-border-radius': px(token.borderRadiusLG),
    '--antd-ui-crop-upload-padding': px(token.paddingSM),
    '--antd-ui-crop-upload-gap': px(token.marginSM),
  } as CSSProperties;
}

/** 组件样式。渲染时写入页面，SSR 首屏也能用到。 */
export const cropUploadCss = `
.antd-ui-crop-upload-dialog-body {
  display: flex;
  flex-direction: column;
  gap: var(--antd-ui-crop-upload-gap, 12px);
}

.antd-ui-crop-upload-cropper {
  position: relative;
  width: 100%;
  height: 360px;
  overflow: hidden;
  background: #111;
  border-radius: var(--antd-ui-crop-upload-border-radius, 8px);
}

.antd-ui-crop-upload-zoom {
  display: flex;
  align-items: center;
  gap: 8px;
}

.antd-ui-crop-upload-zoom-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--antd-ui-crop-upload-color-text, inherit);
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

.antd-ui-crop-upload-zoom-btn:disabled {
  opacity: 0.25;
  cursor: default;
}

.antd-ui-crop-upload-slider {
  flex: 1;
  margin: 0;
}

.antd-ui-crop-upload-dialog-mobile {
  padding: var(--antd-ui-crop-upload-padding, 12px);
  /* 抽屉底部已留安全区时，去掉内容自身底边距，避免叠出过大空隙。 */
  padding-bottom: max(
    0px,
    calc(var(--antd-ui-crop-upload-padding, 12px) - env(safe-area-inset-bottom, 0px))
  );
}

.antd-ui-crop-upload-dialog-mobile .antd-ui-crop-upload-cropper {
  height: 50vh;
}
`;

/** 客户端补齐样式。重复调用只会插入一次。 */
export function ensureCropUploadStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = cropUploadCss;
}
