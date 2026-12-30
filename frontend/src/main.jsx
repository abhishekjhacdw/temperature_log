// Boots the authenticated Temperature Log React application.
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './auth/AuthProvider'
import { AuthCallback } from './auth/callback'
import { RequireAuth } from './auth/RequireAuth'
import { useAuth } from './auth/useAuth'
import './styles.css'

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

function AppRoutes() {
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

function Root() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
