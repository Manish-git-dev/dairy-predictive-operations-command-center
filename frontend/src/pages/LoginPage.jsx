import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

import Button from "../components/common/Button";
import Alert from "../components/common/Alert";
import LoadingSpinner from "../components/common/LoadingSpinner";

import { ROUTES } from "../utils/constants";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isAuthenticated, isLoading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const [serverError, setServerError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  /*
   * If the user is already authenticated,
   * they should not remain on the login page.
   */
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(ROUTES.DASHBOARD, {
        replace: true,
      });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    /*
     * Remove the validation error for the
     * field once the user starts correcting it.
     */
    setErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setServerError("");
  };

  const validateForm = () => {
    const validationErrors = {};

    const email = formData.email.trim();

    if (!email) {
      validationErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      validationErrors.email = "Enter a valid email address.";
    }

    if (!formData.password) {
      validationErrors.password = "Password is required.";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setServerError("");

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      /*
       * ProtectedRoute stores the page that the
       * user originally attempted to access.
       *
       * After login we can return them there.
       */
      const destination = location.state?.from || ROUTES.DASHBOARD;

      navigate(destination, {
        replace: true,
      });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error?.message ||
        error?.message ||
        "Unable to sign in. Please try again.";

      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <LoadingSpinner fullPage message="Checking authentication..." />;
  }

  return (
    <main className="login-page">
      <section className="login-page__branding">
        <div className="login-brand">
          <div className="login-brand__mark">DP</div>

          <div>
            <span className="login-brand__name">Dairy Predictive</span>

            <span className="login-brand__subtitle">
              Operations Command Center
            </span>
          </div>
        </div>

        <div className="login-page__hero">
          <p className="login-page__eyebrow">Intelligent Dairy Operations</p>

          <h1>
            Predict risks.
            <br />
            Coordinate operations.
            <br />
            Act earlier.
          </h1>

          <p>
            Monitor dairy operations, forecasts, anomalies, workflows, tasks and
            operational risks from one command center.
          </p>
        </div>

        <div className="login-page__features">
          <div>
            <strong>Forecast</strong>
            <span>Anticipate operational demand and risk.</span>
          </div>

          <div>
            <strong>Detect</strong>
            <span>Identify anomalies before they become critical.</span>
          </div>

          <div>
            <strong>Respond</strong>
            <span>Coordinate preventive actions and workflows.</span>
          </div>
        </div>
      </section>

      <section className="login-page__form-section">
        <div className="login-card">
          <div className="login-card__header">
            <p className="login-card__eyebrow">Secure Access</p>

            <h2>Welcome back</h2>

            <p>
              Sign in to access the Dairy Predictive Operations Command Center.
            </p>
          </div>

          {serverError && (
            <Alert
              type="error"
              title="Sign in failed"
              onClose={() => setServerError("")}
            >
              {serverError}
            </Alert>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="admin@dairy.local"
                value={formData.email}
                onChange={handleChange}
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />

              {errors.email && (
                <span id="email-error" className="form-field__error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <div className="form-field__label-row">
                <label htmlFor="password">Password</label>
              </div>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                disabled={submitting}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
              />

              {errors.password && (
                <span id="password-error" className="form-field__error">
                  {errors.password}
                </span>
              )}
            </div>

            <Button
              type="submit"
              size="large"
              loading={submitting}
              disabled={submitting}
              className="login-form__submit"
            >
              Sign in
            </Button>
          </form>

          <div className="login-card__footer">
            <span>Authorized personnel only</span>

            <span>Secure operational access</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LoginPage;
