import EmptyState from "../common/EmptyState";
import StatusBadge from "../common/StatusBadge";

const AlertPanel = ({ alerts = [], title = "Operational Alerts" }) => {
  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel__header">
        <h2>{title}</h2>
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          title="No active alerts"
          message="No operational alerts require attention."
        />
      ) : (
        <div className="alert-list">
          {alerts.map((alert) => (
            <article key={alert.id} className="alert-list__item">
              <div>
                <strong>
                  {alert.title || alert.name || "Operational Alert"}
                </strong>

                {alert.message && <p>{alert.message}</p>}
              </div>

              <StatusBadge status={alert.severity || alert.status} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default AlertPanel;
