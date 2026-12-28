import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { ConfigProvider } from '@antd-ui/config-provider';
import { CropUpload } from '@antd-ui/crop-upload';
import { CropUploadFormItem } from '@antd-ui/crop-upload-form-item';
import { TiptapEditor } from '@antd-ui/tiptap';
import { useNotice } from '@antd-ui/use-notice';
import { Button, Layout, Space, Typography } from 'antd';

const packages = [
  '@antd-ui/config-provider',
  '@antd-ui/use-notice',
  '@antd-ui/adaptive-modal',
  '@antd-ui/adaptive-tooltip',
  '@antd-ui/crop-upload',
  '@antd-ui/crop-upload-form-item',
  '@antd-ui/tiptap',
] as const;

export function App() {
  const notice = useNotice();

  return (
    <ConfigProvider>
      <Layout style={{ minHeight: '100vh', padding: 24 }}>
        <Typography.Title level={3}>antd-ui playground</Typography.Title>
        <Typography.Paragraph type="secondary">
          基于 Ant Design 封装、可供 PC 和 H5 共享的组件与钩子。当前各包仍为脚手架占位。
        </Typography.Paragraph>
        <Space direction="vertical" size="middle">
          <ul>
            {packages.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <AdaptiveTooltip title="adaptive-tooltip">
            <Typography.Text>adaptive-tooltip 占位</Typography.Text>
          </AdaptiveTooltip>
          <Button onClick={() => notice.toast('ok')}>use-notice 占位</Button>
          <AdaptiveModal open title="adaptive-modal" />
          <CropUpload />
          <CropUploadFormItem name="cover" label="封面" />
          <TiptapEditor />
        </Space>
      </Layout>
    </ConfigProvider>
  );
}
