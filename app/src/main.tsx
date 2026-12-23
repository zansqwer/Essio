import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { warmUp } from './three/stage';
import { propScene } from './three/scenes';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

setTimeout(() => warmUp(propScene('camp', '#ff5a24')), 500);
setTimeout(() => warmUp(propScene('bomb', '#ff6a1f')), 3200); // its painted surface and own shader
