// Configures Jest coverage for the generated app, excluding the copied Auth Kit.
module.exports = {
  collectCoverageFrom: ['tests/**/*.js'],
  coveragePathIgnorePatterns: ['/node_modules/', '/src/auth/'],
  forceCoverageMatch: ['**/tests/**/*.js'],
  testEnvironment: 'node',
}

