import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  sourcemap: false,
  clean: true,
  unbundle: true,
  dts: true,
  attw: true,
  exports: true,
});
