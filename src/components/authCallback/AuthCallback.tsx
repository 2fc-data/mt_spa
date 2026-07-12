import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SEO } from '../SEO/SEO';
import { Loader2 } from 'lucide-react';

export const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const loginStatus = searchParams.get('login');

    if (loginStatus === 'success') {
      // The cookie was set by the backend. Now fetch user profile.
      const fetchUser = async () => {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
            credentials: 'include',
          });

          if (response.ok) {
            const data = await response.json();
            sessionStorage.setItem('user', JSON.stringify(data.user));
            navigate('/');
          } else {
            navigate('/login');
          }
        } catch {
          navigate('/login');
        }
      };

      fetchUser();
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <SEO title="Autenticando..." robots="noindex, nofollow" />
      <div className="max-w-md w-full text-center space-y-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
        <h1 className="text-2xl font-bold">Autenticando...</h1>
        <p className="text-muted-foreground">Aguarde enquanto completamos o login.</p>
      </div>
    </div>
  );
};
