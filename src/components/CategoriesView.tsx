import React, { useState } from 'react';
import { Tag, Plus, Edit2, Trash2, ChevronRight } from 'lucide-react';
import { Category, CategoryType } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface CategoriesViewProps {
  categories: Category[];
  onOpenCategoryModal: (category?: Category) => void;
  onDeleteCategory: (id: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onOpenCategoryModal,
  onDeleteCategory,
}) => {
  const [activeType, setActiveType] = useState<CategoryType>('expense');

  const filtered = categories.filter((c) => c.type === activeType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
            Categorias & <span className="text-white/40">Subcategorias</span>
          </h1>
          <p className="text-xs text-white/50">
            Organize suas transações por categorias e subcategorias personalizadas.
          </p>
        </div>

        <button
          onClick={() => onOpenCategoryModal()}
          className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Nova Categoria</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex w-fit rounded-full bg-white/5 border border-white/10 p-1">
        <button
          onClick={() => setActiveType('expense')}
          className={`rounded-full px-5 py-2 text-[11px] font-black uppercase tracking-wider transition ${
            activeType === 'expense'
              ? 'bg-[#F87171] text-black shadow-md'
              : 'text-white/50 hover:text-white'
          }`}
        >
          Despesas ({categories.filter((c) => c.type === 'expense').length})
        </button>
        <button
          onClick={() => setActiveType('income')}
          className={`rounded-full px-5 py-2 text-[11px] font-black uppercase tracking-wider transition ${
            activeType === 'income'
              ? 'bg-[#4ADE80] text-black shadow-md'
              : 'text-white/50 hover:text-white'
          }`}
        >
          Receitas ({categories.filter((c) => c.type === 'income').length})
        </button>
      </div>

      {/* Category List */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((cat) => (
          <div
            key={cat.id}
            className="rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-md space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl text-white font-bold"
                  style={{ backgroundColor: cat.color }}
                >
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="text-base font-black text-white">
                  {cat.name}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenCategoryModal(cat)}
                  className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
                  title="Editar Categoria"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDeleteCategory(cat.id)}
                  className="rounded-full p-2 text-white/40 hover:bg-rose-500/20 hover:text-[#F87171]"
                  title="Excluir"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Subcategories list */}
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">
                Subcategorias ({cat.subcategories.length})
              </p>
              {cat.subcategories.length === 0 ? (
                <p className="text-xs text-white/30 italic">Nenhuma subcategoria cadastrada.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub.id}
                      className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs font-bold text-white"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
