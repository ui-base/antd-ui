# @antd-ui/tiptap

基于 Tiptap 与 Ant Design 的可配置富文本编辑器。跟随 `@antd-ui/config-provider` 的 `isMobile`：PC 使用顶部完整工具栏；H5 使用底部主栏，键盘弹出后贴在键盘上方，其余能力进入「更多」底部抽屉。支持 SSR。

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

`preset` 默认 `full`。`simple` 保留常用格式，`comment` 适合评论。可用 `features` 覆盖单项能力，用 `toolbar` / `mobileToolbar` 自定义工具栏；`toolbar={false}` 时隐藏工具栏。`disabled` / `readOnly` 时仍展示工具栏，按钮不可用。`toolbarPosition` 默认 `auto`：PC 在顶部，H5 在底部。未传 `uploadImage` 时，本地图片会写成 data URL，便于预览。可用 `className` / `classNames` / `styles` 覆盖根节点、工具栏和编辑区。

H5 交互按移动端富文本常见做法处理：主栏只保留撤销、加粗、斜体、下划线、列表、链接、图片，其余进入「更多」；「更多」固定在主栏右侧，避免窄屏被裁切；工具栏按钮使用 antd 默认尺寸；正文使用 16px 避免 iOS 自动放大；工具栏通过 `visualViewport` / VirtualKeyboard 贴在键盘上方；插入链接、图片、表格等改为底部抽屉。工具栏贴在屏幕底部或编辑器全屏时，会留出 `safe-area-inset-bottom`；全屏时顶部会留出 `safe-area-inset-top`。页面需设置 `viewport-fit=cover` 才能读到这块区域。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
