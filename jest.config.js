module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  setupFilesAfterTimeout: ["<rootDir>/tests/setup.js"],
  timeout: 30000,
}