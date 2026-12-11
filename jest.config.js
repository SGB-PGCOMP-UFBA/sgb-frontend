module.exports = {
  roots: ['<rootDir>'],

  // Os specs do Playwright rodam com `npm run test:e2e`, não com o Jest.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/e2e/'],

  testEnvironment: 'jsdom',

  setupFilesAfterEnv: [
    '<rootDir>/src/tests/setup.ts',
    '<rootDir>/src/tests/future-date.setup.ts',
  ],

  // Casa pasta `__tests__` e arquivos com `test`/`spec` no nome.
  testRegex: '(/__tests__/.*|(\\.|/)(test|spec))\\.[jt]sx?$',

  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],

  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/src/tests/file.mock.ts',
  },

  moduleDirectories: ['node_modules', 'src'],

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
}
