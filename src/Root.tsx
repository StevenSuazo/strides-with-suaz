/**
 * Root.tsx: the top of the app, with a switch between the real app and the demo.
 *
 * Normally the real tree: sign-in, Supabase storage, plan, app. The sign-in
 * form's "Try the demo" button turns demo mode on, and the demo (DemoApp)
 * replaces the whole tree. The real app is not mounted while the demo runs, so
 * the demo can never touch real data. Exit demo goes back to the sign-in form.
 */
import { useState } from 'react'
import App from './App'
import { AccountCard } from './auth/AccountCard'
import { AuthProvider } from './auth/AuthProvider'
import { LoginGate } from './auth/LoginGate'
import type { Auth } from './auth/types'
import { DemoApp } from './demo/DemoApp'
import { PlanGate } from './screens/PlanGate'
import { PlanSettingsCard } from './screens/PlanSettingsCard'
import { SupabaseStorageProvider } from './storage/SupabaseStorageProvider'

export const Root = ({ auth }: { auth: Auth }) => {
  const [demo, setDemo] = useState(false)

  if (demo) return <DemoApp onExit={() => setDemo(false)} />

  return (
    <AuthProvider auth={auth}>
      <LoginGate onTryDemo={() => setDemo(true)}>
        <SupabaseStorageProvider>
          <PlanGate>
            <App
              account={
                <>
                  <PlanSettingsCard />
                  <AccountCard />
                </>
              }
            />
          </PlanGate>
        </SupabaseStorageProvider>
      </LoginGate>
    </AuthProvider>
  )
}
