// Defines the authenticated Temperature Log application shell.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthCallback } from './auth/callback'
import { RequireAuth } from './auth/RequireAuth'
import { useAuth } from './auth/useAuth'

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

function SignedInShell() {
  const { signOut, user } = useAuth()
  const displayName = user?.name || user?.email || 'Signed-in user'
  const roles = useMemo(() => user?.roles.join(', ') || 'No role assigned', [user?.roles])
  const handleSignOut = useCallback(() => void signOut(), [signOut])

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Temperature Log</p>
          <h1>Plant temperature workspace</h1>
        </div>
        <button type="button" className="secondary-button" onClick={handleSignOut}>
          Sign out
        </button>
      </header>

      <section className="status-panel" aria-labelledby="workspace-heading">
        <div>
          <h2 id="workspace-heading">Ready for temperature records</h2>
          <p>
            Signed in as {displayName}. Access is active for {roles}.
          </p>
        </div>
      </section>
    </main>
  )
}

export function App() {
  const path = useCurrentPath()

  if (path === '/auth/callback') {
    return <AuthCallback navigate={navigate} />
  }

  return (
    <RequireAuth>
      <SignedInShell />
    </RequireAuth>
  )
}
