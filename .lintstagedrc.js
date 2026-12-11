module.exports = {
  'src/**/*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  'e2e/**/*.ts': ['eslint --fix', 'prettier --write'],
  '*.{js,mjs}': ['eslint --fix', 'prettier --write'],
  '*.config.ts': ['eslint --fix', 'prettier --write'],
  'src/**/*.css': 'prettier --write',
}
