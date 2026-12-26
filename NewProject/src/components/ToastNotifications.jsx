import { useEffect, useState } from "react";
import Icon from "./Icon";

const TOAST_DURATION = 3000;
const EXIT_DURATION = 180;

function Toast({ notification, onDismiss }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (exiting) {
      const timer = setTimeout(() => onDismiss(notification.id), EXIT_DURATION);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setExiting(true), TOAST_DURATION - EXIT_DURATION);
    return () => clearTimeout(timer);
  }, [exiting, notification.id, onDismiss]);

  return (
    <div className={`toast${exiting ? " toast-exiting" : ""}`}>
      <div className="toast-message" role="status">
        <span className="toast-success"><Icon name="checkCircle" size={20}/></span>
        <span>{notification.message}</span>
      </div>
      <button type="button" className="icon-button toast-dismiss" aria-label="Dismiss notification" onClick={() => setExiting(true)}>
        <Icon name="close" size={16}/>
      </button>
    </div>
  );
}

export default function ToastNotifications({ notifications, onDismiss }) {
  return (
    <div className="toast-stack" aria-label="Notifications">
      {notifications.map(notification => <Toast key={notification.id} notification={notification} onDismiss={onDismiss}/>)}
    </div>
  );
}
