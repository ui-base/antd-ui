import { resolveI18nLanguage, translateWithFallback } from '@antd-ui/config-provider';
import { i18n } from './i18n/index';
import type { NoticeTexts, ResolvedNoticeTexts } from './types';

const fallbackLocale = 'zh-CN';

/** 将语言码规范到闭集中的 BCP 47 写法。无法识别时回退 `fallbackLanguage`。 */
export function resolveLocaleCode(
  input?: string,
  fallbackLanguage: string = fallbackLocale,
): string {
  return (
    resolveI18nLanguage(input ?? '') ??
    resolveI18nLanguage(fallbackLanguage) ??
    fallbackLocale
  );
}

function mergeNoticeTexts(
  builtin: ResolvedNoticeTexts,
  texts?: NoticeTexts,
): ResolvedNoticeTexts {
  return {
    ok: texts?.ok ?? builtin.ok,
    cancel: texts?.cancel ?? builtin.cancel,
    iSee: texts?.iSee ?? builtin.iSee,
  };
}

function readNoticeText(
  key: 'ok' | 'cancel' | 'iSee',
  locale: string | undefined,
  fallbackLanguage: string,
): string {
  return translateWithFallback(i18n, key, undefined, locale, fallbackLanguage);
}

/** 解析最终按钮文案：自定义文字优先，其余走内置 i18n。 */
export function resolveNoticeTexts(params: {
  locale?: string;
  fallbackLanguage?: string;
  texts?: NoticeTexts;
}): ResolvedNoticeTexts {
  const fallbackLanguage = params.fallbackLanguage ?? fallbackLocale;
  const locale = params.locale
    ? resolveLocaleCode(params.locale, fallbackLanguage)
    : undefined;
  return mergeNoticeTexts(
    {
      ok: readNoticeText('ok', locale, fallbackLanguage),
      cancel: readNoticeText('cancel', locale, fallbackLanguage),
      iSee: readNoticeText('iSee', locale, fallbackLanguage),
    },
    params.texts,
  );
}
