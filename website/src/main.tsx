import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PublicMenu } from './pages/PublicMenu.tsx';
import './index.css';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const hashRoute = window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0].toLowerCase();
const isPublicMenu = path === '/menu' || hashRoute === 'menu-view';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isPublicMenu ? <PublicMenu /> : <App />}
  </StrictMode>,
);
