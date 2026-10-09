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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
            Categorias & <span className="text-faint">Subcategorias</span>
          </h1>
          <p className="text-xs text-muted">
            Organize suas transações por categorias e subcategorias personalizadas.
          </p>
        </div>

        <button
          onClick={() => onOpenCategoryModal()}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Nova Categoria</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex w-fit rounded-full bg-fg/5 border border-line p-1">
        <button
          onClick={() => setActiveType('expense')}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
            activeType === 'expense'
              ? 'bg-expense text-on-primary shadow-sm'
              : 'text-muted hover:text-fg'
          }`}
        >
          Despesas ({categories.filter((c) => c.type === 'expense').length})
        </button>
        <button
          onClick={() => setActiveType('income')}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
            activeType === 'income'
              ? 'bg-income text-on-primary shadow-sm'
              : 'text-muted hover:text-fg'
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
            className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white font-bold"
                  style={{ backgroundColor: cat.color }}
                >
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-fg">
                  {cat.name}
                </h3>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenCategoryModal(cat)}
                  className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg"
                  title="Editar Categoria"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDeleteCategory(cat.id)}
                  className="rounded-full p-2 text-faint hover:bg-rose-500/20 hover:text-expense"
                  title="Excluir"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Subcategories list */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-faint mb-2">
                Subcategorias ({cat.subcategories.length})
              </p>
              {cat.subcategories.length === 0 ? (
                <p className="text-xs text-faint italic">Nenhuma subcategoria cadastrada.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub.id}
                      className="rounded-full bg-fg/5 border border-line px-3 py-1 text-xs font-bold text-fg"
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
