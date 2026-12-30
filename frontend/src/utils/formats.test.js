// Verifies prototype formatting helpers and shared UI component contracts.
/* global jest */
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const React = require('react')
const ReactDOMServer = require('react-dom/server')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8')
}

function normalizePath(relativePath) {
  const withExtension = path.extname(relativePath) ? relativePath : `${relativePath}.jsx`
  return path.normalize(withExtension).replace(/\\/g, '/')
}

function transform(source, filename) {
  return ts.transpileModule(source, {
    compilerOptions: {
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
    fileName: filename,
  }).outputText
}

function createLoader(mocks = {}) {
  const cache = new Map()

  function load(relativePath, fromDirectory = '.') {
    const normalized = normalizePath(path.join(fromDirectory, relativePath))

    if (mocks[normalized]) {
      return mocks[normalized]
    }

    if (cache.has(normalized)) {
      return cache.get(normalized).exports
    }

    const module = { exports: {} }
    cache.set(normalized, module)

    const dirname = path.dirname(normalized)
    const code = transform(read(normalized), normalized)
    const context = {
      Date,
      Intl,
      PopStateEvent: class PopStateEvent {},
      React,
      exports: module.exports,
      module,
      require(request) {
        if (request === 'react') {
          return React
        }

        if (request.startsWith('.')) {
          return load(request, dirname)
        }

        return require(request)
      },
      window: {
        addEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
        history: { replaceState: jest.fn() },
        location: { pathname: '/' },
        removeEventListener: jest.fn(),
      },
    }

    vm.runInNewContext(code, context, { filename: normalized })
    return module.exports
  }

  return { load }
}

function render(element) {
  return ReactDOMServer.renderToStaticMarkup(element)
}

function textOnly(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function getByRole(html, role, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const tagPattern = role === 'button' ? '<button\\b[^>]*>[\\s\\S]*?<\\/button>' : `<[^>]+\\brole=["']${role}["'][^>]*>`
  const matches = html.match(new RegExp(tagPattern, 'g')) || []
  const found = matches.find((match) => {
    const ariaLabel = match.match(/\baria-label=["']([^"']+)["']/)?.[1]
    const labelledBy = match.match(/\baria-labelledby=["']([^"']+)["']/)?.[1]
    const labelledByText = labelledBy
      ? textOnly(html.match(new RegExp(`<[^>]+\\bid=["']${labelledBy}["'][^>]*>[\\s\\S]*?<\\/[^>]+>`))?.[0] || '')
      : ''
    const accessibleName = ariaLabel || labelledByText || textOnly(match)
    return new RegExp(`^${escapedName}$`).test(accessibleName)
  })

  if (!found) {
    throw new Error(`Unable to find role "${role}" named "${name}" in ${html}`)
  }

  return found
}

function loadFormats() {
  return createLoader().load('utils/formats.js')
}

test('AC-005 formats date 2026-01-04 as Jan 4, 2026', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-005 verifies the first exact date digest example.
   */
  expect(loadFormats().formatDate('2026-01-04')).toBe('Jan 4, 2026')
})

test('AC-005 formats date 2027-01-04 as Jan 4, 2027', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-005 verifies the second exact date digest example.
   */
  expect(loadFormats().formatDate('2027-01-04')).toBe('Jan 4, 2027')
})

test('AC-005 formats dateTime fixture as Jan 4, 2027, 9:30 AM UTC', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-005 verifies the exact UTC date-time digest example.
   */
  expect(loadFormats().formatDateTime(1799055000000)).toBe('Jan 4, 2027, 9:30 AM UTC')
})

test('AC-005 formats period [2027, 1] as Q1 2027', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-005 verifies the exact period digest example.
   */
  expect(loadFormats().formatPeriod([2027, 1])).toBe('Q1 2027')
})

test('AC-003 signed-in user role sees app shell without a local login form', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-003 verifies the temperature-converter app shell renders for a signed-in user role without a local login form.
   */
  const { load } = createLoader({
    'auth/callback.jsx': { AuthCallback: () => React.createElement('div', { role: 'status' }, 'Callback') },
    'auth/RequireAuth.jsx': { RequireAuth: ({ children }) => React.createElement(React.Fragment, null, children) },
    'auth/RequireRole.jsx': {
      RequireRole: ({ children, roles }) => {
        expect(roles).toEqual(['user'])
        return React.createElement(React.Fragment, null, children)
      },
    },
    'auth/useAuth.jsx': {
      useAuth: () => ({
        signOut: jest.fn(),
        user: { email: 'avery.operator@example.invalid', name: 'Avery Operator', roles: ['user'] },
      }),
    },
  })
  const { App } = load('App.jsx')
  const html = render(React.createElement(App))

  expect(html).toContain('Facilities Temperature Converter')
  expect(html).toContain('Convert a temperature reading')
  expect(getByRole(html, 'button', 'Sign out Avery Operator')).toContain('Sign out')
  expect(html).not.toMatch(/<form[^>]+(?:login|sign-in)|password/i)
})

test('AC-004 shared components render prototype classes and dialog footer order', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-002
   * AC-004 verifies shared component class contracts and Cancel-before-primary dialog actions.
   */
  const { load } = createLoader()
  const { Button } = load('components/ui/Button.jsx')
  const { Dialog } = load('components/ui/Dialog.jsx')
  const { Panel } = load('components/ui/Panel.jsx')
  const { Table } = load('components/ui/Table.jsx')
  const { Tag } = load('components/ui/Tag.jsx')

  expect(render(React.createElement(Button, { variant: 'primary' }, 'Save'))).toContain('btn-primary')
  expect(render(React.createElement(Button, { variant: 'secondary' }, 'Back'))).toContain('btn-secondary')
  expect(render(React.createElement(Button, { variant: 'ghost' }, 'Dismiss'))).toContain('btn-ghost')
  expect(render(React.createElement(Button, { 'aria-label': 'Open settings', variant: 'icon' }, '×'))).toContain(
    'btn-icon',
  )
  expect(render(React.createElement(Tag, { tone: 'neutral' }, 'Internal'))).toContain('tag')
  expect(render(React.createElement(Panel, { surface: true }, 'Content'))).toContain('panel-surface')
  expect(render(React.createElement(Table, { columns: ['Staff name'] }))).toContain('class="table-wrap"')

  const dialogHtml = render(
    React.createElement(
      Dialog,
      {
        onCancel: jest.fn(),
        onPrimary: jest.fn(),
        primaryLabel: 'Convert temperature',
        title: 'Temperature conversion',
      },
      React.createElement('p', null, 'Confirm conversion'),
    ),
  )

  expect(getByRole(dialogHtml, 'dialog', 'Temperature conversion')).toBeTruthy()
  expect(getByRole(dialogHtml, 'button', 'Cancel')).toContain('btn-secondary')
  expect(getByRole(dialogHtml, 'button', 'Convert temperature')).toContain('btn-primary')
  expect(dialogHtml.indexOf('Cancel')).toBeLessThan(dialogHtml.indexOf('Convert temperature'))
})
