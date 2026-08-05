const EmptyState = ({
  title = "No data available",
  message = "There is currently no information to display.",
  action = null,
}) => {
  return (
    <div className="state-card">
      <div className="state-card__icon">—</div>

      <h3>{title}</h3>

      <p>{message}</p>

      {action}
    </div>
  );
};

export default EmptyState;
