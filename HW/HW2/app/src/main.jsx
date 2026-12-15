import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installDevModelContextMock } from './dev/mockModelContext';
import App from './App.jsx';
import './index.css';

if (import.meta.env.DEV) {
  installDevModelContextMock();
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
