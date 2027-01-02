import { AdaptiveTabs } from '@antd-ui/adaptive-tabs';
import { Space, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

const basicItems = [
  { key: 'apple', label: '苹果', children: '苹果是常见的温带水果。' },
  { key: 'banana', label: '香蕉', children: '香蕉适合作为滑动切换的下一页。' },
  { key: 'orange', label: '橙子', children: '橙子这一项被禁用。', disabled: true },
  { key: 'grape', label: '葡萄', children: '从香蕉向右滑会跳过橙子，来到葡萄。' },
];

const overflowItems = Array.from({ length: 12 }, (_, index) => ({
  key: `city-${index + 1}`,
  label: `城市 ${index + 1}`,
  children: `这是城市 ${index + 1} 的内容。H5 可左右滑动切换，也可点标签栏滚动。`,
}));

const Scene: FC<{ title: string; desc: string; children: ReactNode }> = (props) => {
  return (
    <Space orientation="vertical" size="small" style={{ width: '100%' }}>
      <Typography.Text strong>{props.title}</Typography.Text>
      <Typography.Text type="secondary">{props.desc}</Typography.Text>
      {props.children}
    </Space>
  );
};

/** 演示 AdaptiveTabs 的点击、滑动、禁用、溢出和左侧标签栏。 */
export const AdaptiveTabsDemo: FC = () => {
  return (
    <Space orientation="vertical" size="medium" style={{ width: '100%' }}>
      <Typography.Text type="secondary">
        PC 普通模式标签之间不留间隙、改由 padding 拉开。H5
        标签栏铺满宽度，同样去掉间隙，并加大触控区域。溢出菜单改为点击展开，内容区可左右滑动切换。可用上方「端」切换查看。
      </Typography.Text>
      <Scene title="基础" desc="点击标签切换。H5 也可在内容区左右滑动，禁用项会被跳过。">
        <AdaptiveTabs items={basicItems} />
      </Scene>
      <Scene title="卡片" desc="card 类型同样支持 H5 滑动。">
        <AdaptiveTabs type="card" items={basicItems} />
      </Scene>
      <Scene
        title="溢出"
        desc="标签较多时，PC 用更多菜单；手机上可左右滑动标签栏。点某个标签后，它会滚到栏的中间。桌面窄屏的更多按钮改为点击打开。"
      >
        <div style={{ maxWidth: 360 }}>
          <AdaptiveTabs items={overflowItems} />
        </div>
      </Scene>
      <Scene title="左侧标签" desc="tabPlacement 为 start 时，PC 和 H5 都放在左侧。">
        <AdaptiveTabs tabPlacement="start" items={basicItems} />
      </Scene>
      <Scene title="关闭滑动" desc="swipeable 为 false 时，H5 只能点标签切换。">
        <AdaptiveTabs swipeable={false} items={basicItems} />
      </Scene>
      <Scene title="嵌套" desc="内容区滑动只切换当前这一层，不会连带外层。">
        <AdaptiveTabs
          items={[
            {
              key: 'outer-a',
              label: '外层甲',
              children: (
                <AdaptiveTabs
                  items={[
                    { key: 'inner-a', label: '内层甲', children: '内层甲内容' },
                    { key: 'inner-b', label: '内层乙', children: '内层乙内容' },
                  ]}
                />
              ),
            },
            { key: 'outer-b', label: '外层乙', children: '外层乙内容' },
          ]}
        />
      </Scene>
    </Space>
  );
};
