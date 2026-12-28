# @antd-ui/crop-upload-form-item

将 crop-upload 接入 Form.Item 的表单字段。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/crop-upload-form-item antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';

export function Demo() {
  return <CropUploadFormItem name="cover" label="封面" />;
}
```

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
