---
'@antd-ui/crop-upload': minor
---

实现裁剪上传。内置 `Upload`、裁剪弹层、预览与删除。字段值是图片地址；`maxCount` 大于 `1` 时为地址列表。可一张一张追加，也可一次多选后逐张裁剪。只允许一张时，再次上传会覆盖原图。未传 `upload` 时使用本地 object URL。

内置 `card`、`circle`、`dragger`、`button` 展示；也可传入 `children`，用 `Trigger`、`Preview`、`Remove` 自定义排版。卡片和圆形点击整块虚线区域即可选文件。`showPreview` / `showRemove` 可分别关闭；预览走 antd `Image`。可用 `previewWidth` / `previewHeight`、`formats`、`aspect`、`maxFileSize`、`minCount` 配置展示尺寸、格式、裁剪比例、裁剪后体积和最少保留张数。未传 `formats` 时默认 jpg / jpeg / png / gif / webp。

PC 使用居中弹窗，H5 使用底部抽屉，支持拖动与手势缩放。H5 点击图片即可预览，删除在右上角。图标使用 `@ant-design/icons`。`@antd-ui/config-provider` 与 `@ant-design/icons` 作为对等依赖。支持 SSR。
