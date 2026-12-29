import { resolveI18nLanguage } from '@antd-ui/config-provider';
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

/** 解析最终按钮文案：自定义文字优先，其余走内置 i18n。异步语言未加载完时回退母本。 */
export function resolveNoticeTexts(params: {
  locale?: string;
  texts?: NoticeTexts;
}): ResolvedNoticeTexts {
  const locale = params.locale ? resolveLocaleCode(params.locale) : undefined;
  return mergeNoticeTexts(
    {
      ok: i18n.t('ok', {}, locale),
      cancel: i18n.t('cancel', {}, locale),
      iSee: i18n.t('iSee', {}, locale),
    },
    params.texts,
  );
}

/** 确保对应语言包已加载后再解析按钮文案。 */
export async function loadNoticeTexts(params: {
  locale?: string;
  texts?: NoticeTexts;
}): Promise<ResolvedNoticeTexts> {
  await i18n.changeLanguage(resolveLocaleCode(params.locale ?? fallbackLocale));
  return resolveNoticeTexts(params);
}
