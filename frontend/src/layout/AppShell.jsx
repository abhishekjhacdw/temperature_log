// Provides the authenticated prototype application frame.
import { useCallback, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Tag } from '../components/ui/Tag'
import { useAuth } from '../auth/useAuth'

export function AppShell({ children }) {
  const { signOut, user } = useAuth()
  const [theme, setTheme] = useState('light')
  const accountLabel = user?.name || user?.email || 'signed-in user'
  const handleSignOut = useCallback(() => void signOut(), [signOut])
  const handleThemeToggle = useCallback(() => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', nextTheme)
    document.documentElement.style.colorScheme = nextTheme
    setTheme(nextTheme)
  }, [theme])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <div aria-label="Facilities Temperature Converter" className="brand">
            <div aria-hidden="true" className="brand-mark">
              <svg
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0Z" />
                <path d="M12 18h.01" />
              </svg>
            </div>
            <div>
              <h1>Facilities Temperature Converter</h1>
              <p>Internal shared access · role: user</p>
            </div>
          </div>
          <div className="topbar-actions">
            <Tag tone="neutral">Internal network tool</Tag>
            <Button
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              aria-pressed={theme === 'dark'}
              onClick={handleThemeToggle}
              variant="secondary"
            >
              {theme === 'light' ? 'Dark theme' : 'Light theme'}
            </Button>
            <Button aria-label={`Sign out ${accountLabel}`} onClick={handleSignOut} variant="secondary">
              Sign out
            </Button>
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
    </div>
  )
}
