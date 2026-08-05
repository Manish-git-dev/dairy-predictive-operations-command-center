const RiskSummary = ({ summary }) => {
  const risk = summary ?? {};

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel__header">
        <div>
          <p className="dashboard-panel__eyebrow">Predictive Risk</p>

          <h2>Risk Overview</h2>
        </div>
      </div>

      <div className="risk-grid">
        <div className="risk-stat">
          <span>Total Risks</span>
          <strong>{risk.totalRisks ?? 0}</strong>
        </div>

        <div className="risk-stat">
          <span>Critical</span>
          <strong>{risk.critical ?? 0}</strong>
        </div>

        <div className="risk-stat">
          <span>High</span>
          <strong>{risk.high ?? 0}</strong>
        </div>

        <div className="risk-stat">
          <span>Medium</span>
          <strong>{risk.medium ?? 0}</strong>
        </div>

        <div className="risk-stat">
          <span>Low</span>
          <strong>{risk.low ?? 0}</strong>
        </div>

        <div className="risk-stat">
          <span>Open Anomalies</span>
          <strong>{risk.openAnomalies ?? 0}</strong>
        </div>
      </div>

      {(risk.totalRisks ?? 0) === 0 && (risk.openAnomalies ?? 0) === 0 && (
        <div className="dashboard-success-message">
          No active predictive risks or anomalies are currently reported.
        </div>
      )}
    </section>
  );
};

export default RiskSummary;
