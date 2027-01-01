import { InlineStyle, useConfig } from '@antd-ui/config-provider';
import { theme } from 'antd';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  FC,
  PointerEvent as ReactPointerEvent,
  Ref,
  UIEvent,
} from 'react';
import { useClassicScrollbarShow } from './classic-scrollbar';
import {
  clamp,
  dragProgress,
  getHorizontalProgress,
  hasBothOverflow,
  measureThumbs,
  readViewportMetrics,
  setHorizontalProgress,
  toCssSize,
  trackClickProgress,
} from './metrics';
import type { AxisThumb } from './metrics';
import { createScrollViewTokenStyle, scrollviewCss, STYLE_ID } from './styles';
import type { OwnProps } from './types';

const MIN_THUMB_SIZE = 20;
const TRACK_INSET = 2;
const HIDE_DELAY = 800;
const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Axis = 'vertical' | 'horizontal';

type ThumbState = {
  vertical: AxisThumb;
  horizontal: AxisThumb;
  rtl: boolean;
};

const emptyThumb: AxisThumb = { overflow: false, size: 0, offset: 0 };

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function mergeStyle(
  ...parts: Array<CSSProperties | undefined>
): CSSProperties | undefined {
  const styles = parts.filter(Boolean);
  if (styles.length === 0) {
    return undefined;
  }
  return Object.assign({}, ...styles);
}

function thumbsEqual(left: ThumbState, right: ThumbState): boolean {
  return (
    left.vertical.overflow === right.vertical.overflow &&
    left.vertical.size === right.vertical.size &&
    left.vertical.offset === right.vertical.offset &&
    left.horizontal.overflow === right.horizontal.overflow &&
    left.horizontal.size === right.horizontal.size &&
    left.horizontal.offset === right.horizontal.offset &&
    left.rtl === right.rtl
  );
}

function readBarSize(root: HTMLElement): number {
  const raw = getComputedStyle(root).getPropertyValue('--antd-ui-scrollview-thickness');
  const parsed = Number.parseFloat(raw);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return 8;
}

type BarOwnProps = {
  axis: Axis;
  overflow: boolean;
  size: number;
  offset: number;
  rtl: boolean;
  barRef: Ref<HTMLDivElement>;
  className?: string;
  thumbClassName?: string;
  style?: CSSProperties;
  thumbStyle?: CSSProperties;
  onTrackPointerDown: (axis: Axis, event: ReactPointerEvent<HTMLDivElement>) => void;
  onThumbPointerDown: (axis: Axis, event: ReactPointerEvent<HTMLDivElement>) => void;
};

const ScrollViewBar: FC<BarOwnProps> = (props) => {
  const vertical = props.axis === 'vertical';
  return (
    <div
      ref={props.barRef}
      className={mergeClassName(
        'antd-ui-scrollview-bar',
        vertical
          ? 'antd-ui-scrollview-bar-vertical'
          : 'antd-ui-scrollview-bar-horizontal',
        props.overflow ? 'antd-ui-scrollview-bar-visible' : undefined,
        props.className,
      )}
      style={props.style}
      aria-hidden
      onPointerDown={(event) => {
        props.onTrackPointerDown(props.axis, event);
      }}
    >
      <div
        className={mergeClassName('antd-ui-scrollview-thumb', props.thumbClassName)}
        style={mergeStyle(
          props.thumbStyle,
          vertical
            ? {
                height: props.size,
                transform: `translateY(${props.offset}px)`,
              }
            : {
                width: props.size,
                transform: `translateX(${props.rtl ? -props.offset : props.offset}px)`,
              },
        )}
        onPointerDown={(event) => {
          props.onThumbPointerDown(props.axis, event);
        }}
      />
    </div>
  );
};

/**
 * 滚动视图。把内容包起来即可，高度随内容和父容器变化。
 * 未限高时和普通块级 `div` 一样撑开；设置 `height`、`maxHeight`，或放进限高的弹性布局后，超出部分滚动。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。手机和平板上沿用系统滚动条。
 */
