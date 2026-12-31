import { spawn } from 'node:child_process';
import path from 'node:path';
import { startServer } from './serve.mjs';

const rollupBin = path.resolve('node_modules/.bin/rollup');
const child = spawn(rollupBin, ['-c', '-w'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

const server = startServer();

function shutdown() {
  server.close();
  if (!child.killed) {
    child.kill('SIGTERM');
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

child.on('exit', (code) => {
  server.close();
  process.exit(code ?? 0);
});
