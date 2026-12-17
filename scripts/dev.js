const { spawn } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');
const client = path.join(root, 'StarterPack', 'StarterPack', 'client');
const processes = [
  spawn(process.execPath, [path.join(root, 'Echo', 'backend', 'server.js')], {
    cwd: root,
    stdio: 'inherit',
  }),
  spawn(process.execPath, [path.join(client, 'node_modules', 'vite', 'bin', 'vite.js')], {
    cwd: client,
    stdio: 'inherit',
  }),
];

let stopping = false;
const stop = (exitCode) => {
  if (stopping) return;
  stopping = true;
  processes.forEach((child) => {
    if (child.exitCode === null) child.kill();
  });
  process.exitCode = exitCode;
};

processes.forEach((child) => {
  child.on('error', (error) => {
    console.error('Could not start the app:', error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) stop(code || 0);
  });
});

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
