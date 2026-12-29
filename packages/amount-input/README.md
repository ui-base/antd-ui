# @antd-ui/amount-input

金额输入与金额展示。`AmountInput` 输入框里编辑的是展示金额，`value` / `onChange` 使用记账金额。`scale` 负责把「分」这类最小单位换成主单位，`rate` 再把主单位换成展示金额，例如按汇率换成另一种币种。编辑过程只接受能转成 Number 的文本，默认可输入科学计数如 `1e2`；真值在背后换算，失焦后再回填格式化后的金额。可直接放进 `Form.Item`。只需要展示金额时用 `AmountText`，两者换算规则一致。

`value` / `defaultValue` / `min` / `max` / `step` 都是记账金额。超出范围时输入框进入 `error` 状态，默认在失焦时夹紧。输入值低于下限或高于上限时，数字后面会用灰色显示失焦后会落到的金额，可用 `showClampHint={false}` 关闭。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/amount-input @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

记账金额以「分」计，输入框按主单位显示：

```tsx
import { AmountInput } from '@antd-ui/amount-input';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Form } from 'antd';
import { useState } from 'react';

export function Demo() {
  const [cents, setCents] = useState<number | null>(1234);

  return (
    <ConfigProvider>
      <AmountInput
        value={cents}
        currency="USD"
        min={1}
        max={100000}
        onChange={setCents}
      />
      <Form>
        <Form.Item name="amount" label="金额">
          <AmountInput currency="CNY" />
        </Form.Item>
      </Form>
    </ConfigProvider>
  );
}
```

### 换算规则

```text
展示金额 = 记账金额 / scale * rate
记账金额 = 展示金额 / rate * scale
```

- `scale`：多少个记账单位等于 1 个主单位。默认 `100`，即以「分」记账；已经是主单位时传 `1`。
- `rate`：1 个记账主单位等于多少展示金额，通常填汇率。记账和展示是同一币种时不用传。

例如记账用美分，输入框显示人民币，1 美元 = 7.2 元：

```tsx
<AmountInput
  value={usdCents} // 1000 美分 → 10 美元 → 显示 72.00 元
  currency="CNY"
  scale={100}
  rate={7.2}
  min={100}
  onChange={setUsdCents} // 输入 36 元 → 5 美元 → 回传 500
/>
```

### scale

`AmountInput` 和换算函数的 `scale` 都固定默认为 `100`，即按「分」记账。`currency` 不会改变 `scale`，切换币种时同一个 `value` 的含义保持不变。业务的存储约定不同时，请显式传入：

```tsx
<AmountInput value={1234} /> // 默认 scale 为 100，显示 12.34
<AmountInput value={12.34} scale={1} /> // 按主单位记账，显示 12.34
```

### currency

`currency` 填 ISO 4217 代码，只用来提供默认的货币符号和小数位。符号跟随当前语言，例如 `CNY` 显示 `¥`、保留 2 位小数，`JPY` 保留 0 位小数。`currency` 本身不做币种换算，换算只由 `scale` 和 `rate` 决定。`prefix`、`symbol`、`precision` 可以覆盖这些默认值。

### 其他配置

- `step`：步进，单位是记账金额。`scale={100}` 时 `step={100}` 表示每次增减 1 元。未传时每次让展示金额增减 `1`。
- `allowEmpty` 默认 `true`，清空后保持为空，便于 `Form.Item` 做必填校验。
- `allowExponent` 默认 `true`，可输入 `1e2` 这类科学计数；设为 `false` 后拒绝字母 `e`。
- `clamp` 默认 `blur`，可选 `change` 或 `false`。
- `changeOnBlur` 默认 `false`，设为 `true` 后只在失焦时触发 `onChange`。
- `onDisplayChange` 在输入或步进改变展示金额时触发。
- `showClampHint` 默认 `true`。提示跟随文字方向，空间不足时自动隐藏。
- `grouped` 为 `true` 时，非编辑状态按当前语言显示千分位。
- 可用 `className` / `classNames` / `styles` 覆盖样式。

### 多语言数字

数字、小数点和千分位跟随当前语言。例如 `de-DE` 下显示 `1.234,56`，编辑时为 `1234,56`；`ar-EG` 下的本地数字也能正常编辑。在用 `.` 作千分位的语言里，单独敲入的 `.` 会转成该语言的小数点，整段粘贴的 `1.234,56` 仍按千分位解析。

### 非法配置

- `scale` 或 `rate` 不是大于 `0` 的有限数字：组件停用输入框并在控制台警告，换算函数抛出 `RangeError`。
- `max < min`：组件忽略上下限并在控制台警告，换算函数抛出 `RangeError`。

### 换算函数

换算函数的 `scale` 同样默认为 `100`。组件上自定义了 `scale`、`rate` 或 `precision` 时，请给换算函数传入相同的参数。换算函数不读取 `currency`，`precision` 默认为 `2`，`JPY` 这类币种需要显式传 `precision`。要直接得到展示文本时，用下面的 `formatAmount`。

