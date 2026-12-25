import {defineConfig} from 'vitest/config';

export default defineConfig({
  // Models are assets (the asset-register test reads them as data URLs).
  assetsInclude:['**/*.glb','**/*.pack'],
  // (Many tests load a whole mapped place: a second or two here, over the usual 5 s limit on GitHub's machines.)
  test:{include:['tests/unit/**/*.test.ts','server/test/**/*.test.ts'],environment:'node',testTimeout:30_000}
});
