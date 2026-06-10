export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

class ToastService {
  private toasts: ToastMessage[] = [];
  private listeners: ((toasts: ToastMessage[]) => void)[] = [];

  subscribe(listener: (toasts: ToastMessage[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.toasts]));
  }

  private addToast(toast: Omit<ToastMessage, 'id'>) {
    const id = Date.now().toString();
    const newToast: ToastMessage = { ...toast, id, duration: toast.duration || 4000 };
    this.toasts.push(newToast);
    this.notifyListeners();

    // Auto remove after duration
    setTimeout(() => {
      this.removeToast(id);
    }, newToast.duration);
  }

  removeToast(id: string) {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.notifyListeners();
  }

  success(title: string, message: string) {
    this.addToast({ type: 'success', title, message });
  }

  error(title: string, message: string) {
    this.addToast({ type: 'error', title, message, duration: 6000 });
  }

  warning(title: string, message: string) {
    this.addToast({ type: 'warning', title, message });
  }

  info(title: string, message: string) {
    this.addToast({ type: 'info', title, message });
  }

  getToasts(): ToastMessage[] {
    return [...this.toasts];
  }
}

export const toastService = new ToastService();
