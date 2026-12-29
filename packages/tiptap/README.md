# @antd-ui/tiptap

基于 Tiptap 与 Ant Design 的可配置富文本编辑器。跟随 `@antd-ui/config-provider` 的 `isMobile`：PC 使用顶部完整工具栏；H5 使用顶部主栏，工具栏留在编辑器内，其余能力进入「更多」底部抽屉。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/tiptap @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 `@antd-ui/config-provider` 与 antd `App` 内使用。可直接放进 `Form.Item`。

---

## 2. 用法

```tsx
import { TiptapEditor, TiptapReview } from '@antd-ui/tiptap';
import { ConfigProvider } from '@antd-ui/config-provider';
import { useState } from 'react';

export function Demo() {
  const [html, setHtml] = useState('<p>你好</p>');

  return (
    <ConfigProvider>
      <TiptapEditor
        value={html}
        onChange={setHtml}
        uploadImage={async (file) => {
          const body = new FormData();
          body.append('file', file);
          const response = await fetch('/api/upload', { method: 'POST', body });
          const data = (await response.json()) as { url: string };
          return data.url;
        }}
      />
      <TiptapReview html={html} />
    </ConfigProvider>
  );
}
```

`toolbar` 是允许的按钮列表，顺序即 PC 工具栏顺序，可用 `'divider'` 分组。未传时使用默认完整列表。列表里没有的能力不会加载。`mobileToolbar` 设置 H5 主栏快捷按钮，只保留允许列表中的项目；未传时从允许列表里挑选加粗、斜体、下划线、无序列表、链接、图片，其余进入「更多」。`toolbar={false}` 时隐藏工具栏，编辑能力仍按默认列表开启。`disabled` / `readOnly` 时仍展示工具栏，按钮不可用。`toolbarPosition` 默认 `auto`，工具栏在顶部。未传 `uploadImage` 时，本地图片会写成 data URL，便于预览。可用 `className` / `classNames` / `styles` 覆盖根节点、工具栏和编辑区。

```tsx
<TiptapEditor
  toolbar={['bold', 'italic', 'divider', 'bulletList', 'orderedList', 'link', 'image']}
  mobileToolbar={['bold', 'italic', 'bulletList', 'orderedList', 'link', 'image']}
/>
```

H5 撤销默认不在主栏，避免误触丢内容。「更多」固定在主栏右侧，没有剩余项目时不展示。工具栏按钮和正文跟随 `@antd-ui/config-provider` 的 H5 全局尺寸，H5 长按按钮会出 tooltip；工具栏留在编辑器顶部，不随键盘跳出；插入链接、图片、表格等改为底部抽屉。H5 链接抽屉的确定和移除链接纵向铺满，关闭走右上角。编辑器全屏时，底部会留出 `safe-area-inset-bottom`，顶部会留出 `safe-area-inset-top`。页面需设置 `viewport-fit=cover` 才能读到这块区域。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
