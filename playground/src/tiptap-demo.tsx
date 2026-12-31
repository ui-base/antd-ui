import { TiptapEditor, TiptapReview, type TiptapToolbarItem } from '@antd-ui/tiptap';
import { Form, Segmented, Space, Switch, Typography } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';

const SHORT_TOOLBAR: TiptapToolbarItem[] = [
  'bold',
  'italic',
  'divider',
  'bulletList',
  'orderedList',
  'link',
  'image',
];

/** 演示可配置富文本：工具栏排列、只读预览与表单接入。 */
export const TiptapDemo: FC = () => {
  const [toolbar, setToolbar] = useState<'default' | 'short'>('default');
  const [disabled, setDisabled] = useState(false);
  const [html, setHtml] = useState('<p>在这里编辑正文，可切换工具栏查看按钮变化。</p>');

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        `toolbar` 决定允许的按钮、顺序和分隔线。未传 `mobileToolbar` 时，H5
        从这份列表里挑选常用按钮，其余进入「更多」。未传 `uploadImage` 时，本地图片会写成
        data URL，便于预览。
      </Typography.Text>
      <Space wrap>
        <Typography.Text>工具栏</Typography.Text>
        <Segmented
          value={toolbar}
          onChange={(value) => setToolbar(value as 'default' | 'short')}
          options={[
            { value: 'default', label: '默认' },
            { value: 'short', label: '精简' },
          ]}
        />
        <Typography.Text>禁用</Typography.Text>
        <Switch checked={disabled} onChange={setDisabled} />
      </Space>
      <Form layout="vertical">
        <Form.Item label="正文">
          <TiptapEditor
            toolbar={toolbar === 'short' ? SHORT_TOOLBAR : undefined}
            disabled={disabled}
            value={html}
            onChange={setHtml}
          />
        </Form.Item>
      </Form>
      <Typography.Text strong>预览</Typography.Text>
      <TiptapReview html={html} />
    </Space>
  );
};
