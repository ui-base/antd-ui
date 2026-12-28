# @antd-ui/crop-upload-form-item

将 `@antd-ui/crop-upload` 接入 `Form.Item`。`formItem` 交给表单项，`cropUpload` 交给 `CropUpload`。`cropUpload.minCount` 大于 `0`，或 `formItem.rules` 含 `required` 时，提交由表单项自己校验，失败后在底部显示红色文字「请上传 {label}」。`minCount` 也会限制删除：当前张数小于等于该值时不能删除。`maxCount` 仍会校验张数上限。

跟随 `@antd-ui/config-provider` 的 `isMobile`。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/crop-upload-form-item @antd-ui/crop-upload @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

---

## 2. 用法

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { ConfigProvider } from '@antd-ui/config-provider';
import { Button, Form } from 'antd';

export function Demo() {
  return (
    <ConfigProvider>
      <Form>
        <CropUploadFormItem
          formItem={{ name: 'cover', label: '封面' }}
          cropUpload={{
            minCount: 1,
            aspect: 1,
            maxSize: 500,
            upload: async (file) => {
              const body = new FormData();
              body.set('file', file);
              const response = await fetch('/api/upload', { method: 'POST', body });
              const data = (await response.json()) as { url: string };
              return data.url;
            },
          }}
        />
        <CropUploadFormItem
          formItem={{ name: 'avatar', label: '头像' }}
          cropUpload={{ preset: 'circle', cropShape: 'round' }}
        />
        <CropUploadFormItem
          formItem={{ name: 'banner', label: '横幅' }}
          cropUpload={{ preset: 'dragger', aspect: 16 / 9 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'logo', label: 'Logo' }}
          cropUpload={{ preset: 'button' }}
        />
        <CropUploadFormItem
          formItem={{ name: 'gallery', label: '图集' }}
          cropUpload={{ minCount: 2, maxCount: 6 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'covers', label: '逐张添加' }}
          cropUpload={{ minCount: 1, maxCount: 4, multiple: false }}
        />
        <CropUploadFormItem
          formItem={{ name: 'plainCover', label: '无标签封面', hideLabel: true }}
          cropUpload={{ minCount: 1 }}
        />
        <CropUploadFormItem
          formItem={{ name: 'slot', label: '自定义' }}
          cropUpload={{
            maxSize: 400,
            children: (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CropUpload.Preview size={56} shape="round" />
                <CropUpload.Trigger>
                  <Button>上传头像</Button>
                </CropUpload.Trigger>
                <CropUpload.Remove>删除</CropUpload.Remove>
              </div>
            ),
          }}
        />
      </Form>
    </ConfigProvider>
  );
}
```

常见场景：默认卡片、圆形头像、拖拽横幅、按钮 Logo、图集 `minCount` / `maxCount`、逐张添加、仅展示、自定义 slot、`hideLabel` 隐藏 label 行、`hidden` 后仍校验。

`hideLabel` 时不渲染 label 行，上传控件仍展示。请同时传 `label`，校验失败仍由 `Form.Item` 在控件底部显示「请上传封面」这种文案。

`hidden` 时表单项不展示，但仍会收集和校验。请同时传 `label`，失败信息为「请上传头像」这种文案。未传 `label` 时回退到 `name`。可见字段的错误由 `Form.Item` 显示在控件底部。

`cropUpload` 的配置与 `CropUpload` 相同，例如 `minCount`、`maxCount`、`aspect`、`showPreview`、`showRemove`、`previewWidth`、`previewHeight`、`formats`、`maxFileSize`。`aspect` 设置裁剪宽高比，默认 `1`。预览使用 antd `Image`；两者都关时已上传图片不显示遮罩。H5 点击图片即可预览，删除在右上角垃圾桶按钮，按钮可超出图片边缘。未传 `formats` 时默认允许 `jpg` / `jpeg` / `png` / `gif` / `webp`。`maxFileSize` 在裁剪完成后校验体积。自定义 slot 时把节点放到 `cropUpload.children`。禁用上传请设置 `cropUpload.disabled`。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
