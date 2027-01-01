import { InlineStyle } from '@antd-ui/config-provider';
import { usePageLock } from '@antd-ui/use-page-lock';
import { Drawer } from 'antd';
import { useEffect } from 'react';
import type { DrawerProps } from 'antd';
import type { CSSProperties, FC } from 'react';
import {
  adaptiveDrawerCss,
  createAdaptiveDrawerMaxHeightStyle,
  ensureAdaptiveDrawerStyles,
  STYLE_ID,
} from './styles';
import type { OwnProps } from './types';

type DrawerClassNames = Exclude<DrawerProps['classNames'], (...args: never[]) => unknown>;
type DrawerStyles = Exclude<DrawerProps['styles'], (...args: never[]) => unknown>;
type SemanticInfo = Parameters<
  Extract<DrawerProps['classNames'], (...args: never[]) => unknown>
>[0];

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function resolveClassNames(
  classNames: DrawerProps['classNames'],
  info: SemanticInfo,
): NonNullable<DrawerClassNames> {
  if (typeof classNames === 'function') {
    return classNames(info) ?? {};
  }
  return classNames ?? {};
}

function resolveStyles(
  styles: DrawerProps['styles'],
  info: SemanticInfo,
): NonNullable<DrawerStyles> {
  if (typeof styles === 'function') {
    return styles(info) ?? {};
  }
  return styles ?? {};
}

/** 关闭按钮默认放在右上角，与弹窗一致。传入对象时可改回左侧。 */
function resolveClosable(closable: DrawerProps['closable']): DrawerProps['closable'] {
  if (closable === false) {
    return false;
  }
  if (closable == null || closable === true) {
    return { placement: 'end' };
  }
  return {
    placement: 'end',
    ...closable,
  };
}

/**
 * 抽屉。用法与 antd `Drawer` 相同。
 * 打开后锁住背景滑动，并按滑出方向避开安全区。
 */
export const AdaptiveDrawer: FC<OwnProps> = (props) => {
  const placement = props.placement ?? 'right';
  const open = props.open ?? false;
  const autoSize = props.size === 'auto';
  const vertical = placement === 'top' || placement === 'bottom';
  const maxHeight = vertical ? props.maxHeight : undefined;

  useEffect(() => {
    ensureAdaptiveDrawerStyles();
  }, []);

  usePageLock(open);

  const {
    maxHeight: _maxHeight,
    className,
    classNames,
    styles,
    placement: _placement,
    open: openProp,
    size,
    rootClassName,
    closable,
    ...rest
  } = props;
  void _maxHeight;
  void _placement;

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptiveDrawerCss} />
      <Drawer
        {...rest}
        placement={placement}
        size={size}
        open={openProp}
        closable={resolveClosable(closable)}
        rootClassName={mergeClassName('antd-ui-adaptive-drawer', rootClassName)}
        className={mergeClassName(
          'antd-ui-adaptive-drawer-section',
          autoSize ? 'antd-ui-adaptive-drawer-auto' : undefined,
          className,
        )}
        classNames={(info) => {
          const resolved = resolveClassNames(classNames, info);
          return {
            ...resolved,
            root: mergeClassName('antd-ui-adaptive-drawer', resolved.root),
            wrapper: mergeClassName(
              autoSize ? 'antd-ui-adaptive-drawer-wrapper-auto' : undefined,
              maxHeight ? 'antd-ui-adaptive-drawer-wrapper-max' : undefined,
              resolved.wrapper,
            ),
          };
        }}
        styles={(info) => {
          const resolved = resolveStyles(styles, info);
          return {
            ...resolved,
            wrapper: {
              ...createAdaptiveDrawerMaxHeightStyle(maxHeight),
              ...resolved.wrapper,
            } as CSSProperties,
          };
        }}
      />
    </>
  );
};
