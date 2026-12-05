import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './app.jsx'
import './styles.css'

// The page ships pre-rendered with Motion on; hydrate it then. Visitors with Motion off get a fresh render.
const el = document.getElementById('root')
if (el.firstElementChild && document.documentElement.dataset.motion !== 'off') hydrateRoot(el, <App />)
else { el.textContent = ''; createRoot(el).render(<App />) }
