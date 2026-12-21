import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['review/tools/*.test.ts'],root:process.cwd()}});
