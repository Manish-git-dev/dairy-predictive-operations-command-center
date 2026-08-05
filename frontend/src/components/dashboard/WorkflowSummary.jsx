const formatWorkflowName = (value) => {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
};

const WorkflowSummary = ({ summary }) => {
  const totals = summary?.totals ?? {};

  const workflows =
    summary?.workflows &&
    typeof summary.workflows === "object"
      ? summary.workflows
      : {};

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel__header">
        <div>
          <p className="dashboard-panel__eyebrow">
            Operations
          </p>

          <h2>Workflow Summary</h2>
        </div>
      </div>

      <div className="workflow-totals">
        <div>
          <span>Total</span>
          <strong>{totals.total ?? 0}</strong>
        </div>

        <div>
          <span>Open</span>
          <strong>{totals.open ?? 0}</strong>
        </div>

        <div>
          <span>In Progress</span>
          <strong>
            {totals.inProgress ?? 0}
          </strong>
        </div>

        <div>
          <span>Closed</span>
          <strong>{totals.closed ?? 0}</strong>
        </div>
      </div>

      <div className="workflow-list">
        {Object.entries(workflows).map(
          ([workflowType, data]) => (
            <div
              className="workflow-row"
              key={workflowType}
            >
              <div>
                <strong>
                  {formatWorkflowName(
                    workflowType,
                  )}
                </strong>

                <span>
                  {data?.total ?? 0} tasks
                </span>
              </div>

              <div className="workflow-row__metrics">
                <span>
                  Open {data?.open ?? 0}
                </span>

                <span>
                  Active{" "}
                  {data?.inProgress ?? 0}
                </span>

                <span>
                  Breached{" "}
                  {data?.breached ?? 0}
                </span>
              </div>
            </div>
          ),
        )}

        {Object.keys(workflows).length ===
          0 && (
          <p className="dashboard-empty">
            No workflow information is
            available.
          </p>
        )}
      </div>
    </section>
  );
};

export default WorkflowSummary;
