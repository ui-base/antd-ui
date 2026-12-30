# @antd-ui/adaptive-select

选择器。电脑上是下拉列表，手机上是底部选项面板。用法与 antd `Select` 基本相同。支持 SSR。

## 安装

```bash
pnpm add @antd-ui/adaptive-select @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider`，否则组件判断不了当前是电脑还是手机。

手机底部按钮要避开屏幕底边横条时，把 `index.html` 的 viewport 改成：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

## 最小示例

```tsx
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { ConfigProvider } from '@antd-ui/config-provider';
import zhCN from 'antd/locale/zh_CN';

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AdaptiveSelect
        placeholder="请选择语言"
        style={{ width: 240 }}
        options={[
          { value: 'zh-CN', label: '中文' },
          { value: 'en-US', label: 'English' },
        ]}
      />
    </ConfigProvider>
  );
}
```

电脑上点击后出现下拉列表，点一项即选中。手机上点击后从底部滑出选项，点一项后再点「确定」才会生效，点「取消」保持原来的值。选中项右侧有打勾。

## 常见用法

### 受控

```tsx
import { AdaptiveSelect } from '@antd-ui/adaptive-select';
import { useState } from 'react';

export function Demo() {
  const [value, setValue] = useState<string>();

  return (
    <AdaptiveSelect
      value={value}
      placeholder="请选择语言"
      style={{ width: 240 }}
      options={[
        { value: 'zh-CN', label: '中文' },
        { value: 'en-US', label: 'English' },
      ]}
      onChange={setValue}
    />
  );
}
```

### 多选

```tsx
<AdaptiveSelect
  mode="multiple"
  placeholder="请选择语言"
  style={{ width: 240 }}
  options={[
    { value: 'zh-CN', label: '中文' },
    { value: 'en-US', label: 'English' },
  ]}
/>
```

手机上可以勾选多项，点「确定」后一起生效。

### 搜索

```tsx
<AdaptiveSelect
  showSearch
  placeholder="搜索水果"
  style={{ width: 240 }}
  options={[
    { value: 'apple', label: '苹果' },
    { value: 'banana', label: '香蕉' },
    { value: 'grape', label: '葡萄' },
  ]}
/>
```

### 改手机面板的标题和按钮文字

这些设置放在 `mobileDrawer` 里，电脑上会忽略：

```tsx
<AdaptiveSelect
  placeholder="请选择水果"
  style={{ width: 240 }}
  mobileDrawer={{
    title: '挑一个水果',
    okText: '就这个',
    cancelText: '先不选',
    maxHeight: '50dvh',
  }}
  options={[
    { value: 'apple', label: '苹果' },
    { value: 'banana', label: '香蕉' },
  ]}
/>
```

没传 `title` 时，手机会用 `placeholder` 当作标题。

## 常用参数

`options`、`value`、`onChange`、`mode`、`showSearch`、`placeholder`、`disabled` 与 antd `Select` 一致。

| 参数                      | 说明             | 默认值        |
| ------------------------- | ---------------- | ------------- |
| `mobileDrawer.title`      | 手机面板标题     | `placeholder` |
| `mobileDrawer.okText`     | 手机「确定」文字 | 跟随语言      |
| `mobileDrawer.cancelText` | 手机「取消」文字 | 跟随语言      |
| `mobileDrawer.maxHeight`  | 手机面板最大高度 | `70dvh`       |

选择框默认不会超出父容器宽度。要固定宽度时用 `style={{ width: 240 }}`。
