import { useState } from "react";
import { supabase } from "../lib/supabase";
import type { TicketLookupResult } from "../types";

type Stage = "idle" | "found" | "success";

export function TicketRedeemPanel() {
  const [codeInput, setCodeInput] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<TicketLookupResult | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = `RP-${codeInput.trim().toUpperCase()}`;

    setIsLookingUp(true);
    setError(null);

    const { data, error: rpcError } = await supabase.rpc(
      "lookup_ticket_for_my_center",
      { p_ticket_code: fullCode },
    );

    setIsLookingUp(false);

    if (rpcError || !data || data.length === 0) {
      setError("Ticket code not found.");
      return;
    }

    const row = data[0];
    setResult({
      ticketCode: row.ticket_code,
      rewardName: row.reward_name,
      pointsUsed: row.points_used,
      ticketStatus: row.ticket_status,
      expiresAt: row.expires_at,
      holderName: row.holder_name,
      holderMemberId: row.holder_member_id,
    });
    setStage("found");
  };

  const handleRedeem = async () => {
    if (!result) return;

    setIsRedeeming(true);
    setError(null);

    const { error: rpcError } = await supabase.rpc(
      "redeem_ticket_at_my_center",
      { p_ticket_code: result.ticketCode },
    );

    setIsRedeeming(false);

    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    setStage("success");
  };

  const handleReset = () => {
    setStage("idle");
    setResult(null);
    setCodeInput("");
    setError(null);
  };

  const isExpired = result ? new Date(result.expiresAt) < new Date() : false;
  const canRedeem = result?.ticketStatus === "ACTIVE" && !isExpired;

  return (
    <div>
      <div className="section-heading">
        <h2>Redeem a Ticket</h2>
        <p className="section-subtitle">
          Enter a member's ticket code to verify and release their reward.
        </p>
      </div>

      <div className="redeem-panel">
        {stage === "idle" && (
          <form onSubmit={handleLookup} className="redeem-form">
            <label className="field-label">Ticket Code</label>
            <div className="code-input-row">
              <span className="code-prefix">RP-</span>
              <input
                className="field-input code-input"
                value={codeInput}
                onChange={(e) =>
                  setCodeInput(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                  )
                }
                placeholder="XXXXXX"
                autoComplete="off"
                autoFocus
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button
              type="submit"
              className="btn-primary"
              disabled={isLookingUp || !codeInput}
            >
              {isLookingUp ? "Looking up…" : "Look Up Ticket"}
            </button>
          </form>
        )}

        {stage === "found" && result && (
          <div className="ticket-card">
            <div className="ticket-card-header">
              <h3>{result.rewardName}</h3>
              <span
                className={`badge ${canRedeem ? "badge-success" : "badge-error"}`}
              >
                {result.ticketStatus === "REDEEMED"
                  ? "Already Redeemed"
                  : isExpired
                    ? "Expired"
                    : "Active"}
              </span>
            </div>
            <p className="ticket-code-display">{result.ticketCode}</p>
            <div className="ticket-details">
              <div className="ticket-detail-row">
                <span>Holder</span>
                <span>{result.holderName}</span>
              </div>
              <div className="ticket-detail-row">
                <span>Member ID</span>
                <span>{result.holderMemberId}</span>
              </div>
              <div className="ticket-detail-row">
                <span>Points Used</span>
                <span>{result.pointsUsed}</span>
              </div>
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="ticket-actions">
              <button
                className="btn-outline"
                onClick={handleReset}
                disabled={isRedeeming}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleRedeem}
                disabled={!canRedeem || isRedeeming}
              >
                {isRedeeming ? "Redeeming…" : "Confirm & Release Reward"}
              </button>
            </div>
          </div>
        )}

        {stage === "success" && result && (
          <div className="success-card">
            <div className="success-icon">✓</div>
            <h3>Reward Released</h3>
            <p>
              {result.rewardName} handed to {result.holderName}
            </p>
            <button className="btn-primary" onClick={handleReset}>
              Redeem Another Ticket
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
