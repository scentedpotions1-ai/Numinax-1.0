'use client';

import { useFounderInfo } from '@/hooks/useFounders';
import { Badge } from '@/components/ui/badge';

export default function FounderBadge() {
  const { data: founderInfo, isLoading } = useFounderInfo();

  if (isLoading || !founderInfo?.isFounder) {
    return null;
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Badge variant="default" className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0">
        <span className="mr-1">👑</span>
        Founder #{founderInfo.founderNumber}
      </Badge>
      
      {founderInfo.perks?.lifetime_discount && (
        <span className="text-xs text-gray-500">40% lifetime discount</span>
      )}
    </div>
  );
}
