import { Bell, Check, X, Trash2 } from "lucide-react";

export default function NotificationsCenter({
  items = [],
  onToggleRead,
  onMarkAllRead,
  onClearAll,
  onDelete,
}) {
  const hasUnread = items.some((n) => !n.read);

  const typeColor = (t) => {
    switch (t) {
      case "booking":
        return "text-info";
      case "payment":
        return "text-success";
      case "system":
      default:
        return "text-warning";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-white text-2xl font-bold">Notifications</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            disabled={!hasUnread}
            className="px-3 py-2 text-sm rounded-lg border border-border text-white/90 hover:bg-surface-2 disabled:opacity-60"
          >
            Mark all as read
          </button>
          <button
            onClick={onClearAll}
            className="px-3 py-2 text-sm rounded-lg border border-border text-white/90 hover:bg-red-500/10 hover:border-red-500/30"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface/80 backdrop-blur divide-y divide-border">
        {items.length === 0 ? (
          <div className="p-8 text-center text-text-muted">
            You’re all caught up. No notifications.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex items-start gap-4 ${
                n.read ? "" : "bg-surface-2/40"
              }`}
            >
              <div className={`mt-0.5 ${typeColor(n.type)}`}>
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-white font-medium truncate">{n.title}</p>
                  <span className="text-xs text-text-subtle whitespace-nowrap">{n.time}</span>
                </div>
                <p className="text-text-muted mt-1 break-words">{n.message}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => onToggleRead?.(n.id)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-border text-white/90 hover:bg-surface-2"
                  >
                    {n.read ? (
                      <span className="inline-flex items-center gap-1">
                        <X className="w-3.5 h-3.5" />
                        Mark unread
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Mark read
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => onDelete?.(n.id)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-border text-white/90 hover:bg-red-500/10 hover:border-red-500/30 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
