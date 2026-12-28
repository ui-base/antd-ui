# @antd-ui/adaptive-modal

响应式弹窗：PC 端居中 Modal，H5 端底部 Drawer。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-modal antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveModal } from '@antd-ui/adaptive-modal';

export function Demo() {
  return <AdaptiveModal open title="标题" />;
}
```

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
