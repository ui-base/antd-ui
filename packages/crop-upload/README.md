# @antd-ui/crop-upload

裁剪上传。内部包含 `Upload`、裁剪弹层、预览与删除。默认字段值是图片地址；`maxCount` 大于 `1` 时为地址列表。可以一张一张追加，也可以一次多选后逐张裁剪。PC 使用居中弹窗，H5 使用底部抽屉。裁剪器支持拖动，H5 支持手势缩放。

默认使用内置展示；也可以传入 `children`，用 `Trigger` / `Preview` / `Remove` 自己排版。

跟随 `@antd-ui/config-provider` 的 `isMobile`。文案由内置 i18n 提供。支持 SSR。

---

## 1. 安装

```bash
pnpm add @antd-ui/crop-upload @antd-ui/config-provider @ant-design/icons antd react react-dom
```

对等依赖：`@antd-ui/config-provider`、`@ant-design/icons`、`antd`、`react`、`react-dom`。

建议放在 antd `App` 与 `@antd-ui/config-provider` 内使用。

---

## 2. 用法

### 内置展示

`preset` 可选 `card`、`circle`、`dragger`、`button`。未传时：`cropShape="round"` 用 `circle`，否则用 `card`。内置布局都用 `Preview`、`Trigger`、删除按钮组合，和 slot 同一套展示。卡片显示加号与「上传」，圆形显示相机，点击整块虚线区域即可选文件；拖拽区带收件箱说明，按钮布局用「选择图片」。已上传图片会铺满缩略图，PC 悬停可预览或删除，遮罩只显示眼睛图标。

常见场景：

- 单张卡片 / 圆形头像 / 拖拽 / 按钮，再次上传覆盖原图
- `maxCount > 1` 时一次多选，或 `multiple={false}` 逐张添加
- `minCount` 限制最少保留张数，当前张数小于等于该值时不能删除
- `showPreview` / `showRemove` 分别开关；两者都关时只展示图片
- `previewWidth` / `previewHeight`、`formats`、`maxFileSize`、`disabled`
- 传入 `children` 后用 `Trigger` / `Preview` / `Remove` 自定义排版

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { ConfigProvider } from '@antd-ui/config-provider';

export function Demo(props: { value?: string; onChange?: (value?: string) => void }) {
  return (
    <ConfigProvider>
      <CropUpload
        aspect={1}
        maxSize={400}
        value={props.value}
        onChange={props.onChange}
        upload={async (file) => {
          const body = new FormData();
          body.set('file', file);
          const response = await fetch('/api/upload', { method: 'POST', body });
          const data = (await response.json()) as { url: string };
          return data.url;
        }}
      />
      <CropUpload maxCount={6} />
      <CropUpload maxCount={4} multiple={false} />
      <CropUpload minCount={2} maxCount={6} />
    </ConfigProvider>
  );
}
```

未传 `upload` 时使用本地 object URL，仅适合预览。`multiple` 默认在 `maxCount > 1` 时开启；设为 `false` 时每次只选一张，未满 `maxCount` 仍可继续添加。只允许一张时，再次上传会覆盖原图。`minCount` 设置最少保留张数，默认 `0`。当前张数小于等于 `minCount` 时隐藏删除入口，也不能再删。`beforeCrop` 可在打开裁剪前校验类型和大小。`onCropped` 返回 `false` 时保持弹窗打开，且不上传。取消当前张会跳过该文件并继续队列中的下一张。`quality` 默认 `0.9`，`cropShape` 默认 `rect`，`zoomSlider` 默认开启。

```tsx
<CropUpload minCount={2} maxCount={6} />
```

`aspect` 设置裁剪宽高比，默认 `1`。横幅可用 `16 / 9`，竖图可用 `3 / 4`。裁剪框和导出图都按该比例。卡片预览默认仍是正方形，可用 `previewWidth` / `previewHeight` 让展示比例跟上裁剪。

```tsx
<CropUpload aspect={16 / 9} previewWidth={240} previewHeight={135} />
```

`formats` 设置允许选择的图片格式，默认 `['jpg', 'jpeg', 'png', 'gif', 'webp']`。可选 `bmp`、`svg`。传入 `accept` 时覆盖 `formats`。不符合格式的文件不会进入裁剪。

```tsx
<CropUpload formats={['png', 'webp']} />
```

`maxFileSize` 限制裁剪后的图片体积，单位字节。超出时提示并保留裁剪弹窗，不会上传。原图体积不在选择时拦截。`maxSize` 仍表示最长边像素，超过时等比缩小。

```tsx
<CropUpload maxFileSize={2 * 1024 * 1024} />
```

`showPreview` 与 `showRemove` 默认都开启。预览走 antd `Image`。两者都关时，已上传图片不显示遮罩。PC 端悬停显示预览和删除，遮罩铺满整张图；H5 点击图片即可预览，删除在图片右上角垃圾桶按钮，按钮可超出图片边缘。

`previewWidth` / `previewHeight` 设置展示图宽高，单位 px。只传一边时另一边取相同值。未传时默认 `102`。`CropUpload.Preview` 也可用 `size` 或 `width` / `height` 覆盖。

### Slot 自定义排版

把 `CropUpload.Trigger`、`Preview`、`Remove` 放进自定义结构。也可用同名导出，或 `useCropUploadField` 读取 `values` / `uploading` / `remove`。多张时给 `Preview` / `Remove` 传入 `index`，或不传 `index` 让 `Preview` 渲染全部预览。

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { Button } from 'antd';

export function SlotDemo() {
  return (
    <CropUpload upload={async (file) => URL.createObjectURL(file)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <CropUpload.Preview size={56} shape="round" />
        <CropUpload.Trigger>
          <Button>上传头像</Button>
        </CropUpload.Trigger>
        <CropUpload.Remove>删除</CropUpload.Remove>
      </div>
    </CropUpload>
  );
}
```

`Trigger` 的 `variant` 可选 `button`、`card`、`circle`、`dragger`，默认 `button`。

表单场景可使用 `@antd-ui/crop-upload-form-item`，由它接入 `Form.Item` 并校验张数。

---

## 3. 本地开发

在仓库根目录：

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
