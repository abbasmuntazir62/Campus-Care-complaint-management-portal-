import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      const id = ++toastIdCounter;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const toast = {
    success: (message, title = 'Success') =>
      showToast({ type: 'success', title, message }),
    error: (message, title = 'Action Failed') =>
      showToast({ type: 'error', title, message, duration: 6000 }),
    info: (message, title = 'Notice') =>
      showToast({ type: 'info', title, message }),
  };

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const isSuccess = item.type === 'success';
          const isError = item.type === 'error';
          const Icon = isSuccess
            ? CheckCircle2
            : isError
              ? AlertCircle
              : Info;

          return (
            <div
              key={item.id}
              className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg ${
                isSuccess
                  ? 'border-emerald-200'
                  : isError
                    ? 'border-red-200'
                    : 'border-blue-200'
              }`}
            >
              <Icon
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  isSuccess
                    ? 'text-emerald-600'
                    : isError
                      ? 'text-red-600'
                      : 'text-blue-600'
                }`}
              />
              <div className="min-w-0 flex-1">
                {item.title && (
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                )}
                <p className="mt-0.5 text-sm leading-snug text-slate-600">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
