# @antd-ui/adaptive-modal

响应式弹窗。PC 端使用 antd `Modal`，H5 端改为底部 `Drawer`。标题在左，关闭在右。默认底栏在 PC 保留确定 / 取消，H5 改为铺满宽度的确定按钮，关闭走右上角。传入 `footer={null}` 可隐藏底栏；也可以传入自定义 `footer`。

跟随 `@antd-ui/config-provider` 的 `isMobile`。确定 / 取消文字默认读取 antd locale，也可通过 `okText`、`cancelText` 覆盖。H5 抽屉最高高度默认 `85dvh`，可通过 `maxHeight` 覆盖。打开时锁住页面滚动。支持 SSR：服务端按 PC 弹窗输出，抽屉在客户端打开后挂载。

---

## 1. 安装

```bash
pnpm add @antd-ui/adaptive-modal @antd-ui/config-provider antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

```tsx
import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Button } from 'antd';
import { useState } from 'react';

export function Demo() {
  const [open, setOpen] = useState(false);

  return (
    <ConfigProvider>
      <Button onClick={() => setOpen(true)}>打开</Button>
      <AdaptiveModal
        open={open}
        title="编辑资料"
        onCancel={() => setOpen(false)}
        onOk={() => setOpen(false)}
      >
        弹窗内容
      </AdaptiveModal>
    </ConfigProvider>
  );
}
```

`width` 仅 PC 生效，默认 `400`。`centered` 仅 PC 生效。`destroyOnHidden` 默认 `true`。`maskClosable` 未传时跟随 antd 默认。`confirmLoading`、`okButtonProps` 会作用到确定按钮。H5 抽屉最高高度不会超过 `100dvh - safe-area-inset-top`。底部会留出 `safe-area-inset-bottom`；有安全区时不再叠加内容或底栏原来的底边距，没有安全区时仍保留原来的内边距。页面需设置 `viewport-fit=cover` 才能读到这块区域。内容超出高度时，标题和底栏保持不动，中间区域滚动；PC 端滚动条贴着弹窗边缘。

没有确认操作时，可以不传 `onOk`，此时默认不渲染底栏：

```tsx
<AdaptiveModal open={open} title="详情" width={720} footer={null} onCancel={close}>
  只读内容
</AdaptiveModal>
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
