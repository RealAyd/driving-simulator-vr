import {defineConfig} from 'vitest/config';
import base from '../../vitest.config';

export default defineConfig({...base,root:process.cwd(),test:{...base.test,setupFiles:['tools/measure/stands.ts']}});
