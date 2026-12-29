---
'@antd-ui/config-provider': patch
'@antd-ui/copy': patch
'@antd-ui/crop-upload-form-item': patch
'@antd-ui/crop-upload': patch
'@antd-ui/quantity-input': patch
'@antd-ui/tiptap': patch
'@antd-ui/use-notice': patch
'@antd-ui/verification-code': patch
---

修复打包后无法懒加载语言包的问题。产物中的语言包改为字面量路径的 `import()`，Vite、webpack 等打包工具可以直接按需拆分。
