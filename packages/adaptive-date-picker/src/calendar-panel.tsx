import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';
import type { FC } from 'react';
import {
  getMonthDays,
  getWeekDays,
  isDateDisabled,
  isSameDay,
  startOfWeek,
} from './panel-utils.ts';
import type { DisabledDate, PickerMode, RangeValue } from './panel-utils.ts';
import { formatMonthTitle, usePickerLocale } from './picker-locale.ts';

type PanelView = 'date' | 'month' | 'year';

export type OwnProps = {
  view: Dayjs;
  picker: Extract<PickerMode, 'date' | 'week'>;
  value?: Dayjs | null;
  rangeValue?: RangeValue;
  multipleValue?: Dayjs[];
  disabledDate?: DisabledDate;
  minDate?: Dayjs | null;
  maxDate?: Dayjs | null;
  from?: Dayjs | null;
  onViewChange: (view: Dayjs) => void;
  onSelect: (value: Dayjs) => void;
};

function inRange(
  day: Dayjs,
  range: RangeValue | undefined,
  picker: 'date' | 'week',
  locale: string,
): boolean {
  const start = range?.[0];
  const end = range?.[1];
  if (!start || !end) {
    return false;
  }
  if (picker === 'week') {
    const current = startOfWeek(day, locale);
    const rangeStart = startOfWeek(start, locale);
    const rangeEnd = startOfWeek(end, locale);
    return (
      current.isSame(rangeStart, 'day') ||
      current.isSame(rangeEnd, 'day') ||
      (current.isAfter(rangeStart, 'day') && current.isBefore(rangeEnd, 'day'))
    );
  }
  return (
    (day.isAfter(start, 'day') && day.isBefore(end, 'day')) ||
    isSameDay(day, start) ||
    isSameDay(day, end)
  );
}

