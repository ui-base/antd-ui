import { CheckOutlined } from '@ant-design/icons';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { FC, ReactNode } from 'react';
import type { SelectOption } from './types.ts';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type OwnProps = {
  options: SelectOption[];
  multiple?: boolean;
  value?: string | number | Array<string | number>;
  selectedIcon?: ReactNode;
  onToggle: (value: string | number) => void;
};

function isSelected(value: OwnProps['value'], optionValue: string | number): boolean {
  if (Array.isArray(value)) {
    return value.includes(optionValue);
  }
  return value === optionValue;
}

function scrollSelectedIntoView(list: HTMLDivElement): void {
  const selected = list.querySelector<HTMLElement>('[aria-selected="true"]');
  if (!selected) {
    list.scrollTop = 0;
    return;
  }

  const listRect = list.getBoundingClientRect();
  const itemRect = selected.getBoundingClientRect();
  list.scrollTop +=
    itemRect.top - listRect.top - (list.clientHeight - itemRect.height) / 2;
}

/** H5 选项列表。打开时滚到当前选中项，选中项右侧显示打勾。 */
export const OptionList: FC<OwnProps> = (props) => {
  const listRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    scrollSelectedIntoView(list);
  }, [props.options]);

  return (
    <div
      ref={listRef}
      className="antd-ui-adaptive-select-list"
      role="listbox"
      aria-multiselectable={props.multiple || undefined}
    >
      {props.options.map((option) => {
        const active = isSelected(props.value, option.value);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="option"
            aria-selected={active}
            disabled={option.disabled}
            className={[
              'antd-ui-adaptive-select-list-item',
              active ? 'is-active' : '',
              option.disabled ? 'is-disabled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => {
              if (!option.disabled) {
                props.onToggle(option.value);
              }
            }}
          >
            <span className="antd-ui-adaptive-select-list-item-content">
              {option.label}
            </span>
            <span className="antd-ui-adaptive-select-list-item-state">
              {active ? (props.selectedIcon ?? <CheckOutlined aria-hidden />) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
};
