import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PublicMenu } from './pages/PublicMenu.tsx';
import './index.css';

const KFFControl = lazy(() => import('./pages/KFFControl.tsx'));

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const hashRoute = window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0].toLowerCase();
const isCouponControl = path === '/kff-control';
const isPublicMenu = path === '/menu' || hashRoute === 'menu-view';
const Root = isCouponControl ? KFFControl : isPublicMenu ? PublicMenu : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-[#101820] text-white">Loading…</div>}>
      <Root />
    </Suspense>
  </StrictMode>,
);
