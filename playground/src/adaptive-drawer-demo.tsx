import { AdaptiveDrawer } from '@antd-ui/adaptive-drawer';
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

const LONG_PARAGRAPHS = Array.from({ length: 16 }, (_, index) => {
  return `第 ${index + 1} 段：这是一段用来撑开抽屉的说明文字。内容超出可视高度后，标题保持不动，只滚动中间区域。`;
});

type Placement = 'top' | 'right' | 'bottom' | 'left';

/** 演示 AdaptiveDrawer 的四个滑出方向、长内容滚动和底栏。 */
export const AdaptiveDrawerDemo: FC = () => {
  const [placement, setPlacement] = useState<Placement>('right');
  const [open, setOpen] = useState(false);
  const [longOpen, setLongOpen] = useState(false);
  const [footerOpen, setFooterOpen] = useState(false);

  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        用法与 antd Drawer
        相同。标题在左，关闭按钮在右。打开后背后页面不会跟着滑动，面板会避开刘海和底部横条。
      </Typography.Text>
      <Scene title="四个方向" desc="点按钮后从对应方向滑出。默认从右侧滑出。">
        <Space wrap>
          {(
            [
              ['top', '从上往下'],
              ['right', '从右往左'],
              ['bottom', '从下往上'],
              ['left', '从左往右'],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              onClick={() => {
                setPlacement(value);
                setOpen(true);
              }}
            >
              {label}
            </Button>
          ))}
        </Space>
        <AdaptiveDrawer
          open={open}
          title="抽屉"
          placement={placement}
          size={placement === 'left' || placement === 'right' ? 320 : 'auto'}
          maxHeight={placement === 'top' || placement === 'bottom' ? '70dvh' : undefined}
          onClose={() => setOpen(false)}
        >
          当前方向：{placement}
        </AdaptiveDrawer>
      </Scene>
      <Scene title="长内容" desc="底部滑出。内容超出高度后，只滚动中间区域。">
        <Button onClick={() => setLongOpen(true)}>打开长内容</Button>
        <AdaptiveDrawer
          open={longOpen}
          title="服务协议"
          placement="bottom"
          size="auto"
          maxHeight="85dvh"
          onClose={() => setLongOpen(false)}
        >
          <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
            {LONG_PARAGRAPHS.map((text) => (
              <Typography.Paragraph key={text} style={{ marginBottom: 0 }}>
                {text}
              </Typography.Paragraph>
            ))}
          </Space>
        </AdaptiveDrawer>
      </Scene>
      <Scene title="带底栏" desc="传入 footer。标题和底栏留在原位，中间可以滚动。">
        <Button onClick={() => setFooterOpen(true)}>打开带底栏</Button>
        <AdaptiveDrawer
          open={footerOpen}
          title="筛选"
          placement="bottom"
          size="auto"
          maxHeight="70dvh"
          onClose={() => setFooterOpen(false)}
          footer={
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setFooterOpen(false)}>重置</Button>
              <Button type="primary" onClick={() => setFooterOpen(false)}>
                确定
              </Button>
            </Space>
          }
        >
          <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
            {LONG_PARAGRAPHS.map((_, index) => (
              <Typography.Paragraph key={index} style={{ marginBottom: 0 }}>
                {`第 ${index + 1} 段：这是一段用来撑开抽屉的说明文字。内容超出可视高度后，标题和底栏保持不动，只滚动中间区域。`}
              </Typography.Paragraph>
            ))}
          </Space>
        </AdaptiveDrawer>
      </Scene>
    </Space>
  );
};
