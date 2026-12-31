# @antd-ui/use-notice

在页面里弹出提示。电脑和手机都能用。支持 SSR。

- `toast`：轻提示
- `alert`：需要点确认的提示框
- `confirm`：确认或取消
- `notification`：通知

## 安装

```bash
pnpm add @antd-ui/use-notice @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。`useNotice` 还需要放在 antd 的 `App` 里面：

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

提示出不来时，先看调用 `useNotice` 的组件在不在 `App` 里面。

## 最小示例

```tsx
import { useNotice } from '@antd-ui/use-notice';
import { Button, Space } from 'antd';

export function Demo() {
  const notice = useNotice();

  return (
    <Space>
      <Button onClick={() => notice.toast('已保存')}>轻提示</Button>
      <Button onClick={() => notice.alert('操作完成')}>提示框</Button>
      <Button
        onClick={async () => {
          const ok = await notice.confirm('确认删除？');
          if (ok) {
            notice.toast({ content: '已删除', type: 'success' });
          }
        }}
      >
        确认框
      </Button>
      <Button
        onClick={() => notice.notification({ title: '新消息', content: '你有一条通知' })}
      >
        通知
      </Button>
    </Space>
  );
}
```

点「轻提示」会出现「已保存」，大约 1.5 秒后消失。点「确认框」并确认后，会再弹出「已删除」。电脑上轻提示在顶部附近，手机上在屏幕中间。

## 常见用法

### 带标题和类型

```tsx
notice.alert({ title: '提示', content: '保存成功', type: 'success' });
notice.toast({ content: '保存失败', type: 'error' });
notice.notification({
  title: '同步完成',
  content: '3 条数据已更新',
  type: 'success',
});
```

`type` 可以是 `info`、`success`、`warning`、`error`。

### 删除确认

```tsx
const ok = await notice.confirm({
  title: '删除确认',
  content: '删除后不可恢复',
  okText: '删除',
  cancelText: '再想想',
  danger: true,
});

if (ok) {
  // 用户点了删除
}
```

确认时 `ok` 为 `true`，取消或关闭时为 `false`。

点空白处不关闭时：

```tsx
notice.confirm({
  title: '删除确认',
  content: '删除后不可恢复',
  mask: { closable: false },
});
```

### 改按钮文字

```tsx
notice.alert({ content: 'Done', okText: 'Got it' });
notice.confirm({ content: 'Delete?', okText: 'Delete', cancelText: 'Keep' });
```

整个页面都要换时：

```tsx
const notice = useNotice({
  texts: { ok: '继续', cancel: '返回', iSee: '关闭' },
});
```

单次传入的文字优先。

### 改停留时间

单位是毫秒：

```tsx
notice.toast({ content: '已保存', duration: 2000 });
notice.notification({ title: '提醒', content: '请尽快处理', duration: 5000 });
```

### 改样式

```tsx
const notice = useNotice({
  classNames: { okButton: 'notice-ok' },
});

notice.alert({
  content: '完成',
  styles: { root: { width: 320 } },
});
```

也可以在 `ConfigProvider` 里给所有提示设默认样式：

```tsx
<ConfigProvider components={{ notice: { className: 'notice-local' } }}>
  {children}
</ConfigProvider>
```

单次调用优先，其次是 `useNotice(...)`，再次是 `ConfigProvider`。

## 常用参数

`useNotice(options)`：

| 参数           | 说明                      | 默认值       |
| -------------- | ------------------------- | ------------ |
| `locale`       | 按钮文字语言              | 跟随全局语言 |
| `texts.ok`     | 确认按钮文字              | 跟随当前语言 |
| `texts.cancel` | 取消按钮文字              | 跟随当前语言 |
| `texts.iSee`   | 提示框确认按钮文字        | 跟随当前语言 |
| `className`    | 根节点 class              | -            |
| `classNames`   | 局部 class，如 `okButton` | -            |
| `styles`       | 局部 style，如 `root`     | -            |

| 方法           | 说明                                      |
| -------------- | ----------------------------------------- |
| `toast`        | 轻提示，默认约 1.5 秒后消失               |
| `alert`        | 提示框，点确认后结束                      |
| `confirm`      | 确认框，确认返回 `true`，取消返回 `false` |
| `notification` | 通知，默认约 3 秒后消失                   |
| `isMobile`     | 当前是否为手机                            |

提示框和确认框打开期间，背景页面不会跟着滑动。在点击等页面事件里调用这些方法。
