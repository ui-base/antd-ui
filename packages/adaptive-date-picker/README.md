# @antd-ui/adaptive-date-picker

日期和时间选择。电脑上保持 antd 原来的面板，手机上改成底部选择面板。可以选日期、时间、日期时间、起止区间，以及周、月、季、年。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-date-picker @antd-ui/config-provider dayjs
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
import { AdaptiveDatePicker } from '@antd-ui/adaptive-date-picker';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AdaptiveDatePicker placeholder="请选择日期" />
    </ConfigProvider>
  );
}
```

电脑上点击后出现日历，点一天即选中。手机上点击后从底部滑出日历，选好后点「确定」才会生效，点「取消」保持原来的值。

## 常见用法

### 日期时间、区间、月份、时间

```tsx
import { AdaptiveDatePicker, AdaptiveTimePicker } from '@antd-ui/adaptive-date-picker';

export function Demo() {
  return (
    <>
      <AdaptiveDatePicker placeholder="请选择日期" />
      <AdaptiveDatePicker showTime placeholder="请选择日期时间" />
      <AdaptiveDatePicker.RangePicker />
      <AdaptiveDatePicker.MonthPicker placeholder="请选择月份" />
      <AdaptiveDatePicker.WeekPicker placeholder="请选择周" />
      <AdaptiveDatePicker.QuarterPicker placeholder="请选择季度" />
      <AdaptiveDatePicker.YearPicker placeholder="请选择年份" />
      <AdaptiveTimePicker placeholder="请选择时间" />
      <AdaptiveTimePicker.RangePicker />
    </>
  );
}
```

窄屏幕上，日期区间会改成上下排列的两个月。

### 受控

```tsx
import { AdaptiveDatePicker } from '@antd-ui/adaptive-date-picker';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';

export function Demo() {
  const [value, setValue] = useState<Dayjs | null>(null);

  return (
    <AdaptiveDatePicker value={value} placeholder="请选择日期" onChange={setValue} />
  );
}
```

### 禁用某些日期

```tsx
<AdaptiveDatePicker
  placeholder="请选择日期"
  disabledDate={(current) => current && current.day() === 0}
/>
```

上面会让周日不可选。

### 改手机面板的标题和按钮文字

```tsx
<AdaptiveDatePicker
  placeholder="请选择日期"
  mobileDrawer={{
    title: '选择入住日期',
    okText: '就这天',
    cancelText: '先不选',
  }}
/>
```

`mobileDrawer` 在电脑上会忽略。

## 常用参数

`value`、`onChange`、`picker`、`showTime`、`disabledDate`、`placeholder`、`disabled` 与 antd 一致。

| 参数                      | 说明             | 默认值   |
| ------------------------- | ---------------- | -------- |
| `mobileDrawer.title`      | 手机面板标题     | -        |
| `mobileDrawer.okText`     | 手机「确定」文字 | 跟随语言 |
| `mobileDrawer.cancelText` | 手机「取消」文字 | 跟随语言 |
| `mobileDrawer.maxHeight`  | 手机面板最大高度 | `100dvh` |
