import { useEffect, useState } from "react";
import { PowerOff, Radio } from "lucide-react";
import { supabase } from "../lib/supabase";
import { signOut } from "../lib/auth";
import type { CenterInfo } from "../types";
import { NavBar } from "./NavBar";
import { TicketRedeemPanel } from "./TicketRedeemPanel";
import { RewardsScreen } from "./RewardsScreen";
import "../css/Dashboard.css";

type Tab = "redeem" | "rewards";

export function Dashboard() {
  const [center, setCenter] = useState<CenterInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("redeem");

  const loadCenterInfo = async () => {
    setIsLoading(true);
    setLoadError(null);

    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) {
      setIsLoading(false);
      return;
    }

    const { data: account, error: accountError } = await supabase
      .from("collection_center_accounts")
      .select("center_id")
      .eq("id", userId)
      .maybeSingle();

    if (accountError || !account) {
      setLoadError("Couldn't find a collection center linked to this login.");
      setIsLoading(false);
      return;
    }

    const { data: centerRow, error: centerError } = await supabase
      .from("collection_centers")
      .select("*")
      .eq("center_id", account.center_id)
      .single();

    if (centerError || !centerRow) {
      setLoadError("Couldn't load your center's details.");
      setIsLoading(false);
      return;
    }

    setCenter({
      centerId: centerRow.center_id,
      name: centerRow.name,
      location: centerRow.location,
      address: centerRow.address,
      contact: centerRow.contact,
      status: centerRow.status,
    });
    setIsLoading(false);
  };

  useEffect(() => {
    loadCenterInfo();

    const channel = supabase
      .channel("center-status-live")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "collection_centers" },
        (payload) => {
          setCenter((prev) => {
            if (!prev || payload.new.center_id !== prev.centerId) return prev;
            return { ...prev, status: payload.new.status };
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleToggleStatus = async () => {
    if (!center) return;
    const newStatus =
      center.status === "AVAILABLE" ? "UNAVAILABLE" : "AVAILABLE";

    const { error } = await supabase
      .from("collection_centers")
      .update({ status: newStatus })
      .eq("center_id", center.centerId);
    if (!error) {
      setCenter((prev) => (prev ? { ...prev, status: newStatus } : prev));
    }
  };

  if (isLoading) {
    return (
      <div className="page-center">
        <div className="spinner" />
      </div>
    );
  }

  if (loadError || !center) {
    return (
      <div className="page-center">
        <p className="error-text">{loadError ?? "Something went wrong."}</p>
        <button className="btn-outline" onClick={() => signOut()}>
          Sign Out
        </button>
      </div>
    );
  }

  const isAvailable = center.status === "AVAILABLE";

  return (
    <div className="app-shell">
      <NavBar
        center={center}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSignOut={() => signOut()}
      />

      <main className="main-content">
        <div className="status-banner">
          <div className="status-banner-copy">
            <div
              className={`status-banner-icon ${isAvailable ? "status-banner-icon-on" : "status-banner-icon-off"}`}
            >
              {isAvailable ? (
                <Radio size={20} strokeWidth={2} />
              ) : (
                <PowerOff size={20} strokeWidth={2} />
              )}
            </div>
            <div>
              <p className="status-banner-label">Center Status</p>
              <p className="status-banner-description">
                {isAvailable
                  ? "Your center is visible to members and accepting redemptions."
                  : "Your center is hidden and not accepting redemptions right now."}
              </p>
            </div>
          </div>
          <button
            className={`status-toggle ${isAvailable ? "status-toggle-on" : ""}`}
            onClick={handleToggleStatus}
            aria-pressed={isAvailable}
            aria-label="Toggle center availability"
          >
            <span className="status-toggle-thumb" />
          </button>
        </div>

        {activeTab === "redeem" ? <TicketRedeemPanel /> : <RewardsScreen />}
      </main>
    </div>
  );
}
