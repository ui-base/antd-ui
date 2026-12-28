import type { Dayjs } from 'dayjs';
import type { FC } from 'react';
import { isDateDisabled } from './panel-utils.ts';
import type { DisabledDate, PickerMode } from './panel-utils.ts';
import { formatMonthTitle, formatYear, usePickerLocale } from './picker-locale.ts';

export type OwnProps = {
  view: Dayjs;
  picker: Extract<PickerMode, 'month' | 'quarter' | 'year'>;
  value?: Dayjs | null;
  rangeValue?: [Dayjs | null, Dayjs | null];
  disabledDate?: DisabledDate;
  minDate?: Dayjs | null;
  maxDate?: Dayjs | null;
  from?: Dayjs | null;
  onViewChange: (view: Dayjs) => void;
  onSelect: (value: Dayjs) => void;
};

function selected(current: Dayjs, props: OwnProps): boolean {
  const same = (value: Dayjs | null | undefined) => {
    if (!value) {
      return false;
    }
    if (props.picker === 'quarter') {
      return (
        value.year() === current.year() &&
        Math.floor(value.month() / 3) === Math.floor(current.month() / 3)
      );
    }
    return value.isSame(current, props.picker);
  };
  return same(props.value) || same(props.rangeValue?.[0]) || same(props.rangeValue?.[1]);
}

/** H5 月 / 季 / 年面板，格子铺满抽屉宽度。 */
export const ModePanel: FC<OwnProps> = (props) => {
  const locale = usePickerLocale();
  const decadeStart = Math.floor(props.view.year() / 10) * 10;
  const disabled = (current: Dayjs) =>
    isDateDisabled(current, {
      picker: props.picker,
      disabledDate: props.disabledDate,
      minDate: props.minDate,
      maxDate: props.maxDate,
      from: props.from,
    });

  return (
    <div className="antd-ui-adaptive-date-picker-mode">
      <div className="antd-ui-adaptive-date-picker-header">
        <button
          type="button"
          className="antd-ui-adaptive-date-picker-nav"
          aria-label={
            props.picker === 'year' ? locale.previousDecade : locale.previousYear
          }
          onClick={() => {
            props.onViewChange(
              props.picker === 'year'
                ? props.view.subtract(10, 'year')
                : props.view.subtract(1, 'year'),
            );
          }}
        >
          «
        </button>
        <div className="antd-ui-adaptive-date-picker-header-title">
          <span>
            {props.picker === 'year'
              ? `${decadeStart}-${decadeStart + 9}`
              : formatYear(props.view, locale.yearFormat)}
          </span>
        </div>
        <button
          type="button"
          className="antd-ui-adaptive-date-picker-nav"
          aria-label={props.picker === 'year' ? locale.nextDecade : locale.nextYear}
          onClick={() => {
            props.onViewChange(
              props.picker === 'year'
                ? props.view.add(10, 'year')
                : props.view.add(1, 'year'),
            );
          }}
        >
          »
        </button>
      </div>
      <div className={`antd-ui-adaptive-date-picker-grid is-${props.picker}`}>
        {props.picker === 'month'
          ? Array.from({ length: 12 }, (_, month) => {
              const current = props.view.month(month).startOf('month');
              return (
                <button
                  key={month}
                  type="button"
                  className={[
                    'antd-ui-adaptive-date-picker-cell',
                    selected(current, props) ? 'is-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={disabled(current)}
                  onClick={() => {
                    props.onSelect(current);
                  }}
                >
                  <span className="antd-ui-adaptive-date-picker-cell-inner">
                    {formatMonthTitle(current, locale).month}
                  </span>
                </button>
              );
            })
          : null}
        {props.picker === 'quarter'
          ? Array.from({ length: 4 }, (_, index) => {
              const current = props.view.month(index * 3).startOf('month');
              return (
                <button
                  key={index}
                  type="button"
                  className={[
                    'antd-ui-adaptive-date-picker-cell',
                    selected(current, props) ? 'is-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={disabled(current)}
                  onClick={() => {
                    props.onSelect(current);
                  }}
                >
                  <span className="antd-ui-adaptive-date-picker-cell-inner">
                    Q{index + 1}
                  </span>
                </button>
              );
            })
          : null}
        {props.picker === 'year'
          ? Array.from({ length: 12 }, (_, index) => {
              const year = decadeStart - 1 + index;
              const current = props.view.year(year).startOf('year');
              return (
                <button
                  key={year}
                  type="button"
                  className={[
                    'antd-ui-adaptive-date-picker-cell',
                    selected(current, props) ? 'is-selected' : '',
                    year < decadeStart || year > decadeStart + 9 ? 'is-out' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={disabled(current)}
                  onClick={() => {
                    props.onSelect(current);
                  }}
                >
                  <span className="antd-ui-adaptive-date-picker-cell-inner">{year}</span>
                </button>
              );
            })
          : null}
      </div>
    </div>
  );
};
