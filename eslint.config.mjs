import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

const forbidImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

const insideAModule = {
  regex: '^@/modules/[^/]+/',
  message: "Import another module only through '@/modules/<name>'; use relative paths inside your own.",
};
const outOfTheModule = {
  message: "Relative paths must stay inside the module. Use '@/modules/<name>' for another module.",
};

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      'no-unused-vars': 'warn',
      // The only images are small SVG logos, which next/image does not optimize.
      '@next/next/no-img-element': 'off',
    },
  },

  // Module boundaries, so a change inside one module can't break another.
  {
    // Routes connect modules to URLs: they may use a module's public functions and its views.
    files: ['src/app/**'],
    rules: forbidImports(
      {
        regex: '^@/modules/[^/]+/(?!views/)',
        message: "Routes may import only '@/modules/<name>' or '@/modules/<name>/views/<View>'.",
      },
      { regex: '(^|/)\\.\\./(.*/)?modules/', message: "Use '@/modules/...' instead of a relative path." },
    ),
  },
  {
    files: ['src/modules/*/*.js'],
    rules: forbidImports(insideAModule, { ...outOfTheModule, regex: '^\\.\\./' }),
  },
  {
    files: ['src/modules/*/*/**'],
    rules: forbidImports(insideAModule, { ...outOfTheModule, regex: '^\\.\\./\\.\\./' }),
  },
  {
    // Shared code serves every module, so it can't depend on any of them.
    files: ['src/components/**', 'src/lib/**'],
    rules: forbidImports({
      regex: '(^@/|/)modules/',
      message: 'Shared code must not depend on a module.',
    }),
  },

  globalIgnores(['.next/**', 'out/**', 'build/**']),
]);
