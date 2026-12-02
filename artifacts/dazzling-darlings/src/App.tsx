import { useEffect, type ReactNode } from 'react';
import { ClerkProvider, SignIn, SignUp } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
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
import AdminReviewsPage from '@/pages/admin-reviews';
import { AccountPage, CartPage, CheckoutPage, WishlistPage } from '@/pages/commerce';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } } });
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#6B1A33',
    colorForeground: '#332522',
    colorMutedForeground: '#6E625C',
    colorDanger: '#9D2A3E',
    colorBackground: '#FBF8F2',
    colorInput: '#FFFCF7',
    colorInputForeground: '#332522',
    colorNeutral: '#332522',
    fontFamily: "'Space Grotesk', system-ui, sans-serif",
    borderRadius: '0px',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'w-[440px] max-w-full overflow-hidden !bg-[#fbf8f2] border border-[#decfc1]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: '!text-[#6b1a33] !font-serif',
    headerSubtitle: '!text-[#5e514b]',
    socialButtonsBlockButtonText: '!text-[#332522]',
    formFieldLabel: '!text-[#332522]',
    footerActionLink: '!text-[#6b1a33] hover:!text-[#421522]',
    footerActionText: '!text-[#5e514b]',
    dividerText: '!text-[#6e625c]',
    identityPreviewEditButton: '!text-[#6b1a33]',
    formFieldSuccessText: '!text-[#315b41]',
    alertText: '!text-[#7f1e32]',
    logoBox: 'mb-2',
    logoImage: 'max-h-14',
    socialButtonsBlockButton: '!border-[#d9cbbd] !bg-[#fffdf9] hover:!bg-[#f1e8dc]',
    formButtonPrimary: '!bg-[#6b1a33] hover:!bg-[#421522] !text-[#fffaf4]',
    formFieldInput: '!border-[#d9cbbd] !bg-[#fffdf9] !text-[#332522]',
    footerAction: '!bg-transparent',
    dividerLine: '!bg-[#d9cbbd]',
    alert: '!border-[#9d2a3e]',
    otpCodeFieldInput: '!border-[#d9cbbd] !bg-[#fffdf9] !text-[#332522]',
    formFieldRow: 'mb-4',
    main: 'bg-transparent',
  },
};

function AuthBrand({ children, kind }: { children: ReactNode; kind: 'signin' | 'signup' }) {
  return (
    <main className="auth-brand-screen flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10">
      <div className="mb-8 w-full max-w-[440px]">
        <img src={`${basePath}/logo.svg`} alt="Dazzling Darlings" className="h-16 w-auto max-w-full" />
        <p className="eyebrow mt-5 text-[#6B1A33]">{kind === 'signin' ? 'Welcome back to the atelier' : 'A considered edit, made personal'}</p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5e514b]">
          {kind === 'signin' ? 'Sign in to continue to your Dazzling Darlings account.' : 'Create an account to keep your favourite pieces close.'}
        </p>
      </div>
      {children}
    </main>
  );
}

function SignInPage() {
  return (
    <AuthBrand kind="signin">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </AuthBrand>
  );
}

function SignUpPage() {
  return (
    <AuthBrand kind="signup">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </AuthBrand>
  );
}

function StorefrontRouter() {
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

function Router() {
  return (
    <Switch>
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/admin/reviews" component={AdminReviewsPage} />
      <Route component={StorefrontRouter} />
    </Switch>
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
          <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance}>
            <WouterRouter base={basePath}>
              <Router />
            </WouterRouter>
          </ClerkProvider>
        </StoreProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
