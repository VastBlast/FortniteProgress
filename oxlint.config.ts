import { defineConfig } from 'oxlint';

export default defineConfig({
  categories: { correctness: 'error', suspicious: 'warn', perf: 'warn' },
  options: { typeAware: true },
  rules: { 'no-await-in-loop': 'off' },
});
