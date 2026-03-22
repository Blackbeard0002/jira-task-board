// jest + ts-jest config for api tests (maxWorkers 1 bc shared db)
module.exports = {
    preset: "ts-jest",
    testEnvironment: "node",
    setupFilesAfterEnv: ["<rootDir>/tests/jest.setup.ts"],
    maxWorkers: 1,
};