import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './tokens/base.css'
import './tokens/theme-inverted.css'
import './tokens/animations.css'
import './tokens/responsive.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}
