/**
 * 滚动条显示方式。
 * `'system'` 与原生滚动条保持一致；`'always'` 内容超出后一直显示；`'overlay'` 移入或滚动时显示，离开后收起。
 */
export type ScrollViewShowScrollbar =
  /** 与原生滚动条保持一致。 */
  | 'system'
  /** 内容超出后一直显示。适合希望滚动条始终可见、方便拖动的页面。 */
  | 'always'
  /** 移入区域或滚动时显示，离开后收起。不跟随原生滚动条。 */
  | 'overlay';

/** 全局共享的滚动视图配置，由 `@antd-ui/scrollview` 读取。 */
export type ScrollViewConfig = {
  /**
   * 内容溢出时滚动条怎么显示。
   * `'system'`：与原生滚动条保持一致。原生滚动条一直显示时，这里也一直显示；原生滚动条滚动时才出现时，这里也等鼠标移入或滚动再显示。
   * `'always'`：内容超出后一直显示。适合电脑上希望滚动条始终可见、方便拖动的页面。
   * `'overlay'`：鼠标移入区域或正在滚动时显示，离开后收起。不跟随原生滚动条。适合希望平时看不到滚动条、需要时再出现的区域。
   * 手机和平板上沿用系统滚动条，这项不起作用。
   * 默认值：`'system'`
   */
  showScrollbar?: ScrollViewShowScrollbar;
  /**
   * 滚动条轨道粗细，单位像素。
   * 默认值：`8`
   */
  thickness?: number;
  /**
   * 滑块颜色。未传时用 antd `colorTextQuaternary`。
   * 只传这项时，悬停和拖动也用这个颜色。
   */
  thumbColor?: string;
  /**
   * 滑块悬停颜色。未传时：有 `thumbColor` 用 `thumbColor`，否则用 antd `colorTextTertiary`。
   */
  thumbHoverColor?: string;
  /**
   * 拖动时滑块颜色。未传时：有 `thumbColor` 用 `thumbColor`，否则用 antd `colorTextSecondary`。
   */
  thumbActiveColor?: string;
  /**
   * 滑块圆角，单位像素。未传时用 antd `borderRadiusSM`。
   */
  thumbRadius?: number;
};
