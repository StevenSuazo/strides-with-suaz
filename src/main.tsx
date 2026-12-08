import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createSupabaseAuth } from './auth/supabase'
import { registerServiceWorker } from './pwa/register'
import { Root } from './Root'

const auth = createSupabaseAuth()

if (import.meta.env.DEV) {
  void import('./devTools').then((tools) => tools.installDevTools())
}

window.addEventListener('load', () => void registerServiceWorker())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root auth={auth} />
  </StrictMode>,
)
