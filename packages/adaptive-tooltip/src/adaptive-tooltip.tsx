import { InlineStyle, useIsMobile } from '@antd-ui/config-provider';
import { useNotice } from '@antd-ui/use-notice';
import { Tooltip } from 'antd';
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { FC, MouseEvent, PointerEvent, ReactElement, ReactNode } from 'react';
import { adaptiveTooltipCss, ensureAdaptiveTooltipStyles, STYLE_ID } from './styles';
import type { OwnProps } from './types';

const LONG_PRESS_DELAY = 500;
/** 提示默认展示时长，单位毫秒。 */
const DEFAULT_DURATION = 1500;
const PRESS_CLASS = 'antd-ui-adaptive-tooltip-longpress';

type TriggerProps = {
  className?: string;
  onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp?: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onClickCapture?: (event: MouseEvent<HTMLElement>) => void;
  onContextMenu?: (event: MouseEvent<HTMLElement>) => void;
};

function hasTitle(title: ReactNode): boolean {
  return title != null && title !== false && title !== '';
}

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function resolveDuration(duration: number | undefined): number {
  if (duration == null || Number.isNaN(duration)) {
    return DEFAULT_DURATION;
  }
  return Math.max(0, duration);
}

function withTrigger(children: ReactNode, props: TriggerProps): ReactElement {
  if (isValidElement<TriggerProps>(children) && Children.count(children) === 1) {
    return cloneElement(children, {
      ...props,
      className: mergeClassName(children.props.className, props.className),
      onPointerDown: (event) => {
        children.props.onPointerDown?.(event);
        props.onPointerDown?.(event);
      },
      onPointerUp: (event) => {
        children.props.onPointerUp?.(event);
        props.onPointerUp?.(event);
      },
      onPointerCancel: (event) => {
        children.props.onPointerCancel?.(event);
        props.onPointerCancel?.(event);
      },
      onPointerLeave: (event) => {
        children.props.onPointerLeave?.(event);
        props.onPointerLeave?.(event);
      },
      onClick: (event) => {
        children.props.onClick?.(event);
        props.onClick?.(event);
      },
      onClickCapture: (event) => {
        props.onClickCapture?.(event);
        if (!event.defaultPrevented) {
          children.props.onClickCapture?.(event);
        }
      },
      onContextMenu: (event) => {
        children.props.onContextMenu?.(event);
        props.onContextMenu?.(event);
      },
    });
  }
  return <span {...props}>{children}</span>;
}

/**
 * 响应式 Tooltip。PC 悬停展示。
 * H5 由 `mobile` 决定：长按出 Tooltip、点击后 toast、按下后出 Tooltip，或隐藏提示。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。`toast` 需要放在 antd `App` 内。
 */
