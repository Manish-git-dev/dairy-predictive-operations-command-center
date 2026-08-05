import Badge from "./Badge";
import { formatLabel } from "../../utils/formatters";

const getStatusVariant = (status) => {
  const normalizedStatus = String(status || "").toUpperCase();

  switch (normalizedStatus) {
    case "ACTIVE":
    case "COMPLETED":
    case "APPROVED":
    case "RESOLVED":
    case "SUCCESS":
      return "success";

    case "PENDING":
    case "OPEN":
    case "ASSIGNED":
    case "IN_PROGRESS":
    case "MEDIUM":
      return "warning";

    case "FAILED":
    case "INACTIVE":
    case "REJECTED":
    case "CRITICAL":
    case "HIGH":
      return "danger";

    case "LOW":
      return "info";

    default:
      return "default";
  }
};

const StatusBadge = ({ status }) => {
  return (
    <Badge variant={getStatusVariant(status)}>{formatLabel(status)}</Badge>
  );
};

export default StatusBadge;
