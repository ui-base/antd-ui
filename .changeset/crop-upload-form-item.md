---
'@antd-ui/crop-upload-form-item': minor
---

实现裁剪上传表单项。`formItem` 交给 `Form.Item`，`cropUpload` 交给 `CropUpload`。

`cropUpload.minCount` 大于 `0` 或规则含 `required` 时，由 `Form.Item` 校验，失败后在底部显示「请上传 {label}」。`formItem.hideLabel` 隐藏 label 行，错误文案仍使用 `label`。`hidden` 后仍收集和校验。`maxCount` 校验张数上限。当前张数小于等于 `minCount` 时不能删除。

`@antd-ui/config-provider` 与 `@ant-design/icons` 作为对等依赖。支持 SSR。
