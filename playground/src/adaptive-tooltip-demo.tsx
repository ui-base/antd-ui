import { AdaptiveTooltip } from '@antd-ui/adaptive-tooltip';
import { Button, Space, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space orientation="vertical" size="small">
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示 AdaptiveTooltip 的 PC 悬停，以及 H5 的长按、toast、按下、隐藏。 */
export const AdaptiveTooltipDemo: FC = () => {
  const [clicks, setClicks] = useState(0);

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        PC 悬停展示。H5 可用 mobile 选择长按出 Tooltip、点击后 toast、按下后出
        Tooltip，或隐藏提示。duration 默认 1500 毫秒，同时控制长按、按下和 toast
        的展示时长。
      </Typography.Text>
      <Scene title="longpress" desc="H5 长按约 500ms 出现提示；短按仍会触发点击。">
        <AdaptiveTooltip title="长按出现的提示" mobile="longpress">
          <Button onClick={() => setClicks((value) => value + 1)}>长按看提示</Button>
        </AdaptiveTooltip>
      </Scene>
      <Scene title="toast" desc="H5 点击后以 toast 展示提示，原有点击仍会触发。">
        <AdaptiveTooltip title="toast 提示" mobile="toast">
          <Button onClick={() => setClicks((value) => value + 1)}>点击出 toast</Button>
        </AdaptiveTooltip>
      </Scene>
      <Scene title="press" desc="H5 按下后出现提示，过一会儿自动关闭，点击仍会触发。">
        <AdaptiveTooltip title="按下出现的提示" mobile="press">
          <Button onClick={() => setClicks((value) => value + 1)}>按下看提示</Button>
        </AdaptiveTooltip>
      </Scene>
      <Scene title="hidden" desc="H5 不展示提示，点击仍会触发。PC 仍悬停展示。">
        <AdaptiveTooltip title="隐藏的提示" mobile="hidden">
          <Button onClick={() => setClicks((value) => value + 1)}>隐藏提示</Button>
        </AdaptiveTooltip>
      </Scene>
      <Typography.Text>点击次数：{clicks}</Typography.Text>
    </Space>
  );
};
