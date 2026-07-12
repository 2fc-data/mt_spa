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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

import { useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, Mail, Loader2 } from 'lucide-react';
import { inputCls, labelCls } from '@/components/ui/FormField';
import logo_MaisTalent from '@/assets/logo_mt.png';
import logo from '@/assets/logo.png';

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
  isOpen = true,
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
    <>
      <div 
        className="fixed inset-0 z-[-1] bg-repeat bg-center" 
        style={{ backgroundImage: `url(${logo})` }} 
      />
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <SEO title={isForgotPassword ? "Recuperar Senha" : "Login"} robots="noindex, nofollow" />

        <DialogContent className="sm:max-w-120 border-white/10 shadow-2xl bg-card/95 backdrop-blur-xl sm:rounded-2xl p-0 overflow-hidden">
        <img src={logo_MaisTalent} alt="Logo" className="mx-auto rounded-2xl p-3 " />
        <div className="bg-linear-to-br from-primary/10 via-transparent to-primary/5 p-6">
          <DialogHeader className="mb-9">
            <div className="flex flex-row items-center justify-center gap-2">
              <div className="w-7 h-7 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                {isForgotPassword ? <Mail className="w-5 h-5 text-primary" /> : <LogIn className="w-5 h-5 text-primary" />}
              </div>
              <DialogTitle className="text-2xl font-black tracking-tight">
                {isForgotPassword ? "Recuperar Senha" : "Login"}
              </DialogTitle>
            </div>

            <DialogDescription className="text-center pt-2">
              <span className={cn(labelCls, "bg-clip-text text-muted-foreground")}>
                {isForgotPassword ? "Instruções por e-mail" : ""}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="w-full mx-auto">
            {!isForgotPassword ? (
              <>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem className="space-y-1.5">
                          <label className={labelCls}>Usuário ou E-mail</label>
                          <FormControl>
                            <div className="relative group">
                              <Input
                                placeholder="nome@exemplo.com…"
                                {...field}
                                className={cn(inputCls, "pl-11")}
                                autoComplete="username"
                              />
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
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
                        <FormItem className="space-y-1.5">
                          <label className={labelCls}>Senha</label>
                          <FormControl>
                            <div className="relative group">
                              <Input
                                type="password"
                                placeholder="••••••••"
                                {...field}
                                className={cn(inputCls, "pl-11")}
                                autoComplete="current-password"
                              />
                              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex flex-col gap-4 pt-2">
                      <Button
                        type="submit"
                        className="h-12 font-black uppercase tracking-widest text-xs rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Autenticando…
                          </>
                        ) : 'Acessar Sistema'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-12 font-bold uppercase tracking-widest text-[10px] rounded-2xl border border-white/5"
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
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">ou continue com</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 rounded-2xl border-white/10 hover:bg-white/5 font-bold text-xs uppercase tracking-widest"
                    onClick={() => window.location.href = `${API_URL}/auth/linkedin`}
                  >
                    <LinkedInIcon />
                    <span className="ml-2">LinkedIn</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 rounded-2xl border-white/10 hover:bg-white/5 font-bold text-xs uppercase tracking-widest"
                    onClick={() => window.location.href = `${API_URL}/auth/google`}
                  >
                    <GoogleIcon />
                    <span className="ml-2">Google</span>
                  </Button>
                </div>
              </>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className={labelCls}>Seu E-mail Cadastrado</label>
                  <div className="relative group">
                    <Input
                      type="email"
                      placeholder="exemplo@email.com…"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className={cn(inputCls, "pl-11")}
                      required
                      autoComplete="email"
                    />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                </div>
                <div className="flex flex-col gap-4 pt-2">
                  <Button
                    type="submit"
                    className="h-12 font-black uppercase tracking-widest text-xs rounded-2xl shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
                    disabled={forgotPasswordMutation.isPending}
                  >
                    {forgotPasswordMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Enviando…
                      </>
                    ) : 'Enviar Link de Recuperação'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-12 font-bold uppercase tracking-widest text-[10px] rounded-2xl border border-white/5"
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
      </DialogContent>
    </Dialog>
    </>
  );
};
