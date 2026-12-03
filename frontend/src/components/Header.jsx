
import { Bell, Menu, Search } from "lucide-react";

export default function Header({ title, subtitle, onMenuClick }) {
  return (
    <header className="top-header">
      <div className="header-title">
        <button
          className="mobile-menu icon-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search invoices..." />
        </div>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>
      </div>
    </header>
  );
}
