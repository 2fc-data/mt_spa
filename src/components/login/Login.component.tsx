import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { SEO } from '../SEO/SEO';
import { zodResolver } from '@hookform/resolvers/zod';
import { authService, loginSchema, type LoginCredentials } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { cn } from '@/lib/utils';
// Dialog components removed in favor of native full screen layout

import { useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, Mail, Loader2 } from 'lucide-react';
import { inputCls, labelCls } from '@/components/ui/FormField';
import logo_MaisTalent from '@/assets/logo_mt.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const LinkedInIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

interface LoginProps {
  isOpen?: boolean;
  onClose?: (open: boolean) => void;
  onForgotPassword?: () => void;
}

export const Login: React.FC<LoginProps> = ({
  onClose,
  onForgotPassword,
}) => {
  const [submissionStatus, setSubmissionStatus] = useState<string | null>(null);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      sessionStorage.setItem('user', JSON.stringify(data.user));
      setSubmissionStatus('Login realizado com sucesso!');

      handleClose(false);

      const isAdmin = data.user?.profiles?.some((p: any) => p.id === 1);
      const isManager = data.user?.profiles?.some((p: any) => p.id === 2);

      if (isAdmin) {
        navigate('/Dashboard');
      } else if (isManager) {
        navigate('/Dashboard/users');
      } else {
        navigate('/Dashboard/users'); // Default fallback for other roles
      }
    },
    onError: (error: unknown) => {
      console.error(error);
      const axiosError = error as any;
      setSubmissionStatus(`Erro: ${axiosError?.response?.data?.message || axiosError.message || 'Credenciais inválidas'}`);
    }
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: () => {
      setSubmissionStatus('Se este e-mail estiver cadastrado, um link de recuperação foi enviado.');
      setIsForgotPassword(false);
    },
    onError: (error: any) => {
      setSubmissionStatus(`Erro: ${error?.response?.data?.message || error.message}`);
    }
  });

  const handleClose = (open: boolean) => {
    if (onClose) {
      onClose(open);
    } else {
      navigate('/');
    }
  };

  const handleForgotPassword = () => {
    if (onForgotPassword) {
      onForgotPassword();
    } else {
      setIsForgotPassword(true);
    }
    setSubmissionStatus(null);
  };

  const form = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginCredentials) => {
    setSubmissionStatus('Autenticando…');
    loginMutation.mutate(data);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setSubmissionStatus('Processando solicitação…');
    forgotPasswordMutation.mutate(forgotEmail);
  };

  return (
    <main className="min-h-screen w-full flex bg-background">
      <SEO title={isForgotPassword ? "Recuperar Senha" : "Login"} robots="noindex, nofollow" />

      {/* Left Side: Branding / Split Screen */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-primary items-center justify-center overflow-hidden">
        {/* Decorative background pattern */}
        <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in-95 duration-1000">
          <img src={logo_MaisTalent} alt="Logo" className="w-80 rounded-3xl p-6 bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl hover-glow" />
          <h2 className="mt-12 text-4xl font-black text-primary tracking-tight drop-shadow-md">
            Bem-vindo ao Sistema
          </h2>
          <p className="mt-3 text-lg text-foreground/80 font-medium drop-shadow">
            Gerenciamento inteligente de talentos
          </p>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-2 sm:p-12 relative bg-background overflow-hidden">
        <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex flex-col items-center text-center space-y-3 mb-10">
            {/* Mobile Logo */}
            <div className="w-64 max-w-full p-2 bg-primary/5 rounded-3xl flex items-center justify-center shadow-inner mb-3 lg:hidden">
              <img src={logo_MaisTalent} alt="Logo" className="w-full rounded-xl" />
            </div>
            
            <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center shadow-inner lg:flex hidden mb-2 transition-elegant hover-lift">
              {isForgotPassword ? <Mail className="w-6 h-6 text-primary" /> : <LogIn className="w-6 h-6 text-primary" />}
            </div>
            
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              {isForgotPassword ? "Recuperar Senha" : "Acesse sua conta"}
            </h1>
            <p className="text-muted-foreground font-medium">
              {isForgotPassword ? "Siga as instruções por e-mail" : "Entre com suas credenciais"}
            </p>
          </div>

          <div className="bg-card border border-border shadow-2xl shadow-primary/5 rounded-[2rem] p-8 sm:p-10 backdrop-blur-xl transition-elegant">
            {!isForgotPassword ? (
              <>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <label className={labelCls}>Usuário ou E-mail</label>
                          <FormControl>
                            <div className="relative group">
                              <Input
                                placeholder="nome@exemplo.com…"
                                {...field}
                                className={cn(inputCls, "pl-12 h-12 transition-elegant focus-gold bg-background/50")}
                                autoComplete="username"
                              />
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <label className={labelCls}>Senha</label>
                          <FormControl>
                            <div className="relative group">
                              <Input
                                type="password"
                                placeholder="••••••••"
                                {...field}
                                className={cn(inputCls, "pl-12 h-12 transition-elegant focus-gold bg-background/50")}
                                autoComplete="current-password"
                              />
                              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex flex-col gap-4 pt-4">
                      <Button
                        type="submit"
                        className="h-14 font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/40 hover-lift transition-elegant"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                            Autenticando…
                          </>
                        ) : 'Acessar Sistema'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-12 font-bold uppercase tracking-widest text-xs rounded-2xl border border-border hover:bg-muted hover:text-foreground transition-elegant"
                        onClick={() => {
                          form.reset();
                          setSubmissionStatus(null);
                        }}
                      >
                        Limpar Campos
                      </Button>
                    </div>
                  </form>
                </Form>
                <div className="flex items-center justify-center mt-8">
                  <Button
                    variant="link"
                    onClick={handleForgotPassword}
                    className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors hover:no-underline"
                  >
                    Esqueceu sua senha?
                  </Button>
                </div>

                <div className="relative mt-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-4 font-semibold text-muted-foreground">ou entre com</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-8">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-14 rounded-2xl border-border hover:bg-muted hover:text-foreground font-bold text-xs uppercase tracking-widest transition-elegant hover-lift"
                    onClick={() => window.location.href = `${API_URL}/auth/linkedin`}
                  >
                    <LinkedInIcon />
                    <span className="ml-2">LinkedIn</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-14 rounded-2xl border-border hover:bg-muted hover:text-foreground font-bold text-xs uppercase tracking-widest transition-elegant hover-lift"
                    onClick={() => window.location.href = `${API_URL}/auth/google`}
                  >
                    <GoogleIcon />
                    <span className="ml-2">Google</span>
                  </Button>
                </div>
              </>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className={labelCls}>Seu E-mail Cadastrado</label>
                  <div className="relative group">
                    <Input
                      type="email"
                      placeholder="exemplo@email.com…"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className={cn(inputCls, "pl-12 h-12 transition-elegant focus-gold bg-background/50")}
                      required
                      autoComplete="email"
                    />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                </div>
                <div className="flex flex-col gap-4 pt-4">
                  <Button
                    type="submit"
                    className="h-14 font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl shadow-primary/20 hover-lift transition-elegant"
                    disabled={forgotPasswordMutation.isPending}
                  >
                    {forgotPasswordMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                        Enviando…
                      </>
                    ) : 'Enviar Link'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-12 font-bold uppercase tracking-widest text-xs rounded-2xl border border-border hover:bg-muted hover:text-foreground transition-elegant"
                    onClick={() => setIsForgotPassword(false)}
                  >
                    Voltar para Login
                  </Button>
                </div>
              </form>
            )}

            {submissionStatus && (
              <div className={cn(
                "mt-8 p-4 rounded-2xl text-center text-sm font-bold animate-in fade-in zoom-in-95 duration-300 shadow-inner",
                submissionStatus.includes('Erro')
                  ? "bg-destructive/10 text-destructive border border-destructive/20"
                  : "bg-primary/10 text-primary border border-primary/20"
              )}>
                {submissionStatus.includes('Invalid credentials')
                  ? 'Usuário ou senha incorretos. Por favor, tente novamente.'
                  : submissionStatus}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
