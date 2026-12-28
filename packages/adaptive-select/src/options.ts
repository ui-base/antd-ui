import type { DefaultOptionType } from 'antd/es/select';
import type { ReactNode } from 'react';
import type { SelectOption } from './types.ts';

function readText(value: ReactNode, fallback: string): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  return fallback;
}

/** 把 Select options 摊平成列表可用的选项。 */
export function flattenOptions(
  options: DefaultOptionType[] | undefined,
  fieldNames?: { label?: string; value?: string; options?: string },
): SelectOption[] {
  if (!options?.length) {
    return [];
  }

  const labelKey = fieldNames?.label ?? 'label';
  const valueKey = fieldNames?.value ?? 'value';
  const optionsKey = fieldNames?.options ?? 'options';
  const result: SelectOption[] = [];

  for (const option of options) {
    const nested = option[optionsKey] as DefaultOptionType[] | undefined;
    if (nested?.length) {
      result.push(...flattenOptions(nested, fieldNames));
      continue;
    }

    const value = option[valueKey] as string | number | undefined;
    if (value === undefined) {
      continue;
    }

    const label = (option[labelKey] as ReactNode) ?? String(value);
    result.push({
      value,
      label,
      disabled: Boolean(option.disabled),
      searchText: readText(label, String(value)).toLowerCase(),
    });
  }

  return result;
}

/** 按关键字过滤选项。 */
export function filterOptions(options: SelectOption[], keyword: string): SelectOption[] {
  const query = keyword.trim().toLowerCase();
  if (!query) {
    return options;
  }
  return options.filter((option) => option.searchText.includes(query));
}
