import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';
import type { FC } from 'react';
import { CalendarPanel } from './calendar-panel.tsx';
import { ModePanel } from './mode-panel.tsx';
import {
  asDayjs,
  asRange,
  compareRange,
  getTimeUnits,
  isDateDisabled,
  isHour12,
  mergeDateTime,
  readStep,
  startOfWeek,
} from './panel-utils.ts';
import type {
  DisabledDate,
  DisabledTime,
  PickerMode,
  RangeValue,
} from './panel-utils.ts';
import { usePickerLocale } from './picker-locale.ts';
import { TimePanel } from './time-panel.tsx';

export type OwnProps = {
  value: unknown;
  range?: boolean;
  picker?: string;
  showTime?: unknown;
  format?: unknown;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  disabledDate?: DisabledDate;
  disabledTime?: DisabledTime;
  minDate?: unknown;
  maxDate?: unknown;
  showNow?: boolean;
  showToday?: boolean;
  use12Hours?: boolean;
  order?: boolean;
  multiple?: boolean;
  onChange: (value: unknown) => void;
};

function resolvePicker(picker: string | undefined, showTime: unknown): PickerMode {
  if (picker === 'time') {
    return 'time';
  }
  if (
    picker === 'week' ||
    picker === 'month' ||
    picker === 'quarter' ||
    picker === 'year'
  ) {
    return picker;
  }
  void showTime;
  return 'date';
}

function initialView(value: unknown, range: boolean | undefined): Dayjs {
  if (range) {
    return asRange(value)[0] ?? dayjs();
  }
  return asDayjs(value) ?? dayjs();
}

