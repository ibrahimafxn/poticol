// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      // Les identifiants préfixés `_` marquent une non-utilisation intentionnelle
      // (params de signature imposée, captures ignorées).
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      // Règles typées « any-flavored » : bruit récurrent du typage Mongoose /
      // Express (lean(), req.user, JSON). Dégradées en warn (visibles, non
      // bloquantes) pour un nettoyage incrémental — cohérent avec le choix
      // historique sur no-unsafe-argument. La sécurité de typage reste portée
      // par `tsc --noEmit` (bloquant en CI).
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-enum-comparison': 'warn',
      '@typescript-eslint/no-base-to-string': 'warn',
      '@typescript-eslint/restrict-template-expressions': 'warn',
      '@typescript-eslint/no-unnecessary-type-assertion': 'warn',
      '@typescript-eslint/require-await': 'warn',
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
    },
  },
  // Specs & E2E : pas de lint typé (mocks `any` légitimes ; ces fichiers ne
  // sont pas dans le tsconfig du projet → évite les erreurs « not found by the
  // project service »). Les règles non typées (unused-vars, etc.) restent actives.
  {
    files: ['**/*.spec.ts', 'test/**/*.ts'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    // Pragmatique côté tests : require() de mock et type Function pour la
    // réflexion de métadonnées (decorators) sont légitimes en spec.
    files: ['**/*.spec.ts', 'test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
    },
  },
);
