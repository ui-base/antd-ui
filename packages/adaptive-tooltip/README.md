# @antd-ui/adaptive-tooltip

响应式 Tooltip：PC 端悬停展示，H5 端点击展示。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-tooltip antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';

export function Demo() {
  return <AdaptiveTooltip title="说明">目标</AdaptiveTooltip>;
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
