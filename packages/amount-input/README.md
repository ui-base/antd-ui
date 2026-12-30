# @antd-ui/amount-input

金额输入和金额展示。输入框里看到的是平时说的金额，例如 `12.34`；交给表单或接口的是记账数字，默认按「分」计算，例如 `1234`。只需要把金额显示出来时，用 `AmountText`。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/amount-input @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`。

整个项目的金额单位、币种都一样时，可以在这一层一次配好：

```tsx
<ConfigProvider locale={zhCN} amount={{ scale: 100, currency: 'CNY' }}>
  {children}
</ConfigProvider>
```

某一个输入框仍可单独覆盖。

## 最小示例

按「分」记账。输入框显示 `12.34`，交给程序的值是 `1234`。

```tsx
import { AmountInput } from '@antd-ui/amount-input';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

export function Demo() {
  const [cents, setCents] = useState<number | null>(1234);

  return (
    <ConfigProvider locale={zhCN}>
      <AmountInput value={cents} currency="CNY" onChange={setCents} />
      <p>交给程序的值：{cents}</p>
    </ConfigProvider>
  );
}
```

输入框会显示 `¥` 和 `12.34`，下方是「交给程序的值：1234」。改成 `20` 并点到外面后，显示 `20.00`，下方变成 `2000`。

## 常见用法

### 放进表单

```tsx
import { AmountInput } from '@antd-ui/amount-input';
import { Form } from 'antd';

export function Demo() {
  return (
    <Form>
      <Form.Item name="amount" label="金额">
        <AmountInput currency="CNY" />
      </Form.Item>
    </Form>
  );
}
```

提交时，`amount` 是记账金额。默认按分计算，输入 `12.34` 时得到 `1234`。

### 程序里存的已经是元

```tsx
<AmountInput value={12.34} scale={1} currency="CNY" />
```

这时输入框显示 `12.34`，交给程序的也是 `12.34`。

### 按汇率换成另一种货币显示

账上记的是美元分，页面要显示人民币，并且 1 美元 = 7.2 元：

```tsx
<AmountInput value={1000} currency="CNY" scale={100} rate={7.2} onChange={setUsdCents} />
```

`1000` 表示 10 美元，输入框显示 `72.00` 元。输入 `36` 元后，交给程序的值是 `500`。

记账和显示是同一种货币时，不用传 `rate`。`currency` 只负责货币符号和小数位数。

### 限制金额范围

```tsx
<AmountInput currency="CNY" min={1} max={100000} />
```

`min`、`max` 也是记账金额。默认按分计算时，`min={1}` 表示最少 0.01 元。超出范围时输入框会变成错误状态，离开输入框后改回到允许的边界值。

### 只展示金额

```tsx
import { AmountText } from '@antd-ui/amount-input';

export function Demo() {
  return (
    <>
      <AmountText value={123456} currency="CNY" />
      <AmountText value={-5000} currency="CNY" signDisplay="exceptZero" colored />
    </>
  );
}
```

第一行显示类似 `¥1,234.56`。第二行显示负数，并用颜色区分正负。

价格样式可以把货币符号和小数写小一点：

```tsx
<AmountText
  value={9990}
  currency="CNY"
  style={{ fontSize: 28 }}
  styles={{ symbol: { fontSize: 16 }, fraction: { fontSize: 16 } }}
/>
```

### 在文字里使用格式化后的金额

```tsx
import { useFormatAmount } from '@antd-ui/amount-input';

function Price(props: { cents: number }) {
  const format = useFormatAmount({ currency: 'CNY' });
  return <span>{format(props.cents)}</span>;
}
```

组件外面：

```tsx
import { formatAmount } from '@antd-ui/amount-input';

formatAmount(123456, { currency: 'CNY' }); // ¥1,234.56
```

## 常用参数

`AmountInput` 和 `AmountText` 共用：

| 参数        | 说明                         | 默认值 |
| ----------- | ---------------------------- | ------ |
| `value`     | 记账金额                     | -      |
| `scale`     | 多少记账单位等于 1 个主单位  | `100`  |
| `rate`      | 汇率。同币种时不用传         | `1`    |
| `currency`  | 币种，如 `CNY`、`USD`、`JPY` | -      |
| `precision` | 显示几位小数。不传则跟随币种 | -      |

`AmountInput` 还常用：

| 参数          | 说明                   | 默认值  |
| ------------- | ---------------------- | ------- |
| `onChange`    | 记账金额变化时调用     | -       |
| `min` / `max` | 最小 / 最大记账金额    | 不限制  |
| `allowEmpty`  | 是否允许清空           | `true`  |
| `grouped`     | 不编辑时是否显示千分位 | `false` |
| `disabled`    | 是否禁用               | `false` |

`AmountText` 还常用：

| 参数          | 说明               | 默认值  |
| ------------- | ------------------ | ------- |
| `grouped`     | 是否显示千分位     | `true`  |
| `colored`     | 是否按正负着色     | `false` |
| `signDisplay` | 正负号怎么显示     | `auto`  |
| `fallback`    | 没有金额时显示什么 | `-`     |

小数点和千分位跟随当前语言。中文显示 `1,234.56`，部分欧洲语言会显示成 `1.234,56`。
