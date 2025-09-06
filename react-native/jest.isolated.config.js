module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: [
    '**/test/spec/mathematical-core-test.js',
    '**/test/spec/react-grid-layout-compatibility.js',
    '**/test/spec/utils-compact-test.js',
    '**/test/spec/utils-movement-test.js',
    '**/test/spec/responsive-utils-test.js',
    '**/test/spec/utils-test-complete-port.js',
    '**/test/fix-lifecycle-test-native.js'
  ],
  transform: {
    '^.+\\.(ts|js)$': 'ts-jest'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/react-grid-layout/',
    '/react-native-reanimated-dnd/',
    '/test/examples/',
    '/test/util/'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
};