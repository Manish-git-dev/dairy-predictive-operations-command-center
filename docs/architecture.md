# Architecture
React/Vite client -> versioned Express REST API -> PostgreSQL/object storage.
Background jobs calculate forecasts/anomalies. Gemini is called only from backend services. Material AI recommendations require authorised human review.
