import type { DrawerProps } from 'antd';

/** `AdaptiveDrawer` 自身 props。用法与 antd `Drawer` 相同，并补上安全区与页面锁定。 */
export type OwnProps = DrawerProps & {
  /**
   * 顶部或底部滑出时的最大高度。传入 `dvh` 时会先写对应的 `vh` 作为回退。
   * 未传时仍不超过可视区域，并避开对侧安全区。
   */
  maxHeight?: string;
};
