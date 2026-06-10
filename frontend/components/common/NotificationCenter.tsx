import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { Notification, NotificationType, User } from '../../types';
import { NotificationService } from '../../services/notificationService';

interface NotificationCenterProps {
  user: User;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ user }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<Notification | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    const data = await NotificationService.getNotifications(user);
    // Check if there's a new unread notification that is very recent (simulating real-time push)
    const latest = data[0];
    if (latest && !latest.isRead && new Date(latest.timestamp).getTime() > Date.now() - 5000 && latest.id !== toast?.id) {
      // Only toast if we haven't toasted this ID yet
      if (latest.id !== prevLatestId.current) {
        setToast(latest);
        prevLatestId.current = latest.id;
      }
    }
    setNotifications(data);
  };

  // Track previous latest to avoid duplicate toasts on poll
  const prevLatestId = useRef<string | null>(null);

  useEffect(() => {
    fetchNotifications();
    // Poll for "Real-time" updates every 5 seconds
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleMarkRead = async (id: string) => {
    await NotificationService.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
          <div className="p-3 border-b bg-gray-50 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-700">Notifications</h3>
            {unreadCount > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{unreadCount} New</span>}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-400 text-sm">No notifications</div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  className={`p-3 border-b last:border-0 hover:bg-gray-50 transition-colors cursor-pointer ${!n.isRead ? 'bg-blue-50/50' : ''}`}
                  onClick={() => handleMarkRead(n.id)}
                >
                  <div className="flex gap-3">
                    <div className="mt-1">
                      <NotificationIcon type={n.type} />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-in">
          <div className="bg-white rounded-lg shadow-2xl p-4 border-l-4 border-blue-500 w-80 flex gap-3 relative">
            <button onClick={() => setToast(null)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
            <NotificationIcon type={toast.type} />
            <div>
              <h4 className="font-semibold text-gray-900 text-sm">New Notification</h4>
              <p className="text-sm text-gray-600 mt-1">{toast.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NotificationIcon = ({ type }: { type: NotificationType }) => {
  switch (type) {
    case NotificationType.SUCCESS: return <CheckCircle className="text-green-500" size={18} />;
    case NotificationType.ALERT: return <AlertTriangle className="text-red-500" size={18} />;
    case NotificationType.WARNING: return <AlertTriangle className="text-orange-500" size={18} />;
    default: return <Info className="text-blue-500" size={18} />;
  }
};