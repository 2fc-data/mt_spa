/**
 * @copyright 2025 Marcell Ferreira - Advocacia
 * @license Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/sonner";
import { Login } from "./components/login";
import { NewPassword } from "./components/newPassword";
import { ConfirmEmail } from "./components/confirmEmail/ConfirmEmail";
import { AuthCallback } from "./components/authCallback/AuthCallback";
import { useIdleTimeout } from "./hooks/useIdleTimeout";

const queryClient = new QueryClient();


const AppRoutes = () => {
  useIdleTimeout();

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/new-password" element={<NewPassword />} />
      <Route path="/confirm-email" element={<ConfirmEmail />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
    </Routes>
  );
};

export const App = () => {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <MotionConfig reducedMotion="user">
          <Router>
            <AppRoutes />
            <Toaster position="top-right" richColors />
          </Router>
        </MotionConfig>
      </QueryClientProvider>
    </HelmetProvider>
  );
};
