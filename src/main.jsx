import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ObraApp from './ObraApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ObraApp />
  </StrictMode>,
)
