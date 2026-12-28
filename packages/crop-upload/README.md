# @antd-ui/crop-upload

响应式图片上传与裁剪，支持 PC 与 H5 手势缩放。当前为脚手架阶段，正式 API 尚未实现。

---

## 1. 安装

```bash
pnpm add @antd-ui/crop-upload antd react react-dom
```

对等依赖：`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { CropUpload } from '@antd-ui/crop-upload';

export function Demo() {
  return <CropUpload />;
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
