# @antd-ui/adaptive-drawer

H5 底部抽屉壳。提供取消 / 标题 / 确定工具栏、底部安全区，以及打开时的页面滚动锁定。背景和文字颜色跟随 antd token。抽屉最高高度包含标题栏，未指定时默认 `70dvh`，可通过 `maxHeight` 覆盖。

给 `@antd-ui/adaptive-select`、`@antd-ui/adaptive-date-picker` 这类需要底部确认抽屉的组件复用。

支持 SSR：模块顶层不访问 `window` / `document`，样式和滚动锁定在客户端打开后生效。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-drawer antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveDrawer } from '@antd-ui/adaptive-drawer';

export function Demo(props: { open: boolean; onClose: () => void; onOk: () => void }) {
  return (
    <AdaptiveDrawer
      open={props.open}
      title="选择"
      onClose={props.onClose}
      onOk={props.onOk}
    >
      抽屉内容
    </AdaptiveDrawer>
  );
}
```

确定 / 取消文字默认读取 antd locale，也可通过 `okText`、`cancelText` 覆盖。`maxHeight` 默认 `70dvh`，高度包含标题栏。`maskClosable` 默认 `true`，可设为 `false` 禁止点击蒙层关闭。页面需设置 `viewport-fit=cover` 才能读到 `safe-area-inset-bottom`。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
