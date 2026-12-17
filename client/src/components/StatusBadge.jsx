export default function StatusBadge({ status }) {
  const className =
    status === "Resolved"
      ? "status-resolved"
      : status === "In Progress"
        ? "status-progress"
        : "status-open";

  return <span className={`status-badge ${className}`}>{status}</span>;
}
