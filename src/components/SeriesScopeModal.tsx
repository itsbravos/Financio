import React from 'react';
import { X } from 'lucide-react';

export type SeriesScope = 'one' | 'future' | 'all';

interface SeriesScopeModalProps {
  isOpen: boolean;
  kind: 'edit' | 'delete';
  onChoose: (scope: SeriesScope) => void;
  onCancel: () => void;
}

export const SeriesScopeModal: React.FC<SeriesScopeModalProps> = ({ isOpen, kind, onChoose, onCancel }) => {
  if (!isOpen) return null;

  const isDelete = kind === 'delete';
  const options: { scope: SeriesScope; title: string; hint: string }[] = [
    {
      scope: 'one',
      title: 'Só este lançamento',
      hint: isDelete ? 'Os demais da série continuam como estão' : 'A alteração vale apenas para este',
    },
    {
      scope: 'future',
      title: 'Este e os próximos',
      hint: 'Inclui os lançamentos da série com data posterior a este',
    },
    {
      scope: 'all',
      title: 'Todos da série',
      hint: 'Inclui também os anteriores',
    },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-xl border border-line text-fg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-fg">
              {isDelete ? 'Excluir lançamento da série' : 'Alterar lançamento da série'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Este lançamento faz parte de um recorrente ou parcelamento.
              {!isDelete && ' Datas e situação (pago/pendente) de cada um não são alteradas.'}
            </p>
          </div>
          <button onClick={onCancel} title="Cancelar" className="rounded-full p-2 text-faint hover:bg-fg/10 hover:text-fg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {options.map((option) => (
            <button
              key={option.scope}
              onClick={() => onChoose(option.scope)}
              className={`w-full rounded-xl border border-line bg-fg/5 px-4 py-3 text-left transition ${
                isDelete ? 'hover:border-expense hover:bg-expense/10' : 'hover:border-primary hover:bg-primary/10'
              }`}
            >
              <span className="block text-sm font-semibold text-fg">{option.title}</span>
              <span className="block text-[11px] text-muted">{option.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
