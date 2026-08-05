const KpiCard = ({ title, value, subtitle, trend, trendDirection }) => {
  return (
    <article className="kpi-card">
      <p className="kpi-card__title">{title}</p>

      <div className="kpi-card__value">{value ?? "—"}</div>

      <div className="kpi-card__footer">
        {subtitle && <span>{subtitle}</span>}

        {trend && (
          <span
            className={`kpi-card__trend ${
              trendDirection ? `kpi-card__trend--${trendDirection}` : ""
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </article>
  );
};

export default KpiCard;
