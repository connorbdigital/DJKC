// @ts-nocheck
"use client";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useUser from "@/utils/useUser";

/**
 * Real-time notification bell with fast polling (5s) — feels instant
 * without needing websockets. Only polls when the user is signed in.
 */
export default function NotificationBell() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const { data: user } = useUser();

  // Fast polling — 5s gives near-real-time feel (only when signed in)
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await fetch("/api/notifications");
      if (!res.ok) throw new Error("Failed to load notifications");
      return res.json();
    },
    refetchInterval: 5000,
    refetchIntervalInBackground: true,
    enabled: !!user,
  });

  const notifications = data?.notifications || [];
  const unreadCount =
    data?.unread_count || notifications.filter((n) => !n.is_read).length;

  // Mark all read when panel opens
  const markAllRead = async () => {
    try {
      await fetch("/api/notifications/mark-all-read", { method: "POST" });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    } catch (e) {
      console.error("Mark all read failed:", e);
    }
  };

  const markRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: "PATCH" });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    } catch (e) {
      console.error("Mark read failed:", e);
    }
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={panelRef} style={{ position: "relative" }}>
      <button
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && unreadCount > 0) markAllRead();
        }}
        aria-label="Notifications"
        style={{
          position: "relative",
          width: "40px",
          height: "40px",
          borderRadius: "12px",
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          cursor: "pointer",
          fontSize: "17px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-4px",
              right: "-4px",
              minWidth: "18px",
              height: "18px",
              background: "#ef4444",
              borderRadius: "10px",
              fontSize: "10px",
              fontWeight: 800,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 4px",
              boxShadow: "0 2px 8px rgba(239,68,68,0.5)",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: "340px",
            maxHeight: "420px",
            background: "#0f0f20",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            zIndex: 100,
          }}
        >
          <div
            style={{
              padding: "14px 18px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ color: "#fff", fontSize: "14px", fontWeight: 700 }}>
              Notifications
            </span>
            {unreadCount > 0 && (
              <span style={{ fontSize: "11px", color: "#c084fc" }}>
                {unreadCount} new
              </span>
            )}
          </div>
          <div style={{ maxHeight: "340px", overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center" }}>
                <div style={{ fontSize: "36px", marginBottom: "8px" }}>🔕</div>
                <p
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: "13px",
                    margin: 0,
                  }}
                >
                  All caught up
                </p>
              </div>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && markRead(n.id)}
                  style={{
                    padding: "14px 18px",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: n.is_read
                      ? "transparent"
                      : "rgba(147,51,234,0.06)",
                    cursor: n.is_read ? "default" : "pointer",
                    display: "flex",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: n.is_read ? "transparent" : "#9333ea",
                      marginTop: "6px",
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        color: "#fff",
                        fontSize: "13px",
                        fontWeight: n.is_read ? 400 : 600,
                        margin: "0 0 2px",
                      }}
                    >
                      {n.title}
                    </p>
                    {n.message && (
                      <p
                        style={{
                          color: "rgba(255,255,255,0.5)",
                          fontSize: "12px",
                          margin: 0,
                          lineHeight: 1.5,
                        }}
                      >
                        {n.message}
                      </p>
                    )}
                    <p
                      style={{
                        color: "rgba(255,255,255,0.3)",
                        fontSize: "11px",
                        margin: "4px 0 0",
                      }}
                    >
                      {new Date(n.created_at).toLocaleString("en-GB", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div
            style={{
              padding: "10px 18px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <a
              href="/notifications"
              style={{ color: "#c084fc", fontSize: "13px", fontWeight: 600 }}
            >
              View all notifications →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
