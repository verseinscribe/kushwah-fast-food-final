import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import KFFControl from './pages/KFFControl.tsx';
import { PublicMenu } from './pages/PublicMenu.tsx';
import './index.css';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const hashRoute = window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0].toLowerCase();
const isCouponControl = path === '/kff-control';
const isPublicMenu = path === '/menu' || hashRoute === 'menu-view';

const Root = isCouponControl ? KFFControl : isPublicMenu ? PublicMenu : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
