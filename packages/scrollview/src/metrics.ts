/** 单轴滚动条尺寸。 */
export type AxisThumb = {
  /** 内容是否超出可视区域。 */
  overflow: boolean;
  /** 滑块长度，单位像素。 */
  size: number;
  /** 滑块相对轨道起点的偏移，单位像素。 */
  offset: number;
};

/** 视口滚动尺寸。 */
export type ViewportMetrics = {
  scrollTop: number;
  scrollLeft: number;
  scrollHeight: number;
  scrollWidth: number;
  clientHeight: number;
  clientWidth: number;
  rtl: boolean;
};

const OVERFLOW_EPSILON = 1;

/** 把数字或字符串尺寸写成 CSS 长度。 */
export function toCssSize(value: number | string | undefined): string | undefined {
  if (value == null) {
    return undefined;
  }
  return typeof value === 'number' ? `${value}px` : value;
}

/** 把数值夹在区间内。 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * 读取横向滚动进度。
 * RTL 下 Chrome 的 `scrollLeft` 为负，Firefox 从最大值减到 0，这里统一成 0 到 1。
 */
export function getHorizontalProgress(
  scrollLeft: number,
  overflow: number,
  rtl: boolean,
): number {
  if (overflow <= OVERFLOW_EPSILON) {
    return 0;
  }
  if (!rtl) {
    return clamp(scrollLeft / overflow, 0, 1);
  }
  if (scrollLeft < 0) {
    return clamp(-scrollLeft / overflow, 0, 1);
  }
  return clamp((overflow - scrollLeft) / overflow, 0, 1);
}

/** 按横向进度写回 `scrollLeft`。 */
export function setHorizontalProgress(
  viewport: HTMLElement,
  progress: number,
  rtl: boolean,
): void {
  const overflow = viewport.scrollWidth - viewport.clientWidth;
  const next = clamp(progress, 0, 1) * Math.max(0, overflow);
  if (!rtl) {
    viewport.scrollLeft = next;
    return;
  }
  // Chrome RTL 用负值；先写入负值，若浏览器仍停在正值再按 Firefox 写法回写。
  viewport.scrollLeft = -next;
  if (next > 0 && viewport.scrollLeft >= 0) {
    viewport.scrollLeft = overflow - next;
  }
}

/** 按可视比例计算滑块长度和偏移。 */
export function measureAxis(
  scrollSize: number,
  clientSize: number,
  progress: number,
  minSize: number,
): AxisThumb {
  const overflowSize = scrollSize - clientSize;
  if (clientSize <= 0 || overflowSize <= OVERFLOW_EPSILON) {
    return { overflow: false, size: 0, offset: 0 };
  }
  const size = Math.max(minSize, (clientSize / scrollSize) * clientSize);
  const maxOffset = Math.max(0, clientSize - size);
  return {
    overflow: true,
    size,
    offset: clamp(progress, 0, 1) * maxOffset,
  };
}

/** 读取视口当前滚动尺寸。 */
export function readViewportMetrics(viewport: HTMLElement): ViewportMetrics {
  const rtl =
    typeof getComputedStyle === 'function' &&
    getComputedStyle(viewport).direction === 'rtl';
  return {
    scrollTop: viewport.scrollTop,
    scrollLeft: viewport.scrollLeft,
    scrollHeight: viewport.scrollHeight,
    scrollWidth: viewport.scrollWidth,
    clientHeight: viewport.clientHeight,
    clientWidth: viewport.clientWidth,
    rtl,
  };
}

/** 只有这一轴溢出时，轨道铺满可滚动区域；两轴都溢出时再让出交叉角。 */
export function hasBothOverflow(metrics: ViewportMetrics): boolean {
  return (
    metrics.scrollHeight - metrics.clientHeight > OVERFLOW_EPSILON &&
    metrics.scrollWidth - metrics.clientWidth > OVERFLOW_EPSILON
  );
}

/**
 * 计算纵向、横向滑块。
 * 轨道长度由外部按实际轨道传入；只有对应方向溢出时才显示滑块。
 */
export function measureThumbs(
  metrics: ViewportMetrics,
  minSize: number,
  verticalTrack: number,
  horizontalTrack: number,
): { vertical: AxisThumb; horizontal: AxisThumb } {
  const verticalOverflow = metrics.scrollHeight - metrics.clientHeight > OVERFLOW_EPSILON;
  const horizontalOverflow = metrics.scrollWidth - metrics.clientWidth > OVERFLOW_EPSILON;
  const hidden: AxisThumb = { overflow: false, size: 0, offset: 0 };
  const verticalProgress =
    metrics.scrollHeight - metrics.clientHeight <= OVERFLOW_EPSILON
      ? 0
      : metrics.scrollTop / (metrics.scrollHeight - metrics.clientHeight);
  const horizontalProgress = getHorizontalProgress(
    metrics.scrollLeft,
    metrics.scrollWidth - metrics.clientWidth,
    metrics.rtl,
  );

  return {
    vertical: verticalOverflow
      ? {
          ...measureAxis(metrics.scrollHeight, verticalTrack, verticalProgress, minSize),
          overflow: true,
        }
      : hidden,
    horizontal: horizontalOverflow
      ? {
          ...measureAxis(
            metrics.scrollWidth,
            horizontalTrack,
            horizontalProgress,
            minSize,
          ),
          overflow: true,
        }
      : hidden,
  };
}

/** 把滑块拖动距离换成滚动进度。 */
export function dragProgress(
  startProgress: number,
  delta: number,
  trackSize: number,
  thumbSize: number,
): number {
  const maxOffset = trackSize - thumbSize;
  if (maxOffset <= 0) {
    return startProgress;
  }
  return clamp(startProgress + delta / maxOffset, 0, 1);
}

/** 点击轨道时，让滑块中心落到点击位置。 */
export function trackClickProgress(
  clickOffset: number,
  trackSize: number,
  thumbSize: number,
): number {
  const maxOffset = trackSize - thumbSize;
  if (maxOffset <= 0) {
    return 0;
  }
  return clamp((clickOffset - thumbSize / 2) / maxOffset, 0, 1);
}
