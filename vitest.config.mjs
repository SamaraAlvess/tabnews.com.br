import defineConfig from '@tabnews/config/vitest';
import { config } from 'dotenv';
import { defaultExclude } from 'vitest/config';

config();

export default defineConfig({
  test: {
    server: { deps: { inline: ['@tabnews/ui'] } },
    isolate: false,
    setupFiles: ['tests/setup.js'],

    // 🌍 Cobertura global (agora com os includes corretos)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'text-summary'], // Adicionei text-summary para o console
      reportsDirectory: './coverage',

      // ✅ Inclui todas as pastas de código-fonte relevantes
      include: [
        'infra/**/*.js',
        'models/**/*.js',
        'pages/**/*.js',
        'lib/**/*.js',
        'services/**/*.js',
        'queries/**/*.js',
        'repositories/**/*.js',
        'orchestrator.js',
        'request-builder.js',
      ],

      // ❌ Exclui testes, configs e pastas de build
      exclude: [
        ...defaultExclude, // defaultExclude já inclui node_modules, dist, etc.
        'tests/**',
        'coverage/**',
        '.next/**',
        'vitest.config.mjs',
        'next.config.js',
        'commitlint.config.js',
        'lint-staged.config.js',
        'prettier.config.js',
        'migrations.log',
      ],
    },

    workspace: [
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['**/integration/**/*.{test,spec}.{js,ts}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          exclude: ['**/integration/**', '**/interface/**', ...defaultExclude],

          // O bloco 'coverage' que estava aqui foi removido
          // pois agora é herdado da configuração global.
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          environment: 'jsdom',
          include: ['**/interface/**/*.{test,spec}.{js,ts}'],
        },
      },
    ],
  },
});
