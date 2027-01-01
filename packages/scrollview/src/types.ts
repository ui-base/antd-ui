import type { ScrollViewShowScrollbar } from '@antd-ui/config-provider';
import type { CSSProperties, ReactNode, UIEventHandler } from 'react';

/** `ScrollView` 语义化节点。 */
export type ScrollViewSemanticName = 'root' | 'viewport' | 'bar' | 'thumb';

/** `ScrollView` 自身 props。 */
export type OwnProps = {
  /** 需要滚动的内容。 */
  children?: ReactNode;
  /**
   * 根节点高度。数字按像素。未传时随内容增高，父容器限高时再滚动。
   */
  height?: number | string;
  /**
   * 根节点最大高度。数字按像素。内容未超出时随内容增高，超出后出现滚动条。
   */
  maxHeight?: number | string;
  /**
   * 内容溢出时滚动条怎么显示。
   * `'system'`：与原生滚动条保持一致。原生滚动条一直显示时，这里也一直显示；原生滚动条滚动时才出现时，这里也等鼠标移入或滚动再显示。
   * `'always'`：内容超出后一直显示。适合电脑上希望滚动条始终可见、方便拖动的页面。
   * `'overlay'`：鼠标移入区域或正在滚动时显示，离开后收起。不跟随原生滚动条。适合希望平时看不到滚动条、需要时再出现的区域。
   * 未传时跟随 `ConfigProvider` 的 `components.ScrollView.showScrollbar`。
   * 手机和平板上沿用系统滚动条，这项不起作用。
   * 默认值：`'system'`
   */
  showScrollbar?: ScrollViewShowScrollbar;
  /** 内容滚动时触发。 */
  onScroll?: UIEventHandler<HTMLDivElement>;
  /** 根节点 `id`。 */
  id?: string;
  /** 根节点额外 class。 */
  className?: string;
  /** 根节点额外 style。 */
  style?: CSSProperties;
  /** 语义化节点 className。 */
  classNames?: Partial<Record<ScrollViewSemanticName, string>>;
  /** 语义化节点 style。 */
  styles?: Partial<Record<ScrollViewSemanticName, CSSProperties>>;
};
