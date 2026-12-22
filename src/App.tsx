import { lazy } from 'react';
import { HeroUIProvider } from '@heroui/react'
import { ToastProvider } from "@heroui/toast";
import { Navigate, Route, Routes } from "react-router-dom"

import SignUp from "./features/auth/pages/SignUp";
import Login from "./features/auth/pages/Login";
import EmailConfirmation from "./features/auth/pages/EmailConfirmation";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import MainLayout from "./common/layout/MainLayout";
import ChatLayout from './common/layout/ChatLayout';
import Home from "./features/home/pages/index"
import ResetPassword from './features/auth/pages/ResetPassword';
import AuthLayout from './features/auth/layout/AuthLayout';
import RecipePage from './features/recipe/pages/RecipePage';
import useAuthStore from './features/auth/store/auth';
import SearchPage from './features/search/pages/SearchPage';
import ProfilePage from './features/profile/pages/ProfilePage';
import PlansPage from './features/plans/pages/PlansPage';
import AdminLayout from './common/layout/AdminLayout';
import OverviewPage from './features/admin/overview/pages/OverviewPage';
import UsersPage from './features/admin/users/pages/UsersPage';
import RecipesPage from './features/admin/recipes/pages/RecipesPage';
import ReviewsPage from './features/admin/reviews/pages/ReviewsPage';
import SuccessPage from './features/plans/pages/SuccessPage';
import CancelPage from './features/plans/pages/CancelPage';
import ProtectedRoute from './routes/ProtectedRoute';
import FavoriteRecipesPage from './features/favoriteRecipes/pages/FavoriteRecipesPage';
import ShoppingListPage from './features/shopping/pages/ShoppingListPage';
import UpgradeToPremiumPage from './features/plans/pages/UpgradeToPremiumPage';
import AdPopup from './features/ads/components/AdPopup';
import NotFoundPage from './features/notFound/pages/NotFoundPage';
import BannedPage from './features/ban/pages/BannedPage';
import { assistantEnabled } from './features/assistant/flag';
import AssistantWidget from './features/assistant/components/AssistantWidget';
import { jwtDecode } from 'jwt-decode';
import { JwtPayload } from '@/common/types/Jwt';

// Loaded on demand: the Markdown renderer shouldn't weigh on the other pages (FD-023).
// Behind the switch, so a build with the assistant off doesn't even emit its chunk (FD-051).
const AssistantPage = assistantEnabled ? lazy(() => import('./features/assistant/pages/AssistantPage')) : null;




function App() {
  const { accessToken } = useAuthStore();
  const decoded = accessToken ? jwtDecode<JwtPayload>(accessToken) : null;

  return (
    <HeroUIProvider reducedMotion="user">
      <ToastProvider />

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
      
      <AdPopup />
      {/* The floating assistant: its own allowlist of pages, and nothing when the switch is off (FD-042, FD-051). */}
      {assistantEnabled && <AssistantWidget />}
    </HeroUIProvider>
  );
}

export default App;
