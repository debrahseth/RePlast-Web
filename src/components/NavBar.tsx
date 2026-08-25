import { Recycle, Ticket, Gift, LogOut } from "lucide-react";
import type { CenterInfo } from "../types";
import "../css/NavBar.css";

interface NavBarProps {
  center: CenterInfo;
  activeTab: "redeem" | "rewards";
  onTabChange: (tab: "redeem" | "rewards") => void;
  onSignOut: () => void;
}

export function NavBar({
  center,
  activeTab,
  onTabChange,
  onSignOut,
}: NavBarProps) {
  const isAvailable = center.status === "AVAILABLE";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-logo">
            <Recycle size={19} strokeWidth={2.25} />
          </div>
          <div>
            <p className="navbar-center-name">{center.name}</p>
            <p className="navbar-center-meta">
              {center.centerId} · {center.location}
            </p>
          </div>
        </div>

        <nav className="navbar-tabs">
          <button
            className={`navbar-tab ${activeTab === "redeem" ? "navbar-tab-active" : ""}`}
            onClick={() => onTabChange("redeem")}
          >
            <Ticket size={16} strokeWidth={2.25} />
            Redeem Tickets
          </button>
          <button
            className={`navbar-tab ${activeTab === "rewards" ? "navbar-tab-active" : ""}`}
            onClick={() => onTabChange("rewards")}
          >
            <Gift size={16} strokeWidth={2.25} />
            Rewards
          </button>
        </nav>

        <div className="navbar-right">
          <span
            className={`status-pill ${isAvailable ? "status-pill-on" : "status-pill-off"}`}
          >
            <span className="status-dot" />
            {isAvailable ? "Available" : "Unavailable"}
          </span>
          <button
            className="btn-ghost navbar-signout"
            onClick={onSignOut}
            aria-label="Sign out"
          >
            <LogOut size={15} strokeWidth={2.25} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
