import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import EonPage from './EonPage.tsx';
import '../styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EonPage />
  </StrictMode>
);
