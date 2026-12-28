# @antd-ui/tiptap

基于 Tiptap 与 Ant Design 的 React 富文本编辑器。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/tiptap antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { TiptapEditor } from '@antd-ui/tiptap';

export function Demo() {
  return <TiptapEditor />;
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
