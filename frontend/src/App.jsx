
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import UploadInvoice from "./pages/UploadInvoice";
import Invoices from "./pages/Invoices";
import InvoiceReview from "./pages/InvoiceReview";
import NotFound from "./pages/NotFound";

function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuProps = {
    onMenuClick: () => setMenuOpen(!menuOpen)
  };

  return (
    <div className="app-layout">
      <div
        className={`sidebar-overlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
      />

      <div className={menuOpen ? "sidebar-open" : ""}>
        <Sidebar />
      </div>

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={<Dashboard {...menuProps} />}
          />

          <Route
            path="/upload"
            element={<UploadInvoice {...menuProps} />}
          />

          <Route
            path="/invoices"
            element={<Invoices {...menuProps} />}
          />

          <Route
            path="/review"
            element={<Invoices {...menuProps} />}
          />

          <Route
            path="/review/:id"
            element={<InvoiceReview {...menuProps} />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
