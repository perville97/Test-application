// Le job CI fournit ESLint et typescript-eslint via npm exec sans modifier les
// dépendances applicatives ni le comportement des suites Vitest évaluées.
import { createRequire } from 'node:module';
import { existsSync, realpathSync } from 'node:fs';
import { delimiter, join } from 'node:path';

const bin = process.env.PATH.split(delimiter).find(dir => existsSync(join(dir, 'eslint')));
if (!bin) throw new Error('ESLint doit être présent dans PATH (npm exec --package).');
const require = createRequire(realpathSync(join(bin, 'eslint')));
const tseslint = require('typescript-eslint');

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ['tests/securite/**/*.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
);
