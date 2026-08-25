export interface CenterAccount {
  centerId: string;
  centerCode: string;
}

export interface CenterInfo {
  centerId: string;
  name: string;
  location: string;
  address: string | null;
  contact: string | null;
  status: "AVAILABLE" | "UNAVAILABLE";
}

export interface TicketLookupResult {
  ticketCode: string;
  rewardName: string;
  pointsUsed: number;
  ticketStatus: "ACTIVE" | "REDEEMED";
  expiresAt: string;
  holderName: string;
  holderMemberId: string;
}

export interface Reward {
  rewardId: string;
  name: string;
  description: string;
  pointsRequired: number;
  imageUrl: string | null;
  status: "AVAILABLE" | "OUT_OF_STOCK" | "COMING_SOON";
}
