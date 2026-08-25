import type { CenterInfo } from "../types";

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
          <div className="navbar-logo">🌿</div>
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
            Redeem Tickets
          </button>
          <button
            className={`navbar-tab ${activeTab === "rewards" ? "navbar-tab-active" : ""}`}
            onClick={() => onTabChange("rewards")}
          >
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
          <button className="btn-ghost" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
