import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  build,
  defineConfig as defineTsdownConfig,
  type BuildContext,
  type RolldownChunk,
  type TsdownPlugin,
  type UserConfig,
} from 'tsdown';
import { expandI18nLocales, listLazyLocales } from './i18n-locales.ts';

/**
 * 主构建完成后再单独编译语言包。
 * 不能并进主入口：否则 zh/en 会被抽成 dist/locales 依赖，主包结构也会变。
 */
async function emitI18nLocales(
  ctx: BuildContext & { chunks: RolldownChunk[] },
): Promise<void> {
  const { options } = ctx;
  if (!existsSync(join(options.cwd, 'src/i18n/locales'))) return;

  await build({
    // 禁止再读配置文件，避免 build:done 递归触发
    config: false,
    cwd: options.cwd,
    entry: { 'locales/*': 'src/i18n/locales/*.ts' },
    outDir: options.outDir,
    clean: false,
    dts: false,
    // 语言包只给运行时懒加载，不需要 sourcemap
    sourcemap: false,
    format: options.format,
    platform: options.platform,
    target: options.target,
    tsconfig: options.tsconfig,
    fixedExtension: options.fixedExtension,
    shims: options.shims,
    logLevel: options.logger.level,
  });
}

/** 构建期间标记语言包引用，解析时转成指向 `dist/locales` 的外部依赖。 */
const LOCALE_MARKER = 'antd-ui-locale:';

/**
 * 把 `loadI18nLocale(import.meta.url, file)` 展开成逐个语言的 `import()`。
 * 这些引用标为外部依赖，语言包仍由 {@link emitI18nLocales} 单独编译，主包结构不变。
 */
function createI18nLocalesPlugin(): TsdownPlugin {
  return {
    name: 'antd-ui:i18n-locales',
    transform: {
      filter: { id: /[\\/]src[\\/]i18n[\\/]index\.ts$/ },
      handler(code, id) {
        const dir = join(dirname(id), 'locales');
        if (!existsSync(dir)) return null;
        const expanded = expandI18nLocales(
          code,
          listLazyLocales(dir),
          LOCALE_MARKER,
          'js',
        );
        if (expanded === undefined) {
          this.error(`${id} 中未找到 loadI18nLocale(import.meta.url, file)`);
        }
        return { code: expanded, map: null };
      },
    },
    resolveId: {
      filter: { id: /^antd-ui-locale:/ },
      handler(id) {
        return { id: `./locales/${id.slice(LOCALE_MARKER.length)}`, external: true };
      },
    },
  };
}

function withI18nLocales(input: UserConfig): UserConfig {
  const config: UserConfig = {
    ...input,
    plugins: [input.plugins, createI18nLocalesPlugin()],
  };
  const hooks = config.hooks;

  if (typeof hooks === 'function') {
    return {
      ...config,
      hooks: async (hookable) => {
        await hooks(hookable);
        hookable.hook('build:done', emitI18nLocales);
      },
    };
  }

  const previous = hooks?.['build:done'];
  return {
    ...config,
    hooks: {
      ...hooks,
      'build:done': async (ctx) => {
        await previous?.(ctx);
        await emitI18nLocales(ctx);
      },
    },
  };
}

/** 与 tsdown `defineConfig` 相同，并自动挂上语言包编译钩子。 */
export function defineConfig(config: UserConfig) {
  return defineTsdownConfig(withI18nLocales(config));
}
