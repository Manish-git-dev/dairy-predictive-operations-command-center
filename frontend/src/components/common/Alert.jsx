const Alert = ({ type = "info", title, children, onClose }) => {
  return (
    <div className={`alert alert--${type}`} role="alert">
      <div className="alert__content">
        {title && <strong className="alert__title">{title}</strong>}

        <div className="alert__message">{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          className="alert__close"
          onClick={onClose}
          aria-label="Close alert"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;
