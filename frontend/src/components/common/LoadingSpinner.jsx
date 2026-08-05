const LoadingSpinner = ({ message = "Loading...", fullPage = false }) => {
  return (
    <div
      className={
        fullPage ? "loading-state loading-state--full" : "loading-state"
      }
      role="status"
    >
      <div className="loading-spinner" />

      <p>{message}</p>
    </div>
  );
};

export default LoadingSpinner;
