import { I18N_LANGUAGES } from '@antd-ui/config-provider';
import { describe, expect, test } from 'vitest';
import {
  clampStoredAmount,
  isStoredOutOfRange,
  resolveConvertOptions,
  resolvePrecision,
  resolveRate,
  resolveScale,
  resolveValuePrecision,
  toDisplayAmount,
  toStoredAmount,
} from '../src/convert';
import { resolveCurrencyMeta } from '../src/currency';
import {
  adaptTypedDecimal,
  canAcceptDisplayInput,
  formatDisplayAmount,
  formatDraftAmount,
  parseDisplayAmount,
  toPlainNumberText,
} from '../src/format';

describe('convert', () => {
  test('未传参数使用默认值', () => {
    expect(resolveScale(undefined)).toBe(100);
    expect(resolveRate(undefined)).toBe(1);
    expect(resolvePrecision(undefined)).toBe(2);
    expect(resolveValuePrecision(undefined, 100, 2)).toBe(0);
    expect(resolveValuePrecision(undefined, 1, 2)).toBe(2);
    expect(resolveConvertOptions()).toEqual({
      scale: 100,
      rate: 1,
      precision: 2,
      valuePrecision: 0,
    });
  });

  test('非法 scale、rate 和倒置区间直接报错', () => {
    expect(() => resolveScale(0)).toThrow(RangeError);
    expect(() => resolveRate(-2)).toThrow(RangeError);
    expect(() => toDisplayAmount(1, { rate: Number.NaN })).toThrow(RangeError);
    expect(() => toStoredAmount(1, { scale: Infinity })).toThrow(RangeError);
    expect(() => clampStoredAmount(5, 20, 10)).toThrow(RangeError);
    expect(() => isStoredOutOfRange(5, 20, 10)).toThrow(RangeError);
  });

  test('默认按 100 缩放，也可按除数和倍率互转', () => {
    expect(toDisplayAmount(1234)).toBe(12.34);
    expect(toStoredAmount(12.34)).toBe(1234);
    expect(toStoredAmount(12.345)).toBe(1235);
    expect(toDisplayAmount(1000, { rate: 7.2 })).toBe(72);
    expect(toDisplayAmount(1234, { scale: 100 })).toBe(12.34);
    expect(toStoredAmount(12.34, { scale: 100 })).toBe(1234);
    expect(toDisplayAmount(1000, { scale: 100, rate: 7.2 })).toBe(72);
    expect(toStoredAmount(72, { scale: 100, rate: 7.2 })).toBe(1000);
    expect(toDisplayAmount(10, { scale: 100, rate: 3 })).toBe(0.3);
    expect(toStoredAmount(0.1, { scale: 100, rate: 3 })).toBe(3);
  });

  test('scale 为 1 时存储值与展示主单位一致', () => {
    expect(toDisplayAmount(12.3, { scale: 1 })).toBe(12.3);
    expect(toStoredAmount(12.345, { scale: 1, precision: 2 })).toBe(12.35);
  });

  test('夹紧与超限判断', () => {
    expect(clampStoredAmount(5, 10, 20)).toBe(10);
    expect(clampStoredAmount(25, 10, 20)).toBe(20);
    expect(clampStoredAmount(15, 10, 20)).toBe(15);
    expect(isStoredOutOfRange(null, 1, 10)).toBe(false);
    expect(isStoredOutOfRange(0, 1, 10)).toBe(true);
    expect(isStoredOutOfRange(11, 1, 10)).toBe(true);
    expect(isStoredOutOfRange(5, 1, 10)).toBe(false);
  });
});

describe('currency / format', () => {
  test('解析日元小数位', () => {
    expect(resolveCurrencyMeta('JPY', 'ja-JP').precision).toBe(0);
    expect(resolveCurrencyMeta('USD', 'en-US').precision).toBe(2);
    expect(resolveCurrencyMeta('not-a-currency', 'en-US').symbol).toBe('NOT-A-CURRENCY');
  });

  test('按语言格式化并解析千分位', () => {
    expect(formatDisplayAmount(1234.5, 'en-US', 2, true)).toBe('1,234.50');
    expect(parseDisplayAmount('1,234.50', 'en-US')).toBe(1234.5);
    expect(parseDisplayAmount('1.234,50', 'de-DE')).toBe(1234.5);
    expect(parseDisplayAmount('', 'en-US')).toBeNull();
    expect(parseDisplayAmount('0.', 'en-US')).toBe(0);
    expect(parseDisplayAmount('1e2', 'en-US')).toBe(100);
    expect(parseDisplayAmount('1e', 'en-US')).toBeNull();
    expect(parseDisplayAmount('1e2', 'en-US', false)).toBeNull();
    expect(parseDisplayAmount('1.2.3', 'en-US')).toBeNull();
    expect(canAcceptDisplayInput('', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('0.', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('-', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('1e', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('1e-', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('1e2', 'en-US')).toBe(true);
    expect(canAcceptDisplayInput('1e2', 'en-US', false)).toBe(false);
    expect(canAcceptDisplayInput('1.2.3', 'en-US')).toBe(false);
    expect(canAcceptDisplayInput('12a', 'en-US')).toBe(false);
  });

  test('所有支持的语言都能回读格式化结果和草稿', () => {
    for (const language of I18N_LANGUAGES) {
      for (const value of [0, 0.01, 1234, 1234.56, -1234.5, 1234567.89, 1e-7]) {
        const precision = value === 1e-7 ? 7 : 2;
        for (const text of [
          formatDisplayAmount(value, language, precision, true),
          formatDisplayAmount(value, language, precision, false),
          formatDraftAmount(value, language),
        ]) {
          expect(canAcceptDisplayInput(text, language), `${language} ${text}`).toBe(true);
          expect(parseDisplayAmount(text, language), `${language} ${text}`).toBe(value);
        }
      }
    }
  });

  test('以点作千分位的语言不会吞掉小数点', () => {
    expect(parseDisplayAmount('1234.56', 'de-DE')).toBe(1234.56);
    expect(parseDisplayAmount('0.01', 'de-DE')).toBe(0.01);
    expect(parseDisplayAmount('0,01', 'vi-VN')).toBe(0.01);
    expect(parseDisplayAmount(formatDisplayAmount(1234, 'de-DE', 0, true), 'de-DE')).toBe(
      1234,
    );
    expect(parseDisplayAmount('1,5', 'en-US')).toBeNull();
    expect(parseDisplayAmount('12,34,567.89', 'hi-IN')).toBe(1234567.89);
    expect(parseDisplayAmount('1 234,5', 'fr-FR')).toBe(1234.5);
    expect(parseDisplayAmount('1,5e2', 'de-DE')).toBe(150);
    expect(formatDraftAmount(1234.56, 'de-DE')).toBe('1234,56');
    expect(adaptTypedDecimal('1', '1.', 'de-DE')).toBe('1,');
    expect(adaptTypedDecimal('', '1.234', 'de-DE')).toBe('1.234');
    expect(adaptTypedDecimal('1', '1.', 'en-US')).toBe('1.');
  });

  test('识别本地数字', () => {
    expect(parseDisplayAmount('١٢٣٤٫٥٦', 'ar-EG')).toBe(1234.56);
    expect(parseDisplayAmount('۱۲۳۴٫۵۶', 'fa-IR')).toBe(1234.56);
    expect(parseDisplayAmount('১,২৩৪.৫৬', 'bn-BD')).toBe(1234.56);
    expect(parseDisplayAmount('1234.5', 'ar-EG')).toBe(1234.5);
    expect(toPlainNumberText(1e-7)).toBe('0.0000001');
  });
});