```tsx
import { toDisplayAmount, toStoredAmount } from '@antd-ui/amount-input';

toDisplayAmount(1234); // 12.34
toStoredAmount(12.34); // 1234
toDisplayAmount(12.34, { scale: 1 }); // 12.34
toDisplayAmount(1000, { rate: 7.2 }); // 72
toStoredAmount(72, { rate: 7.2 }); // 1000
```

### 金额展示

`AmountText` 接收记账金额，`scale`、`rate`、`precision`、`currency` 的含义和默认值与 `AmountInput` 相同。字号和颜色默认继承外层。`value` 也接受 `"1234"` 这样的十进制数字字符串。

```tsx
import { AmountText, formatAmount } from '@antd-ui/amount-input';

<>
  <AmountText value={123456} currency="CNY" /> {/* ¥1,234.56 */}
  <AmountText value={1000} rate={7.2} currency="CNY" /> {/* ¥72.00 */}
  {/* 账单流水：显示正负号并着色 */}
  <AmountText value={-5000} currency="CNY" signDisplay="exceptZero" colored />
  {/* 价格样式：符号和小数部分单独设字号 */}
  <AmountText
    value={9990}
    currency="CNY"
    style={{ fontSize: 28 }}
    styles={{ symbol: { fontSize: 16 }, fraction: { fontSize: 16 } }}
  />
</>;

formatAmount(123456, { currency: 'EUR', language: 'de-DE' }); // 1.234,56 €
```

- `grouped` 默认 `true`，按当前语言显示千分位。这一点和 `AmountInput` 的默认值不同。
- `trimTrailingZeros` 为 `true` 时去掉小数末尾的 `0`。
- `signDisplay` 默认 `auto`，只显示负号；`exceptZero` 给正数加 `+`；`always` 连 `0` 也加 `+`；`never` 不显示正负号。
- `colored` 为 `true` 时正数用成功色、负数用错误色，也可传 `{ positive, negative }` 自定义。正负都按舍入后的金额判断，`signDisplay="never"` 时不着色。
- `currencyDisplay` 默认 `narrowSymbol`（`$`），可选 `symbol`（`US$`）或 `code`（`USD`）。
- `symbol` 自定义货币符号，传 `false` 隐藏符号。`symbolPosition` 默认 `auto` 跟随语言，也可指定 `before` 或 `after`。指定后整段固定从左到右排列，`before` 在数字左侧，`after` 在数字右侧。
- `prefix` / `suffix` 在金额前后追加内容。
- `autoShrink` 为 `true` 时，金额超出容器宽度就缩小字号，最小缩到一半；传 `0.7` 这类比例可调整下限。容器需要有确定的宽度，测量在浏览器中进行。
- `fallback` 默认 `-`，在金额为空、无法识别或 `scale`、`rate` 非法时显示。
- `classNames` / `styles` 可覆盖 `root`、`prefix`、`sign`、`symbol`、`integer`、`fraction`（含小数点）、`suffix`。基础样式通过 antd 的样式系统注入，覆盖方式与 antd 组件一致，开启 `StyleProvider` 的 `layer` 时同样进入 `antd` 层；SSR 时随 antd 样式一起提取。

需要纯文本时（如图表提示），在组件里用 `useFormatAmount`，它会跟随当前语言和共享配置：

```tsx
import { useFormatAmount } from '@antd-ui/amount-input';

const format = useFormatAmount({ currency: 'CNY' });
format(123456); // ¥1,234.56
```

组件外用 `formatAmount`。它的 `language` 默认 `zh-CN`，无法识别时会回退并警告。两者的 `symbol` 只接受字符串或 `false`。在从右到左的语言里指定 `symbolPosition` 时，返回的文本会带上不可见的方向控制符。

### 共享配置

通过 `@antd-ui/config-provider` 的 `amount` 参数，为内部的 `AmountInput`、`AmountText` 和 `useFormatAmount` 统一提供 `scale`、`rate`、`precision`、`currency`。组件自身传入的值优先；局部需要不同配置时，可以再嵌套一层 `ConfigProvider`，未传的字段继承外层。

```tsx
import { AmountInput, AmountText } from '@antd-ui/amount-input';
import { ConfigProvider } from '@antd-ui/config-provider';

<ConfigProvider amount={{ scale: 100, rate: 7.2, currency: 'CNY' }}>
  <AmountInput value={1000} />
  <AmountText value={1000} />
  <AmountText value={1000} rate={1} currency="USD" />
</ConfigProvider>;
```

- 上层同时设置了 `currency` 和 `precision` 时，下层换用其他币种后不再继承这个 `precision`。`rate` 仍会继承，需要时请一并覆盖。
- `formatAmount`、`toDisplayAmount`、`toStoredAmount` 是普通函数，不读取共享配置。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
