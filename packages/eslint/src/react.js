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
      'no-restricted-imports': [
        'error',
        {
          name: 'react',
          importNames: ['forwardRef'],
          message: 'Pass ref as a regular prop.'
        }
      ],
      'no-restricted-syntax': [
        'error',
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
