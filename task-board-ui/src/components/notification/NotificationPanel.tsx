// in-app notification center — handout says polling is ok; real app should persist in db + mark read via api
import { useState, useEffect } from "react";
// import { requestCall } from "../../utils/request";
import { type NotifItem } from "../../types";

export default function NotificationPanel() {
  const [notifList, setNotifList] = useState<NotifItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const getNotifs = async () => {
    try {
      /* later: requestCall("/notifications") then res.json()
      const res = await requestCall("/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifList(data);
      }
      */

      // hardcoded for now (triggers like "comment", "assigned" would come from backend)
      const fakeData: NotifItem[] = [
        { id: "1", message: "Alice commented on your task", read: false, createdAt: new Date(Date.now() - 10000).toISOString() },
        { id: "2", message: "You were assigned to 'Schema Design'", read: false, createdAt: new Date(Date.now() - 50000).toISOString() }
      ];
      setNotifList(fakeData);

    } catch (err) {
      console.log("failed to get notifs", err);
    }
  };

  useEffect(() => {
    getNotifs();
    // poll every 5s — matches "polling acceptable" in pdf
    const interval = setInterval(() => {
      getNotifs();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // should PATCH read flag on server when we have real endpoints
  const markRead = (id: string) => {
    setNotifList(prev =>
      prev.map(n =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const unread = notifList.filter(n => !n.read);
  const unreadCount = unread.length;

  return (
    <div style={{ position: "relative" }}>
      
      <span
        onClick={() => setIsOpen(prev => !prev)}
        style={{
          cursor: "pointer",
          fontSize: "1.2rem",
          userSelect: "none",
          display: "inline-block",
          padding: "4px"
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{ color: "#ef4444", fontSize: "0.85rem", marginLeft: "4px", fontWeight: "bold" }}>
            ({unreadCount})
          </span>
        )}
      </span>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "32px",
            left: "0",
            width: "280px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "4px",
            padding: "10px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            zIndex: 100
          }}
        >
          <div style={{ fontSize: "0.95rem", marginBottom: "8px", fontWeight: "bold", color: "#374151" }}>
            Notifications
          </div>

          {notifList.length === 0 ? (
            <div style={{ fontSize: "0.85rem", color: "#9ca3af" }}>No new notifications</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {notifList.map(n => (
                <div
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  style={{
                    padding: "8px",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    borderRadius: "3px",
                    background: n.read ? "transparent" : "#f3f4f6",
                    color: n.read ? "#6b7280" : "#111827",
                    borderBottom: "1px solid #f3f4f6"
                  }}
                >
                  {n.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}