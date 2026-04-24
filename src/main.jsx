import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './storage-shim.js';
import Schichtplan from './Schichtplan.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Schichtplan />
  </StrictMode>
);
