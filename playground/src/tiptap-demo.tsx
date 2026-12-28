import { TiptapEditor, TiptapReview, type TiptapEditorPreset } from '@antd-ui/tiptap';
import { Form, Segmented, Space, Switch, Typography } from 'antd';
import { useState } from 'react';
import type { FC } from 'react';

/** 演示可配置富文本：预设、只读预览与表单接入。 */
export const TiptapDemo: FC = () => {
  const [preset, setPreset] = useState<TiptapEditorPreset>('full');
  const [disabled, setDisabled] = useState(false);
  const [html, setHtml] = useState('<p>在这里编辑正文，可切换预设查看工具栏变化。</p>');

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        默认 `full` 预设。PC 使用顶部完整工具栏；H5
        使用底部主栏，键盘弹出后贴在键盘上方，其余能力进入「更多」。未传 `uploadImage`
        时，本地图片会写成 data URL，便于预览。
      </Typography.Text>
      <Space wrap>
        <Typography.Text>预设</Typography.Text>
        <Segmented
          value={preset}
          onChange={(value) => setPreset(value as TiptapEditorPreset)}
          options={[
            { value: 'full', label: '完整' },
            { value: 'simple', label: '简洁' },
            { value: 'comment', label: '评论' },
          ]}
        />
        <Typography.Text>禁用</Typography.Text>
        <Switch checked={disabled} onChange={setDisabled} />
      </Space>
      <Form layout="vertical">
        <Form.Item label="正文">
          <TiptapEditor
            preset={preset}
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
