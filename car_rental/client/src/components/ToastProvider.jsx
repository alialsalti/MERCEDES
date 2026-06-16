import { useCallback, useMemo, useState } from 'react';
import './ToastProvider.css';
import { ToastContext } from './toast-context';

const DEFAULT_DURATION = 4200;

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = DEFAULT_DURATION }) => {
      if (!message) {
        return null;
      }

      const id = createId();
      setToasts((prev) => [...prev, { id, type, title, message }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast],
  );

  const contextValue = useMemo(
    () => ({
      showToast,
      success: (message, options = {}) => showToast({ type: 'success', message, ...options }),
      error: (message, options = {}) => showToast({ type: 'error', message, ...options }),
      info: (message, options = {}) => showToast({ type: 'info', message, ...options }),
    }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="toast-stack">
        {toasts.map((toast) => (
          <article key={toast.id} className={`toast toast-${toast.type}`} role="status" aria-live="polite">
            <div className="toast-content">
              {toast.title && <span className="toast-title">{toast.title}</span>}
              <p>{toast.message}</p>
            </div>
            <button className="toast-close" onClick={() => removeToast(toast.id)} aria-label="Dismiss notification">
              x
            </button>
          </article>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
