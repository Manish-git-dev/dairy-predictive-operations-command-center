const formatDate = (value) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
};

const KpiTrends = ({ trends }) => {
  const rows = Array.isArray(trends)
    ? trends
    : [];

  return (
    <section className="dashboard-panel dashboard-panel--wide">
      <div className="dashboard-panel__header">
        <div>
          <p className="dashboard-panel__eyebrow">
            Performance
          </p>

          <h2>KPI Trends</h2>
        </div>

        <span className="dashboard-record-count">
          {rows.length} snapshots
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="dashboard-empty">
          No KPI trend information is
          available for this period.
        </p>
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Snapshot</th>
                <th>Collection</th>
                <th>Fat %</th>
                <th>SNF %</th>
                <th>Rejection</th>
                <th>Yield</th>
                <th>Spoilage</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={
                    row.id ??
                    row.snapshot_time ??
                    index
                  }
                >
                  <td>
                    {formatDate(
                      row.snapshot_time,
                    )}
                  </td>

                  <td>
                    {row.collection_volume ??
                      "—"}
                  </td>

                  <td>
                    {row.fat_percentage ??
                      "—"}
                  </td>

                  <td>
                    {row.snf_percentage ??
                      "—"}
                  </td>

                  <td>
                    {row.rejection_rate ??
                      "—"}
                  </td>

                  <td>
                    {row.plant_yield ??
                      "—"}
                  </td>

                  <td>
                    {row.spoilage_rate ??
                      "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default KpiTrends;
