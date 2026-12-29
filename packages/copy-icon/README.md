# @antd-ui/copy-icon

基于 antd `Typography` 的复制控件。默认显示复制图标；也可以传入自定义 `children`，例如把 `Button` 当作触发器。

跟随 `@antd-ui/config-provider` 的 `isMobile`。内部会用 `span` 包住触发节点，再套 `@antd-ui/adaptive-tooltip`。H5 默认长按出 tooltip，复制成功后仍 toast，需要放在 antd `App` 内。提示文案由内置 i18n 提供。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/copy-icon @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 与 antd `App` 内使用。

---

## 2. 用法

```tsx
import { CopyIcon } from '@antd-ui/copy-icon';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Button, Space, Typography } from 'antd';

export function Demo() {
  return (
    <ConfigProvider>
      <Space>
        <Typography.Text>订单号 20261228</Typography.Text>
        <CopyIcon text="20261228" />
      </Space>
      <CopyIcon text="https://example.com">
        <Button>复制链接</Button>
      </CopyIcon>
    </ConfigProvider>
  );
}
```

`text` 可以是字符串，或返回字符串的函数（支持异步）。未传 `text` 时点击不会复制。未传 `children` 时渲染复制图标，默认浅灰色，悬停或按下时变为正文色。传入 `children` 后，点击该节点即复制，适合 `Button` 这类自定义触发器。组件内部会用 `span` 包住触发节点，再套 `@antd-ui/adaptive-tooltip`。复制成功后打勾、tooltip 与 H5 toast 的展示时长由 `duration` 统一控制，单位毫秒，默认 `800`。H5 未传 `mobile` 时，长按约 500ms 出提示，松开后按 `duration` 关闭，并拦截这次长按带来的点击；短按仍会复制，复制成功后 toast「复制成功」。`mobile="toast"` 只在复制成功后 toast。`mobile="longpress"` 只长按出提示。`press` 按下后出提示，随后按 `duration` 关闭。`hidden` 在 H5 不展示提示。`tooltip` 默认打开；设为 `false` 时关闭 tooltip，H5 长按提示和 toast 也一并关闭。`tooltips` 为 `false` 时隐藏提示。可用 `className` / `classNames` / `styles` 覆盖根节点、图标和触发器。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
