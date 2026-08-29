module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  settings: {
    react: { version: 'detect' },
  },
  plugins: ['react-refresh'],
  rules: {
    // Allow Fast Refresh — only warn, don't block
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    // These are common in React projects — downgrade to warn or off
    'react/prop-types': 'off',           // No PropTypes needed in modern React
    'no-unused-vars': ['warn', { vars: 'all', args: 'after-used', ignoreRestSiblings: true, varsIgnorePattern: '^_', argsIgnorePattern: '^_' }],
    'no-console': 'off',                 // Allow console.log/error in dev
    'react/display-name': 'off',        // Not needed with modern JSX transform
  },
};
