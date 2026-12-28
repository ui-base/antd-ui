import { defineConfig } from './tsdown.shared.ts';

export default defineConfig({
  entry: ['src/index.ts'],
  sourcemap: true,
  clean: true,
  format: ['esm'],
  platform: 'browser',
  // 与现有 publishConfig 的 .js / .d.ts 路径对齐
  fixedExtension: false,
  tsconfig: './tsconfig.json',
  target: 'es2024',
  shims: false,
  dts: true,
});
