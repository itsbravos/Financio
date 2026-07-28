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
  RotateCcw,
  Calendar,
  Bell,
  User as UserIcon,
  LogOut,
  LogIn,
} from 'lucide-react';
import { ActiveTab } from '../types';
import { User } from '../lib/firebase';
import { getMonthName } from '../utils/formatters';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currentMonth: string;
  onMonthChange: (month: string) => void;
  onOpenNewTransaction: () => void;
  onResetData: () => void;
  currentUser: User | null;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  currentMonth,
  onMonthChange,
  onOpenNewTransaction,
  onResetData,
  currentUser,
  onOpenAuthModal,
  onSignOut,
}) => {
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


  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-white/10 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top bar: Brand, Month Selector, Quick Actions */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black font-black text-lg shadow-md">
              <div className="w-4 h-4 border-2 border-black"></div>
            </div>
            <div>
              <span className="text-base font-black uppercase tracking-tighter text-white">
                Finanças<span className="text-white/40">Pessoal</span>
              </span>
              <span className="block text-[9px] font-black uppercase tracking-[0.3em] text-white/40">
                Gestão & Orçamentos
              </span>
            </div>
          </div>

          {/* Month Navigator */}
          <div className="flex items-center gap-2 rounded-full bg-white/5 border border-white/15 px-3 py-1 text-white">
            <Calendar className="h-3.5 w-3.5 text-white/40" />
            <input
              type="month"
              value={currentMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="bg-transparent text-xs font-mono font-bold text-white focus:outline-none cursor-pointer py-0.5"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onResetData}
              title="Restaurar dados de demonstração"
              className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white transition"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Auth Profile Button */}
            {currentUser ? (
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1 pr-3 text-xs font-bold text-white">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt="User"
                    className="h-7 w-7 rounded-full object-cover border border-white/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#818CF8] text-black font-black text-xs">
                    {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden md:block text-left max-w-[120px] truncate">
                  <span className="block text-[11px] font-bold leading-tight text-white truncate">
                    {currentUser.displayName || currentUser.email?.split('@')[0]}
                  </span>
                  <span className="block text-[9px] font-normal text-white/50 truncate">
                    {currentUser.email}
                  </span>
                </div>

                <button
                  onClick={onSignOut}
                  title="Sair da Conta"
                  className="ml-1 rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-red-400 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center gap-1.5 rounded-full border border-[#818CF8]/40 bg-[#818CF8]/10 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#818CF8] hover:bg-[#818CF8]/20 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            )}

            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
            >
              <Plus className="h-3.5 w-3.5 stroke-[3]" />
              <span className="hidden sm:inline">Lançamento</span>
            </button>
          </div>
        </div>

        {/* Bottom Tab Navigation */}
        <nav className="flex space-x-2 overflow-x-auto py-2 no-scrollbar border-t border-white/5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-black uppercase tracking-wider transition whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/50 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-black' : 'text-white/40'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
