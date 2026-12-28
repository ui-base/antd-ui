import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import 'dayjs/plugin/quarterOfYear';
import './dayjs-setup.ts';

export type PickerMode = 'date' | 'week' | 'month' | 'quarter' | 'year' | 'time';
export type TimeUnit = 'hour' | 'minute' | 'second' | 'meridiem';
export type RangeValue = [Dayjs | null, Dayjs | null];

export type DisabledDate = (
  current: Dayjs,
  info: { type: PickerMode; from?: Dayjs },
) => boolean;

export type DisabledTime = (
  current: Dayjs | null,
  range?: 'start' | 'end',
) => {
  disabledHours?: () => number[];
  disabledMinutes?: (hour: number) => number[];
  disabledSeconds?: (hour: number, minute: number) => number[];
};

/** 把外部值收成 dayjs；无效值视为空。 */
export function asDayjs(value: unknown): Dayjs | null {
  if (!value) {
    return null;
  }
  if (dayjs.isDayjs(value)) {
    return value.isValid() ? value : null;
  }
  const next = dayjs(value as string | number | Date);
  return next.isValid() ? next : null;
}

/** 把区间值收成起止两端。 */
export function asRange(value: unknown): RangeValue {
  if (!Array.isArray(value)) {
    return [null, null];
  }
  return [asDayjs(value[0]), asDayjs(value[1])];
}

export function isSameDay(left: Dayjs | null, right: Dayjs | null): boolean {
  return !!left && !!right && left.isSame(right, 'day');
}

export function mergeDateTime(date: Dayjs, time: Dayjs | null): Dayjs {
  if (!time) {
    return date.hour(0).minute(0).second(0).millisecond(0);
  }
  return date
    .hour(time.hour())
    .minute(time.minute())
    .second(time.second())
    .millisecond(0);
}

function readWeekStart(locale: string): number {
  try {
    const resolved = new Intl.Locale(locale) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const firstDay = resolved.getWeekInfo?.().firstDay ?? resolved.weekInfo?.firstDay;
    if (typeof firstDay === 'number') {
      return firstDay % 7;
    }
  } catch {
    // 语言码无法解析时，中文按周一开始，其余按周日。
  }
  return locale.toLowerCase().startsWith('zh') ? 1 : 0;
}

export function startOfWeek(value: Dayjs, locale = 'zh-CN'): Dayjs {
  const first = readWeekStart(locale);
  const current = value.day();
  const diff = (current - first + 7) % 7;
  return value.subtract(diff, 'day').startOf('day');
}

export function getWeekDays(locale = 'zh-CN'): string[] {
  const first = readWeekStart(locale);
  const sunday = dayjs('2024-01-07');
  return Array.from({ length: 7 }, (_, index) => {
    const day = sunday.add((first + index) % 7, 'day');
    return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day.toDate());
  });
}

export function getMonthDays(view: Dayjs, locale = 'zh-CN'): Dayjs[] {
  const first = readWeekStart(locale);
  let cursor = view.startOf('month');
  while (cursor.day() !== first) {
    cursor = cursor.subtract(1, 'day');
  }
  return Array.from({ length: 42 }, (_, index) => cursor.add(index, 'day'));
}

function readFormatText(
  format: unknown,
  picker: string | undefined,
  showTime: unknown,
): string {
  const current = Array.isArray(format) ? format[0] : format;
  if (typeof current === 'string') {
    return current;
  }
  if (picker === 'time' || showTime) {
    if (showTime && typeof showTime === 'object' && 'format' in showTime) {
      const timeFormat = (showTime as { format?: unknown }).format;
      if (typeof timeFormat === 'string') {
        return picker === 'time' ? timeFormat : `YYYY-MM-DD ${timeFormat}`;
      }
    }
    return picker === 'time' ? 'HH:mm:ss' : 'YYYY-MM-DD HH:mm:ss';
  }
  return 'YYYY-MM-DD';
}

export function isHour12(
  format: unknown,
  picker: string | undefined,
  showTime: unknown,
): boolean {
  const text = readFormatText(format, picker, showTime);
  return /h/.test(text) && !/H|k/.test(text);
}

export function getTimeUnits(
  format: unknown,
  picker: string | undefined,
  showTime: unknown,
): TimeUnit[] {
  const text = readFormatText(format, picker, showTime);
  const units: TimeUnit[] = [];
  if (/H|h|k/.test(text)) {
    units.push('hour');
  }
  if (/m/.test(text)) {
    units.push('minute');
  }
  if (/s/.test(text)) {
    units.push('second');
  }
  if (/A|a/.test(text)) {
    units.push('meridiem');
  }
  return units.length ? units : ['hour', 'minute', 'second'];
}

export function readStep(
  showTime: unknown,
  key: 'hourStep' | 'minuteStep' | 'secondStep',
  fallback: number | undefined,
): number {
  if (typeof fallback === 'number' && fallback > 0) {
    return fallback;
  }
  if (showTime && typeof showTime === 'object' && key in showTime) {
    const value = (showTime as Record<string, unknown>)[key];
    if (typeof value === 'number' && value > 0) {
      return value;
    }
  }
  return 1;
}

function unitOf(picker: PickerMode): 'day' | 'month' | 'quarter' | 'year' {
  if (picker === 'week' || picker === 'date' || picker === 'time') {
    return 'day';
  }
  if (picker === 'quarter') {
    return 'quarter';
  }
  return picker;
}

/** 判断某一天或某一粒度是否不可选。 */
export function isDateDisabled(
  current: Dayjs,
  options: {
    picker: PickerMode;
    disabledDate?: DisabledDate;
    minDate?: Dayjs | null;
    maxDate?: Dayjs | null;
    from?: Dayjs | null;
  },
): boolean {
  const unit = unitOf(options.picker);
  if (options.minDate && current.endOf(unit).isBefore(options.minDate)) {
    return true;
  }
  if (options.maxDate && current.startOf(unit).isAfter(options.maxDate)) {
    return true;
  }
  if (!options.disabledDate) {
    return false;
  }
  return options.disabledDate(current, {
    type: options.picker,
    from: options.from ?? undefined,
  });
}

export function compareRange(start: Dayjs, end: Dayjs): RangeValue {
  return start.isAfter(end) ? [end, start] : [start, end];
}
