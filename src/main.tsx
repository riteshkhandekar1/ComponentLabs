import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { BenchmarkHarness } from './benchmark/BenchmarkHarness';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {new URLSearchParams(window.location.search).has('benchmark') ? <BenchmarkHarness /> : <App />}
  </StrictMode>,
);
