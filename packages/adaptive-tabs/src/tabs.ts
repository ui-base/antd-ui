import { Children, isValidElement } from 'react';
import type { ReactNode } from 'react';
import type { TabsProps } from 'antd';
import type { TabMeta } from './types.ts';

/** 从 `items` 或 `TabPane` 子节点收集标签 key 与禁用状态。 */
export function collectTabMetas(
  items: TabsProps['items'],
  children: ReactNode,
): TabMeta[] {
  if (items) {
    return items
      .filter(
        (item): item is NonNullable<typeof item> => item != null && item.key != null,
      )
      .map((item) => ({
        key: String(item.key),
        disabled: Boolean(item.disabled),
      }));
  }

  const metas: TabMeta[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child) || child.key == null) {
      return;
    }
    const childProps = child.props as { disabled?: boolean };
    metas.push({
      key: String(child.key),
      disabled: Boolean(childProps.disabled),
    });
  });
  return metas;
}

/** 当前激活 key。当前值缺失时回退到第一个标签，与 antd `Tabs` 一致。 */
export function resolveActiveKey(
  current: string | undefined,
  tabs: TabMeta[],
): string | undefined {
  if (current && tabs.some((tab) => tab.key === current)) {
    return current;
  }
  return tabs[0]?.key;
}

/** 按方向寻找下一个未禁用标签。找不到时返回 `undefined`。 */
export function findAdjacentTabKey(
  tabs: TabMeta[],
  current: string | undefined,
  direction: -1 | 1,
): string | undefined {
  if (tabs.length === 0) {
    return undefined;
  }
  const start = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === current),
  );
  for (let step = 1; step <= tabs.length; step += 1) {
    const index = start + direction * step;
    if (index < 0 || index >= tabs.length) {
      return undefined;
    }
    const tab = tabs[index];
    if (tab && !tab.disabled) {
      return tab.key;
    }
  }
  return undefined;
}
