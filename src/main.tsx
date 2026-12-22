import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/rubik'
import './styles/index.css'
import { App } from './App'
import { orderNumber } from './data/scenarios'

document.title = `Заявка № ${orderNumber} · Кабинет покупателя`

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
