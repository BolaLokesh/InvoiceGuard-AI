
export default function StatusBadge({ status }) {
  const styles = {
    APPROVED: "approved",
    PENDING: "pending",
    REVIEW: "review",
    FLAGGED: "flagged",
    REJECTED: "rejected"
  };

  return (
    <span className={`status ${styles[status] || "pending"}`}>
      {status || "PENDING"}
    </span>
  );
}