export const AdaptiveTooltip: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const notice = useNotice();
  const mobile = props.mobile;
  const placement = props.placement ?? 'top';
  const duration = resolveDuration(props.duration);
  const titleReady = hasTitle(props.title);
  const longPress = isMobile && mobile === 'longpress' && titleReady;
  const press = isMobile && mobile === 'press' && titleReady;
  const toastMode = isMobile && mobile === 'toast' && titleReady;
  const hiddenMode = isMobile && mobile === 'hidden';
  const timedOpen = longPress || press;
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const holdingRef = useRef(false);
  const longPressedRef = useRef(false);
  const pressTimerRef = useRef<number | undefined>(undefined);
  const hideTimerRef = useRef<number | undefined>(undefined);
  const prevTitleRef = useRef(props.title);
  const stopHoldListenRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    ensureAdaptiveTooltipStyles();
    return () => {
      if (pressTimerRef.current != null) {
        window.clearTimeout(pressTimerRef.current);
      }
      if (hideTimerRef.current != null) {
        window.clearTimeout(hideTimerRef.current);
      }
      stopHoldListenRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!timedOpen) {
      openRef.current = false;
      setOpen(false);
    }
  }, [timedOpen]);

  function clearPressTimer() {
    if (pressTimerRef.current != null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
  }

  function clearHideTimer() {
    if (hideTimerRef.current != null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = undefined;
    }
  }

  function showTooltip() {
    openRef.current = true;
    setOpen(true);
  }

  function hideTooltip() {
    openRef.current = false;
    setOpen(false);
  }

  function scheduleHide() {
    clearHideTimer();
    hideTimerRef.current = window.setTimeout(() => {
      hideTooltip();
    }, duration);
  }

  useEffect(() => {
    const prevTitle = prevTitleRef.current;
    prevTitleRef.current = props.title;
    if (Object.is(prevTitle, props.title)) {
      return;
    }
    if (timedOpen && openRef.current) {
      scheduleHide();
    }
  }, [props.title, timedOpen, duration]);

  function stopHoldListen() {
    stopHoldListenRef.current?.();
    stopHoldListenRef.current = undefined;
  }

  function endHold() {
    holdingRef.current = false;
    clearPressTimer();
    stopHoldListen();
    if (openRef.current) {
      scheduleHide();
    }
  }

  /**
   * 在 window 上监听松开。这里不能用 `setPointerCapture`：
   * 捕获指针后浏览器会把 click 派发到外层节点，里面的按钮就点不动了。
   */
  function startHoldListen() {
    stopHoldListen();
    const onRelease = () => {
      endHold();
    };
    window.addEventListener('pointerup', onRelease, true);
    window.addEventListener('pointercancel', onRelease, true);
    stopHoldListenRef.current = () => {
      window.removeEventListener('pointerup', onRelease, true);
      window.removeEventListener('pointercancel', onRelease, true);
    };
  }

  function showPressedTooltip() {
    showTooltip();
    scheduleHide();
  }

  const trigger = withTrigger(props.children, {
    className: timedOpen ? PRESS_CLASS : undefined,
    onPointerDown: longPress
      ? (event) => {
          if (event.button !== 0) {
            return;
          }
          holdingRef.current = true;
          longPressedRef.current = false;
          clearPressTimer();
          clearHideTimer();
          startHoldListen();
          pressTimerRef.current = window.setTimeout(() => {
            if (!holdingRef.current) {
              return;
            }
            longPressedRef.current = true;
            showTooltip();
          }, LONG_PRESS_DELAY);
        }
      : press
        ? (event) => {
            if (event.button !== 0) {
              return;
            }
            showPressedTooltip();
          }
        : undefined,
    onPointerUp: longPress ? endHold : undefined,
    onPointerCancel: longPress ? endHold : undefined,
    onPointerLeave: longPress
      ? (event) => {
          if (event.pointerType !== 'mouse') {
            return;
          }
          endHold();
        }
      : undefined,
    onClickCapture: longPress
      ? (event) => {
          if (!longPressedRef.current) {
            return;
          }
          longPressedRef.current = false;
          event.preventDefault();
          event.stopPropagation();
        }
      : undefined,
    onContextMenu: timedOpen
      ? (event) => {
          event.preventDefault();
        }
      : undefined,
    onClick: toastMode
      ? (event) => {
          if (event.defaultPrevented) {
            return;
          }
          notice.toast({ content: props.title, duration });
        }
      : press
        ? () => {
            showPressedTooltip();
          }
        : undefined,
  });

  const style = <InlineStyle id={STYLE_ID} css={adaptiveTooltipCss} />;

  if (!titleReady || toastMode || hiddenMode) {
    return (
      <>
        {style}
        {trigger}
      </>
    );
  }

  if (timedOpen) {
    return (
      <>
        {style}
        <Tooltip title={props.title} placement={placement} open={open} trigger={[]}>
          {trigger}
        </Tooltip>
      </>
    );
  }

  return (
    <>
      {style}
      <Tooltip title={props.title} placement={placement} trigger={['hover', 'focus']}>
        {trigger}
      </Tooltip>
    </>
  );
};
