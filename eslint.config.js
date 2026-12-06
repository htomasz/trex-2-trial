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
    files: ['tools/**/*.mjs', 'test/**/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.node }
  }
]
