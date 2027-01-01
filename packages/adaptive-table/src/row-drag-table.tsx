import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import type { TableProps } from 'antd';
import { isRowDragDisabled, readRowKey, resolveRowDragEnd } from './drag';
import { RowDragTableContext, toDragId } from './row-drag-context';
import type { RowDragConfig, RowDragEndInfo } from './types';

type OwnProps<RecordType extends object> = {
  dataSource: readonly RecordType[];
  rowKey: TableProps<RecordType>['rowKey'];
  config: RowDragConfig<RecordType>;
  onRowDragEnd?: (dataSource: RecordType[], info: RowDragEndInfo) => void;
  children: ReactNode;
};

/** 包住表格，提供纵向拖动排序。 */
export const RowDragTable = <RecordType extends object>(props: OwnProps<RecordType>) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const items = useMemo(
    () =>
      props.dataSource.map((record, index) =>
        toDragId(readRowKey(record, index, props.rowKey)),
      ),
    [props.dataSource, props.rowKey],
  );
  const disabledKeys = useMemo(() => {
    const keys = new Set<string>();
    props.dataSource.forEach((record, index) => {
      if (isRowDragDisabled(props.config, record, index)) {
        keys.add(toDragId(readRowKey(record, index, props.rowKey)));
      }
    });
    return keys;
  }, [props.config, props.dataSource, props.rowKey]);

  function handleDragEnd(event: DragEndEvent) {
    const result = resolveRowDragEnd(
      props.dataSource,
      props.rowKey,
      event.active.id,
      event.over?.id,
    );
    if (result) {
      props.onRowDragEnd?.(result.dataSource, result.info);
    }
  }

  return (
    <RowDragTableContext.Provider value={{ disabledKeys }}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {props.children}
        </SortableContext>
      </DndContext>
    </RowDragTableContext.Provider>
  );
};

export type { OwnProps as RowDragTableProps };
