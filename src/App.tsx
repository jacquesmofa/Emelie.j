import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import BagDrawer from './components/BagDrawer';
import SearchOverlay from './components/SearchOverlay';
import Home from './pages/Home';
import { useReveal } from './lib/reveal';
import { usePageSeo } from './lib/seo';
import { PRODUCT, ROUTES, langOf, type RouteKey } from './lib/i18n';
import { StoreProvider } from './lib/store';

const Shop = lazy(() => import('./pages/Shop'));
const ProductPage = lazy(() => import('./pages/Product'));
const Cart = lazy(() => import('./pages/Cart'));
const Success = lazy(() => import('./pages/Success'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Lookbook = lazy(() => import('./pages/Lookbook'));
const About = lazy(() => import('./pages/About'));
const Custom = lazy(() => import('./pages/Custom'));
const Info = lazy(() => import('./pages/Info'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

const PAGES: Record<RouteKey, React.ComponentType> = {
  home: Home, shop: Shop, cart: Cart, success: Success, wishlist: Wishlist, lookbook: Lookbook, about: About, custom: Custom,
  sizes: Info, shipping: Info, faq: Info, privacy: Info, terms: Info, contact: Contact,
};

function Shell() {
  const { pathname, hash } = useLocation();
  const lang = langOf(pathname);
  const [search, setSearch] = useState(false);
  const closeSearch = useCallback(() => setSearch(false), []);
  useEffect(() => { document.documentElement.lang = lang === 'fr' ? 'fr-CA' : 'en-CA'; }, [lang]);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  usePageSeo();
  useReveal();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:text-linen">{lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}</a>
      <Header onSearch={() => setSearch(true)} />
      <main id="main" key={pathname} className="page-in">
        <Suspense fallback={<div className="min-h-[85vh]" />}>
          <Routes>
            {(Object.keys(ROUTES) as RouteKey[]).flatMap((k) => {
              const El = PAGES[k];
              return [<Route key={`${k}-en`} path={ROUTES[k].en} element={<El />} />, <Route key={`${k}-fr`} path={ROUTES[k].fr} element={<El />} />];
            })}
            <Route path={`${PRODUCT.en}:slug`} element={<ProductPage />} />
            <Route path={`${PRODUCT.fr}:slug`} element={<ProductPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BagDrawer />
      <SearchOverlay open={search} onClose={closeSearch} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={__BASE_PATH__}>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </BrowserRouter>
  );
}
