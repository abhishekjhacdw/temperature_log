// Defines the flat ESLint configuration for generated frontend files.
module.exports = [
  {
    ignores: ['coverage/**', 'dist/**', 'node_modules/**', 'src/auth/**'],
  },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        __dirname: 'readonly',
        document: 'readonly',
        module: 'readonly',
        PopStateEvent: 'readonly',
        process: 'readonly',
        require: 'readonly',
        test: 'readonly',
        expect: 'readonly',
        window: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
    },
  },
]

