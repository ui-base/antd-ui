# @antd-ui/adaptive-modal

弹窗。电脑上是居中对话框，手机上是底部面板。标题在左，关闭按钮在右。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-modal @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。

手机底部按钮要避开屏幕底边横条时，把 `index.html` 的 viewport 改成：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

## 最小示例

```tsx
import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Button } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

export function Demo() {
  const [open, setOpen] = useState(false);

  return (
    <ConfigProvider locale={zhCN}>
      <Button onClick={() => setOpen(true)}>打开</Button>
      <AdaptiveModal
        open={open}
        title="编辑资料"
        onCancel={() => setOpen(false)}
        onOk={() => setOpen(false)}
      >
        在这里填写内容
      </AdaptiveModal>
    </ConfigProvider>
  );
}
```

点「打开」后出现弹窗。电脑上底部有「取消」和「确定」。手机上从底部滑出，底部是铺满宽度的「确定」，关闭用右上角。打开期间，背后的页面不会跟着滑动。

## 常见用法

### 只展示内容

不传 `onOk` 时，默认不显示底部按钮：

```tsx
<AdaptiveModal open={open} title="详情" onCancel={() => setOpen(false)}>
  只读内容
</AdaptiveModal>
```

也可以显式隐藏：

```tsx
<AdaptiveModal open={open} title="详情" footer={null} onCancel={() => setOpen(false)}>
  只读内容
</AdaptiveModal>
```

### 提交时显示加载中

```tsx
<AdaptiveModal
  open={open}
  title="保存"
  confirmLoading={saving}
  onCancel={() => setOpen(false)}
  onOk={async () => {
    setSaving(true);
    await save();
    setSaving(false);
    setOpen(false);
  }}
>
  确认保存这些修改？
</AdaptiveModal>
```

`onOk` 返回 Promise 时，确定按钮会进入加载状态。

### 改宽度和高度

```tsx
<AdaptiveModal
  open={open}
  title="编辑资料"
  width={720}
  maxHeight="70dvh"
  onCancel={() => setOpen(false)}
  onOk={() => setOpen(false)}
>
  内容
</AdaptiveModal>
```

`width` 只在电脑上生效，默认 `400`。`maxHeight` 只影响手机底部面板，默认 `85dvh`。内容太长时，标题和底部按钮不动，中间可以滚动。

### 点空白处不关闭

```tsx
<AdaptiveModal
  open={open}
  title="请先完成填写"
  mask={{ closable: false }}
  onCancel={() => setOpen(false)}
  onOk={() => setOpen(false)}
>
  内容
</AdaptiveModal>
```

## 常用参数

| 参数             | 说明                                     | 默认值    |
| ---------------- | ---------------------------------------- | --------- |
| `open`           | 是否打开                                 | `false`   |
| `title`          | 标题                                     | -         |
| `onCancel`       | 点关闭、取消或空白处时调用               | -         |
| `onOk`           | 点确定时调用                             | -         |
| `okText`         | 确定按钮文字                             | 跟随语言  |
| `cancelText`     | 取消按钮文字，电脑底部使用               | 跟随语言  |
| `confirmLoading` | 确定按钮是否显示加载中                   | `false`   |
| `footer`         | 自定义底部；传 `null` 时不显示           | 见上文    |
| `width`          | 电脑弹窗宽度                             | `400`     |
| `centered`       | 电脑弹窗是否垂直居中                     | `false`   |
| `mask`           | 蒙层。点空白处是否关闭写 `mask.closable` | 跟随 antd |
| `maxHeight`      | 手机面板最大高度                         | `85dvh`   |
