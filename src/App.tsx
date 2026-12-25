import { HeroUIProvider } from '@heroui/react'
import { ToastProvider } from "@heroui/toast";
import { Navigate, Route, Routes } from "react-router-dom"

import ErrorBoundary from '@/common/components/ErrorBoundary';
import MainLayout from "./common/layout/MainLayout";
import ChatLayout from './common/layout/ChatLayout';
import Home from "./features/home/pages/index"
import AuthLayout from './features/auth/layout/AuthLayout';
import useAuthStore from './features/auth/store/auth';
import AdminLayout from './common/layout/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import AdPopup from './features/ads/components/AdPopup';
import { assistantEnabled } from './features/assistant/flag';
import AssistantWidget from './features/assistant/components/AssistantWidget';
import { jwtDecode } from 'jwt-decode';
import { JwtPayload } from '@/common/types/Jwt';
import { lazyPage } from '@/common/lib/lazyPage';


const SignUp = lazyPage(() => import('./features/auth/pages/SignUp'));
const Login = lazyPage(() => import('./features/auth/pages/Login'));
const EmailConfirmation = lazyPage(() => import('./features/auth/pages/EmailConfirmation'));
const ForgotPassword = lazyPage(() => import('./features/auth/pages/ForgotPassword'));
const ResetPassword = lazyPage(() => import('./features/auth/pages/ResetPassword'));
const RecipePage = lazyPage(() => import('./features/recipe/pages/RecipePage'));
const SearchPage = lazyPage(() => import('./features/search/pages/SearchPage'));
const ProfilePage = lazyPage(() => import('./features/profile/pages/ProfilePage'));
const PlansPage = lazyPage(() => import('./features/plans/pages/PlansPage'));
const OverviewPage = lazyPage(() => import('./features/admin/overview/pages/OverviewPage'));
const UsersPage = lazyPage(() => import('./features/admin/users/pages/UsersPage'));
const RecipesPage = lazyPage(() => import('./features/admin/recipes/pages/RecipesPage'));
const ReviewsPage = lazyPage(() => import('./features/admin/reviews/pages/ReviewsPage'));
const SuccessPage = lazyPage(() => import('./features/plans/pages/SuccessPage'));
const CancelPage = lazyPage(() => import('./features/plans/pages/CancelPage'));
const FavoriteRecipesPage = lazyPage(() => import('./features/favoriteRecipes/pages/FavoriteRecipesPage'));
const ShoppingListPage = lazyPage(() => import('./features/shopping/pages/ShoppingListPage'));
const UpgradeToPremiumPage = lazyPage(() => import('./features/plans/pages/UpgradeToPremiumPage'));
const NotFoundPage = lazyPage(() => import('./features/notFound/pages/NotFoundPage'));
const BannedPage = lazyPage(() => import('./features/ban/pages/BannedPage'));

// The Markdown renderer shouldn't weigh on the other pages (FD-023).
// Behind the switch, so a build with the assistant off doesn't even emit its chunk (FD-051).
const AssistantPage = assistantEnabled ? lazyPage(() => import('./features/assistant/pages/AssistantPage')) : null;




function App() {
  const { accessToken } = useAuthStore();
  const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;

  return (
    <HeroUIProvider reducedMotion="user">
      <ToastProvider placement="bottom-center" toastOffset={80} />

      <Routes>

        <Route path='/' element={<Home />} />

        <Route element={<MainLayout />}>
          <Route path='recipe/:id' element={<RecipePage />} />
          <Route path='search' element={<SearchPage />} />
          <Route path='profile' element={<ProtectedRoute userRoute><ProfilePage /></ProtectedRoute>} />
          <Route path='plans' element={decoded?.isAdmin ? <Navigate to="/" /> : <PlansPage />} />
          <Route path='favorites' element={<ProtectedRoute userRoute><FavoriteRecipesPage /></ProtectedRoute>} />
          <Route path='shopping-list' element={<ProtectedRoute userRoute><ShoppingListPage /></ProtectedRoute>} />
          <Route path='success' element={<SuccessPage />} />
          <Route path='cancel' element={<CancelPage />} />
          <Route path='upgrade' element={<UpgradeToPremiumPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Off (VITE_ASSISTANT_ENABLED): /assistant falls through to the 404 page (FD-051). */}
        {AssistantPage && (
          <Route element={<ChatLayout />}>
            <Route path='assistant/:sessionId?' element={<AssistantPage />} />
          </Route>
        )}

        <Route path='/admin' element={<AdminLayout />}>
          <Route index element={<ProtectedRoute adminRoute><OverviewPage /></ProtectedRoute>} />
          <Route path='users' element={<ProtectedRoute adminRoute><UsersPage /></ProtectedRoute>} />
          <Route path='recipes' element={<ProtectedRoute adminRoute><RecipesPage /></ProtectedRoute>} />
          <Route path='reviews' element={<ProtectedRoute adminRoute><ReviewsPage /></ProtectedRoute>} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route element={accessToken ? <Navigate to="/" /> : <SignUp />} path="/register" />
          <Route element={accessToken ? <Navigate to="/" /> : <Login />} path="/login" />
          <Route element={<EmailConfirmation />} path="/users/:userId/verify/:token" />
          <Route element={<ForgotPassword />} path="/auth/forgot-password" />
          <Route element={<ResetPassword />} path="/users/:userId/reset-password/:token" />
          <Route element={accessToken ? <Navigate to="/" /> : <BannedPage />} path="/banned" />
        </Route>
      </Routes>
      
      {/* Extras: if one breaks it disappears, and the page stays. */}
      <ErrorBoundary fallback={() => null}>
        <AdPopup />
      </ErrorBoundary>
      {/* The floating assistant: its own allowlist of pages, and nothing when the switch is off (FD-042, FD-051). */}
      {assistantEnabled && (
        <ErrorBoundary fallback={() => null}>
          <AssistantWidget />
        </ErrorBoundary>
      )}
    </HeroUIProvider>
  );
}

export default App;
