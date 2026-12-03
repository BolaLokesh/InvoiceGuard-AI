
import { useEffect, useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Upload,
  ArrowUpRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import StatCard from "../components/StatCard";
import InvoiceTable from "../components/InvoiceTable";
import { getInvoices } from "../services/invoiceService";

export default function Dashboard({ onMenuClick }) {
  const [invoices, setInvoices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getInvoices().then(setInvoices);
  }, []);

  const stats = [
    {
      title: "Total Invoices",
      value: invoices.length,
      icon: FileText,
      color: "blue",
      description: "All uploaded invoices"
    },
    {
      title: "Pending Review",
      value: invoices.filter(i =>
        ["PENDING", "REVIEW"].includes(i.status)
      ).length,
      icon: Clock,
      color: "orange",
      description: "Require human attention"
    },
    {
      title: "Approved",
      value: invoices.filter(i =>
        i.status === "APPROVED"
      ).length,
      icon: CheckCircle2,
      color: "green",
      description: "Reviewed and approved"
    },
    {
      title: "Duplicate Alerts",
      value: invoices.filter(i => i.duplicate).length,
      icon: AlertTriangle,
      color: "red",
      description: "Potential duplicate records"
    }
  ];

  return (
    <>
      <Header
        title="Dashboard"
        subtitle="Monitor invoice processing and payment safety."
        onMenuClick={onMenuClick}
      />

      <section className="welcome-banner">
        <div>
          <span className="eyebrow">AI-POWERED INVOICE MANAGEMENT</span>
          <h2>Welcome to InvoiceGuard AI</h2>
          <p>
            Review invoices, identify risks and prevent duplicate payments.
          </p>
          <button
            className="primary-button"
            onClick={() => navigate("/upload")}
          >
            <Upload size={17} /> Upload Invoice
          </button>
        </div>

        <div className="banner-icon">
          <FileText size={75} />
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Recent Invoices</h2>
            <p>Latest supplier invoice records</p>
          </div>

          <button
            className="text-button"
            onClick={() => navigate("/invoices")}
          >
            View all <ArrowUpRight size={16} />
          </button>
        </div>

        <InvoiceTable invoices={invoices.slice(0, 5)} />
      </section>

      <p className="demo-notice">
        Demonstration data only · No payments are performed.
      </p>
    </>
  );
}
