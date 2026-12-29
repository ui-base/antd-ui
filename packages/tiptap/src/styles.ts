import type { GlobalToken } from 'antd';
import type { CSSProperties } from 'react';

const STYLE_ID = 'antd-ui-tiptap-style';

function px(value: number): string {
  return `${value}px`;
}

/** 把当前 antd token 写成编辑器使用的 CSS 变量。 */
export function createTiptapTokenStyle(token: GlobalToken): CSSProperties {
  return {
    '--antd-ui-tiptap-color-text': token.colorText,
    '--antd-ui-tiptap-color-text-secondary': token.colorTextSecondary,
    '--antd-ui-tiptap-color-text-placeholder': token.colorTextPlaceholder,
    '--antd-ui-tiptap-color-border': token.colorBorder,
    '--antd-ui-tiptap-color-split': token.colorSplit,
    '--antd-ui-tiptap-color-bg': token.colorBgContainer,
    '--antd-ui-tiptap-color-bg-toolbar': token.colorFillAlter,
    '--antd-ui-tiptap-color-bg-elevated': token.colorBgElevated,
    '--antd-ui-tiptap-color-bg-muted': token.colorFillTertiary,
    '--antd-ui-tiptap-color-error': token.colorError,
    '--antd-ui-tiptap-color-primary': token.colorPrimary,
    '--antd-ui-tiptap-color-primary-border': token.colorPrimaryBorder,
    '--antd-ui-tiptap-color-link': token.colorLink,
    '--antd-ui-tiptap-border-radius': px(token.borderRadiusLG),
    '--antd-ui-tiptap-font-size': px(token.fontSize),
    '--antd-ui-tiptap-control-height': px(token.controlHeightSM),
    '--antd-ui-tiptap-control-height-md': px(token.controlHeight),
    '--antd-ui-tiptap-z-fullscreen': String(token.zIndexPopupBase - 1),
  } as CSSProperties;
}

