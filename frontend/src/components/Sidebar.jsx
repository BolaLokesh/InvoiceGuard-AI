
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Upload,
  ShieldCheck,
  BrainCircuit
} from "lucide-react";

export default function Sidebar() {
  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/invoices", label: "All Invoices", icon: FileText },
    { to: "/upload", label: "Upload Invoice", icon: Upload },
    { to: "/review", label: "Review Center", icon: ShieldCheck }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={25} />
        </div>
        <div>
          <h2>InvoiceGuard</h2>
          <span>AI PROCESSING</span>
        </div>
      </div>

      <p className="nav-heading">WORKSPACE</p>

      <nav>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="security-card">
          <ShieldCheck size={22} />
          <strong>Secure Processing</strong>
          <span>Human verification enabled</span>
        </div>

        <div className="profile">
          <div className="avatar">BL</div>
          <div>
            <strong>Admin User</strong>
            <span>Accounts Team</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
