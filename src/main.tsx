import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { registerServiceWorker } from './registerServiceWorker';

// One-time cleanup of the old six-check-in app's data (user chose a fresh start).
indexedDB.deleteDatabase('primal-rescue');
localStorage.removeItem('primal-rescue:settings:v1');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
