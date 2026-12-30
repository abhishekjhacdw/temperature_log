// Verifies TASK-004 foundation UI behavior and entry-point style ownership.
/* global jest */
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const React = require('react')
const ReactDOMServer = require('react-dom/server')
const ts = require('typescript')

const root = path.resolve(__dirname, '../../..')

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

function createLoader() {
  const cache = new Map()

  function load(relativePath, fromDirectory = '.') {
    const normalized = normalizePath(path.join(fromDirectory, relativePath))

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

test('AC-010 Dialog renders header close control and footer actions in order', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-004
   * AC-010 verifies Dialog header, × close, and Cancel-before-primary footer structure.
   */
  const { Dialog } = createLoader().load('components/ui/Dialog.jsx')
  const html = render(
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

  expect(getByRole(html, 'dialog', 'Temperature conversion')).toContain('aria-modal="true"')
  expect(getByRole(html, 'button', 'Close')).toContain('×')
  expect(html.indexOf('Temperature conversion')).toBeLessThan(html.indexOf('aria-label="Close"'))
  expect(html.indexOf('Cancel')).toBeLessThan(html.indexOf('Convert temperature'))
})

test('AC-010 style imports are owned once by the React entry point', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-004
   * AC-010 verifies copied style imports occur once through the app entry.
   */
  const entry = read('main.jsx')
  const uiDirectory = path.join(root, 'components/ui')
  const uiSources = fs
    .readdirSync(uiDirectory)
    .filter((filename) => filename.endsWith('.jsx'))
    .map((filename) => read(`components/ui/${filename}`))
    .join('\n')

  expect(entry.match(/\.\/styles\/tokens\.css/g)).toHaveLength(1)
  expect(entry.match(/\.\/styles\/components\.css/g)).toHaveLength(1)
  expect(uiSources).not.toMatch(/styles\/(?:tokens|components)\.css/)
})

test('AC-010 format examples remain stable for foundation screens', () => {
  /**
   * run_id=4806e30d16934960ba50314e0965a0df task_id=TASK-004
   * AC-010 verifies date, timestamp, and reporting period format examples.
   */
  const formats = createLoader().load('utils/formats.js')

  expect(formats.formatDate('2026-01-04')).toBe('Jan 4, 2026')
  expect(formats.formatDateTime(1799055000000)).toBe('Jan 4, 2027, 9:30 AM UTC')
  expect(formats.formatPeriod([2027, 1])).toBe('Q1 2027')
})