/** 注入编辑器与内容预览样式。 */
export function ensureTiptapStyles(): void {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = `
.antd-ui-tiptap {
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--antd-ui-tiptap-color-border, #d9d9d9);
  border-radius: var(--antd-ui-tiptap-border-radius, 8px);
  background: var(--antd-ui-tiptap-color-bg, #fff);
  color: var(--antd-ui-tiptap-color-text, rgba(0, 0, 0, 0.88));
}

.antd-ui-tiptap-error {
  border-color: var(--antd-ui-tiptap-color-error, #ff4d4f);
}

.antd-ui-tiptap-disabled {
  background: var(--antd-ui-tiptap-color-bg-muted, #f5f5f5);
}

.antd-ui-tiptap-fullscreen {
  position: fixed;
  inset: 0;
  /* 低于弹层，保证全屏时「更多」、链接、图片等抽屉仍能盖在编辑器上。 */
  z-index: var(--antd-ui-tiptap-z-fullscreen, 999);
  border-radius: 0;
  padding-top: env(safe-area-inset-top, 0px);
}

.antd-ui-tiptap-fullscreen:not(.antd-ui-tiptap-mobile) {
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.antd-ui-tiptap-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border-bottom: 1px solid var(--antd-ui-tiptap-color-split, #f0f0f0);
  background: var(--antd-ui-tiptap-color-bg-toolbar, #fafafa);
}

.antd-ui-tiptap-toolbar-bottom {
  border-bottom: 0;
  border-top: 1px solid var(--antd-ui-tiptap-color-split, #f0f0f0);
}

.antd-ui-tiptap-mobile .antd-ui-tiptap-toolbar {
  flex-wrap: nowrap;
  overflow: hidden;
  gap: 6px;
  padding: 8px 10px;
}

/* 贴在屏幕底部或全屏时，给 Home Indicator 留空。 */
.antd-ui-tiptap-mobile.antd-ui-tiptap-toolbar-fixed .antd-ui-tiptap-toolbar,
.antd-ui-tiptap-mobile.antd-ui-tiptap-fullscreen .antd-ui-tiptap-toolbar-bottom {
  padding-bottom: calc(
    8px +
      max(
        0px,
        env(safe-area-inset-bottom, 0px) - var(--antd-ui-tiptap-keyboard-inset, 0px)
      )
  );
}

.antd-ui-tiptap-toolbar-main {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.antd-ui-tiptap-toolbar-main::-webkit-scrollbar {
  display: none;
}

.antd-ui-tiptap-mobile.antd-ui-tiptap-toolbar-fixed {
  padding-bottom: calc(
    var(--antd-ui-tiptap-control-height-md, 32px) + 20px +
      env(safe-area-inset-bottom, 0px)
  );
}

.antd-ui-tiptap-mobile.antd-ui-tiptap-toolbar-fixed .antd-ui-tiptap-toolbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--antd-ui-tiptap-keyboard-inset, 0px);
  z-index: 20;
  background: color-mix(
    in srgb,
    var(--antd-ui-tiptap-color-bg-elevated, #fff) 20%,
    transparent
  );
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
}

.antd-ui-tiptap-toolbar .ant-btn {
  min-width: var(--antd-ui-tiptap-control-height, 24px);
}

.antd-ui-tiptap-toolbar-divider {
  height: 1.5em;
  margin: 0 2px;
  border-color: var(--antd-ui-tiptap-color-split, #e8e8e8);
}

.antd-ui-tiptap-select {
  width: 96px;
  min-width: 96px;
}

.antd-ui-tiptap-select-heading {
  width: 80px;
  min-width: 80px;
}

.antd-ui-tiptap-content {
  overflow-y: auto;
}

.antd-ui-tiptap-fullscreen .antd-ui-tiptap-content {
  flex: 1;
  max-height: none;
  min-height: 0;
}

.antd-ui-tiptap .tiptap,
.antd-ui-tiptap-review {
  outline: none;
  min-height: var(--antd-ui-tiptap-min-height, 200px);
  padding: 0 16px;
  line-height: 1.5;
  font-size: var(--antd-ui-tiptap-font-size, 14px);
  color: var(--antd-ui-tiptap-color-text, rgba(0, 0, 0, 0.88));
  word-break: break-word;
  white-space: pre-wrap;
}

.antd-ui-tiptap-mobile .tiptap {
  font-size: 16px;
  padding-bottom: 12px;
}

.antd-ui-tiptap-fullscreen .tiptap {
  min-height: 100%;
}

.antd-ui-tiptap .tiptap p,
.antd-ui-tiptap-review p {
  margin: 0.8em 0;
}

.antd-ui-tiptap .tiptap li p,
.antd-ui-tiptap-review li p {
  margin: 0;
}

.antd-ui-tiptap .tiptap h1,
.antd-ui-tiptap .tiptap h2,
.antd-ui-tiptap .tiptap h3,
.antd-ui-tiptap .tiptap h4,
.antd-ui-tiptap .tiptap h5,
.antd-ui-tiptap .tiptap h6,
.antd-ui-tiptap-review h1,
.antd-ui-tiptap-review h2,
.antd-ui-tiptap-review h3,
.antd-ui-tiptap-review h4,
.antd-ui-tiptap-review h5,
.antd-ui-tiptap-review h6 {
  margin: 0.6em 0 0.4em;
  font-weight: 600;
  line-height: 1.3;
}

.antd-ui-tiptap .tiptap h1,
.antd-ui-tiptap-review h1 { font-size: 1.75em; }
.antd-ui-tiptap .tiptap h2,
.antd-ui-tiptap-review h2 { font-size: 1.4em; }
.antd-ui-tiptap .tiptap h3,
.antd-ui-tiptap-review h3 { font-size: 1.15em; }
.antd-ui-tiptap .tiptap h4,
.antd-ui-tiptap-review h4 { font-size: 1em; }
.antd-ui-tiptap .tiptap h5,
.antd-ui-tiptap-review h5 { font-size: 0.9em; }
.antd-ui-tiptap .tiptap h6,
.antd-ui-tiptap-review h6 { font-size: 0.85em; }

.antd-ui-tiptap .tiptap ul,
.antd-ui-tiptap .tiptap ol,
.antd-ui-tiptap-review ul,
.antd-ui-tiptap-review ol {
  margin: 0 0 0.75em;
  padding-left: 1.5em;
}

.antd-ui-tiptap .tiptap li,
.antd-ui-tiptap-review li {
  margin: 0.25em 0;
}

.antd-ui-tiptap .tiptap ul[data-type='taskList'],
.antd-ui-tiptap-review ul[data-type='taskList'] {
  margin: 0 0 0.75em;
  padding-left: 0;
  list-style: none;
}

.antd-ui-tiptap .tiptap ul[data-type='taskList'] li,
.antd-ui-tiptap-review ul[data-type='taskList'] li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.antd-ui-tiptap .tiptap ul[data-type='taskList'] li > label,
.antd-ui-tiptap-review ul[data-type='taskList'] li > label {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.antd-ui-tiptap .tiptap ul[data-type='taskList'] li > div,
.antd-ui-tiptap-review ul[data-type='taskList'] li > div {
  flex: 1;
  min-width: 0;
}

${[1, 2, 3, 4, 5, 6, 7, 8]
  .map(
    (level) => `
.antd-ui-tiptap .tiptap p[data-indent='${level}'],
.antd-ui-tiptap .tiptap h1[data-indent='${level}'],
.antd-ui-tiptap .tiptap h2[data-indent='${level}'],
.antd-ui-tiptap .tiptap h3[data-indent='${level}'],
.antd-ui-tiptap .tiptap h4[data-indent='${level}'],
.antd-ui-tiptap .tiptap h5[data-indent='${level}'],
.antd-ui-tiptap .tiptap h6[data-indent='${level}'],
.antd-ui-tiptap .tiptap blockquote[data-indent='${level}'],
.antd-ui-tiptap-review p[data-indent='${level}'],
.antd-ui-tiptap-review h1[data-indent='${level}'],
.antd-ui-tiptap-review h2[data-indent='${level}'],
.antd-ui-tiptap-review h3[data-indent='${level}'],
.antd-ui-tiptap-review h4[data-indent='${level}'],
.antd-ui-tiptap-review h5[data-indent='${level}'],
.antd-ui-tiptap-review h6[data-indent='${level}'],
.antd-ui-tiptap-review blockquote[data-indent='${level}'] {
  margin-left: ${level * 2}em;
}`,
  )
  .join('\n')}

.antd-ui-tiptap .tiptap blockquote,
.antd-ui-tiptap-review blockquote {
  margin: 0.75em 0;
  padding: 10px 14px 10px 16px;
  border-left: 5px solid var(--antd-ui-tiptap-color-primary-border, #91caff);
  border-radius: 0 6px 6px 0;
  background: var(--antd-ui-tiptap-color-bg-muted, #f0f0f0);
  color: var(--antd-ui-tiptap-color-text-secondary, rgba(0, 0, 0, 0.75));
}

.antd-ui-tiptap .tiptap blockquote p,
.antd-ui-tiptap-review blockquote p {
  margin: 0;
}

.antd-ui-tiptap .tiptap pre,
.antd-ui-tiptap-review pre {
  margin: 0 0 0.75em;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--antd-ui-tiptap-color-bg-muted, #f5f5f5);
  font-family: ui-monospace, monospace;
  font-size: 13px;
  overflow-x: auto;
}

.antd-ui-tiptap .tiptap code,
.antd-ui-tiptap-review code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--antd-ui-tiptap-color-bg-muted, #f5f5f5);
  font-family: ui-monospace, monospace;
  font-size: 0.9em;
}

.antd-ui-tiptap .tiptap pre code,
.antd-ui-tiptap-review pre code {
  padding: 0;
  background: none;
}

.antd-ui-tiptap .tiptap hr,
.antd-ui-tiptap-review hr {
  margin: 12px 0;
  border: none;
  border-top: 1px solid var(--antd-ui-tiptap-color-split, #f0f0f0);
}

.antd-ui-tiptap .tiptap a,
.antd-ui-tiptap-review a {
  color: var(--antd-ui-tiptap-color-link, #1677ff);
  text-decoration: none;
}

.antd-ui-tiptap .tiptap img,
.antd-ui-tiptap-review img {
  display: block;
  max-width: 100%;
  margin: 0.75em 0;
  box-sizing: border-box;
  height: auto;
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='image'],
.antd-ui-tiptap .tiptap [data-resize-container][data-node='youtube'] {
  display: block;
  width: fit-content;
  max-width: 100%;
  margin: 0.75em 0;
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='image'] img {
  margin: 0;
  cursor: pointer;
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='youtube'] [data-youtube-edit-overlay] {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: transparent;
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='youtube'] [data-youtube-video] iframe {
  pointer-events: none;
}

.antd-ui-tiptap .tiptap .ProseMirror-selectednode[data-resize-container][data-node='image'],
.antd-ui-tiptap .tiptap .ProseMirror-selectednode[data-resize-container][data-node='youtube'] {
  outline: 2px solid var(--antd-ui-tiptap-color-primary, #1677ff);
  outline-offset: 2px;
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='image'][data-uploading='true'] {
  position: relative;
  background: var(--antd-ui-tiptap-color-bg-muted, #f5f5f5);
}

.antd-ui-tiptap .tiptap [data-resize-container][data-node='image'] img[data-uploading='true'] {
  opacity: 0.55;
  filter: blur(1px);
  pointer-events: none;
}

.antd-ui-tiptap .tiptap [data-resize-handle] {
  z-index: 2;
  width: 10px;
  height: 10px;
  box-sizing: border-box;
  border: 2px solid #fff;
  border-radius: 2px;
  background: var(--antd-ui-tiptap-color-primary, #1677ff);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
  opacity: 0;
}

.antd-ui-tiptap-mobile .tiptap [data-resize-handle] {
  width: 16px;
  height: 16px;
  opacity: 1;
}

.antd-ui-tiptap .tiptap [data-resize-container]:hover [data-resize-handle],
.antd-ui-tiptap .tiptap [data-resize-container][data-resize-state='true'] [data-resize-handle] {
  opacity: 1;
}

.antd-ui-tiptap .tiptap .is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  color: var(--antd-ui-tiptap-color-text-placeholder, rgba(0, 0, 0, 0.25));
  pointer-events: none;
}

.antd-ui-tiptap .tiptap .tableWrapper,
.antd-ui-tiptap-review .tableWrapper {
  overflow-x: auto;
  margin: 0.75em 0;
  max-width: 100%;
}

.antd-ui-tiptap .tiptap table,
.antd-ui-tiptap-review table {
  border-collapse: collapse;
  width: 100%;
  table-layout: fixed;
}

.antd-ui-tiptap .tiptap td,
.antd-ui-tiptap .tiptap th,
.antd-ui-tiptap-review td,
.antd-ui-tiptap-review th {
  border: 1px solid var(--antd-ui-tiptap-color-border, #d9d9d9);
  padding: 8px 10px;
  vertical-align: top;
  min-width: 2em;
  position: relative;
}

.antd-ui-tiptap .tiptap th,
.antd-ui-tiptap-review th {
  background: var(--antd-ui-tiptap-color-bg-toolbar, #fafafa);
  font-weight: 600;
}

.antd-ui-tiptap .tiptap .column-resize-handle {
  background-color: var(--antd-ui-tiptap-color-primary, #1677ff);
  opacity: 0.4;
  position: absolute;
  right: -2px;
  top: 0;
  bottom: 0;
  width: 4px;
}

.antd-ui-tiptap-review .column-resize-handle {
  display: none;
}

.antd-ui-tiptap .tiptap [data-youtube-video],
.antd-ui-tiptap-review [data-youtube-video] {
  position: relative;
  max-width: 100%;
  margin: 0.75em 0;
  background: #000;
  overflow: hidden;
}

.antd-ui-tiptap .tiptap [data-youtube-video]:not([style*='width']),
.antd-ui-tiptap-review [data-youtube-video]:not([style*='width']) {
  width: 100%;
  max-width: min(100%, 720px);
  aspect-ratio: 16 / 9;
}

.antd-ui-tiptap .tiptap [data-youtube-video] iframe,
.antd-ui-tiptap-review [data-youtube-video] iframe {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
  border: 0;
}

.antd-ui-tiptap .tiptap mark,
.antd-ui-tiptap-review mark {
  border-radius: 2px;
  padding: 0 2px;
}

.antd-ui-tiptap-color-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
  margin-bottom: 8px;
}

.antd-ui-tiptap-color-swatch {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 4px;
  cursor: pointer;
}

.antd-ui-tiptap-mobile .antd-ui-tiptap-color-swatch {
  width: 36px;
  height: 36px;
}

.antd-ui-tiptap-more {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.antd-ui-tiptap-more-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.antd-ui-tiptap-more .antd-ui-tiptap-select {
  width: 148px;
  min-width: 148px;
}

.antd-ui-tiptap-image-upload-indicator {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.antd-ui-tiptap-image-upload-spinner,
.tiptap-image-upload-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid color-mix(in srgb, var(--antd-ui-tiptap-color-primary, #1677ff) 20%, transparent);
  border-top-color: var(--antd-ui-tiptap-color-primary, #1677ff);
  border-radius: 50%;
  animation: antd-ui-tiptap-spin 1s linear infinite;
}

@keyframes antd-ui-tiptap-spin {
  to { transform: rotate(360deg); }
}

.tiptap-image-upload-indicator {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
`;
}
