import globals from 'globals'

export const playwrightConfig = [
  {
    files: ['e2e/**/*.{js,jsx}', '**/playwright.config.js'],
    languageOptions: {
      globals: {
        ...globals.node
      }
    },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[property.name='waitForTimeout']",
          message: 'Use a web-first assertion, Playwright waits for it.'
        },
        {
          selector:
            "CallExpression[callee.property.name='locator'] > Literal[value=/^\\./]",
          message: 'Select by role or label, not by CSS class.'
        }
      ]
    }
  }
]
