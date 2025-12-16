import { useQuery } from '@tanstack/react-query';

export interface FoundersStatus {
  totalSpots: number;
  spotsClaimed: number;
  spotsRemaining: number;
  percentageClaimed: number;
  isActive: boolean;
  deadline: string;
  timeRemaining: string;
  isExpired: boolean;
  isSoldOut: boolean;
}

export interface FounderInfo {
  isFounder: boolean;
  founderNumber: number | null;
  claimedAt: string | null;
  perks: {
    lifetime_discount?: boolean;
    priority_support?: boolean;
    early_access?: boolean;
    founder_badge?: boolean;
  } | null;
}

export function useFoundersStatus() {
  return useQuery<FoundersStatus>({
    queryKey: ['founders-status'],
    queryFn: async () => {
      const response = await fetch('/api/founders/status');
      if (!response.ok) {
        throw new Error('Failed to fetch founders status');
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchInterval: 1000 * 60, // Refetch every minute for countdown
  });
}

export function useFounderInfo() {
  return useQuery<FounderInfo>({
    queryKey: ['founder-info'],
    queryFn: async () => {
      const response = await fetch('/api/founders/info');
      if (!response.ok) {
        throw new Error('Failed to fetch founder info');
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
