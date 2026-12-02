import './analytics.js'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { MyProvider } from './Context.jsx'
import { CurrencyProvider } from './context/CurrencyContext.jsx'
import './i18n'
import { tryReloadForStaleChunk } from './utils/lazyWithRetry.js'

if (typeof document !== 'undefined' && localStorage.getItem('theme') === 'light') {
  document.body.classList.add('whiteMode')
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    tryReloadForStaleChunk()
  })
}

createRoot(document.getElementById('root')).render(
  <MyProvider>
    <CurrencyProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </CurrencyProvider>
  </MyProvider>
)