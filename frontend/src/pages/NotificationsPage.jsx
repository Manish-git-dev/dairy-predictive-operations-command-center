import { useCallback, useEffect, useState } from "react";

import {
  clearNotifications,
  getNotifications,
  getUnreadCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../api/notificationsApi";

const formatDate = (value) => {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleString();
};

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [selectedIds, setSelectedIds] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] = useState("");

  const loadNotifications =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const [
          notificationsResponse,
          unreadResponse,
        ] = await Promise.all([
          getNotifications(),
          getUnreadCount(),
        ]);

        setNotifications(
          Array.isArray(
            notificationsResponse.data,
          )
            ? notificationsResponse.data
            : [],
        );

        setUnreadCount(
          Number(
            unreadResponse.data?.count || 0,
          ),
        );

        setSelectedIds([]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error
              ?.message ||
            err.message ||
            "Unable to load notifications",
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleSelect = (id) => {
    setSelectedIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter(
          (item) => item !== id,
        );
      }

      return [...previous, id];
    });
  };

  const handleMarkRead = async (id) => {
    try {
      setProcessing(true);
      setError("");

      await markNotificationAsRead(id);

      await loadNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error
            ?.message ||
          err.message ||
          "Unable to mark notification as read",
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setProcessing(true);
      setError("");

      await markAllNotificationsAsRead();

      await loadNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error
            ?.message ||
          err.message ||
          "Unable to mark notifications as read",
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleClearSelected = async () => {
    if (selectedIds.length === 0) {
      return;
    }

    try {
      setProcessing(true);
      setError("");

      await clearNotifications(
        selectedIds,
      );

      await loadNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error
            ?.message ||
          err.message ||
          "Unable to clear notifications",
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>

          <p>
            Review operational alerts, task
            assignments and system messages.
          </p>
        </div>

        <button
          type="button"
          onClick={loadNotifications}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <section className="card">
        <div className="page-header">
          <div>
            <h2>
              Notification Centre
            </h2>

            <p>
              Unread:{" "}
              <strong>{unreadCount}</strong>
            </p>
          </div>

          <div className="actions">
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={
                processing ||
                unreadCount === 0
              }
            >
              Mark All Read
            </button>

            <button
              type="button"
              onClick={handleClearSelected}
              disabled={
                processing ||
                selectedIds.length === 0
              }
            >
              Clear Selected
            </button>
          </div>
        </div>

        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <h3>No notifications</h3>

            <p>
              You currently have no
              notifications.
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map(
              (notification) => (
                <article
                  className="notification-item"
                  key={notification.id}
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(
                        notification.id,
                      )}
                      onChange={() =>
                        handleSelect(
                          notification.id,
                        )
                      }
                      aria-label={`Select ${notification.title}`}
                    />
                  </div>

                  <div className="notification-content">
                    <div className="page-header">
                      <div>
                        <h3>
                          {notification.title}
                        </h3>

                        <span className="badge">
                          {notification.severity}
                        </span>
                      </div>

                      <span className="muted">
                        {formatDate(
                          notification.created_at,
                        )}
                      </span>
                    </div>

                    <p>
                      {notification.message}
                    </p>

                    <p className="muted">
                      Type:{" "}
                      {notification.type}
                    </p>

                    <p className="muted">
                      Status:{" "}
                      {notification.status}
                    </p>

                    {notification.status ===
                      "UNREAD" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkRead(
                            notification.id,
                          )
                        }
                        disabled={processing}
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </section>
    </main>
  );
}
