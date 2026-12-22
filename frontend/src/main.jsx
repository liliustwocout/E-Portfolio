import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/portrait.css'
import './styles/cuts.css'
import './styles/carriage.css'
import './styles/platform.css'
import './styles/coast.css'
import './styles/travel.css'
import './styles/terminal.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
