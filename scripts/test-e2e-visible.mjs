import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', '3000'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    MONGODB_URI: '',
    TEST_MODE: '1',
    JWT_SECRET: process.env.JWT_SECRET ?? 'secret-de-test-tres-long-0123456789abcdef',
  },
});

let stopping = false;
function stopServer() {
  if (!stopping) {
    stopping = true;
    server.kill('SIGTERM');
  }
}
process.on('SIGINT', stopServer);
process.on('SIGTERM', stopServer);

try {
  const deadline = Date.now() + 120_000;
  let ready = false;
  while (Date.now() < deadline && server.exitCode === null) {
    try {
      const response = await fetch('http://localhost:3000/');
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // Le serveur Next.js n'a pas encore terminé son démarrage.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!ready) throw new Error('Le serveur Next.js ne répond pas sur http://localhost:3000 après 120 secondes.');

  const run = spawn(npm, [
    'exec', '--', 'playwright', 'test', '--headed', '--workers=1',
    '--timeout=90000', '--reporter=list,./tests/e2e/table-reporter.mjs',
  ], { stdio: 'inherit', env: { ...process.env, BASE_URL: 'http://localhost:3000' } });
  const code = await new Promise((resolve, reject) => {
    run.once('error', reject);
    run.once('exit', (exitCode, signal) => resolve(exitCode ?? (signal ? 1 : 0)));
  });
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  stopServer();
  await new Promise((resolve) => {
    if (server.exitCode !== null) return resolve();
    server.once('exit', resolve);
    setTimeout(resolve, 5000).unref();
  });
}
