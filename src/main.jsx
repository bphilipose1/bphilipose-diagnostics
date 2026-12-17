import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element for the React app')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
