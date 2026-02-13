import { createContext, useContext, useState, useCallback } from 'react';
import CustomToast from '../components/toast/CustomToast';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((type, message, subText = '') => {
    const id = Date.now() + Math.random();
    
    const newToast = {
      id,
      type,
      message,
      subText,
      visible: false,
    };

    setToasts((prev) => [...prev, newToast]);

    // Trigger animation after mount
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, visible: true } : t))
      );
    }, 10);

    // Auto remove after duration
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, visible: false } : t))
      );
      setTimeout(() => removeToast(id), 400);
    }, 3500);

    return id;
  }, [removeToast]);

  const success = useCallback(
    (message, subText = 'Everything seems great') => {
      return showToast('success', message, subText);
    },
    [showToast]
  );

  const error = useCallback(
    (message, subText = 'Something went wrong') => {
      return showToast('error', message, subText);
    },
    [showToast]
  );

  const warning = useCallback(
    (message, subText = 'We think you should check it') => {
      return showToast('warning', message, subText);
    },
    [showToast]
  );

  const info = useCallback(
    (message, subText = 'You just should know this') => {
      return showToast('info', message, subText);
    },
    [showToast]
  );

  const value = {
    success,
    error,
    warning,
    info,
    showToast,
    removeToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container">
        {toasts.map((toast) => (
          <CustomToast
            key={toast.id}
            type={toast.type}
            message={toast.message}
            subText={toast.subText}
            visible={toast.visible}
            onClose={() => {
              setToasts((prev) =>
                prev.map((t) =>
                  t.id === toast.id ? { ...t, visible: false } : t
                )
              );
              setTimeout(() => removeToast(toast.id), 400);
            }}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};