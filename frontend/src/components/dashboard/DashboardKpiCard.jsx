const DashboardKpiCard = ({
  title,
  value,
  unit,
  description,
}) => {
  const displayValue =
    value === null ||
    value === undefined ||
    value === ""
      ? "—"
      : value;

  return (
    <article className="dashboard-kpi-card">
      <p className="dashboard-kpi-card__title">
        {title}
      </p>

      <div className="dashboard-kpi-card__value">
        <span>{displayValue}</span>

        {unit && displayValue !== "—" && (
          <small>{unit}</small>
        )}
      </div>

      {description && (
        <p className="dashboard-kpi-card__description">
          {description}
        </p>
      )}
    </article>
  );
};

export default DashboardKpiCard;
