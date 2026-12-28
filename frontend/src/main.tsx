import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './theme/theme.css';
import App from './App.tsx';

// Globally prevent mouse-wheel scrolling from accidentally altering focused number inputs
// without interfering with normal page scrolling.
document.addEventListener(
  'wheel',
  () => {
    const active = document.activeElement;
    if (active instanceof HTMLInputElement && active.type === 'number') {
      active.blur();
    }
  },
  { passive: true, capture: true },
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
