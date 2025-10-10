import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import globals from 'globals';

export default [
    js.configs.recommended,
    {
        files: ['**/*.ts', '**/*.tsx', '**/*.js'],
        languageOptions: {
        parser: tsParser,
        parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
        },
        globals: {
            ...globals.node,
            ...globals.es2021,
        },
        },
        plugins: {
        '@typescript-eslint': tsPlugin,
        },
        rules: {
        ...tsPlugin.configs.recommended.rules,
        'no-console': 'off',
        'no-unused-vars': 'off',
        '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        },
    },
    {
        files: ['**/*.test.ts', '**/*.test.js', '**/*.spec.ts', '**/*.spec.js'],
        languageOptions: {
        globals: {
            ...globals.jest,
        },
        },
        rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/ban-ts-comment': 'off',
        },
    },
    {
        ignores: ['dist/', 'node_modules/', 'coverage/'],
    },
];