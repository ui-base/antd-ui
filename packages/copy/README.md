# @antd-ui/copy

复制按钮。默认显示复制图标，也可以换成「复制链接」这样的按钮。点一下就把文字放进剪贴板。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/copy @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider` 和 antd 的 `App`：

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

手机上复制成功后会弹出「复制成功」，所以需要 `App`。

## 最小示例

```tsx
import { Copy } from '@antd-ui/copy';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp, Space, Typography } from 'antd';
import zhCN from 'antd/locale/zh_CN';

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <Space>
          <Typography.Text>订单号 20261228</Typography.Text>
          <Copy text="20261228" />
        </Space>
      </AntdApp>
    </ConfigProvider>
  );
}
```

订单号旁边会出现复制图标。电脑上鼠标移上去会看到「复制」。点一下后图标变成打勾。打开备忘录粘贴，应能看到 `20261228`。手机上点一下也会复制，并提示「复制成功」。

## 常见用法

### 用按钮来复制

```tsx
import { Copy } from '@antd-ui/copy';
import { Button } from 'antd';

export function Demo() {
  return (
    <Copy text="https://example.com">
      <Button>复制链接</Button>
    </Copy>
  );
}
```

### 复制的内容需要临时计算

```tsx
<Copy text={() => `订单号 ${orderId}`} />
```

也可以返回 Promise：

```tsx
<Copy
  text={async () => {
    const response = await fetch('/api/share-link');
    const data = (await response.json()) as { url: string };
    return data.url;
  }}
/>
```

### 复制成功后做点别的事

```tsx
<Copy text="20261228" onCopy={() => console.log('已复制')} />
```

### 不显示提示

```tsx
<Copy text="20261228" tooltip={false} />
```

仍然可以复制。

### 禁用

```tsx
<Copy text="20261228" disabled />
```

## 常用参数

| 参数       | 说明                              | 默认值   |
| ---------- | --------------------------------- | -------- |
| `text`     | 要复制的文字。不传时点击不会复制  | -        |
| `children` | 自定义按钮。不传时显示复制图标    | -        |
| `tooltip`  | 是否显示提示                      | `true`   |
| `tooltips` | 自定义提示文字；传 `false` 时隐藏 | 跟随语言 |
| `duration` | 打勾和提示停留时间，单位毫秒      | `800`    |
| `onCopy`   | 复制成功后调用                    | -        |
| `disabled` | 是否禁用                          | `false`  |
