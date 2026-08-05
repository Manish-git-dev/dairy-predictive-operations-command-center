import Button from "./Button";

const ErrorState = ({
  title = "Something went wrong",
  message = "Unable to load the requested information.",
  onRetry,
}) => {
  return (
    <div className="state-card state-card--error">
      <div className="state-card__icon">!</div>

      <h3>{title}</h3>

      <p>{message}</p>

      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
