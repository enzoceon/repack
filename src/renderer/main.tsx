import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

// Apply saved zoom level on launch immediately
try {
  const savedZoom = localStorage.getItem('repack_zoom');
  if (savedZoom) {
    (document.body.style as any).zoom = savedZoom;
  }
} catch {
  // ignore
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
