# @antd-ui/config-provider

共享配置 Provider，供其它组件读取端类型与主题等。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/config-provider antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';

export function Demo({ children }: { children?: React.ReactNode }) {
  return <ConfigProvider>{children}</ConfigProvider>;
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
