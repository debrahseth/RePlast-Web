import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Reward } from "../types";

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

  if (isLoading) {
    return <p className="muted-text">Loading rewards…</p>;
  }

  return (
    <div>
      <div className="section-heading">
        <h2>Rewards Catalog</h2>
        <p className="section-subtitle">
          What members can redeem their points for — for your reference only.
        </p>
      </div>

      {rewards.length === 0 ? (
        <p className="muted-text">No rewards found.</p>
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
                  <div className="reward-image-placeholder">🎁</div>
                )}
                <span
                  className={`reward-status-badge reward-status-${reward.status.toLowerCase()}`}
                >
                  {STATUS_LABEL[reward.status]}
                </span>
              </div>
              <div className="reward-body">
                <p className="reward-name">{reward.name}</p>
                <p className="reward-description">{reward.description}</p>
                <p className="reward-points">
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
