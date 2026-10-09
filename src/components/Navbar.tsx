import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  Target,
  CreditCard,
  Tags,
  PiggyBank,
  BarChart2,
  Sparkles,
  Plus,
  Bell,
  LogOut,
  LogIn,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Database,
} from 'lucide-react';
import { ActiveTab } from '../types';
import { User } from '../lib/firebase';
import { Theme } from '../utils/theme';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentMonth: string;
  onMonthChange: (month: string) => void;
  onOpenNewTransaction: () => void;
  currentUser: User | null;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onOpenDataModal: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const tabs = [
  { id: 'dashboard' as ActiveTab, label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'transactions' as ActiveTab, label: 'Lançamentos', icon: Receipt },
  { id: 'budgets' as ActiveTab, label: 'Orçamento', icon: Target },
  { id: 'accounts' as ActiveTab, label: 'Contas & Cartões', icon: CreditCard },
  { id: 'categories' as ActiveTab, label: 'Categorias', icon: Tags },
  { id: 'goals' as ActiveTab, label: 'Metas', icon: PiggyBank },
  { id: 'reminders' as ActiveTab, label: 'Lembretes', icon: Bell },
  { id: 'reports' as ActiveTab, label: 'Relatórios', icon: BarChart2 },
  { id: 'ai' as ActiveTab, label: 'IA Consultor', icon: Sparkles },
];

function shiftMonth(monthISO: string, delta: number): string {
  const [year, month] = monthISO.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

const Brand: React.FC = () => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
      <Wallet className="h-4 w-4" />
    </div>
    <div className="leading-tight">
      <span className="block text-sm font-bold text-fg">Finanças Pessoal</span>
      <span className="hidden sm:block text-[11px] text-faint">Gestão & orçamentos</span>
    </div>
  </div>
);

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  currentMonth,
  onMonthChange,
  onOpenNewTransaction,
  currentUser,
  onOpenAuthModal,
  onSignOut,
  onOpenDataModal,
  theme,
  onToggleTheme,
}) => {
  const userName = currentUser?.displayName || currentUser?.email?.split('@')[0] || '';
  const themeLabel = theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro';
  const iconButton = 'rounded-lg p-2 text-muted hover:bg-fg/5 hover:text-fg transition';

  const avatar = currentUser?.photoURL ? (
    <img
      src={currentUser.photoURL}
      alt=""
      className="h-8 w-8 shrink-0 rounded-full object-cover border border-line"
      referrerPolicy="no-referrer"
    />
  ) : (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary font-bold text-xs">
      {(currentUser?.displayName || currentUser?.email || 'U').charAt(0).toUpperCase()}
    </div>
  );

  return (
    <>
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-line bg-surface">
        <div className="flex h-16 items-center px-5 border-b border-line">
          <Brand />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted font-medium hover:bg-fg/5 hover:text-fg'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          {currentUser ? (
            <div className="flex items-center gap-2.5 rounded-lg p-2">
              {avatar}
              <div className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-fg">{userName}</span>
                <span className="block truncate text-[11px] text-faint">{currentUser.email}</span>
              </div>
              <button onClick={onSignOut} title="Sair da conta" className={`${iconButton} hover:text-expense`}>
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20 transition"
            >
              <LogIn className="h-4 w-4" />
              <span>Entrar</span>
            </button>
          )}
        </div>
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="lg:hidden">
            <Brand />
          </div>

          {/* Month navigator */}
          <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
            <button
              onClick={() => onMonthChange(shiftMonth(currentMonth, -1))}
              title="Mês anterior"
              className="hidden sm:block rounded-md p-1.5 text-muted hover:bg-fg/5 hover:text-fg transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="month"
              value={currentMonth}
              onChange={(e) => e.target.value && onMonthChange(e.target.value)}
              aria-label="Mês de referência"
              className="bg-transparent px-1 text-xs font-semibold text-fg focus:outline-none"
            />
            <button
              onClick={() => onMonthChange(shiftMonth(currentMonth, 1))}
              title="Próximo mês"
              className="hidden sm:block rounded-md p-1.5 text-muted hover:bg-fg/5 hover:text-fg transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={onToggleTheme} title={themeLabel} aria-label={themeLabel} className={iconButton}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button onClick={onOpenDataModal} title="Dados e backup" aria-label="Dados e backup" className={iconButton}>
              <Database className="h-4 w-4" />
            </button>

            {/* Account (mobile — desktop shows it in the sidebar) */}
            <div className="lg:hidden">
              {currentUser ? (
                <button onClick={onSignOut} title="Sair da conta" className={`${iconButton} hover:text-expense`}>
                  <LogOut className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={onOpenAuthModal} title="Entrar" className={iconButton}>
                  <LogIn className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Novo lançamento</span>
            </button>
          </div>
        </div>

        {/* Tab navigation (mobile / tablet) */}
        <nav className="lg:hidden flex gap-1 overflow-x-auto px-3 py-2 no-scrollbar border-t border-line">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs whitespace-nowrap transition ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted font-medium hover:bg-fg/5 hover:text-fg'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
};
