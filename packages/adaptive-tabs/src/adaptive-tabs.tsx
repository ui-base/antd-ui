import { InlineStyle, useIsMobile } from '@antd-ui/config-provider';
import { Tabs, theme } from 'antd';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, FC } from 'react';
import type { TabsRef } from 'antd';
import { scrollActiveTabToCenter } from './scroll';
import { collectTabMetas, findAdjacentTabKey, resolveActiveKey } from './tabs';
import {
  adaptiveTabsCss,
  createAdaptiveTabsTokenStyle,
  ensureAdaptiveTabsStyles,
  STYLE_ID,
} from './styles';
import { useTabSwipe } from './swipe';
import type { OwnProps } from './types';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

const AdaptiveTabsRoot: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const { token } = theme.useToken();
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const centeredOnceRef = useRef(false);
  const setTabsRef = useCallback((instance: TabsRef | null) => {
    setRoot(instance?.nativeElement ?? null);
  }, []);
  const tabs = useMemo(
    () => collectTabMetas(props.items, props.children),
    [props.children, props.items],
  );
  const [innerKey, setInnerKey] = useState(
    () => props.activeKey ?? props.defaultActiveKey,
  );
  const currentKey = resolveActiveKey(props.activeKey ?? innerKey, tabs);
  const swipeable = isMobile && (props.swipeable ?? true);
  const controlled = isMobile || props.activeKey !== undefined;
  const tokenStyle = useMemo(() => createAdaptiveTabsTokenStyle(token), [token]);
  const {
    swipeable: swipeableProp,
    more,
    className,
    style,
    activeKey,
    defaultActiveKey,
    ...tabsProps
  } = props;
  void swipeableProp;
  void activeKey;

  useEffect(() => {
    ensureAdaptiveTabsStyles();
  }, []);

  function activate(next: string) {
    if (props.activeKey === undefined) {
      setInnerKey(next);
    }
    if (next !== currentKey) {
      props.onChange?.(next);
    }
  }

  useTabSwipe(swipeable, root, (direction) => {
    const next = findAdjacentTabKey(tabs, currentKey, direction);
    if (next) {
      activate(next);
    }
  });

  useIsomorphicLayoutEffect(() => {
    if (!root) {
      return;
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior =
      !centeredOnceRef.current || reduceMotion ? 'auto' : 'smooth';
    centeredOnceRef.current = true;

    scrollActiveTabToCenter(root, behavior);
    if (typeof window === 'undefined') {
      return;
    }

    // 点击后 rc-tabs 会把 scrollLeft 清零，下一帧再滚一次。
    const frame = window.requestAnimationFrame(() => {
      scrollActiveTabToCenter(root, behavior);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [currentKey, root]);

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptiveTabsCss} />
      <Tabs
        {...tabsProps}
        ref={setTabsRef}
        {...(controlled ? { activeKey: currentKey } : { defaultActiveKey })}
        more={isMobile ? { trigger: 'click', ...more } : more}
        className={mergeClassName(
          'antd-ui-adaptive-tabs',
          isMobile ? 'antd-ui-adaptive-tabs-mobile' : undefined,
          className,
        )}
        style={{ ...tokenStyle, ...style } as CSSProperties}
        onChange={(next) => {
          activate(next);
        }}
      />
    </>
  );
};

/**
 * 响应式标签页。PC 普通模式标签之间不留间隙、改由 padding 拉开；H5 顶部 / 底部标签栏铺满宽度，
 * 同样去掉间隙，并加大触控区域。溢出菜单改为点击展开，内容区可左右滑动切换。
 * 标签栏可滚动时，切换后当前标签会滚到中间。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 */
export const AdaptiveTabs = Object.assign(AdaptiveTabsRoot, {
  TabPane: Tabs.TabPane,
});
