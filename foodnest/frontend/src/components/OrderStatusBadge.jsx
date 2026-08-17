const STATUS_CLASS = {
  Pending: "fn-status-pending",
  Preparing: "fn-status-preparing",
  Delivered: "fn-status-delivered",
  Cancelled: "fn-status-cancelled",
};

export default function OrderStatusBadge({ status }) {
  return (
    <span className={`fn-status ${STATUS_CLASS[status] || "fn-status-pending"}`}>
      {status}
    </span>
  );
}
