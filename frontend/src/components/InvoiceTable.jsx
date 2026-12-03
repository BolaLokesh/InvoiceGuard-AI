
import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "./StatusBadge";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);

export default function InvoiceTable({ invoices }) {
  const navigate = useNavigate();

  if (!invoices.length) {
    return (
      <div className="empty-state">
        <Eye size={30} />
        <h3>No invoices found</h3>
        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Invoice Number</th>
            <th>Invoice Date</th>
            <th>Amount</th>
            <th>Confidence</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id}>
              <td><strong>{invoice.vendor}</strong></td>
              <td>{invoice.invoiceNumber}</td>
              <td>{invoice.date || "—"}</td>
              <td>{currency(invoice.amount)}</td>
              <td>
                <span className={
                  `confidence ${invoice.confidence < 80 ? "low" : ""}`
                }>
                  {invoice.confidence}%
                </span>
              </td>
              <td>
                <StatusBadge status={invoice.status} />
              </td>
              <td>
                <button
                  className="view-button"
                  onClick={() => navigate(`/review/${invoice.id}`)}
                  aria-label={`View ${invoice.invoiceNumber}`}
                >
                  <Eye size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
