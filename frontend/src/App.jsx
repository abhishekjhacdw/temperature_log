// Defines the authenticated Temperature Log temperature-converter route.
import { useEffect, useState } from 'react'
import { AuthCallback } from './auth/callback'
import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { Button } from './components/ui/Button'
import { Panel } from './components/ui/Panel'
import { Table } from './components/ui/Table'
import { AppShell } from './layout/AppShell'

function useCurrentPath() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname)
    window.addEventListener('popstate', updatePath)
    return () => window.removeEventListener('popstate', updatePath)
  }, [])

  return path
}

function navigate(path) {
  window.history.replaceState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

const recentConversionColumns = [
  'Staff name',
  'Source value',
  'Source unit',
  'Converted value',
  'Converted unit',
]

function TemperatureConverterScreen() {
  return (
    <section className="screen-stack" data-screen="temperature-converter" aria-labelledby="page-title">
      <div className="hero">
        <h2 id="page-title">Convert a temperature reading</h2>
        <p>
          Enter a staff name, a numeric temperature value, and a conversion direction. The converted
          result appears on this page and is added to the shared last-20 list.
        </p>
      </div>
      <div className="layout-grid">
        <Panel aria-labelledby="form-title" surface>
          <p className="card-kicker">One-page form</p>
          <h3 className="card-title" id="form-title">
            Temperature conversion
          </h3>
          <p className="card-body">Staff name is the only personal field requested.</p>
          <form className="form-grid" noValidate>
            <div className="field">
              <label htmlFor="staff-name">Staff name</label>
              <input
                aria-describedby="staff-name-hint staff-name-error"
                autoComplete="name"
                id="staff-name"
                name="staffName"
                required
              />
              <div className="field-hint" id="staff-name-hint">
                Visible to all internal users in the shared recent-conversions list.
              </div>
              <div className="field-error" id="staff-name-error" aria-live="polite" />
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="temperature-value">Temperature value</label>
                <input
                  aria-describedby="temperature-value-hint temperature-value-error"
                  id="temperature-value"
                  inputMode="decimal"
                  name="temperatureValue"
                  pattern="^-?[0-9]+(\\.[0-9]+)?$"
                  required
                />
                <div className="field-hint" id="temperature-value-hint">
                  Use numbers only, such as 22 or 71.6.
                </div>
                <div className="field-error" id="temperature-value-error" aria-live="polite" />
              </div>
              <div className="field">
                <label htmlFor="conversion-direction">Conversion direction</label>
                <select
                  aria-describedby="conversion-direction-error"
                  id="conversion-direction"
                  name="conversionDirection"
                  required
                >
                  <option value="">Select a direction</option>
                  <option value="c-to-f">Celsius to Fahrenheit</option>
                  <option value="f-to-c">Fahrenheit to Celsius</option>
                </select>
                <div className="field-error" id="conversion-direction-error" aria-live="polite" />
              </div>
            </div>
            <Button block type="submit" variant="primary">
              Convert temperature
            </Button>
          </form>
        </Panel>

        <Panel aria-labelledby="list-title">
          <p className="card-kicker">Shared recent-conversions list</p>
          <h3 className="card-title" id="list-title">
            Last 20 conversions
          </h3>
          <p className="card-body">
            Most recent conversions are shown first. Staff names are visible because everyone on the
            internal network has the same user access.
          </p>
          <Table columns={recentConversionColumns} describedBy="recent-list-note" />
          <p className="card-meta" id="recent-list-note">
            No export or deletion controls are provided. When a new valid conversion is saved after
            20 visible items, the oldest visible conversion rolls off the list.
          </p>
        </Panel>
      </div>
    </section>
  )
}

export function App() {
  const path = useCurrentPath()

  if (path === '/auth/callback') {
    return <AuthCallback navigate={navigate} />
  }

  return (
    <RequireAuth>
      <RequireRole roles={['user']}>
        <AppShell>
          <TemperatureConverterScreen />
        </AppShell>
      </RequireRole>
    </RequireAuth>
  )
}
