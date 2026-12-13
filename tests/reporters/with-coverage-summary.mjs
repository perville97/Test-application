import { spawn } from 'node:child_process';

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage : node tests/reporters/with-coverage-summary.mjs <commande> [arguments...]');
  process.exit(2);
}

function run(program, programArgs) {
  return new Promise((resolve) => {
    const child = spawn(program, programArgs, { stdio: 'inherit', env: process.env });
    child.once('error', (error) => {
      console.error(`Impossible de lancer ${program}: ${error.message}`);
      resolve(1);
    });
    child.once('exit', (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

const testCode = await run(command, args);
console.log('\nTABLEAU DE COUVERTURE GLOBAL — suite de référence unit/API filtrée');
console.log('Cette mesure est commune au projet; elle ne représente pas la couverture isolée de la suite exécutée juste avant.\n');

const coverageCode = await run('vitest', [
  'run',
  '--config', 'vitest.coverage.config.ts',
  '--coverage',
  '--reporter=dot',
  '--coverage.reporter=text',
]);

process.exitCode = testCode || coverageCode;
