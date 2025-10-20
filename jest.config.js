const config = {
    preset: "ts-jest",
    testEnvironment: "node",
    roots: ["./src/tests"],
    transform: {
        "^.+\\.ts?$": "ts-jest",
    },
    testRegex: "(/__tests__/.*|(\\.|/)(test|spec))\\.ts?$",
    moduleFileExtensions: ["ts", "js", "json", "node"],

    moduleNameMapper: {
        '^src/(.*)$': '<rootDir>/src/$1'
    },
    moduleDirectories: ['node_modules','src']
}

export default config;
