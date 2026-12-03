
import { useEffect, useMemo, useState } from "react";
import { Search, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import InvoiceTable from "../components/InvoiceTable";
import { getInvoices } from "../services/invoiceService";

export default function Invoices({ onMenuClick }) {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const navigate = useNavigate();

  useEffect(() => {
    getInvoices().then(setInvoices);
  }, []);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const term = search.toLowerCase();

      const matchesSearch =
        invoice.vendor.toLowerCase().includes(term) ||
        invoice.invoiceNumber.toLowerCase().includes(term);

      const matchesStatus =
        status === "ALL" || invoice.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, status]);

  return (
    <>
      <Header
        title="All Invoices"
        subtitle="Search, filter and manage supplier invoices."
        onMenuClick={onMenuClick}
      />

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Invoice Records</h2>
            <p>{filteredInvoices.length} invoices found</p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/upload")}
          >
            <Upload size={17} /> Upload New
          </button>
        </div>

        <div className="filter-bar">
          <div className="search-box filter-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendor or invoice number..."
            />
          </div>

          <select
            className="filter-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEW">Review</option>
            <option value="FLAGGED">Flagged</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <InvoiceTable invoices={filteredInvoices} />
      </section>
    </>
  );
}
