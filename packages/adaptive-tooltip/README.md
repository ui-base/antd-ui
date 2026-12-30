# @antd-ui/adaptive-tooltip

文字提示。电脑上鼠标悬停就会出现。手机上没有悬停，需要指定一种提示方式。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-tooltip @antd-ui/config-provider @antd-ui/use-notice
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。手机会用到 `mobile="toast"` 时，再包一层 antd 的 `App`：

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { ReactNode } from 'react';

export function AppRoot(props: { children: ReactNode }) {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>{props.children}</AntdApp>
    </ConfigProvider>
  );
}
```

被提示包住的内容需要能接收点击，例如按钮、图标。不要直接包一段纯文字。

## 最小示例

```tsx
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp, Button } from 'antd';
import zhCN from 'antd/locale/zh_CN';

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <AdaptiveTooltip title="复制订单号" mobile="longpress">
          <Button>复制</Button>
        </AdaptiveTooltip>
      </AntdApp>
    </ConfigProvider>
  );
}
```

电脑上鼠标移到「复制」上，出现「复制订单号」。手机上按住「复制」大约半秒，出现同样的提示，松开后大约 1.5 秒消失。

## 常见用法

`mobile` 必须填写。

### 长按出提示

```tsx
<AdaptiveTooltip title="复制订单号" mobile="longpress">
  <Button onClick={copy}>复制</Button>
</AdaptiveTooltip>
```

长按出提示时，这次长按不会触发按钮原来的点击。短按仍然会执行复制。

### 点击后用轻提示显示

```tsx
<AdaptiveTooltip title="已复制" mobile="toast">
  <Button onClick={copy}>复制</Button>
</AdaptiveTooltip>
```

点「复制」后，屏幕中间出现「已复制」。原来的点击仍会执行。

### 按下就出提示

```tsx
<AdaptiveTooltip title="复制订单号" mobile="press" duration={800}>
  <Button onClick={copy}>复制</Button>
</AdaptiveTooltip>
```

### 手机上不显示提示

```tsx
<AdaptiveTooltip title="复制订单号" mobile="hidden">
  <Button onClick={copy}>复制</Button>
</AdaptiveTooltip>
```

电脑上仍会在悬停时显示。

## 常用参数

| 参数        | 说明                       | 默认值 |
| ----------- | -------------------------- | ------ |
| `title`     | 提示内容。为空时不显示提示 | -      |
| `mobile`    | 手机提示方式，必填         | -      |
| `duration`  | 提示停留时间，单位毫秒     | `1500` |
| `placement` | 提示出现的位置             | `top`  |
| `children`  | 被提示的按钮或图标         | -      |

| `mobile`    | 手机上的效果             |
| ----------- | ------------------------ |
| `longpress` | 长按出现提示             |
| `toast`     | 点击后在屏幕中间显示提示 |
| `press`     | 按下后出现提示           |
| `hidden`    | 不显示提示               |
