# @antd-ui/tiptap

富文本编辑器。可以写标题、加粗、列表、链接、图片、表格。电脑上显示完整工具栏，手机上只保留常用按钮，其余放进「更多」。支持 SSR。

只需要把已经写好的内容展示出来时，用 `TiptapReview`。

## 安装

```bash
pnpm add @antd-ui/tiptap @antd-ui/config-provider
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

编辑器里要插入图片时，正式环境请传入 `uploadImage`，把图片发到服务器并返回地址。不传时只能在当前页面预览。

手机全屏编辑时要避开屏幕边缘横条，把 `index.html` 的 viewport 改成：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

## 最小示例

```tsx
import { TiptapEditor, TiptapReview } from '@antd-ui/tiptap';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

async function uploadImage(file: File) {
  const body = new FormData();
  body.append('file', file);
  const response = await fetch('/api/upload', { method: 'POST', body });
  const data = (await response.json()) as { url: string };
  return data.url;
}

export function Demo() {
  const [html, setHtml] = useState('<p>你好</p>');

  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <TiptapEditor value={html} onChange={setHtml} uploadImage={uploadImage} />
        <TiptapReview html={html} />
      </AntdApp>
    </ConfigProvider>
  );
}
```

上方是带工具栏的编辑器，内容是「你好」。选中文字后点加粗，文字会变粗。下方同步显示同样的内容，但不能编辑。把 `/api/upload` 换成真实上传地址。

## 常见用法

### 放进表单

```tsx
import { TiptapEditor } from '@antd-ui/tiptap';
import { Form } from 'antd';

export function Demo() {
  return (
    <Form>
      <Form.Item name="content" label="正文">
        <TiptapEditor uploadImage={uploadImage} />
      </Form.Item>
    </Form>
  );
}
```

提交时，`content` 是一段 HTML。

### 只保留部分按钮

`toolbar` 里写哪些按钮，工具栏就显示哪些，顺序也按你写的来。`'divider'` 表示分组线。

```tsx
<TiptapEditor
  toolbar={['bold', 'italic', 'divider', 'bulletList', 'orderedList', 'link', 'image']}
  uploadImage={uploadImage}
/>
```

手机主栏按钮用 `mobileToolbar` 指定：

```tsx
<TiptapEditor
  toolbar={['bold', 'italic', 'underline', 'bulletList', 'link', 'image', 'table']}
  mobileToolbar={['bold', 'italic', 'bulletList', 'link', 'image']}
  uploadImage={uploadImage}
/>
```

没写进 `mobileToolbar` 的按钮，在手机上会出现在「更多」里。

### 隐藏工具栏

```tsx
<TiptapEditor toolbar={false} />
```

工具栏不显示，但仍可编辑。

### 只读或禁用

```tsx
<TiptapEditor value={html} readOnly />
<TiptapEditor value={html} disabled />
```

两种情况都会保留工具栏，但按钮不能用。只是展示时用 `TiptapReview`。

### 调整编辑区高度

```tsx
<TiptapEditor minHeight={240} maxHeight={480} />
```

内容超出最大高度后，编辑器内部滚动。

## 常用参数

| 参数            | 说明                             | 默认值             |
| --------------- | -------------------------------- | ------------------ |
| `value`         | 当前 HTML                        | -                  |
| `defaultValue`  | 非受控时的初始 HTML              | -                  |
| `onChange`      | 内容变化时调用，参数是 HTML      | -                  |
| `placeholder`   | 空白时的提示文字                 | 跟随语言           |
| `toolbar`       | 允许的按钮；`false` 时隐藏工具栏 | 完整工具栏         |
| `mobileToolbar` | 手机主栏按钮                     | 常用按钮           |
| `uploadImage`   | 上传本地图片并返回地址           | 仅当前页预览       |
| `minHeight`     | 编辑区最小高度                   | 电脑 200，手机 160 |
| `maxHeight`     | 编辑区最大高度                   | `500`              |
| `disabled`      | 是否禁用                         | `false`            |
| `readOnly`      | 是否只读                         | `false`            |
