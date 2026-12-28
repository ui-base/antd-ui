---
'@antd-ui/tiptap': minor
---

实现可配置富文本编辑器。支持 `full` / `simple` / `comment` 预设，以及 `features`、`toolbar`、`mobileToolbar` 覆盖。PC 使用顶部完整工具栏。H5 使用底部主栏，键盘弹出后贴在键盘上方，其余能力进入更多抽屉。`disabled` / `readOnly` 时保留工具栏并禁用按钮。H5 工具栏按钮跟随 antd 默认尺寸。全屏时弹层仍显示在编辑器上方。H5 聚焦后贴底的工具栏背景为 80% 透明。只读查看组件导出为 `TiptapReview`。可传入 `uploadImage` 处理图片上传。支持 SSR。
