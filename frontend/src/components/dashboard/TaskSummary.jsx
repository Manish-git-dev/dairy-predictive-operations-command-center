import StatusBadge from "../common/StatusBadge";

const TaskSummary = ({ tasks = [] }) => {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel__header">
        <h2>Priority Tasks</h2>
      </div>

      {tasks.length === 0 ? (
        <p className="dashboard-panel__empty">No priority tasks available.</p>
      ) : (
        <div className="task-summary">
          {tasks.map((task) => (
            <article key={task.id} className="task-summary__item">
              <div>
                <strong>{task.title || task.name || "Task"}</strong>

                {task.assignee && <p>Assigned to {task.assignee}</p>}
              </div>

              <StatusBadge status={task.priority || task.status} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default TaskSummary;
