import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { Cursor } from '../../motion/Motion.jsx';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const fullBleed = pathname !== '/privacy' && pathname !== '/terms';

  // Only the home page has the intro screen; other pages can animate right away.
  useEffect(() => {
    if (pathname !== '/') document.documentElement.classList.add('is-ready');
  }, [pathname]);
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:bg-sheet focus:px-4 focus:py-2 focus:rounded"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className={`flex-1 ${fullBleed ? '' : 'pt-24 bg-paper'}`}>
        {children}
      </main>
      <Footer />
      <Cursor />
    </div>
  );
}
