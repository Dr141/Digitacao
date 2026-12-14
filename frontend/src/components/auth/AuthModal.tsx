import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Lock, Mail, Sparkles, User, X } from 'lucide-react';
import type { LevelProgress, UserProfile, WeakKeyStat } from '../../types/typing';
import {
  fetchAuthConfig,
  loginGoogleAccount,
  loginLocalAccount,
  registerLocalAccount,
} from '../../services/apiClient';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface AuthModalProps {
  isOpen: boolean;
  totalGuestStars: number;
  currentUser: UserProfile;
  onClose: () => void;
  onAuthenticated: (
    profile: UserProfile,
    serverProgress?: Record<number, LevelProgress>,
    serverWeakKeys?: WeakKeyStat[]
  ) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  totalGuestStars,
  onClose,
  onAuthenticated,
}) => {
  const [tab, setTab] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [googleClientId, setGoogleClientId] = useState('');
  const [allowDevGoogleLogin, setAllowDevGoogleLogin] = useState(true);
  const [googleEmailPrompt, setGoogleEmailPrompt] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('aluno.iniciante@gmail.com');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const googleBtnContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    void fetchAuthConfig().then((cfg) => {
      setGoogleClientId(cfg.googleClientId);
      setAllowDevGoogleLogin(cfg.allowDevGoogleLogin);
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !googleClientId || !googleBtnContainerRef.current) return;

    const initGsi = () => {
      if (!window.google || !googleBtnContainerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (resp) => {
          try {
            setIsSubmitting(true);
            setErrorMsg(null);
            const result = await loginGoogleAccount({ idToken: resp.credential });
            onAuthenticated(result.user, result.progressMap, result.weakKeys);
            onClose();
          } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Erro ao autenticar com Google.');
          } finally {
            setIsSubmitting(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        locale: 'pt-BR',
      });
    };

    if (window.google) {
      initGsi();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGsi;
      document.head.appendChild(script);
    }
  }, [isOpen, googleClientId, onAuthenticated, onClose]);

  if (!isOpen) return null;

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.includes('@')) {
      setErrorMsg('Digite um endereço de e-mail válido (com @).');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (tab === 'register' && name.trim().length < 2) {
      setErrorMsg('Informe seu nome para personalizar seu perfil.');
      return;
    }

    try {
      setIsSubmitting(true);
      const result =
        tab === 'register'
          ? await registerLocalAccount(name.trim(), email.trim(), password)
          : await loginLocalAccount(email.trim(), password);

      onAuthenticated(result.user, result.progressMap, result.weakKeys);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha de comunicação com o servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleDevConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = googleEmail.trim().toLowerCase();
    if (!cleanEmail.includes('@')) return;

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      const result = await loginGoogleAccount({ devEmail: cleanEmail });
      onAuthenticated(result.user, result.progressMap, result.weakKeys);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao entrar com Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de login"
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">Guardar meu progresso</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Entre com sua conta do Gmail ou crie uma conta simples com e-mail e senha.
          </p>
        </div>

        {totalGuestStars > 0 && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Suas <strong>{totalGuestStars} estrela(s)</strong> conquistadas como visitante serão salvas
              automaticamente na sua conta!
            </span>
          </div>
        )}

        {googleClientId && <div ref={googleBtnContainerRef} className="flex justify-center mb-3" />}

        {allowDevGoogleLogin && !googleEmailPrompt && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setGoogleEmailPrompt(true)}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-sm transition cursor-pointer disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continuar com Google (Gmail)
          </button>
        )}

        {allowDevGoogleLogin && googleEmailPrompt && (
          <form
            onSubmit={handleGoogleDevConfirm}
            className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 mb-2 space-y-3"
          >
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Informe seu Gmail para autenticar na API
            </div>
            <input
              type="email"
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder="seuemail@gmail.com"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setGoogleEmailPrompt(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirmar Login Gmail
              </button>
            </div>
          </form>
        )}

        <div className="relative my-5 flex items-center justify-center">
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          <span className="bg-white dark:bg-slate-900 px-3 text-xs text-slate-400 dark:text-slate-500 font-medium shrink-0">
            ou com e-mail e senha
          </span>
          <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setTab('register');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              tab === 'register'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Criar Conta Nova
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setTab('login');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              tab === 'login'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Já Tenho Conta
          </button>
        </div>

        <form onSubmit={handleLocalSubmit} className="space-y-3.5">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Seu Nome</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Maria Silva"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Seu E-mail</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@email.com"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Senha (mínimo 6 letras/números)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {errorMsg && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{errorMsg}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {tab === 'register' ? 'Criar Minha Conta Gratuita' : 'Entrar na Minha Conta'}
          </button>
        </form>
      </div>
    </div>
  );
};
