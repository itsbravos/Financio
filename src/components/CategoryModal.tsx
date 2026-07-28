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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-[#121212] p-6 shadow-2xl transition-all border border-white/10 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="text-lg font-black uppercase tracking-tight text-white">
            {categoryToEdit ? 'Editar Categoria' : 'Nova Categoria'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-full bg-white/5 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-full py-1.5 text-[10px] font-black uppercase tracking-wider transition ${
                type === 'expense'
                  ? 'bg-[#F87171] text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-full py-1.5 text-[10px] font-black uppercase tracking-wider transition ${
                type === 'income'
                  ? 'bg-[#4ADE80] text-black shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Nome da Categoria *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Pets, Assinaturas, Educação..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white focus:border-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
              Cor
            </label>
            <div className="mt-2 flex items-center gap-2">
              {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B', '#06B6D4', '#6B7280'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Subcategorias */}
          <div className="space-y-3 rounded-2xl bg-white/5 p-4 border border-white/5">
            <span className="text-xs font-black uppercase tracking-wider text-white">Subcategorias</span>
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
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white focus:border-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubcategory}
                className="rounded-xl bg-white px-3 py-1.5 text-xs font-black uppercase text-black hover:bg-slate-200 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {subcategories.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white border border-white/10"
                  >
                    <span>{sub.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubcategory(sub.id)}
                      className="text-white/40 hover:text-[#F87171]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white/50 hover:bg-white/10 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-slate-200 transition shadow-md"
            >
              Salvar Categoria
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
