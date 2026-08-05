const ResourceSummary = ({ summary }) => {
  const resource = summary ?? {};

  const utilisation =
    resource.utilisation ?? {};

  return (
    <section className="dashboard-panel">
      <div className="dashboard-panel__header">
        <div>
          <p className="dashboard-panel__eyebrow">
            Capacity
          </p>

          <h2>Resource Summary</h2>
        </div>
      </div>

      <div className="resource-summary-grid">
        <div>
          <span>Capacity Plans</span>

          <strong>
            {resource.totalPlans ?? 0}
          </strong>
        </div>

        <div>
          <span>
            Available Capacity
          </span>

          <strong>
            {resource.totalAvailableCapacity ??
              0}
          </strong>
        </div>

        <div>
          <span>Planned Workload</span>

          <strong>
            {resource.totalPlannedWorkload ??
              0}
          </strong>
        </div>

        <div>
          <span>Capacity Risks</span>

          <strong>
            {resource.capacityRisks ?? 0}
          </strong>
        </div>
      </div>

      <div className="utilisation-section">
        <div className="utilisation-section__header">
          <span>
            Overall utilisation
          </span>

          <strong>
            {utilisation.utilisationPercentage ??
              0}
            %
          </strong>
        </div>

        <progress
          max="100"
          value={Math.min(
            utilisation.utilisationPercentage ??
              0,
            100,
          )}
        />

        {utilisation.overloaded && (
          <p className="capacity-warning">
            Planned workload exceeds
            available capacity.
          </p>
        )}
      </div>
    </section>
  );
};

export default ResourceSummary;
