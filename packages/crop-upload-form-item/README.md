# @antd-ui/crop-upload-form-item

把裁剪上传放进 antd 表单。提交时检查有没有上传、张数够不够，并在控件下方显示红色提示。支持 SSR。

上传、裁剪、预览见 [`@antd-ui/crop-upload`](../crop-upload)。

## 安装

```bash
pnpm add @antd-ui/crop-upload-form-item @antd-ui/crop-upload @antd-ui/config-provider
```

用 npm 的话，把 `pnpm add` 换成 `npm install`。

## 放进项目

先按 [`@antd-ui/config-provider`](../config-provider) 包上 `ConfigProvider` 和 antd 的 `App`，再把页面放进 antd 的 `Form`。

这个组件要放在 `Form` 里面，不要再外包一层 `Form.Item`。表单配置写在 `formItem`，上传配置写在 `cropUpload`。

## 最小示例

```tsx
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { ConfigProvider } from '@antd-ui/config-provider';
import { App as AntdApp, Button, Form } from 'antd';
import zhCN from 'antd/locale/zh_CN';

async function upload(file: File) {
  const body = new FormData();
  body.set('file', file);
  const response = await fetch('/api/upload', { method: 'POST', body });
  const data = (await response.json()) as { url: string };
  return data.url;
}

export function Demo() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <Form
          onFinish={(values) => {
            console.log(values.cover);
          }}
        >
          <CropUploadFormItem
            formItem={{ name: 'cover', label: '封面' }}
            cropUpload={{ minCount: 1, upload }}
          />
          <Button type="primary" htmlType="submit">
            提交
          </Button>
        </Form>
      </AntdApp>
    </ConfigProvider>
  );
}
```

页面上会出现「封面」和上传卡片。不上传直接点「提交」，卡片下方出现「请上传封面」。上传一张后再提交，红字消失。把 `/api/upload` 换成真实上传地址。

## 常见用法

### 头像、横幅、按钮

```tsx
<CropUploadFormItem
  formItem={{ name: 'avatar', label: '头像' }}
  cropUpload={{ preset: 'circle', cropShape: 'round', minCount: 1, upload }}
/>
<CropUploadFormItem
  formItem={{ name: 'banner', label: '横幅' }}
  cropUpload={{ preset: 'dragger', aspect: 16 / 9, upload }}
/>
<CropUploadFormItem
  formItem={{ name: 'logo', label: 'Logo' }}
  cropUpload={{ preset: 'button', upload }}
/>
```

### 图集：至少 2 张，最多 6 张

```tsx
<CropUploadFormItem
  formItem={{ name: 'gallery', label: '图集' }}
  cropUpload={{ minCount: 2, maxCount: 6, upload }}
/>
```

少于 2 张时不能提交。只剩 2 张时不能再删。

### 一次只选一张，再继续添加

```tsx
<CropUploadFormItem
  formItem={{ name: 'covers', label: '封面图' }}
  cropUpload={{ minCount: 1, maxCount: 4, multiple: false, upload }}
/>
```

### 不显示标签，但仍要校验

```tsx
<CropUploadFormItem
  formItem={{ name: 'cover', label: '封面', hideLabel: true }}
  cropUpload={{ minCount: 1, upload }}
/>
```

页面上不显示「封面」两个字，提交失败时仍会提示「请上传封面」。需要同时传入 `label`。

### 自己排上传区域

```tsx
import { CropUpload } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { Button } from 'antd';

<CropUploadFormItem
  formItem={{ name: 'avatar', label: '头像' }}
  cropUpload={{
    minCount: 1,
    upload,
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
/>;
```

## 常用参数

`formItem`：

| 参数        | 说明                       |
| ----------- | -------------------------- |
| `name`      | 提交后的字段名             |
| `label`     | 表单标签，也用于错误提示   |
| `rules`     | 额外校验规则               |
| `hideLabel` | 隐藏标签行，默认 `false`   |
| `hidden`    | 隐藏整个表单项，但仍会校验 |

`cropUpload` 与 `CropUpload` 相同，常用这些：

| 参数       | 说明                          | 默认值  |
| ---------- | ----------------------------- | ------- |
| `upload`   | 上传文件并返回地址            | -       |
| `minCount` | 最少张数。大于 0 时按必填检查 | `0`     |
| `maxCount` | 最多张数                      | `1`     |
| `aspect`   | 裁剪宽高比                    | `1`     |
| `preset`   | 内置外观                      | 卡片    |
| `disabled` | 是否禁用上传                  | `false` |
