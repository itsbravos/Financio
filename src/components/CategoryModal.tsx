import React, { useState, useEffect } from 'react';
import { X, Tag, Plus, Trash2 } from 'lucide-react';
import { Category, CategoryType, Subcategory } from '../types';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (categoryData: Omit<Category, 'id'>, id?: string) => void;
  categoryToEdit?: Category | null;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categoryToEdit,
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('expense');
  const [color, setColor] = useState('#3B82F6');
  const [icon, setIcon] = useState('Tag');
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [newSubName, setNewSubName] = useState('');

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name);
      setType(categoryToEdit.type);
      setColor(categoryToEdit.color);
      setIcon(categoryToEdit.icon);
      setSubcategories(categoryToEdit.subcategories || []);
    } else {
      setName('');
      setType('expense');
      setColor('#3B82F6');
      setIcon('Tag');
      setSubcategories([]);
    }
    setNewSubName('');
  }, [categoryToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddSubcategory = () => {
    if (!newSubName.trim()) return;
    setSubcategories([
      ...subcategories,
      { id: `sub-${Date.now()}`, name: newSubName.trim() },
    ]);
    setNewSubName('');
  };

  const handleRemoveSubcategory = (subId: string) => {
    setSubcategories(subcategories.filter((s) => s.id !== subId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        name: name.trim(),
        type,
        color,
        icon,
        subcategories,
      },
      categoryToEdit?.id
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl transition-all border border-line text-fg">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="text-lg font-semibold tracking-tight text-fg">
            {categoryToEdit ? 'Editar Categoria' : 'Nova Categoria'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-faint hover:bg-fg/10 hover:text-fg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-full bg-fg/5 border border-line p-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-full py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
                type === 'expense'
                  ? 'bg-expense text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-full py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
                type === 'income'
                  ? 'bg-income text-on-primary shadow-sm'
                  : 'text-muted hover:text-fg'
              }`}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Nome da Categoria *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Pets, Assinaturas, Educação..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-fg/5 px-4 py-2.5 text-sm font-semibold text-fg focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-faint">
              Cor
            </label>
            <div className="mt-2 flex items-center gap-2">
              {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#06B6D4', '#6B7280'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? 'border-primary scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Subcategorias */}
          <div className="space-y-3 rounded-xl bg-fg/5 p-4 border border-line">
            <span className="text-xs font-semibold text-fg">Subcategorias</span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ex: Combustível, Uber..."
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubcategory();
                  }
                }}
                className="w-full rounded-xl border border-line bg-fg/5 px-3 py-1.5 text-xs text-fg focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubcategory}
                className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {subcategories.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-fg/10 px-3 py-1 text-xs font-semibold text-fg border border-line"
                  >
                    <span>{sub.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubcategory(sub.id)}
                      className="text-faint hover:text-expense"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-xs font-semibold text-muted hover:bg-fg/10 hover:text-fg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition shadow-sm"
            >
              Salvar Categoria
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
