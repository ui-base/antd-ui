# @antd-ui/adaptive-select-overlay

H5 选择确认层。提供取消 / 标题 / 确定工具栏、底部安全区，以及打开时的页面滚动锁定。背景和文字颜色跟随 antd token。最高高度包含标题栏，未指定时默认 `70dvh`，可通过 `maxHeight` 覆盖。

给 `@antd-ui/adaptive-select`、`@antd-ui/adaptive-date-picker` 这类需要底部确认层的组件复用。

支持 SSR：模块顶层不访问 `window` / `document`，样式和滚动锁定在客户端打开后生效。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-select-overlay antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';

export function Demo(props: { open: boolean; onClose: () => void; onOk: () => void }) {
  return (
    <AdaptiveSelectOverlay
      open={props.open}
      title="选择"
      onClose={props.onClose}
      onOk={props.onOk}
    >
      确认层内容
    </AdaptiveSelectOverlay>
  );
}
```

确定 / 取消文字默认读取 antd locale，也可通过 `okText`、`cancelText` 覆盖。标题相对整栏居中，左右文字长短不同时仍保持居中。`maxHeight` 默认 `70dvh`，高度包含标题栏，并且不会超过 `100dvh - safe-area-inset-top`。`maskClosable` 默认 `true`，可设为 `false` 禁止点击蒙层关闭。页面需设置 `viewport-fit=cover` 才能读到安全区。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
