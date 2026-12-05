import { useCallback, useEffect, useState } from "react";
import { api, fmtDate } from "../api.js";

export default function NotificationBell({ user }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async (showLoading = false) => {
    if (!user?.id) return;
    if (showLoading) setLoading(true);
    try {
      const [list, count] = await Promise.all([
        api.get(`/api/notifications/user/${user.id}`),
        api.get(`/api/notifications/user/${user.id}/unread-count`),
      ]);
      setItems(Array.isArray(list.data) ? list.data : []);
      setUnread(Number(count.data) || 0);
      setError("");
    } catch {
      setError("Notifications are temporarily unavailable.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    refresh(true);
    const timer = window.setInterval(() => refresh(false), 20000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const markRead = async (item) => {
    if (item.readStatus) return;
    try {
      await api.put(`/api/notifications/${item.id}/read`);
      setItems((current) => current.map((n) => n.id === item.id ? { ...n, readStatus: true } : n));
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      setError("Could not update this notification.");
    }
  };

  const markAllRead = async () => {
    try {
      await api.put(`/api/notifications/user/${user.id}/read-all`);
      setItems((current) => current.map((n) => ({ ...n, readStatus: true })));
      setUnread(0);
    } catch {
      setError("Could not mark notifications as read.");
    }
  };

  return (
    <div className="notification-wrap">
      <button className="notification-trigger" type="button" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => { setOpen((value) => !value); if (!open) refresh(true); }}>
        <span aria-hidden="true">♧</span>
        <span className="notification-word">Notifications</span>
        {unread > 0 && <span className="notification-count">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <section className="notification-panel" aria-label="Notifications">
          <header className="notification-panel-head">
            <div><strong>Notifications</strong><p className="muted small-note">Updates about your adoption activity</p></div>
            {unread > 0 && <button className="text-link notification-action" type="button" onClick={markAllRead}>Mark all read</button>}
          </header>
          {error && <p className="notification-error" role="status">{error}</p>}
          {loading ? <p className="muted notification-empty">Loading…</p> : items.length === 0 ? (
            <p className="muted notification-empty">You're all caught up. New updates will appear here.</p>
          ) : (
            <ul className="notification-list">
              {items.map((item) => (
                <li key={item.id} className={`notification-item ${item.readStatus ? "read" : "unread"}`}>
                  <button type="button" onClick={() => markRead(item)}>
                    <span className="notification-dot" aria-hidden="true" />
                    <span className="notification-copy"><strong>{item.message}</strong><small>{item.type || "UPDATE"} · {fmtDate(item.createdAt)}</small></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
