export const shadcnConfig = [
  {
    // Vendored code keeps its upstream style
    files: ['src/components/ui/**/*.{js,jsx}'],
    ignores: ['**/*.{test,stories}.{js,jsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
      'no-restricted-imports': 'off',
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
