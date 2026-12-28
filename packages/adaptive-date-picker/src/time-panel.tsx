import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { FC } from 'react';
import type { DisabledTime, TimeUnit } from './panel-utils.ts';
import { usePickerLocale } from './picker-locale.ts';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type OwnProps = {
  value?: Dayjs | null;
  units: TimeUnit[];
  hour12?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  disabledTime?: DisabledTime;
  range?: 'start' | 'end';
  onChange: (value: Dayjs) => void;
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function buildSteps(max: number, step: number): number[] {
  const items: number[] = [];
  for (let value = 0; value < max; value += step) {
    items.push(value);
  }
  return items;
}

function scrollSelectedIntoView(column: HTMLDivElement): void {
  const selected = column.querySelector<HTMLElement>('.is-selected');
  if (!selected) {
    column.scrollTop = 0;
    return;
  }
  const columnRect = column.getBoundingClientRect();
  const itemRect = selected.getBoundingClientRect();
  column.scrollTop +=
    itemRect.top - columnRect.top - (column.clientHeight - itemRect.height) / 2;
}

/** H5 时间列：各列等分铺满抽屉宽度。 */
export const TimePanel: FC<OwnProps> = (props) => {
  const locale = usePickerLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const value = props.value ?? dayjs().hour(0).minute(0).second(0).millisecond(0);
  const disabled = props.disabledTime?.(props.value ?? null, props.range);
  const hourStep = props.hourStep ?? 1;
  const minuteStep = props.minuteStep ?? 1;
  const secondStep = props.secondStep ?? 1;

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    root
      .querySelectorAll<HTMLDivElement>('.antd-ui-adaptive-date-picker-time-column')
      .forEach((column) => {
        scrollSelectedIntoView(column);
      });
  }, [props.value, props.units.join(',')]);

  const commit = (next: Dayjs) => {
    props.onChange(next);
  };

  return (
    <div ref={rootRef} className="antd-ui-adaptive-date-picker-time">
      {props.units.map((unit) => {
        if (unit === 'meridiem') {
          const pm = value.hour() >= 12;
          return (
            <div
              key={unit}
              className="antd-ui-adaptive-date-picker-time-column"
              role="listbox"
              aria-label={locale.meridiemSelect}
            >
              {(['AM', 'PM'] as const).map((label) => {
                const selected = label === 'PM' ? pm : !pm;
                return (
                  <button
                    key={label}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={[
                      'antd-ui-adaptive-date-picker-time-cell',
                      selected ? 'is-selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    disabled={(disabled?.disabledHours?.() ?? []).includes(
                      (value.hour() % 12) + (label === 'PM' ? 12 : 0),
                    )}
                    onClick={() => {
                      const hour = value.hour() % 12;
                      const nextHour = label === 'PM' ? hour + 12 : hour;
                      if ((disabled?.disabledHours?.() ?? []).includes(nextHour)) {
                        return;
                      }
                      commit(value.hour(nextHour));
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          );
        }

        const items =
          unit === 'hour'
            ? props.hour12
              ? buildSteps(12, hourStep).map((hour) =>
                  value.hour() >= 12 ? (hour === 0 ? 12 : hour + 12) : hour,
                )
              : buildSteps(24, hourStep)
            : unit === 'minute'
              ? buildSteps(60, minuteStep)
              : buildSteps(60, secondStep);
        const selectedValue =
          unit === 'hour'
            ? props.hour12
              ? value.hour() % 12 || 12
              : value.hour()
            : unit === 'minute'
              ? value.minute()
              : value.second();
        const disabledList =
          unit === 'hour'
            ? (disabled?.disabledHours?.() ?? [])
            : unit === 'minute'
              ? (disabled?.disabledMinutes?.(value.hour()) ?? [])
              : (disabled?.disabledSeconds?.(value.hour(), value.minute()) ?? []);
        const label =
          unit === 'hour'
            ? locale.hourSelect
            : unit === 'minute'
              ? locale.minuteSelect
              : locale.secondSelect;

        return (
          <div
            key={unit}
            className="antd-ui-adaptive-date-picker-time-column"
            role="listbox"
            aria-label={label}
          >
            {items.map((item) => {
              const display = props.hour12 && unit === 'hour' ? item % 12 || 12 : item;
              const selected = display === selectedValue || item === selectedValue;
              return (
                <button
                  key={`${unit}-${item}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={disabledList.includes(unit === 'hour' ? item : item)}
                  className={[
                    'antd-ui-adaptive-date-picker-time-cell',
                    selected ? 'is-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => {
                    if (unit === 'hour') {
                      commit(value.hour(item));
                      return;
                    }
                    if (unit === 'minute') {
                      commit(value.minute(item));
                      return;
                    }
                    commit(value.second(item));
                  }}
                >
                  {pad(display)}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