export const ScrollView: FC<OwnProps> = (props) => {
  const { isMobile, components } = useConfig();
  const { token } = theme.useToken();
  const showScrollbarOption =
    props.showScrollbar ?? components?.ScrollView?.showScrollbar ?? 'system';
  const detectedShow = useClassicScrollbarShow(
    !isMobile && showScrollbarOption === 'system',
  );
  const showScrollbar =
    showScrollbarOption === 'always' ||
    (showScrollbarOption === 'system' && detectedShow);
  const appearance = components?.ScrollView;
  const tokenStyle = useMemo(
    () => createScrollViewTokenStyle(token, appearance),
    [
      token,
      appearance?.thickness,
      appearance?.thumbColor,
      appearance?.thumbHoverColor,
      appearance?.thumbActiveColor,
      appearance?.thumbRadius,
    ],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const verticalBarRef = useRef<HTMLDivElement>(null);
  const horizontalBarRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | undefined>(undefined);
  const stopDragListenRef = useRef<(() => void) | null>(null);
  const dragRef = useRef<{
    axis: Axis;
    pointerId: number;
    start: number;
    startProgress: number;
    trackSize: number;
    thumbSize: number;
    thumb: HTMLDivElement;
  } | null>(null);
  const [thumbs, setThumbs] = useState<ThumbState>({
    vertical: emptyThumb,
    horizontal: emptyThumb,
    rtl: false,
  });
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);

  const sizeStyle: CSSProperties = {};
  const height = toCssSize(props.height);
  const maxHeight = toCssSize(props.maxHeight);
  if (height) {
    sizeStyle.height = height;
  }
  if (maxHeight) {
    sizeStyle.maxHeight = maxHeight;
  }

  function clearHideTimer() {
    if (hideTimerRef.current != null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = undefined;
    }
  }

  function showBars() {
    if (isMobile) {
      return;
    }
    clearHideTimer();
    setActive(true);
  }

  function scheduleHide() {
    if (isMobile || showScrollbar || dragRef.current) {
      return;
    }
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      setActive(false);
      hideTimerRef.current = undefined;
    }, HIDE_DELAY);
  }

  function updateThumbs() {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!root || !viewport || isMobile) {
      return;
    }
    const metrics = readViewportMetrics(viewport);
    const barSize = readBarSize(root);
    const both = hasBothOverflow(metrics);
    const corner = both ? barSize : 0;
    const verticalBar = verticalBarRef.current;
    const horizontalBar = horizontalBarRef.current;
    // 轨道贴着可视区域，根节点 padding 不会在滑块末端留空。只有另一轴也溢出时才缩短，避免交叉。
    if (verticalBar) {
      verticalBar.style.top = `${viewport.offsetTop + TRACK_INSET}px`;
      verticalBar.style.height = `${Math.max(
        0,
        viewport.clientHeight - TRACK_INSET * 2 - corner,
      )}px`;
      verticalBar.style.bottom = 'auto';
    }
    if (horizontalBar) {
      horizontalBar.style.left = `${viewport.offsetLeft + TRACK_INSET}px`;
      horizontalBar.style.width = `${Math.max(
        0,
        viewport.clientWidth - TRACK_INSET * 2 - corner,
      )}px`;
      horizontalBar.style.right = 'auto';
      horizontalBar.style.bottom = `${
        root.clientHeight - viewport.offsetTop - viewport.clientHeight + TRACK_INSET
      }px`;
    }
    const verticalTrack =
      verticalBar && verticalBar.clientHeight > 0
        ? verticalBar.clientHeight
        : Math.max(0, viewport.clientHeight - TRACK_INSET * 2 - corner);
    const horizontalTrack =
      horizontalBar && horizontalBar.clientWidth > 0
        ? horizontalBar.clientWidth
        : Math.max(0, viewport.clientWidth - TRACK_INSET * 2 - corner);
    const measured = measureThumbs(
      metrics,
      MIN_THUMB_SIZE,
      verticalTrack,
      horizontalTrack,
    );
    const next = { ...measured, rtl: metrics.rtl };
    setThumbs((current) => (thumbsEqual(current, next) ? current : next));
  }

  useEffect(() => {
    return () => {
      clearHideTimer();
      stopDragListenRef.current?.();
      stopDragListenRef.current = null;
    };
  }, []);

  useBrowserLayoutEffect(() => {
    updateThumbs();
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    const root = rootRef.current;
    if (!viewport || !root || isMobile || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => {
      updateThumbs();
    });
    observer.observe(viewport);
    observer.observe(root);
    if (viewport.firstElementChild) {
      observer.observe(viewport.firstElementChild);
    }

    const mutation = new MutationObserver(() => {
      if (viewport.firstElementChild) {
        observer.observe(viewport.firstElementChild);
      }
      updateThumbs();
    });
    mutation.observe(viewport, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, [isMobile, props.children]);

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    updateThumbs();
    showBars();
    scheduleHide();
    props.onScroll?.(event);
  }

  function progressOf(axis: Axis): number {
    const viewport = viewportRef.current;
    if (!viewport) {
      return 0;
    }
    if (axis === 'vertical') {
      const overflow = viewport.scrollHeight - viewport.clientHeight;
      return overflow <= 0 ? 0 : clamp(viewport.scrollTop / overflow, 0, 1);
    }
    const metrics = readViewportMetrics(viewport);
    return getHorizontalProgress(
      metrics.scrollLeft,
      metrics.scrollWidth - metrics.clientWidth,
      metrics.rtl,
    );
  }

  function applyProgress(axis: Axis, progress: number) {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    if (axis === 'vertical') {
      const overflow = viewport.scrollHeight - viewport.clientHeight;
      viewport.scrollTop = clamp(progress, 0, 1) * Math.max(0, overflow);
    } else {
      setHorizontalProgress(viewport, progress, readViewportMetrics(viewport).rtl);
    }
    updateThumbs();
  }

  function onThumbPointerDown(axis: Axis, event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const thumb = axis === 'vertical' ? thumbs.vertical : thumbs.horizontal;
    const track = event.currentTarget.parentElement;
    if (!track) {
      return;
    }
    const trackSize = axis === 'vertical' ? track.clientHeight : track.clientWidth;
    dragRef.current = {
      axis,
      pointerId: event.pointerId,
      start: axis === 'vertical' ? event.clientY : event.clientX,
      startProgress: progressOf(axis),
      trackSize,
      thumbSize: thumb.size,
      thumb: event.currentTarget,
    };
    setDragging(true);
    showBars();
    bindDragListeners();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // 部分环境不支持指针捕获，改由 window 监听拖动和松开。
    }
  }

  function stopDragListeners() {
    stopDragListenRef.current?.();
    stopDragListenRef.current = null;
  }

  function bindDragListeners() {
    stopDragListeners();
    const onMove = (event: PointerEvent) => {
      onThumbPointerMove(event);
    };
    const onUp = (event: PointerEvent) => {
      onThumbPointerUp(event);
    };
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    stopDragListenRef.current = () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
    };
  }

  function onThumbPointerMove(event: PointerEvent) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const current = drag.axis === 'vertical' ? event.clientY : event.clientX;
    let delta = current - drag.start;
    if (drag.axis === 'horizontal' && viewportRef.current) {
      const rtl = readViewportMetrics(viewportRef.current).rtl;
      if (rtl) {
        delta = -delta;
      }
    }
    applyProgress(
      drag.axis,
      dragProgress(drag.startProgress, delta, drag.trackSize, drag.thumbSize),
    );
  }

  function onThumbPointerUp(event: PointerEvent) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = null;
    stopDragListeners();
    setDragging(false);
    scheduleHide();
    if (
      typeof drag.thumb.hasPointerCapture === 'function' &&
      drag.thumb.hasPointerCapture(event.pointerId)
    ) {
      drag.thumb.releasePointerCapture(event.pointerId);
    }
  }

  function onTrackPointerDown(axis: Axis, event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.target !== event.currentTarget) {
      return;
    }
    const thumb = axis === 'vertical' ? thumbs.vertical : thumbs.horizontal;
    const rect = event.currentTarget.getBoundingClientRect();
    const rtl = viewportRef.current
      ? readViewportMetrics(viewportRef.current).rtl
      : false;
    let clickOffset =
      axis === 'vertical' ? event.clientY - rect.top : event.clientX - rect.left;
    const trackSize = axis === 'vertical' ? rect.height : rect.width;
    if (axis === 'horizontal' && rtl) {
      clickOffset = rect.right - event.clientX;
    }
    applyProgress(axis, trackClickProgress(clickOffset, trackSize, thumb.size));
    showBars();
    scheduleHide();
  }

  const both = thumbs.vertical.overflow && thumbs.horizontal.overflow;

  if (isMobile) {
    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          viewportRef.current = node;
        }}
        id={props.id}
        className={mergeClassName(
          'antd-ui-scrollview',
          'antd-ui-scrollview-mobile',
          'antd-ui-scrollview-native',
          props.className,
          props.classNames?.root,
          props.classNames?.viewport,
        )}
        style={mergeStyle(
          sizeStyle,
          props.style,
          props.styles?.root,
          props.styles?.viewport,
        )}
        onScroll={handleScroll}
      >
        <InlineStyle id={STYLE_ID} css={scrollviewCss} />
        {props.children}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      id={props.id}
      className={mergeClassName(
        'antd-ui-scrollview',
        showScrollbar || active ? 'antd-ui-scrollview-active' : undefined,
        dragging ? 'antd-ui-scrollview-dragging' : undefined,
        both ? 'antd-ui-scrollview-both' : undefined,
        props.className,
        props.classNames?.root,
      )}
      style={mergeStyle(tokenStyle, sizeStyle, props.style, props.styles?.root)}
      onMouseEnter={showBars}
      onMouseLeave={scheduleHide}
    >
      <InlineStyle id={STYLE_ID} css={scrollviewCss} />
      <div
        ref={viewportRef}
        className={mergeClassName(
          'antd-ui-scrollview-viewport',
          props.classNames?.viewport,
        )}
        style={props.styles?.viewport}
        onScroll={handleScroll}
      >
        {props.children}
      </div>
      <ScrollViewBar
        axis="vertical"
        overflow={thumbs.vertical.overflow}
        size={thumbs.vertical.size}
        offset={thumbs.vertical.offset}
        rtl={thumbs.rtl}
        barRef={verticalBarRef}
        className={props.classNames?.bar}
        thumbClassName={props.classNames?.thumb}
        style={props.styles?.bar}
        thumbStyle={props.styles?.thumb}
        onTrackPointerDown={onTrackPointerDown}
        onThumbPointerDown={onThumbPointerDown}
      />
      <ScrollViewBar
        axis="horizontal"
        overflow={thumbs.horizontal.overflow}
        size={thumbs.horizontal.size}
        offset={thumbs.horizontal.offset}
        rtl={thumbs.rtl}
        barRef={horizontalBarRef}
        className={props.classNames?.bar}
        thumbClassName={props.classNames?.thumb}
        style={props.styles?.bar}
        thumbStyle={props.styles?.thumb}
        onTrackPointerDown={onTrackPointerDown}
        onThumbPointerDown={onThumbPointerDown}
      />
    </div>
  );
};
