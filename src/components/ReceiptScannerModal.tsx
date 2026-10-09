import React, { useState } from 'react';
import { X, Sparkles, Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Category, Account } from '../types';
import { API_BASE_URL } from '../utils/apiBase';

interface ReceiptScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: (data: {
    description: string;
    amount: number;
    date: string;
    categoryId: string;
    receiptUrl: string;
    notes?: string;
  }) => void;
  categories: Category[];
  accounts: Account[];
}

export const ReceiptScannerModal: React.FC<ReceiptScannerModalProps> = ({
  isOpen,
  onClose,
  onScanComplete,
  categories,
  accounts,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type || 'image/jpeg');
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!imagePreview) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/scan-receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview,
          mimeType,
        }),
      });

      const resData = await response.json();

      if (!resData.success) {
        throw new Error(resData.error || 'Erro ao processar imagem');
      }

      const parsed = resData.data;

      // Find best matching category by name
      const matchedCategory =
        categories.find(
          (c) => c.name.toLowerCase().includes((parsed.category || '').toLowerCase())
        ) || categories.find((c) => c.type === 'expense') || categories[0];

      onScanComplete({
        description: parsed.description || 'Comprovante Escaneado',
        amount: parsed.amount || 0,
        date: parsed.date || new Date().toISOString().split('T')[0],
        categoryId: matchedCategory.id,
        receiptUrl: imagePreview,
        notes: parsed.notes ? `IA Nota: ${parsed.notes}` : undefined,
      });

      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha ao analisar o comprovante. Verifique a imagem.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl transition-all border border-line text-fg">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold tracking-tight text-fg">Escanear Comprovante com IA</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-faint hover:bg-fg/10 hover:text-fg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted">
            Tire uma foto ou envie a imagem da nota fiscal ou recibo. A IA do Gemini lerá o valor, local, data e categoria!
          </p>

          {!imagePreview ? (
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line-strong p-8 text-center cursor-pointer hover:border-primary hover:bg-fg/5 transition">
              <Upload className="h-10 w-10 text-primary mb-2" />
              <span className="text-xs font-semibold text-fg">Clique para selecionar ou arraste a foto</span>
              <span className="mt-1 text-[11px] tabular-nums text-faint">PNG, JPG, WEBP (recibos, cupons fiscais, pix)</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-line">
              <img src={imagePreview} alt="Comprovante" className="max-h-60 w-full object-contain bg-black/40" />
              <button
                type="button"
                onClick={() => setImagePreview(null)}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-2 text-white hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 p-4 text-xs tabular-nums font-bold text-expense border border-rose-500/20">
              <AlertCircle className="h-4 w-4 shrink-0 text-expense" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-xs font-semibold text-muted hover:bg-fg/10 hover:text-fg"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!imagePreview || isLoading}
              onClick={handleScan}
              className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-50 transition shadow-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analisando...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Extrair Dados</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
