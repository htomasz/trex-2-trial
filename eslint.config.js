import js from '@eslint/js'
import globals from 'globals'

const zeppGlobals = {
  hmUI: 'readonly',
  hmSensor: 'readonly',
  hmApp: 'readonly',
  hmFS: 'readonly',
  hmSetting: 'readonly',
  timer: 'readonly',
  WatchFace: 'readonly',
  App: 'readonly',
  LAYOUT: 'readonly',
  VARIANT: 'readonly',
  console: 'readonly'
}

export default [
  { ignores: ['faces/**', 'node_modules/**', 'dist/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2020, sourceType: 'script', globals: zeppGlobals }
  },
  {
    // the Trail Pozycja mini app: API 2.1 modules (@zos/*)
    files: ['apps/**/*.js'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      globals: { App: 'readonly', Page: 'readonly', getApp: 'readonly', console: 'readonly', setInterval: 'readonly', clearInterval: 'readonly' }
    }
  },
  {
    files: ['tools/**/*.mjs', 'test/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.node }
  }
]
