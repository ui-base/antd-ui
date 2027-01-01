import { createContext } from 'react';
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import type { Key } from 'react';

/** 一行拖动手柄需要的激活器、属性和监听。 */
export type RowDragHandleContextValue = {
  setActivatorNodeRef?: (element: HTMLElement | null) => void;
  listeners?: DraggableSyntheticListeners;
  attributes?: DraggableAttributes;
  disabled?: boolean;
};

export const RowDragHandleContext = createContext<RowDragHandleContextValue>({});

/** 表格级拖动状态，供自定义行读取。 */
export type RowDragTableContextValue = {
  disabledKeys: Set<string>;
};

export const RowDragTableContext = createContext<RowDragTableContextValue>({
  disabledKeys: new Set(),
});

export function toDragId(key: Key): string {
  return String(key);
}
