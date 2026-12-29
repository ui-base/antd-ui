---
'@antd-ui/adaptive-modal': minor
---

实现响应式弹窗。PC 使用 antd Modal，H5 改为底部 Drawer，标题在左、关闭在右。H5 内边距与 AdaptiveSelectOverlay 对齐。默认底栏在 PC 保留确定 / 取消，H5 改为铺满宽度的确定按钮，尺寸跟随全局 H5 控件高度，底栏带顶部间距。支持自定义 `footer`、`confirmLoading` 与 `okButtonProps`。内容超出高度时滚动中间区域，PC 端滚动条贴着弹窗边缘。跟随 `@antd-ui/config-provider` 的 `isMobile`。支持 SSR。
