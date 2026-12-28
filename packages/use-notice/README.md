# @antd-ui/use-notice

响应式反馈 Hook，自动适配 PC 与 H5，提供 alert、confirm、toast 与 notification。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/use-notice antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { useNotice } from '@antd-ui/use-notice';

export function Demo() {
  const notice = useNotice();
  return <button onClick={() => notice.toast('ok')}>toast</button>;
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
