# @antd-ui/crop-upload

先选图片，再裁剪，最后上传。默认一次一张，显示成卡片。电脑上用居中弹窗裁剪，手机上用底部面板裁剪。支持 SSR。

要放进表单并做必填校验时，用 [`@antd-ui/crop-upload-form-item`](../crop-upload-form-item)。

## 安装

```bash
pnpm add @antd-ui/crop-upload @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider` 和 antd 的 `App`：

```tsx
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import type { ReactNode } from 'react';

export function AppRoot(props: { children: ReactNode }) {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>{props.children}</AntdApp>
    </ConfigProvider>
  );
}
```

正式环境请传入 `upload`，把裁剪后的文件发到服务器并返回图片地址。不传时只能在本地预览，刷新后图片会丢失。

## 最小示例

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useState } from 'react';

async function upload(file: File) {
  const body = new FormData();
  body.set('file', file);
  const response = await fetch('/api/upload', { method: 'POST', body });
  const data = (await response.json()) as { url: string };
  return data.url;
}

export function Demo() {
  const [url, setUrl] = useState<string>();

  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <CropUpload value={url} onChange={setUrl} upload={upload} />
      </AntdApp>
    </ConfigProvider>
  );
}
```

页面上会出现一张带加号的上传卡片。点卡片选图后弹出裁剪窗口，可以拖动、缩放。点确定后卡片显示裁剪后的图片。再上传一次会换成新图。把 `/api/upload` 换成真实上传地址。

## 常见用法

### 头像

```tsx
<CropUpload cropShape="round" upload={upload} />
```

会显示成圆形上传入口。

### 一次上传多张

```tsx
<CropUpload maxCount={6} upload={upload} />
```

最多 6 张。可以一次选多张，然后一张一张裁剪。每次只选一张、再继续添加：

```tsx
<CropUpload maxCount={6} multiple={false} upload={upload} />
```

### 至少保留 2 张

```tsx
<CropUpload minCount={2} maxCount={6} upload={upload} />
```

当前只剩 2 张时不能再删。

### 横幅按 16:9 裁剪

```tsx
<CropUpload aspect={16 / 9} previewWidth={240} previewHeight={135} upload={upload} />
```

`aspect` 默认是 `1`。预览图默认是正方形，横幅请同时改预览宽高。

### 限制格式和大小

```tsx
<CropUpload
  formats={['png', 'webp']}
  maxFileSize={2 * 1024 * 1024}
  maxSize={1200}
  upload={upload}
/>
```

- `formats`：只允许这些格式，默认 `jpg`、`png`、`gif`、`webp`
- `maxFileSize`：裁剪后的文件最大体积，单位字节。超出时会提示，并留在裁剪窗口
- `maxSize`：图片最长边超过这个像素时，会先缩小再上传

### 换成按钮或拖拽区

```tsx
<CropUpload preset="button" upload={upload} />
<CropUpload preset="dragger" upload={upload} />
```

`preset` 还可以是 `card`、`circle`。不传时，圆形裁剪用圆形入口，其它用卡片。

### 自己排版

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { Button } from 'antd';

export function Demo() {
  return (
    <CropUpload upload={upload}>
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

传入自定义内容后，内置卡片布局不再显示。

## 常用参数

| 参数            | 说明                           | 默认值     |
| --------------- | ------------------------------ | ---------- |
| `value`         | 当前图片地址。多张时是地址列表 | -          |
| `onChange`      | 图片变化时调用                 | -          |
| `upload`        | 上传文件并返回图片地址         | 仅本地预览 |
| `aspect`        | 裁剪宽高比                     | `1`        |
| `cropShape`     | `rect` 矩形，`round` 圆形      | `rect`     |
| `maxCount`      | 最多几张                       | `1`        |
| `minCount`      | 最少保留几张                   | `0`        |
| `preset`        | 内置外观                       | 卡片或圆形 |
| `previewWidth`  | 预览图宽度                     | `102`      |
| `previewHeight` | 预览图高度                     | `102`      |
| `disabled`      | 是否禁用                       | `false`    |