/** H5 日历：七列铺满抽屉宽度。 */
export const CalendarPanel: FC<OwnProps> = (props) => {
  const locale = usePickerLocale();
  const [panelView, setPanelView] = useState<PanelView>('date');
  const title = formatMonthTitle(props.view, locale);
  const weekDays = getWeekDays(locale.locale);
  const days = getMonthDays(props.view, locale.locale);
  const today = dayjs();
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
    <div className="antd-ui-adaptive-date-picker-month">
      <div className="antd-ui-adaptive-date-picker-header">
        <button
          type="button"
          className="antd-ui-adaptive-date-picker-nav"
          aria-label={panelView === 'year' ? locale.previousDecade : locale.previousYear}
          onClick={() => {
            props.onViewChange(
              panelView === 'year'
                ? props.view.subtract(10, 'year')
                : props.view.subtract(1, 'year'),
            );
          }}
        >
          «
        </button>
        {panelView === 'date' ? (
          <button
            type="button"
            className="antd-ui-adaptive-date-picker-nav"
            aria-label={locale.previousMonth}
            onClick={() => {
              props.onViewChange(props.view.subtract(1, 'month'));
            }}
          >
            ‹
          </button>
        ) : null}
        <div className="antd-ui-adaptive-date-picker-header-title">
          {panelView === 'year' ? (
            <span>
              {decadeStart}-{decadeStart + 9}
            </span>
          ) : (
            <>
              {locale.monthBeforeYear ? null : (
                <button
                  type="button"
                  aria-label={locale.yearSelect}
                  onClick={() => {
                    setPanelView('year');
                  }}
                >
                  {title.year}
                </button>
              )}
              {panelView === 'date' ? (
                <button
                  type="button"
                  aria-label={locale.monthSelect}
                  onClick={() => {
                    setPanelView('month');
                  }}
                >
                  {title.month}
                </button>
              ) : null}
              {locale.monthBeforeYear ? (
                <button
                  type="button"
                  aria-label={locale.yearSelect}
                  onClick={() => {
                    setPanelView('year');
                  }}
                >
                  {title.year}
                </button>
              ) : null}
            </>
          )}
        </div>
        {panelView === 'date' ? (
          <button
            type="button"
            className="antd-ui-adaptive-date-picker-nav"
            aria-label={locale.nextMonth}
            onClick={() => {
              props.onViewChange(props.view.add(1, 'month'));
            }}
          >
            ›
          </button>
        ) : null}
        <button
          type="button"
          className="antd-ui-adaptive-date-picker-nav"
          aria-label={panelView === 'year' ? locale.nextDecade : locale.nextYear}
          onClick={() => {
            props.onViewChange(
              panelView === 'year'
                ? props.view.add(10, 'year')
                : props.view.add(1, 'year'),
            );
          }}
        >
          »
        </button>
      </div>
      {panelView === 'date' ? (
        <>
          <div className="antd-ui-adaptive-date-picker-weekdays">
            {weekDays.map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>
          <div className="antd-ui-adaptive-date-picker-days">
            {days.map((day) => {
              const out = day.month() !== props.view.month();
              const weekStart = startOfWeek(day, locale.locale);
              const selected =
                props.picker === 'week'
                  ? (!!props.value &&
                      weekStart.isSame(startOfWeek(props.value, locale.locale), 'day')) ||
                    (!!props.rangeValue?.[0] &&
                      weekStart.isSame(
                        startOfWeek(props.rangeValue[0], locale.locale),
                        'day',
                      )) ||
                    (!!props.rangeValue?.[1] &&
                      weekStart.isSame(
                        startOfWeek(props.rangeValue[1], locale.locale),
                        'day',
                      ))
                  : isSameDay(day, props.value ?? null) ||
                    isSameDay(day, props.rangeValue?.[0] ?? null) ||
                    isSameDay(day, props.rangeValue?.[1] ?? null) ||
                    !!props.multipleValue?.some((item) => isSameDay(day, item));
              const rangeEdge =
                isSameDay(day, props.rangeValue?.[0] ?? null) ||
                isSameDay(day, props.rangeValue?.[1] ?? null);
              const className = [
                'antd-ui-adaptive-date-picker-cell',
                out ? 'is-out' : '',
                isSameDay(day, today) ? 'is-today' : '',
                selected ? 'is-selected' : '',
                rangeEdge ? 'is-range-edge' : '',
                inRange(day, props.rangeValue, props.picker, locale.locale)
                  ? 'is-in-range'
                  : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={day.format('YYYY-MM-DD')}
                  type="button"
                  className={className}
                  disabled={disabled(day)}
                  onClick={() => {
                    props.onSelect(day);
                    if (out) {
                      props.onViewChange(day.startOf('month'));
                    }
                  }}
                >
                  <span className="antd-ui-adaptive-date-picker-cell-inner">
                    {day.date()}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
      {panelView === 'month' ? (
        <div className="antd-ui-adaptive-date-picker-grid is-month">
          {Array.from({ length: 12 }, (_, month) => {
            const current = props.view.month(month);
            return (
              <button
                key={month}
                type="button"
                className={[
                  'antd-ui-adaptive-date-picker-cell',
                  month === props.view.month() ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                disabled={disabled(current.startOf('month'))}
                onClick={() => {
                  props.onViewChange(current.startOf('month'));
                  setPanelView('date');
                }}
              >
                <span className="antd-ui-adaptive-date-picker-cell-inner">
                  {formatMonthTitle(current, locale).month}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
      {panelView === 'year' ? (
        <div className="antd-ui-adaptive-date-picker-grid is-year">
          {Array.from({ length: 12 }, (_, index) => {
            const year = decadeStart - 1 + index;
            const current = props.view.year(year);
            return (
              <button
                key={year}
                type="button"
                className={[
                  'antd-ui-adaptive-date-picker-cell',
                  year === props.view.year() ? 'is-selected' : '',
                  year < decadeStart || year > decadeStart + 9 ? 'is-out' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  props.onViewChange(current.startOf('month'));
                  setPanelView('month');
                }}
              >
                <span className="antd-ui-adaptive-date-picker-cell-inner">{year}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
