import { useEffect, useState } from "react";
import api from "../api/axios";
import { toast } from "../components/Toast";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data.users);
    } catch {
      toast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/tasks");
      setTasks(data.tasks);
    } catch {
      toast("Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    else fetchAllTasks();
  }, [activeTab]);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their tasks?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast("User deleted", "success");
    } catch (err) {
      toast(err.response?.data?.message || "Delete failed", "error");
    }
  };

  return (
    <div className="dashboard container">
      <div className="dashboard__header">
        <div>
          <h1>Admin Panel</h1>
          <p>Manage all users and tasks across the platform.</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-card__label">Total users</div>
          <div className="stat-card__value">{users.length || "—"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Total tasks</div>
          <div className="stat-card__value">{tasks.length || "—"}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          id="tab-users"
          className={`tab ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
        <button
          id="tab-tasks"
          className={`tab ${activeTab === "tasks" ? "active" : ""}`}
          onClick={() => setActiveTab("tasks")}
        >
          All Tasks
        </button>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : activeTab === "users" ? (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td style={{ color: "var(--clr-text-muted)" }}>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === "admin" ? "badge--admin" : ""}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ color: "var(--clr-text-muted)", fontSize: "0.82rem" }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    {u.role !== "admin" && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteUser(u._id, u.name)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="empty-state" style={{ padding: "2rem" }}>
              No users found.
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t._id}>
                  <td>{t.title}</td>
                  <td style={{ color: "var(--clr-text-muted)" }}>
                    {t.owner?.name || "Unknown"}
                  </td>
                  <td>
                    <span className={`pill pill--${t.status}`}>{t.status}</span>
                  </td>
                  <td>
                    <span className={`pill pill--${t.priority}`}>{t.priority}</span>
                  </td>
                  <td style={{ color: "var(--clr-text-muted)", fontSize: "0.82rem" }}>
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <div className="empty-state" style={{ padding: "2rem" }}>
              No tasks found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
