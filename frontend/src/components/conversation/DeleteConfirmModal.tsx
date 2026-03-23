import { DialogTitle } from '@headlessui/react';
import { AlertTriangle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';

interface DeleteConfirmModalProps {
  open: boolean;
  title: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function DeleteConfirmModal({ open, title, loading, onConfirm, onClose }: DeleteConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-full bg-red-500/10">
          <AlertTriangle size={20} className="text-red-400" />
        </div>
        <div>
          <DialogTitle className="text-lg font-semibold text-slate-50">
            Delete Conversation
          </DialogTitle>
          <p className="text-sm text-slate-400 mt-1">
            Are you sure you want to delete <span className="text-slate-200 font-medium">"{title}"</span>? This action cannot be undone.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-6">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          loading={loading}
          className="!bg-red-500 hover:!bg-red-400"
        >
          Delete
        </Button>
      </div>
    </Modal>
  );
}
