import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Shell } from '@/components/shell';
import { StoreProvider } from '@/lib/store';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import CollectionPage from '@/pages/collection';
import ProductPage from '@/pages/product';
import StackStudio from '@/pages/stack-studio';
import { JournalArticle, JournalIndex } from '@/pages/journal';
import InfoPage from '@/pages/info';
import { AccountPage, CartPage, CheckoutPage, WishlistPage } from '@/pages/commerce';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } } });

function Router() {
  return (
    <>
      <CanonicalPathRedirect />
      <Shell>
        <RoutedErrorBoundary>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/collections"><Redirect to="/collections/all" /></Route>
            <Route path="/collections/:handle" component={CollectionPage} />
            <Route path="/products/:handle" component={ProductPage} />
            <Route path="/stack-studio" component={StackStudio} />
            <Route path="/journal" component={JournalIndex} />
            <Route path="/journal/:slug" component={JournalArticle} />
            <Route path="/pages/:slug" component={InfoPage} />
            <Route path="/cart" component={CartPage} />
            <Route path="/checkout" component={CheckoutPage} />
            <Route path="/account" component={AccountPage} />
            <Route path="/wishlist" component={WishlistPage} />
            <Route component={NotFound} />
          </Switch>
        </RoutedErrorBoundary>
      </Shell>
    </>
  );
}

function CanonicalPathRedirect() {
  const [location, navigate] = useLocation();
  useEffect(() => {
    const url = new URL(location, window.location.origin);
    const normalizedPath = url.pathname === '/index.html'
      ? '/'
      : `/${url.pathname.split('/').filter(Boolean).join('/')}`;
    if (normalizedPath !== url.pathname) navigate(`${normalizedPath}${url.search}${url.hash}`, { replace: true });
  }, [location, navigate]);
  return null;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <StoreProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </StoreProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
