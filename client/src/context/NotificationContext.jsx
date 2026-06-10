import { createContext, useContext, useState, useCallback } from 'react';
import NotificationCard from '../components/ui/NotificationCard';

const NotificationContext = createContext(null);

let nextId = 0;

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback(
    ({ message, type = 'warning', duration = 5000 }) => {
      const id = ++nextId;
      setNotifications((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }

      return id;
    },
    [dismiss]
  );

  return (
    <NotificationContext.Provider value={{ notify, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {notifications.map((n) => (
          <NotificationCard
            key={n.id}
            message={n.message}
            type={n.type}
            onClose={() => dismiss(n.id)}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification NotificationProvider içinde kullanılmalıdır');
  }
  return context;
};
