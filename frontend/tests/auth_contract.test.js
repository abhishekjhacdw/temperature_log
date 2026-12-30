// Verifies TASK-AUTH-000 frontend Auth Kit integration points.
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8')
}

test('AC-AUTH-003 loads sign-in mode from config and keeps callback outside RequireAuth', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000
   * AC-AUTH-003 verifies config loading and callback routing.
   */
  const provider = read('src/auth/AuthProvider.tsx')
  const entry = read('src/main.jsx')

  expect(provider).toContain("fetch('/api/auth/config'")
  expect(entry.indexOf("path === '/auth/callback'")).toBeGreaterThan(-1)
  expect(entry.indexOf('<AuthCallback navigate={navigate} />')).toBeLessThan(entry.indexOf('<RequireAuth>'))
})

test('AC-AUTH-004 protects non-callback screens and exposes sign out through useAuth', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000
   * AC-AUTH-004 verifies RequireAuth coverage and sign-out wiring.
   */
  const entry = read('src/main.jsx')

  expect(entry).toContain("import { RequireAuth } from './auth/RequireAuth'")
  expect(entry).toContain("const { signOut, user } = useAuth()")
  expect(entry).toContain('void signOut()')
  expect(entry).toContain('Sign out')
})

test('AC-AUTH-003 keeps the Vite API proxy on the required default backend URL', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-AUTH-000
   * AC-AUTH-003 verifies same-origin API proxy configuration.
   */
  const config = read('vite.config.js')

  expect(config).toContain('process.env.VITE_API_URL')
  expect(config).toContain('http://127.0.0.1:8000')
  expect(config).toContain("'/api'")
})
