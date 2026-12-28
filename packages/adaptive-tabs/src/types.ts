import type { TabsProps } from 'antd';

/** 标签页元信息，供滑动切换使用。 */
export type TabMeta = {
  key: string;
  disabled: boolean;
};

/** `AdaptiveTabs` 自身 props。透传 antd `Tabs`，并补充 H5 滑动开关。 */
export type OwnProps = TabsProps & {
  /**
   * H5 是否允许在内容区左右滑动切换标签。
   * 默认值：H5 `true`，PC 不启用
   */
  swipeable?: boolean;
};
