import { AdaptiveModal } from '@antd-ui/adaptive-modal';
import { Button, Form, Input, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space direction="vertical" size="small">
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

const LONG_PARAGRAPHS = Array.from({ length: 18 }, (_, index) => {
  return `第 ${index + 1} 段：这是一段用来撑开弹层的说明文字。内容超出可视高度后，标题和底栏保持不动，只滚动中间区域。`;
});

/** 演示 AdaptiveModal 的确认、只读、长内容、垂直居中和自定义底栏。 */
export const AdaptiveModalDemo: FC = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [longOpen, setLongOpen] = useState(false);
  const [centeredOpen, setCenteredOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Title level={4}>adaptive-modal</Typography.Title>
      <Typography.Text type="secondary">
        PC 使用居中偏上的 Modal，H5 使用底部 Drawer。可用上方「端」切换查看。
      </Typography.Text>
      <Scene title="确认提交" desc="传入 onOk 后显示默认底栏；H5 为铺满宽度的确定按钮。">
        <Button type="primary" onClick={() => setConfirmOpen(true)}>
          打开确认弹窗
        </Button>
        <AdaptiveModal
          open={confirmOpen}
          title="编辑资料"
          confirmLoading={saving}
          onCancel={() => {
            if (!saving) setConfirmOpen(false);
          }}
          onOk={async () => {
            setSaving(true);
            await new Promise((resolve) => {
              window.setTimeout(resolve, 600);
            });
            setSaving(false);
            setConfirmOpen(false);
          }}
        >
          <Form layout="vertical">
            <Form.Item label="昵称">
              <Input placeholder="请输入昵称" />
            </Form.Item>
          </Form>
        </AdaptiveModal>
      </Scene>
      <Scene title="只读详情" desc="不传 onOk 或 footer={null} 时不渲染底栏。">
        <Button onClick={() => setDetailOpen(true)}>打开详情</Button>
        <AdaptiveModal
          open={detailOpen}
          title="订单详情"
          width={640}
          footer={null}
          onCancel={() => setDetailOpen(false)}
        >
          这里是只读内容，关闭走右上角或蒙层。
        </AdaptiveModal>
      </Scene>
      <Scene title="长内容" desc="内容超出高度后，标题和底栏留在原位，中间区域滚动。">
        <Button onClick={() => setLongOpen(true)}>打开长内容</Button>
        <AdaptiveModal
          open={longOpen}
          title="服务协议"
          width={520}
          onCancel={() => setLongOpen(false)}
          onOk={() => setLongOpen(false)}
        >
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            {LONG_PARAGRAPHS.map((text) => (
              <Typography.Paragraph key={text} style={{ marginBottom: 0 }}>
                {text}
              </Typography.Paragraph>
            ))}
          </Space>
        </AdaptiveModal>
      </Scene>
      <Scene
        title="垂直居中"
        desc="PC 传入 centered 后弹窗垂直居中。长内容时最高为视口高度减去上下各 24px。"
      >
        <Button onClick={() => setCenteredOpen(true)}>打开居中长内容</Button>
        <AdaptiveModal
          open={centeredOpen}
          title="服务协议"
          width={520}
          centered
          onCancel={() => setCenteredOpen(false)}
          onOk={() => setCenteredOpen(false)}
        >
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            {LONG_PARAGRAPHS.map((text) => (
              <Typography.Paragraph key={text} style={{ marginBottom: 0 }}>
                {text}
              </Typography.Paragraph>
            ))}
          </Space>
        </AdaptiveModal>
      </Scene>
      <Scene title="自定义底栏" desc="传入 footer 后，PC 与 H5 都使用这块内容。">
        <Button onClick={() => setCustomOpen(true)}>打开自定义底栏</Button>
        <AdaptiveModal
          open={customOpen}
          title="确认删除"
          maskClosable={false}
          footer={
            <Space>
              <Button onClick={() => setCustomOpen(false)}>再想想</Button>
              <Button type="primary" danger onClick={() => setCustomOpen(false)}>
                删除
              </Button>
            </Space>
          }
          onCancel={() => setCustomOpen(false)}
        >
          删除后不可恢复。
        </AdaptiveModal>
      </Scene>
    </Space>
  );
};
