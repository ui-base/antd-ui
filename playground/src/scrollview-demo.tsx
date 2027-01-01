import { ConfigProvider } from '@antd-ui/config-provider';
import { ScrollView } from '@antd-ui/scrollview';
import { Button, Segmented, Space, Switch, Typography } from 'antd';
import { useState } from 'react';
import type { FC, ReactNode } from 'react';

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space orientation="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

function Lines(props: { count: number }) {
  return (
    <>
      {Array.from({ length: props.count }, (_, index) => (
        <Typography.Paragraph key={index} style={{ marginBottom: 8 }}>
          第 {index + 1} 行
        </Typography.Paragraph>
      ))}
    </>
  );
}

/** 演示 ScrollView 的高度自适应、剩余高度、横向滚动和常显。 */
export const ScrollViewDemo: FC = () => {
  const [count, setCount] = useState(4);
  const [showScrollbar, setShowScrollbar] = useState<'system' | 'always' | 'overlay'>(
    'system',
  );
  const [unifiedAppearance, setUnifiedAppearance] = useState(false);

  return (
    <ConfigProvider
      components={
        unifiedAppearance
          ? {
              ScrollView: {
                thickness: 12,
                thumbColor: 'rgba(22, 119, 255, 0.55)',
                thumbHoverColor: 'rgba(22, 119, 255, 0.75)',
                thumbActiveColor: 'rgba(22, 119, 255, 0.9)',
                thumbRadius: 6,
              },
            }
          : undefined
      }
    >
      <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
        <Typography.Text type="secondary">
          用法接近普通 div。设 maxHeight
          时内容少就跟着变矮，超出再滚动。也可以交给父容器限高。电脑上默认与原生滚动条保持一致，手机和平板上用系统原来的滚动条。
        </Typography.Text>
        <Scene
          title="maxHeight 自适应"
          desc="先只有几行，区域跟着内容变矮。加到超出 200 像素后出现滚动条。"
        >
          <Space>
            <Button onClick={() => setCount((value) => value + 3)}>加几行</Button>
            <Button onClick={() => setCount(4)}>恢复</Button>
          </Space>
          <ScrollView
            maxHeight={200}
            showScrollbar={showScrollbar}
            style={{ border: '1px solid #f0f0f0', padding: 12 }}
          >
            <Lines count={count} />
          </ScrollView>
        </Scene>
        <Scene title="父容器限高" desc="外层固定 220 像素，ScrollView 铺满后滚动。">
          <div style={{ height: 220, border: '1px solid #f0f0f0' }}>
            <ScrollView
              showScrollbar={showScrollbar}
              style={{ height: '100%', padding: 12 }}
            >
              <Lines count={16} />
            </ScrollView>
          </div>
        </Scene>
        <Scene title="吃掉剩余高度" desc="上下布局里，标题下面的区域占满剩余高度。">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              height: 240,
              border: '1px solid #f0f0f0',
            }}
          >
            <div style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>标题</div>
            <ScrollView showScrollbar={showScrollbar} style={{ flex: 1, padding: 12 }}>
              <Lines count={16} />
            </ScrollView>
          </div>
        </Scene>
        <Scene title="横向滚动" desc="内容比容器宽时，底部出现横向滚动条。">
          <ScrollView
            showScrollbar={showScrollbar}
            style={{ border: '1px solid #f0f0f0' }}
          >
            <div style={{ display: 'flex', width: 'max-content', gap: 8, padding: 12 }}>
              {Array.from({ length: 16 }, (_, index) => (
                <div
                  key={index}
                  style={{
                    width: 96,
                    height: 64,
                    background: '#f5f5f5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {index + 1}
                </div>
              ))}
            </div>
          </ScrollView>
        </Scene>
        <Space>
          <Typography.Text>滚动条</Typography.Text>
          <Segmented
            value={showScrollbar}
            onChange={setShowScrollbar}
            options={[
              { value: 'system', label: '跟随系统' },
              { value: 'always', label: '始终显示' },
              { value: 'overlay', label: '移入显示' },
            ]}
          />
          <Typography.Text>统一粗细和颜色</Typography.Text>
          <Switch checked={unifiedAppearance} onChange={setUnifiedAppearance} />
        </Space>
      </Space>
    </ConfigProvider>
  );
};
