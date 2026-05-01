import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import { toast } from "../components/Toast";

const EMPTY_FORM = { title: "", description: "", status: "todo", priority: "medium" };

export default function Dashboard() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchTasks = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const params = { page, limit: 9 };
        if (statusFilter) params.status = statusFilter;
        if (priorityFilter) params.priority = priorityFilter;

        const { data } = await api.get("/tasks", { params });
        setTasks(data.tasks);
        setPagination(data.pagination);
      } catch {
        toast("Failed to load tasks", "error");
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, priorityFilter]
  );

  useEffect(() => {
    fetchTasks(1);
  }, [fetchTasks]);

  const openCreate = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  const handleFormChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingTask) {
        const { data } = await api.put(`/tasks/${editingTask._id}`, form);
        setTasks((prev) =>
          prev.map((t) => (t._id === editingTask._id ? data.task : t))
        );
        toast("Task updated", "success");
      } else {
        const { data } = await api.post("/tasks", form);
        setTasks((prev) => [data.task, ...prev]);
        toast("Task created", "success");
      }
      closeModal();
    } catch (err) {
      const msg = err.response?.data?.message || "Could not save task";
      toast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast("Task deleted", "success");
    } catch {
      toast("Could not delete task", "error");
    }
  };

  const counts = {
    total: pagination.total,
    done: tasks.filter((t) => t.status === "done").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
  };

  return (
    <>
      <div className="dashboard container">
        <div className="dashboard__header">
          <div>
            <h1>My Tasks</h1>
            <p>Welcome back, {user?.name}. Here's what's on your plate.</p>
          </div>
          <button id="create-task-btn" className="btn btn-accent" onClick={openCreate}>
            + New Task
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-card__label">Total tasks</div>
            <div className="stat-card__value">{counts.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">In progress</div>
            <div className="stat-card__value" style={{ color: "var(--clr-warning)" }}>
              {counts.inProgress}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Completed</div>
            <div className="stat-card__value" style={{ color: "var(--clr-accent)" }}>
              {counts.done}
            </div>
          </div>
        </div>

        <div className="filter-bar">
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select
            id="filter-priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: "2.5rem" }}>📋</div>
            <p>No tasks yet. Create your first one!</p>
          </div>
        ) : (
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`btn btn-ghost btn-sm ${p === pagination.page ? "active" : ""}`}
                onClick={() => fetchTasks(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingTask ? "Edit Task" : "New Task"}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label htmlFor="task-title">Title *</label>
                <input
                  id="task-title"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Task title"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="task-desc">Description</label>
                <textarea
                  id="task-desc"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Optional details..."
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select id="task-status" name="status" value={form.status} onChange={handleFormChange}>
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select id="task-priority" name="priority" value={form.priority} onChange={handleFormChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="modal__footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button id="save-task-btn" type="submit" className="btn btn-accent" disabled={saving}>
                  {saving ? "Saving..." : editingTask ? "Save changes" : "Create task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
