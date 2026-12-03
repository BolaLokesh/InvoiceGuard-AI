import { useEffect, useState } from "react";
import {
  AlertTriangle, CheckCircle2, ArrowLeft, Save, ShieldCheck,
  XCircle, Plus, Trash2
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import StatusBadge from "../components/StatusBadge";
import {
  getInvoiceById, updateInvoice, validateInvoice,
  approveInvoice, rejectInvoice,
} from "../services/invoiceService";

const currency = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })
    .format(Number(v) || 0);

export default function InvoiceReview({ onMenuClick }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getInvoiceById(id)
      .then(setInvoice)
      .catch((e) => setError(e.response?.data?.message || e.message));
  }, [id]);

  if (!invoice) {
    return (
      <>
        <Header title="Invoice Review" subtitle="Loading..." onMenuClick={onMenuClick} />
        <div className="content-card empty-state">
          <h2>{error || "Loading..."}</h2>
          <button className="primary-button" onClick={() => navigate("/invoices")}>
            Back to Invoices
          </button>
        </div>
      </>
    );
  }

  const updateField = (field, value) => {
    setInvoice((prev) => ({ ...prev, [field]: value }));
    setError("");
    setSuccess("");
  };

  const updateItem = (index, field, value) => {
    const items = [...invoice.items];
    items[index] = { ...items[index], [field]: value };
    if (field === "quantity" || field === "unitPrice") {
      items[index].total = Number(items[index].quantity) * Number(items[index].unitPrice);
    }
    setInvoice((prev) => ({ ...prev, items }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updated = await updateInvoice(id, invoice);
      setInvoice(updated);
      setSuccess("Saved. Status is now " + updated.status + ".");
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async () => {
    try {
      const updated = await validateInvoice(id);
      setInvoice(updated);
      setSuccess("Validation complete. Status: " + updated.status + ".");
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const handleApprove = async () => {
    try {
      const updated = await approveInvoice(id);
      setInvoice(updated);
      setSuccess("Invoice approved.");
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const handleReject = async () => {
    if (!window.confirm("Reject this invoice?")) return;
    try {
      const updated = await rejectInvoice(id);
      setInvoice(updated);
      setSuccess("Invoice rejected.");
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const addItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, unitPrice: 0, total: 0 }],
    }));
  };

  const removeItem = (index) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const calculatedSubtotal = invoice.items.reduce(
    (sum, item) => sum + Number(item.total || 0), 0
  );
  const totalsMatch = Math.abs(
    calculatedSubtotal + Number(invoice.tax || 0) - Number(invoice.amount || 0)
  ) <= 0.02;

  return (
    <>
      <Header
        title="Invoice Review"
        subtitle="Verify extracted information before approval."
        onMenuClick={onMenuClick}
      />

      <div className="review-back">
        <button className="text-button" onClick={() => navigate("/invoices")}>
          <ArrowLeft size={17} /> Back to invoices
        </button>
        <StatusBadge status={invoice.status} />
      </div>

      {invoice.validationIssues && (
        <div className="message warning-message">
          <AlertTriangle size={19} /> {invoice.validationIssues}
        </div>
      )}
      {error && (
        <div className="message error-message">
          <AlertTriangle size={19} /> {error}
        </div>
      )}
      {success && (
        <div className="message success-message">
          <CheckCircle2 size={19} /> {success}
        </div>
      )}

      <div className="review-grid">
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Extracted Information</h2>
              <p>Correct any errors, then save.</p>
            </div>
            <ShieldCheck color="#16a34a" size={25} />
          </div>

          <div className="form-grid">
            <label className="form-field">Vendor
              <input
                value={invoice.vendor}
                onChange={(e) => updateField("vendor", e.target.value)}
              />
            </label>
            <label className="form-field">Invoice Number
              <input
                value={invoice.invoiceNumber}
                onChange={(e) => updateField("invoiceNumber", e.target.value)}
              />
            </label>
            <label className="form-field">Invoice Date
              <input
                type="date"
                value={invoice.date || ""}
                onChange={(e) => updateField("date", e.target.value)}
              />
            </label>
            <label className="form-field">Due Date
              <input
                type="date"
                value={invoice.dueDate || ""}
                onChange={(e) => updateField("dueDate", e.target.value)}
              />
            </label>
          </div>

          <div className="section-heading line-heading">
            <div>
              <h2>Line Items</h2>
              <p>Verify descriptions and totals.</p>
            </div>
            <button className="secondary-button" onClick={addItem}>
              <Plus size={16} /> Add Item
            </button>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: 20, color: "#8993a2" }}>
                      No line items extracted. Add one manually.
                    </td>
                  </tr>
                )}
                {invoice.items.map((item, i) => (
                  <tr key={i}>
                    <td>
                      <input
                        className="table-input"
                        value={item.description}
                        onChange={(e) => updateItem(i, "description", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="table-input small-input"
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(i, "quantity", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="table-input small-input"
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(i, "unitPrice", e.target.value)}
                      />
                    </td>
                    <td>{currency(item.total)}</td>
                    <td>
                      <button
                        className="view-button danger-button"
                        onClick={() => removeItem(i)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="totals-box">
            <div>
              <span>Subtotal (calculated)</span>
              <strong>{currency(calculatedSubtotal)}</strong>
            </div>
            <div>
              <span>Tax</span>
              <input
                type="number"
                className="amount-input"
                value={invoice.tax}
                onChange={(e) => updateField("tax", e.target.value)}
              />
            </div>
            <div>
              <span>Invoice Total</span>
              <input
                type="number"
                className="amount-input"
                value={invoice.amount}
                onChange={(e) => updateField("amount", e.target.value)}
              />
            </div>
            <div className="total-check">
              {totalsMatch ? (
                <>
                  <CheckCircle2 color="#16a34a" size={18} />
                  <span>Financial totals match</span>
                </>
              ) : (
                <>
                  <AlertTriangle color="#d97706" size={18} />
                  <span>Financial totals do not match</span>
                </>
              )}
            </div>
          </div>

          <div className="review-actions">
            <button className="secondary-button" onClick={handleSave} disabled={saving}>
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button className="secondary-button" onClick={handleValidate}>
              <ShieldCheck size={17} /> Re-validate
            </button>
            <button
              className="danger-action"
              onClick={handleReject}
              disabled={invoice.status === "APPROVED" || invoice.status === "REJECTED"}
            >
              <XCircle size={17} /> Reject
            </button>
            <button
              className="primary-button"
              onClick={handleApprove}
              disabled={invoice.status === "APPROVED"}
            >
              <CheckCircle2 size={17} /> Approve
            </button>
          </div>
        </section>

        <aside className="content-card verification-card">
          <h2>Verification Summary</h2>

          <div className="verification-item">
            <span>Status</span>
            <StatusBadge status={invoice.status} />
          </div>
          <div className="verification-item">
            <span>Duplicate check</span>
            <strong className={invoice.duplicate ? "risk-text" : "safe-text"}>
              {invoice.duplicate ? "Potential match" : "No match found"}
            </strong>
          </div>
          <div className="verification-item">
            <span>Financial validation</span>
            <strong className={totalsMatch ? "safe-text" : "risk-text"}>
              {totalsMatch ? "Passed" : "Failed"}
            </strong>
          </div>

          <div className="verification-note">
            <ShieldCheck size={22} />
            <strong>Human verification required</strong>
            <p>
              AI confidence is not proof of correctness.
              Check the original invoice before deciding.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}