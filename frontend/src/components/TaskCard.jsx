export default function TaskCard({ task, onEdit, onDelete }) {
  return (
    <div className="card task-card">
      <div className="task-card__title">{task.title}</div>

      {task.description && (
        <div className="task-card__desc">{task.description}</div>
      )}

      <div className="task-card__meta">
        <span className={`pill pill--${task.status}`}>{task.status}</span>
        <span className={`pill pill--${task.priority}`}>{task.priority}</span>
      </div>

      <div className="task-card__actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(task._id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
