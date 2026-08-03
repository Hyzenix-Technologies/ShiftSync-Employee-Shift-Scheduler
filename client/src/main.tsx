import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ToastProvider } from './components/Toast';
import { NavigationProvider } from './lib/navigation';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NavigationProvider>
      <ToastProvider><App /></ToastProvider>
    </NavigationProvider>
  </StrictMode>,
);
