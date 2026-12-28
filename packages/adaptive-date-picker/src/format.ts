import type { Dayjs } from 'dayjs';

type FormatType =
  string | ((value: Dayjs) => string) | Array<string | ((value: Dayjs) => string)>;

function defaultFormat(picker: string | undefined, showTime: unknown): string {
  if (picker === 'week') {
    return 'YYYY-wo';
  }
  if (picker === 'month') {
    return 'YYYY-MM';
  }
  if (picker === 'quarter') {
    return 'YYYY-[Q]Q';
  }
  if (picker === 'year') {
    return 'YYYY';
  }
  if (picker === 'time') {
    return 'HH:mm:ss';
  }
  if (showTime) {
    return 'YYYY-MM-DD HH:mm:ss';
  }
  return 'YYYY-MM-DD';
}

function formatOne(
  value: Dayjs | null | undefined,
  format: FormatType | undefined,
  fallback: string,
): string {
  if (!value) {
    return '';
  }
  const current = Array.isArray(format) ? format[0] : format;
  if (typeof current === 'function') {
    return current(value);
  }
  return value.format(current ?? fallback);
}

/** 把当前值格式化成 DatePicker `onChange` 的 dateString。 */
export function formatPickerValue(
  value: unknown,
  format: FormatType | undefined,
  picker: string | undefined,
  showTime: unknown,
): string | string[] {
  const fallback = defaultFormat(picker, showTime);
  if (Array.isArray(value)) {
    return value.map((item) => formatOne(item as Dayjs | null, format, fallback));
  }
  return formatOne(value as Dayjs | null, format, fallback);
}
