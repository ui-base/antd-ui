import { CopyIcon } from '@antd-ui/copy-icon';
import { Button, Space, Switch, Typography } from 'antd';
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

/** 演示 CopyIcon 的默认图标、自定义 Button、tooltip 开关和禁用态。 */
export const CopyIconDemo: FC = () => {
  const [copied, setCopied] = useState('尚未复制');
  const [tooltip, setTooltip] = useState(true);

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        基于 Typography 的复制图标。可传入 Button 等自定义 children。内部会用 span
        包住触发节点，再套 adaptive-tooltip。tooltip 默认打开，可用 tooltip 关闭。H5
        默认长按出 tooltip，短按复制成功后仍 toast。复制成功后打勾、tooltip 与 H5 toast
        的展示时长由 duration 统一控制，默认 800 毫秒。
      </Typography.Text>
      <Scene
        title="默认图标"
        desc="点击复制图标，把订单号写入剪贴板。H5 长按可看提示，复制成功后 toast。"
      >
        <Space>
          <Typography.Text>订单号 20261228</Typography.Text>
          <CopyIcon text="20261228" onCopy={() => setCopied('20261228')} />
        </Space>
      </Scene>
      <Scene
        title="开关 tooltip"
        desc="默认打开。关闭后不再展示 tooltip，H5 长按提示和复制成功 toast 也一并关闭。"
      >
        <Space>
          <Typography.Text>tooltip</Typography.Text>
          <Switch checked={tooltip} onChange={setTooltip} />
          <CopyIcon
            text="tooltip-toggle"
            tooltip={tooltip}
            onCopy={() => setCopied('tooltip-toggle')}
          />
        </Space>
      </Scene>
      <Scene title="自定义 Button" desc="Button 作为 children，点击按钮触发复制。">
        <CopyIcon
          text="https://example.com/order/20261228"
          onCopy={() => setCopied('链接')}
        >
          <Button>复制链接</Button>
        </CopyIcon>
      </Scene>
      <Scene title="禁用" desc="禁用后图标和自定义按钮都不可复制。">
        <Space>
          <CopyIcon text="disabled" disabled />
          <CopyIcon text="disabled" disabled>
            <Button>复制链接</Button>
          </CopyIcon>
        </Space>
      </Scene>
      <Typography.Text>最近复制：{copied}</Typography.Text>
    </Space>
  );
};
