
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

function Notifications() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // LOAD NOTIFICATIONS
  const loadNotifications = async () => {
    try {
      setError("");

      const response = await fetch(
        "https://smarthire-so60.onrender.com/api/notifications/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications(data.notifications || []);
      } else {
        setError(data.message || "Unable to load notifications");
      }
    } catch (error) {
      console.error("Load notifications error:", error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadNotifications();
  }, [token]);

  // REAL-TIME NOTIFICATIONS
  useEffect(() => {
    if (!token) return;

    const socket = io("https://smarthire-so60.onrender.com", {
      auth: { token },
    });

    socket.on("new_notification", (newNotification) => {
      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) =>
            item.notification_id === newNotification.notification_id
        );

        if (alreadyExists) return previous;

        return [newNotification, ...previous];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  // COUNTS
  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const readCount = notifications.length - unreadCount;

  // FILTER NOTIFICATIONS
  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !item.is_read);
    }

    if (filter === "read") {
      return notifications.filter((item) => item.is_read);
    }

    return notifications;
  }, [notifications, filter]);

  // MARK ONE AS READ
  const handleMarkRead = async (notificationId) => {
    try {
      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications((previous) =>
          previous.map((item) =>
            item.notification_id === notificationId
              ? { ...item, is_read: true }
              : item
          )
        );
      }
    } catch (error) {
      console.error("Mark read error:", error);
    }
  };

  // MARK ALL AS READ
  const handleMarkAllRead = async () => {
    try {
      setActionLoading(true);

      const response = await fetch(
        "https://smarthire-so60.onrender.com/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications((previous) =>
          previous.map((item) => ({
            ...item,
            is_read: true,
          }))
        );
      }
    } catch (error) {
      console.error("Mark all read error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  // DELETE ONE NOTIFICATION
  const handleDelete = async (notificationId) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      const response = await fetch(
        `https://smarthire-so60.onrender.com/api/notifications/${notificationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications((previous) =>
          previous.filter(
            (item) => item.notification_id !== notificationId
          )
        );
      }
    } catch (error) {
      console.error("Delete notification error:", error);
    }
  };

  // CLEAR ALL NOTIFICATIONS
  const handleClearAll = async () => {
    if (!notifications.length) return;

    if (!window.confirm("Are you sure you want to delete all notifications?")) {
      return;
    }

    try {
      setActionLoading(true);

      const response = await fetch(
        "https://smarthire-so60.onrender.com/api/notifications/clear-all",
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setNotifications([]);
      }
    } catch (error) {
      console.error("Clear all error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  // DATE FORMAT
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // NOTIFICATION ICON
  const getIcon = (type, title) => {
    if (type === "application_status") {
      if (title.toLowerCase().includes("selected")) {
        return "🎉";
      }

      return "📋";
    }

    return "🔔";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-5 py-4 flex justify-between items-center">

          <h1
            onClick={() => navigate("/dashboard")}
            className="text-2xl font-extrabold text-blue-700 cursor-pointer"
          >
            SmartHire
          </h1>

          <button
            onClick={() => navigate("/dashboard")}
            className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
          >
            ← Dashboard
          </button>

        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-5xl mx-auto px-4 py-10">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-600 rounded-3xl p-8 text-white shadow-xl mb-8">

          <div className="flex flex-col sm:flex-row justify-between gap-5 items-start sm:items-center">

            <div>
              <p className="text-blue-100 text-sm font-semibold mb-2">
                STAY UPDATED
              </p>

              <h2 className="text-3xl sm:text-4xl font-extrabold">
                Notification Center
              </h2>

              <p className="text-blue-100 mt-2">
                All your application updates in one place.
              </p>
            </div>

            <div className="text-5xl">🔔</div>

          </div>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              Total Notifications
            </p>
            <h3 className="text-3xl font-bold text-gray-800 mt-2">
              {notifications.length}
            </h3>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              Unread Notifications
            </p>
            <h3 className="text-3xl font-bold text-blue-600 mt-2">
              {unreadCount}
            </h3>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              Read Notifications
            </p>
            <h3 className="text-3xl font-bold text-green-600 mt-2">
              {readCount}
            </h3>
          </div>

        </div>

        {/* NOTIFICATION LIST CONTAINER */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">

          {/* TOOLBAR */}
          <div className="p-5 sm:p-7 border-b border-gray-100">

            <div className="flex flex-col lg:flex-row justify-between gap-5">

              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Your Notifications
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Manage your application updates.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">

                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-semibold disabled:opacity-50"
                  >
                    ✓ Mark all read
                  </button>
                )}

                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-semibold disabled:opacity-50"
                  >
                    🗑 Clear all
                  </button>
                )}

              </div>
            </div>

            {/* FILTER BUTTONS */}
            <div className="flex flex-wrap gap-3 mt-6">

              {[
                { value: "all", label: "All", count: notifications.length },
                { value: "unread", label: "Unread", count: unreadCount },
                { value: "read", label: "Read", count: readCount },
              ].map((item) => (

                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                    filter === item.value
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {item.label} ({item.count})
                </button>

              ))}

            </div>
          </div>

          {/* NOTIFICATION CONTENT */}
          <div className="divide-y divide-gray-100">

            {loading ? (

              <div className="py-20 text-center">
                <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>

                <p className="text-gray-500 mt-4">
                  Loading notifications...
                </p>
              </div>

            ) : error ? (

              <div className="py-16 text-center">
                <p className="text-red-600 font-semibold">{error}</p>

                <button
                  onClick={loadNotifications}
                  className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Try again
                </button>
              </div>

            ) : filteredNotifications.length === 0 ? (

              <div className="py-20 text-center px-5">

                <div className="text-6xl mb-4">📭</div>

                <h3 className="text-xl font-bold text-gray-700">
                  {filter === "unread"
                    ? "No unread notifications"
                    : filter === "read"
                    ? "No read notifications"
                    : "No notifications yet"}
                </h3>

                <p className="text-gray-500 mt-2">
                  Your latest application updates will appear here.
                </p>

              </div>

            ) : (

              filteredNotifications.map((notification) => (

                <div
                  key={notification.notification_id}
                  className={`p-5 sm:p-6 flex gap-4 transition hover:bg-gray-50 ${
                    !notification.is_read ? "bg-blue-50/70" : "bg-white"
                  }`}
                >

                  {/* ICON */}
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl">
                    {getIcon(notification.type, notification.title)}
                  </div>

                  {/* DETAILS */}
                  <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap gap-2 items-center">

                      <h4 className="font-bold text-gray-800">
                        {notification.title}
                      </h4>

                      {!notification.is_read && (
                        <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                          NEW
                        </span>
                      )}

                    </div>

                    <p className="text-gray-600 text-sm mt-2 leading-relaxed">
                      {notification.message}
                    </p>

                    <div className="flex flex-wrap gap-3 items-center mt-3">

                      <span className="text-xs text-gray-400">
                        🕒 {formatDate(notification.created_at)}
                      </span>

                      <span className="text-xs text-gray-400">
                        {notification.type === "application_status"
                          ? "Application Update"
                          : "General Notification"}
                      </span>

                    </div>

                    {/* ACTIONS */}
                    <div className="flex flex-wrap gap-4 mt-4">

                      {!notification.is_read && (
                        <button
                          onClick={() =>
                            handleMarkRead(notification.notification_id)
                          }
                          className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        onClick={() =>
                          handleDelete(notification.notification_id)
                        }
                        className="text-sm text-red-500 hover:text-red-700 font-semibold"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

        {/* FOOTER */}
        <p className="text-center text-gray-400 text-sm mt-7">
          SmartHire · Stay informed about your placement journey.
        </p>

      </main>
    </div>
  );
}

export default Notifications;
