# @antd-ui/quantity-input

电商数量输入。左侧减少、中间可输入数字、右侧增加。失焦时按 `step` 对齐，并夹在 `min` / `max` 之间。可直接放进 `Form.Item`。

跟随 `@antd-ui/config-provider` 的 `isMobile`：H5 默认 `large`，并加大点击区域。加减按钮文案由内置 i18n 提供。点击控件会阻止冒泡，避免点到外层卡片。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/quantity-input @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

```tsx
import { QuantityInput } from '@antd-ui/quantity-input';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Form } from 'antd';
import { useState } from 'react';

export function Demo() {
  const [quantity, setQuantity] = useState(1);

  return (
    <ConfigProvider>
      <QuantityInput
        value={quantity}
        max={99}
        onChange={(value) => setQuantity(value ?? 1)}
      />
      <QuantityInput defaultValue={2} min={2} step={2} max={20} />
      <Form>
        <Form.Item name="count" label="数量" initialValue={1}>
          <QuantityInput max={10} />
        </Form.Item>
      </Form>
    </ConfigProvider>
  );
}
```

`min` 默认 `1`，`step` 默认 `1`。未传 `max` 时不限制上限。`precision` 未传时按 `step` 的小数位数。`allowEmpty` 默认 `false`，清空后失焦回到最近一次有效值或 `min`。`changeOnBlur` 默认 `false`。可用 `className` / `classNames` / `styles` 覆盖根节点、减号、输入框和加号。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
