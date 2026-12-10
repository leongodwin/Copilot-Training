import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { AcademyProvider } from './state/AcademyContext'
import './styles.css'
import './views/learner.css'

createRoot(document.getElementById('root')!).render(<StrictMode><AcademyProvider><App /></AcademyProvider></StrictMode>)
