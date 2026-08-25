import { useEffect, useState } from "react";
import {
  Gift,
  CheckCircle2,
  PackageX,
  Clock3,
  Coins,
  Loader2,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import type { Reward } from "../types";
import "../css/RewardsScreen.css";

interface RewardRow {
  reward_id: string;
  name: string;
  description: string;
  points_required: number;
  image_url: string | null;
  status: Reward["status"];
}

const STATUS_LABEL: Record<Reward["status"], string> = {
  AVAILABLE: "Available",
  OUT_OF_STOCK: "Out of Stock",
  COMING_SOON: "Coming Soon",
};

const STATUS_ICON: Record<Reward["status"], React.ReactNode> = {
  AVAILABLE: <CheckCircle2 size={12} strokeWidth={2.5} />,
  OUT_OF_STOCK: <PackageX size={12} strokeWidth={2.5} />,
  COMING_SOON: <Clock3 size={12} strokeWidth={2.5} />,
};

export function RewardsScreen() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchRewards = async () => {
      const { data } = await supabase
        .from("rewards")
        .select(
          "reward_id, name, description, points_required, image_url, status",
        )
        .order("points_required", { ascending: true });

      if (!isMounted) return;

      setRewards(
        ((data as RewardRow[]) ?? []).map((row) => ({
          rewardId: row.reward_id,
          name: row.name,
          description: row.description,
          pointsRequired: row.points_required,
          imageUrl: row.image_url,
          status: row.status,
        })),
      );
      setIsLoading(false);
    };

    fetchRewards();

    const channel = supabase
      .channel("center-rewards-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rewards" },
        () => fetchRewards(),
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div>
      <div className="section-heading">
        <h2>Rewards Catalog</h2>
        <p className="section-subtitle">
          What members can redeem their points for — for your reference only.
        </p>
      </div>

      {isLoading ? (
        <div className="reward-empty">
          <Loader2 size={28} strokeWidth={2} className="spin" />
          <p className="muted-text">Loading rewards…</p>
        </div>
      ) : rewards.length === 0 ? (
        <div className="reward-empty">
          <Gift size={28} strokeWidth={1.75} />
          <p className="muted-text">No rewards found.</p>
        </div>
      ) : (
        <div className="reward-grid">
          {rewards.map((reward) => (
            <div key={reward.rewardId} className="reward-card">
              <div className="reward-image-wrap">
                {reward.imageUrl ? (
                  <img
                    src={reward.imageUrl}
                    alt={reward.name}
                    className="reward-image"
                  />
                ) : (
                  <div className="reward-image-placeholder">
                    <Gift size={30} strokeWidth={1.75} />
                  </div>
                )}
                <span
                  className={`reward-status-badge reward-status-${reward.status.toLowerCase()}`}
                >
                  {STATUS_ICON[reward.status]}
                  {STATUS_LABEL[reward.status]}
                </span>
              </div>
              <div className="reward-body">
                <p className="reward-name">{reward.name}</p>
                <p className="reward-description">{reward.description}</p>
                <p className="reward-points">
                  <Coins size={13} strokeWidth={2.25} />
                  {reward.pointsRequired.toLocaleString()} points
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
