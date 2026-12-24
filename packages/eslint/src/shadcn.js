export const shadcnConfig = [
  {
    // Vendored code keeps its upstream style
    files: ['src/components/ui/**/*.{js,jsx}'],
    ignores: ['**/*.{test,stories}.{js,jsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
      'func-style': 'off',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@ui/components/ui(/|$)',
              message: 'Primitives import each other by relative path.'
            }
          ]
        }
      ],
      'no-restricted-syntax': 'off'
    }
  },
  {
    files: ['src/components/ui/index.js'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportSpecifier[exported.name=/Variants$/]',
          message: 'Import variants from the primitive file.'
        }
      ]
    }
  }
]
