import './analytics.js'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { MyProvider } from './Context.jsx'
import { CurrencyProvider } from './context/CurrencyContext.jsx'
import './i18n'

if (typeof document !== 'undefined' && localStorage.getItem('theme') === 'light') {
  document.body.classList.add('whiteMode')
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