import React, { useState } from 'react';
import {
  Sparkles,
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  UserPlus,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  Globe2,
  PieChart,
  Bot,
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

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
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
      } else if (mode === 'forgot') {
        await sendPasswordResetEmail(auth, email);
        setInfo('E-mail de redefinição de senha enviado com sucesso! Verifique sua caixa de entrada.');
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      const code = err.code;
      if (code === 'auth/operation-not-allowed') {
        setError('O cadastro por E-mail/Senha não está habilitado neste provedor do Firebase. Por favor, utilize o botão "Entrar com Conta do Google" acima para acessar.');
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
    <div className="min-h-screen bg-canvas text-fg flex flex-col justify-between selection:bg-primary selection:text-on-primary">
      {/* Background Subtle Gradient Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/2 -right-40 h-96 w-96 rounded-full bg-income/10 blur-3xl" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 border-b border-line bg-canvas/80 backdrop-blur-md px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-[#6366F1] text-on-primary font-semibold shadow-lg shadow-primary/20">
              $
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight text-fg">
                  Finanças Pessoal
                </span>
                <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary border border-primary/30">
                  Nuvem Multi-Usuário
                </span>
              </div>
              <p className="text-[11px] text-faint">
                Controle financeiro inteligente, seguro e sincronizado
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 text-income" />
            <span>Dados protegidos por criptografia</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero & Features Description */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-fg/5 px-4 py-1.5 text-xs font-bold text-fg/80">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Faça login para acessar seu painel exclusivo</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-fg leading-tight">
                Seu Controle Financeiro <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-[#A5B4FC] to-[#34D399]">
                  Privado e Seguro
                </span>
              </h1>

              <p className="text-sm sm:text-base text-muted max-w-2xl leading-relaxed">
                Gerencie suas contas, cartões em BRL e moedas estrangeiras, orçamentos e relatórios em PDF com total isolamento de dados por usuário.
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-line bg-fg/[0.02] p-5 backdrop-blur-sm space-y-2 hover:border-line-strong transition">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold tracking-tight text-fg">
                  Multi-Moeda (BRL, USD, EUR)
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Acompanhe cartões internacionais, contas Wise/Revolut e câmbio em tempo real.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-fg/[0.02] p-5 backdrop-blur-sm space-y-2 hover:border-line-strong transition">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-income/10 text-income">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold tracking-tight text-fg">
                  Sincronização em Tempo Real
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Seus dados salvos e atualizados instantaneamente em qualquer computador ou celular.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-fg/[0.02] p-5 backdrop-blur-sm space-y-2 hover:border-line-strong transition">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
                  <PieChart className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold tracking-tight text-fg">
                  Relatórios & PDF
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Filtre por período, categorias e contas com exportação completa em PDF e CSV.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-fg/[0.02] p-5 backdrop-blur-sm space-y-2 hover:border-line-strong transition">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EC4899]/10 text-[#EC4899]">
                  <Bot className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold tracking-tight text-fg">
                  Consultor de IA
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Recomendações inteligentes personalizadas com base no seu padrão de gastos.
                </p>
              </div>
            </div>
          </div>

          {/* Right Login / Register Box */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto">
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-xl relative overflow-hidden">
              {/* Top Form Header */}
              <div className="text-center space-y-2 pb-2">
                <h2 className="text-2xl font-bold tracking-tight text-fg">
                  {mode === 'signin'
                    ? 'Acessar Conta'
                    : mode === 'signup'
                    ? 'Criar Conta Grátis'
                    : 'Recuperar Senha'}
                </h2>
                <p className="text-xs text-muted">
                  {mode === 'signin'
                    ? 'Entre com suas credenciais ou conta do Google'
                    : mode === 'signup'
                    ? 'Cadastre-se para ter seu painel exclusivo'
                    : 'Informe seu e-mail cadastrado'}
                </p>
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
                    className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition ${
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
                    className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition ${
                      mode === 'signup'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-muted hover:text-fg'
                    }`}
                  >
                    Cadastrar
                  </button>
                </div>
              )}

              {/* Google Button - Primary Authentication Option */}
              {mode !== 'forgot' && (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/30">
                      ★ Login Recomendado (Instantanêo)
                    </span>
                    <span className="text-[11px] text-faint font-bold">Sem Senhas</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 py-4 text-xs font-semibold text-on-primary transition hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50 shadow-xl shadow-black/5"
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
                    <span>{loading ? 'Autenticando...' : 'Entrar com Conta do Google'}</span>
                  </button>

                  <div className="pt-2 flex items-center gap-3">
                    <div className="h-[1px] flex-1 bg-fg/10" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                      Ou usar E-mail e Senha
                    </span>
                    <div className="h-[1px] flex-1 bg-fg/10" />
                  </div>
                </div>
              )}

              {/* Error / Success Feedback */}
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
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3.5 text-xs font-semibold text-income">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>{info}</span>
                </div>
              )}

              {/* Form Fields */}
              <form onSubmit={handleEmailAuth} className="mt-4 space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint mb-1">
                      Nome Completo *
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-faint" />
                      <input
                        type="text"
                        required
                        placeholder="Seu nome completo"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-3 text-xs font-semibold text-fg placeholder-faint focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint mb-1">
                    E-mail *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-faint" />
                    <input
                      type="email"
                      required
                      placeholder="seu.email@exemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-3 text-xs font-semibold text-fg placeholder-faint focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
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
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-faint" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-line bg-fg/5 pl-10 pr-4 py-3 text-xs font-semibold text-fg placeholder-faint focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition active:scale-[0.99] disabled:opacity-50 shadow-lg"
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
                        <span>{loading ? 'Enviando...' : 'Enviar Link de Recuperação'}</span>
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
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-line bg-canvas px-6 py-4 text-center text-xs text-faint">
        <p>© {new Date().getFullYear()} Finanças Pessoal — Sistema Multi-Usuário com Firebase Authentication & Firestore.</p>
      </footer>
    </div>
  );
};
