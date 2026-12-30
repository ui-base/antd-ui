# @antd-ui/quantity-input

数量输入。左边减号，中间可以输入数字，右边加号。适合商品数量，可以直接放进表单。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/quantity-input @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。加减按钮的提示文字会跟随当前语言。

## 最小示例

```tsx
import { QuantityInput } from '@antd-ui/quantity-input';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

export function Demo() {
  const [quantity, setQuantity] = useState(1);

  return (
    <ConfigProvider locale={zhCN}>
      <QuantityInput
        value={quantity}
        max={99}
        onChange={(value) => setQuantity(value ?? 1)}
      />
      <p>当前数量：{quantity}</p>
    </ConfigProvider>
  );
}
```

页面上会出现减号、数字 `1`、加号。点加号后变成 `2`，下方文字也变成「当前数量：2」。数字为 `1` 时减号不能再减，为 `99` 时加号不能再加。

## 常见用法

### 放进表单

```tsx
import { QuantityInput } from '@antd-ui/quantity-input';
import { Form } from 'antd';

export function Demo() {
  return (
    <Form>
      <Form.Item name="count" label="数量" initialValue={1}>
        <QuantityInput max={10} />
      </Form.Item>
    </Form>
  );
}
```

提交时，`count` 就是当前数量。

### 一次加减 2，最少为 2

```tsx
<QuantityInput defaultValue={2} min={2} step={2} max={20} />
```

点加号会变成 `4`、`6`、`8`。手动输入 `5` 后，离开输入框会对齐到有效值。

### 允许清空

默认不允许清空。需要允许为空时：

```tsx
<QuantityInput allowEmpty />
```

清空后值为 `null`。

### 只读或禁用

```tsx
<QuantityInput value={3} readOnly />
<QuantityInput value={3} disabled />
```

只读时仍显示数字，但不能改。禁用时整个控件变灰。

## 常用参数

| 参数           | 说明                            | 默认值   |
| -------------- | ------------------------------- | -------- |
| `value`        | 当前数量                        | -        |
| `defaultValue` | 非受控时的初始数量              | `min`    |
| `onChange`     | 数量变化时调用，清空时为 `null` | -        |
| `min`          | 最小值                          | `1`      |
| `max`          | 最大值。不传则不限制上限        | -        |
| `step`         | 每次加减的数量                  | `1`      |
| `precision`    | 小数位数。不传则跟随 `step`     | -        |
| `allowEmpty`   | 是否允许清空                    | `false`  |
| `disabled`     | 是否禁用                        | `false`  |
| `readOnly`     | 是否只读                        | `false`  |
| `size`         | 尺寸                            | `middle` |
