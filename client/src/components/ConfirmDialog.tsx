import { AlertTriangle, Loader2 } from 'lucide-react';
import { Modal } from './Modal';

export function ConfirmDialog({ open, title, description, confirmLabel = 'Delete', loading, onClose, onConfirm }: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="sm">
      <div className="flex gap-4 rounded-xl border border-orange-400/15 bg-orange-400/5 p-4">
        <AlertTriangle className="h-5 w-5 shrink-0 text-orange-400" />
        <p className="text-sm leading-6 text-slate-300">{description}</p>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button className="button-secondary" onClick={onClose} disabled={loading}>Cancel</button>
        <button className="button-danger" onClick={onConfirm} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}{confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
