import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'
import './index.css'

document.documentElement.classList.toggle('is-spatial', window.XR_ENV === 'avp')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
