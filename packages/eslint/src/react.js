import tanstackQuery from '@tanstack/eslint-plugin-query'
import reactPlugin from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'

import { basePlugins, baseRules, globalIgnores } from './base.js'

const forbidFile = (files, message) => ({
  files,
  rules: { 'no-restricted-syntax': ['error', { selector: 'Program', message }] }
})

const COMPILER_MESSAGE = 'React Compiler handles memoization.'

const restrictImports = (...paths) => [
  'error',
  {
    paths: [
      {
        name: 'react',
        importNames: ['forwardRef'],
        message: 'Pass ref as a regular prop.'
      },
      ...paths
    ],
    patterns: [
      {
        regex: '/([A-Z]\\w+)/\\1$',
        message: 'Import a component from its folder, not from the file.'
      }
    ]
  }
]

export const reactConfig = [
  {
    ignores: globalIgnores
  },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module'
      }
    },
    plugins: {
      ...basePlugins,
      react: reactPlugin,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      '@tanstack/query': tanstackQuery
    },
    rules: {
      ...baseRules,
      ...reactPlugin.configs.recommended.rules,
      ...reactHooks.configs['recommended-latest'].rules,
      ...tanstackQuery.configs.recommended.rules,

      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true }
      ],
      'react/jsx-no-useless-fragment': 'error',
      'react/no-array-index-key': 'error',
      'func-style': ['error', 'expression'],
      'no-restricted-imports': restrictImports({
        name: 'react',
        importNames: ['memo', 'useCallback', 'useMemo'],
        message: COMPILER_MESSAGE
      }),
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "MemberExpression[object.name='React'][property.name=/^(memo|useCallback|useMemo)$/]",
          message: COMPILER_MESSAGE
        },
        {
          selector:
            "JSXOpeningElement > JSXMemberExpression[property.name='Provider']",
          message: 'Render <Context> directly.'
        }
      ]
    },
    settings: {
      react: {
        version: '19'
      }
    }
  },
  {
    // A context value must stay stable, so contexts may memoize by hand
    files: ['**/contexts/**/*.{js,jsx}'],
    rules: { 'no-restricted-imports': restrictImports() }
  },
  {
    // Skeleton rows are static and have no id
    files: ['**/*Skeleton.jsx'],
    rules: { 'react/no-array-index-key': 'off' }
  },
  forbidFile(['**/index.jsx'], 'Name the file after its component.'),
  forbidFile(
    ['**/!(__tests__)/*.test.{js,jsx}'],
    'Put tests in a __tests__ folder.'
  ),
  forbidFile(
    ['**/components/ui/**/*.{test,stories}.{js,jsx}'],
    'Primitives are tested upstream. Cover the component that uses them.'
  )
]
