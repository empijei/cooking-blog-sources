import nodeResolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';
import { contentPlugin } from './build/content-plugin.mjs';

const isWatch = Boolean(process.env.ROLLUP_WATCH);

export default {
  input: 'src/main.ts',
  output: {
    file: 'dist/bundle.js',
    format: 'es',
    sourcemap: true,
  },
  plugins: [
    contentPlugin(),
    nodeResolve(),
    typescript(),
    !isWatch && terser(),
  ].filter(Boolean),
};
