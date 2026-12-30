---
'@antd-ui/tiptap': minor
---

实现可配置富文本编辑器。用 `toolbar` 排列允许的按钮和分隔线，并据此开启编辑能力。`mobileToolbar` 设置 H5 主栏快捷按钮，未传时从允许列表中挑选常用项，其余进入更多抽屉。工具栏留在编辑器内。`disabled` / `readOnly` 时保留工具栏并禁用按钮。H5 工具栏按钮和正文跟随全局尺寸，长按会出 tooltip。全屏时弹层仍显示在编辑器上方。H5 链接抽屉按钮纵向铺满。H5 工具栏选择器通过 `mobileDrawer` 设置抽屉标题。只读查看组件导出为 `TiptapReview`。可传入 `uploadImage` 处理图片上传。支持 SSR。