/** H5 抽屉内面板：日历和时间列都按抽屉宽度铺开。 */
export const MobilePanel: FC<OwnProps> = (props) => {
  const locale = usePickerLocale();
  const picker = resolvePicker(props.picker, props.showTime);
  const [view, setView] = useState(() => initialView(props.value, props.range));
  const minDate = asDayjs(props.minDate);
  const maxDate = asDayjs(props.maxDate);
  const showTimeUse12Hours =
    !!props.showTime &&
    typeof props.showTime === 'object' &&
    'use12Hours' in props.showTime &&
    Boolean((props.showTime as { use12Hours?: boolean }).use12Hours);
  const hour12 =
    props.use12Hours ||
    showTimeUse12Hours ||
    isHour12(props.format, picker === 'time' ? 'time' : props.picker, props.showTime);
  const units = useMemo(() => {
    const next = getTimeUnits(
      props.format,
      picker === 'time' ? 'time' : props.picker,
      props.showTime,
    );
    if (hour12 && !next.includes('meridiem')) {
      return [...next, 'meridiem' as const];
    }
    return next;
  }, [hour12, picker, props.format, props.picker, props.showTime]);
  const showTime = picker === 'time' || !!props.showTime;
  const rangeStartLabel = picker === 'time' ? locale.timeRangeStart : locale.rangeStart;
  const rangeEndLabel = picker === 'time' ? locale.timeRangeEnd : locale.rangeEnd;
  const single = asDayjs(props.value);
  const rangeValue = asRange(props.value);
  const multipleValues = Array.isArray(props.value)
    ? props.value.map((item) => asDayjs(item)).filter((item): item is Dayjs => !!item)
    : [];
  const minDateValue = minDate;
  const maxDateValue = maxDate;

  const isDisabled = (current: Dayjs) =>
    isDateDisabled(current, {
      picker,
      disabledDate: props.disabledDate,
      minDate: minDateValue,
      maxDate: maxDateValue,
    });

  const normalizePicked = (value: Dayjs) => {
    if (picker === 'week') {
      return startOfWeek(value, locale.locale);
    }
    if (picker === 'month') {
      return value.startOf('month');
    }
    if (picker === 'quarter') {
      return value.startOf('quarter');
    }
    if (picker === 'year') {
      return value.startOf('year');
    }
    return value.startOf('day');
  };

  const orderRange = (start: Dayjs, end: Dayjs): RangeValue => {
    if (props.order === false) {
      return [start, end];
    }
    return compareRange(start, end);
  };

  const emitSingle = (next: Dayjs) => {
    props.onChange(next);
  };

  const emitRange = (next: RangeValue) => {
    props.onChange(next);
  };

  const selectDate = (day: Dayjs) => {
    const nextDay = picker === 'week' ? startOfWeek(day, locale.locale) : day;
    if (props.multiple) {
      const exists = multipleValues.some((item) => item.isSame(nextDay, 'day'));
      props.onChange(
        exists
          ? multipleValues.filter((item) => !item.isSame(nextDay, 'day'))
          : [...multipleValues, nextDay.startOf('day')],
      );
      return;
    }
    if (props.range) {
      const [start, end] = rangeValue;
      if (!start || (start && end)) {
        emitRange([mergeDateTime(nextDay, showTime ? start : null), null]);
        return;
      }
      let nextEnd = mergeDateTime(nextDay, showTime ? end : null);
      if (showTime && !end && nextEnd.isBefore(start) && nextDay.isSame(start, 'day')) {
        nextEnd = start;
      }
      emitRange(orderRange(start, nextEnd));
      return;
    }
    emitSingle(showTime ? mergeDateTime(nextDay, single) : nextDay.startOf('day'));
  };

  const selectMode = (next: Dayjs) => {
    if (props.range) {
      const [start, end] = rangeValue;
      if (!start || (start && end)) {
        emitRange([next, null]);
        return;
      }
      emitRange(orderRange(start, next));
      return;
    }
    emitSingle(next);
  };

  const selectTime = (next: Dayjs, index?: 0 | 1) => {
    if (props.multiple) {
      return;
    }
    if (props.range) {
      const current = rangeValue[index ?? 0];
      if (!current && picker !== 'time') {
        return;
      }
      const merged = mergeDateTime(current ?? next, next);
      const pair: RangeValue = [...rangeValue];
      pair[index ?? 0] = merged;
      if (pair[0] && pair[1]) {
        emitRange(orderRange(pair[0], pair[1]));
        return;
      }
      emitRange(pair);
      return;
    }
    if (picker === 'time') {
      emitSingle(next);
      return;
    }
    if (!single) {
      return;
    }
    emitSingle(mergeDateTime(single, next));
  };

  const timeProps = {
    units,
    hour12,
    hourStep: readStep(props.showTime, 'hourStep', props.hourStep),
    minuteStep: readStep(props.showTime, 'minuteStep', props.minuteStep),
    secondStep: readStep(props.showTime, 'secondStep', props.secondStep),
    disabledTime: props.disabledTime,
  };

  return (
    <div className="antd-ui-adaptive-date-picker-panel">
      <div className="antd-ui-adaptive-date-picker-body">
        {picker === 'date' || picker === 'week' ? (
          props.range ? (
            <>
              <CalendarPanel
                view={view}
                picker={picker}
                rangeValue={rangeValue}
                disabledDate={props.disabledDate}
                minDate={minDate}
                maxDate={maxDate}
                from={rangeValue[0] && !rangeValue[1] ? rangeValue[0] : null}
                onViewChange={setView}
                onSelect={selectDate}
              />
              <CalendarPanel
                view={view.add(1, 'month')}
                picker={picker}
                rangeValue={rangeValue}
                disabledDate={props.disabledDate}
                minDate={minDate}
                maxDate={maxDate}
                from={rangeValue[0] && !rangeValue[1] ? rangeValue[0] : null}
                onViewChange={(next) => {
                  setView(next.subtract(1, 'month'));
                }}
                onSelect={selectDate}
              />
            </>
          ) : (
            <CalendarPanel
              view={view}
              picker={picker}
              value={single}
              multipleValue={props.multiple ? multipleValues : undefined}
              disabledDate={props.disabledDate}
              minDate={minDate}
              maxDate={maxDate}
              onViewChange={setView}
              onSelect={selectDate}
            />
          )
        ) : null}
        {picker === 'month' || picker === 'quarter' || picker === 'year' ? (
          <ModePanel
            view={view}
            picker={picker}
            value={single}
            rangeValue={props.range ? rangeValue : undefined}
            disabledDate={props.disabledDate}
            minDate={minDate}
            maxDate={maxDate}
            from={props.range && rangeValue[0] && !rangeValue[1] ? rangeValue[0] : null}
            onViewChange={setView}
            onSelect={selectMode}
          />
        ) : null}
        {showTime && !props.range && (picker === 'time' || single) ? (
          <TimePanel {...timeProps} value={single} onChange={selectTime} />
        ) : null}
        {showTime && props.range ? (
          <>
            {rangeValue[0] ? (
              <>
                <div className="antd-ui-adaptive-date-picker-range-label">
                  {rangeStartLabel}
                </div>
                <TimePanel
                  {...timeProps}
                  range="start"
                  value={rangeValue[0]}
                  onChange={(next) => {
                    selectTime(next, 0);
                  }}
                />
              </>
            ) : null}
            {rangeValue[1] ? (
              <>
                <div className="antd-ui-adaptive-date-picker-range-label">
                  {rangeEndLabel}
                </div>
                <TimePanel
                  {...timeProps}
                  range="end"
                  value={rangeValue[1]}
                  onChange={(next) => {
                    selectTime(next, 1);
                  }}
                />
              </>
            ) : null}
          </>
        ) : null}
      </div>
      {picker !== 'time' && !showTime && props.showToday !== false ? (
        <div className="antd-ui-adaptive-date-picker-footer">
          <button
            type="button"
            onClick={() => {
              const today = normalizePicked(dayjs());
              if (isDisabled(today)) {
                return;
              }
              setView(today);
              if (props.multiple) {
                selectDate(today);
                return;
              }
              if (props.range) {
                emitRange([today, today]);
                return;
              }
              emitSingle(today);
            }}
          >
            {locale.today}
          </button>
        </div>
      ) : null}
      {(picker === 'time' || showTime) && props.showNow !== false ? (
        <div className="antd-ui-adaptive-date-picker-footer">
          <button
            type="button"
            onClick={() => {
              const now = dayjs();
              if (isDisabled(now.startOf('day'))) {
                return;
              }
              const disabledNow = props.disabledTime?.(now);
              if (
                disabledNow?.disabledHours?.().includes(now.hour()) ||
                disabledNow?.disabledMinutes?.(now.hour()).includes(now.minute()) ||
                disabledNow
                  ?.disabledSeconds?.(now.hour(), now.minute())
                  .includes(now.second())
              ) {
                return;
              }
              setView(now);
              if (props.range) {
                emitRange([now, now]);
                return;
              }
              emitSingle(now);
            }}
          >
            {locale.now}
          </button>
        </div>
      ) : null}
    </div>
  );
};
