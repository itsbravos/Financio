import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  UserPlus,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Falha na autenticação com o Google. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, email, password);
        if (onSuccess) onSuccess();
        onClose();
      } else if (mode === 'signup') {
        if (!name.trim()) {
          setError('Por favor, informe seu nome completo.');
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (userCredential.user) {
          await updateProfile(userCredential.user, { displayName: name });
        }
        if (onSuccess) onSuccess();
        onClose();
      } else if (mode === 'forgot') {
        await sendPasswordResetEmail(auth, email);
        setInfo('E-mail de redefinição de senha enviado com sucesso!');
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      const code = err.code;
      if (code === 'auth/operation-not-allowed') {
        setError('O cadastro por E-mail/Senha não está habilitado neste provedor do Firebase. Por favor, utilize o botão "Continuar com Google" acima.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('E-mail ou senha incorretos.');
      } else if (code === 'auth/email-already-in-use') {
        setError('Este e-mail já está cadastrado. Tente fazer login.');
      } else if (code === 'auth/weak-password') {
        setError('A senha deve conter pelo menos 6 caracteres.');
      } else if (code === 'auth/invalid-email') {
        setError('Por favor, insira um e-mail válido.');
      } else {
        setError('Ocorreu um erro ao processar. Verifique os dados e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl transition-all border border-line text-fg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 border border-primary/30">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-fg">
                {mode === 'signin'
                  ? 'Entrar na sua Conta'
                  : mode === 'signup'
                  ? 'Criar Nova Conta'
                  : 'Recuperar Senha'}
              </h2>
              <p className="text-[11px] text-muted">
                Acesse seus dados financeiros em qualquer dispositivo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        {mode !== 'forgot' && (
          <div className="mt-5 flex rounded-xl bg-fg/5 p-1 border border-line">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
                setInfo(null);
              }}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                mode === 'signin'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setInfo(null);
              }}
              className={`flex-1 rounded-xl py-2 text-xs font-semibold transition ${
                mode === 'signup'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Cadastrar
            </button>
          </div>
        )}

        {/* Google Provider Button */}
        {mode !== 'forgot' && (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-4 py-3.5 text-xs font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-50 shadow-lg"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.1 9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12.5s.7 2.8 1.9 5.2l3.7-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.1-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
                />
              </svg>
              <span>{loading ? 'Autenticando...' : 'Continuar com Google'}</span>
            </button>

            <div className="pt-1 flex items-center gap-3">
              <div className="h-[1px] flex-1 bg-fg/10" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                Ou use seu e-mail
              </span>
              <div className="h-[1px] flex-1 bg-fg/10" />
            </div>
          </div>
        )}

        {/* Error / Success Messages */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-semibold text-expense space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-expense mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
            {error.includes('Google') && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
              >
                <span>Entrar com Google Agora</span>
              </button>
            )}
          </div>
        )}

        {info && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-xs font-semibold text-income">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{info}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleEmailAuth} className="mt-4 space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                Nome Completo *
              </label>
              <div className="relative mt-1">
                <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-faint" />
                <input
                  type="text"
                  required
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-2.5 text-xs font-semibold text-fg focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              E-mail *
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-faint" />
              <input
                type="email"
                required
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-2.5 text-xs font-semibold text-fg focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
                  Senha *
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-[11px] font-bold text-primary hover:underline"
                  >
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-faint" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-2.5 text-xs font-semibold text-fg focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-semibold text-on-primary hover:bg-primary/90 transition disabled:opacity-50"
            >
              {mode === 'signin' ? (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{loading ? 'Entrando...' : 'Entrar na Conta'}</span>
                </>
              ) : mode === 'signup' ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>{loading ? 'Cadastrando...' : 'Criar minha Conta'}</span>
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  <span>{loading ? 'Enviando...' : 'Enviar E-mail de Recuperação'}</span>
                </>
              )}
            </button>
          </div>

          {mode === 'forgot' && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfo(null);
                }}
                className="text-xs font-bold text-muted hover:text-fg"
              >
                ← Voltar para o Login
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
