# @antd-ui/adaptive-tooltip

响应式 Tooltip。PC 悬停展示。H5 通过 `mobile` 选择提示方式：长按出 Tooltip、点击后变成 toast、按下后出 Tooltip，或隐藏提示。提示出现后会按 `duration` 自动关闭。

跟随 `@antd-ui/config-provider` 的 `isMobile`。`mobile="toast"` 需要放在 antd `App` 内，toast 由 `@antd-ui/use-notice` 展示。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-tooltip @antd-ui/config-provider @antd-ui/use-notice antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 与 antd `App` 内使用。

---

## 2. 用法

```tsx
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App, Button } from 'antd';

export function Demo() {
  return (
    <ConfigProvider>
      <App>
        <AdaptiveTooltip title="复制订单号" mobile="longpress">
          <Button>复制</Button>
        </AdaptiveTooltip>
        <AdaptiveTooltip title="复制订单号" mobile="toast">
          <Button>toast</Button>
        </AdaptiveTooltip>
        <AdaptiveTooltip title="复制订单号" mobile="press" duration={800}>
          <Button>按下</Button>
        </AdaptiveTooltip>
        <AdaptiveTooltip title="复制订单号" mobile="hidden">
          <Button>隐藏</Button>
        </AdaptiveTooltip>
      </App>
    </ConfigProvider>
  );
}
```

`mobile` 必填。`longpress`：H5 长按约 500ms 后出现 Tooltip，松开后按 `duration` 关闭，并拦截这次长按带来的点击。`toast` 在点击时用 toast 展示 `title`，原有点击仍会触发。`press` 在按下后出现 Tooltip，随后按 `duration` 关闭，原有点击仍会触发。`hidden` 在 H5 不展示提示，点击仍会触发。`duration` 单位毫秒，默认 `1500`，同时作用于长按松开后的 Tooltip、按下后的 Tooltip 和 toast。`title` 为空时只渲染 `children`。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
