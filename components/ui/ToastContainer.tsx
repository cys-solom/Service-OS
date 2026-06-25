'use client';

import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore();

  if (!toasts.length) return null;

  return (
    <div id="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type} animate-fade-up`}>
          <span className="toast-icon">
            {toast.type === 'success' ? <Icon name="check" size={14} /> :
             toast.type === 'error'   ? <Icon name="warning" size={14} /> :
             <Icon name="info" size={14} />}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => removeToast(toast.id)}>
            <Icon name="close" size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}

