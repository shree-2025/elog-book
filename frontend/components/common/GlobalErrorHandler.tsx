import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { XCircle, X, CheckCircle2 } from 'lucide-react';

interface Notification {
  message: string;
  type: 'success' | 'error';
}

interface NotificationContextType {
  showError: (message: string) => void;
  showSuccess: (message: string) => void;
  addNotification: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}


const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notification, setNotification] = useState<Notification | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    // Auto-dismiss after 5 seconds
    setTimeout(() => setNotification(null), 5000);
  };

  const showError = (message: string) => showNotification(message, 'error');
  const showSuccess = (message: string) => showNotification(message, 'success');

  // Global Promise Rejection Handler
  useEffect(() => {
    const handleRejection = (event: PromiseRejectionEvent) => {
      const message = event.reason?.message || "An unexpected network or system error occurred.";
      showError(message);
    };

    window.addEventListener('unhandledrejection', handleRejection);
    return () => window.removeEventListener('unhandledrejection', handleRejection);
  }, []);

  const addNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    if (type === 'error' || type === 'warning') showError(message);
    else showSuccess(message);
  };

  return (
    <NotificationContext.Provider value={{ showError, showSuccess, addNotification }}>

      {children}
      {notification && createPortal(
        <div 
          className="fixed bottom-10 left-1/2 transform -translate-x-1/2 animate-fade-in-up"
          style={{ zIndex: 999999 }}
        >
          <div className={`${notification.type === 'success' ? 'bg-emerald-600 border-emerald-400' : 'bg-red-600 border-red-400'
            } text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[350px] border-2 backdrop-blur-md bg-opacity-95`}>
            {notification.type === 'success' ? (
              <div className="bg-white/20 p-2 rounded-full">
                <CheckCircle2 size={24} className="text-white" />
              </div>
            ) : (
              <div className="bg-white/20 p-2 rounded-full">
                <XCircle size={24} className="text-white" />
              </div>
            )}
            <div className="flex-1">
              <h4 className="font-black text-[10px] uppercase tracking-[0.2em] mb-0.5 opacity-80">
                {notification.type === 'success' ? 'Success' : 'System Error'}
              </h4>
              <p className="text-sm font-bold tracking-tight">{notification.message}</p>
            </div>
            <button onClick={() => setNotification(null)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>,
        document.body
      )}
    </NotificationContext.Provider>
  );
};

// Re-export as ErrorProvider for backward compatibility (optional but safer during refactor)
export const ErrorProvider = NotificationProvider;
export const useError = useNotification;

// Error Boundary Class Component for catching rendering errors
interface BoundaryState {
  hasError: boolean;
}

interface BoundaryProps {
  children: ReactNode;
}

export class GlobalErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    (this as any).state = { hasError: false };
  }

  static getDerivedStateFromError(): any {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught rendering error:", error, errorInfo);
  }

  render() {
    if ((this as any).state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full text-center border-t-4 border-red-600">
            <div className="mb-4 flex justify-center">
              <div className="bg-red-100 p-3 rounded-full">
                <XCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-600 mb-6 text-sm">The application encountered a critical error. We have logged this issue.</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-red-600 text-white px-4 py-2.5 rounded hover:bg-red-700 font-medium transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return (this as any).props.children;
  }
}