import { isI18nLocaleFile } from './languages';

/** 语言包文件名：小写、数字、连字符，禁止路径片段 */
const LOCALE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 源码模块读 `.ts`，发布产物读 `.js`。 */
const SOURCE_MODULE = /\.(?:[cm]?ts|tsx)$/i;

function localeModuleExtension(from: URL): 'ts' | 'js' {
  return SOURCE_MODULE.test(from.pathname) ? 'ts' : 'js';
}

/**
 * 按调用方 `import.meta.url` 加载已知语言包。
 * 文件名必须落在闭集内；源码读同级 `locales/${file}.ts`，发布产物读 `locales/${file}.js`。
 */
export async function loadI18nLocale<T>(
  from: string | URL,
  file: string,
): Promise<{ default: T }> {
  if (!LOCALE_FILE.test(file)) {
    throw new TypeError(`非法的语言包文件名：${file}`);
  }
  if (!isI18nLocaleFile(file)) {
    throw new TypeError(`未知的语言包：${file}`);
  }

  const fromUrl = from instanceof URL ? from : new URL(from);
  const url = new URL(`./locales/${file}.${localeModuleExtension(fromUrl)}`, fromUrl);
  return (await import(/* @vite-ignore */ url.href)) as { default: T };
}
