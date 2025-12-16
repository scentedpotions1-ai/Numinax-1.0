'use client';

import { useEffect, useState } from 'react';
import { useFoundersStatus } from '@/hooks/useFounders';

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function FoundersCountdown() {
  const { data: status, isLoading } = useFoundersStatus();
  const [timeLeft, setTimeLeft] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    if (!status?.deadline) return;

    const calculateTimeLeft = () => {
      const deadline = new Date(status.deadline);
      const now = new Date();
      const difference = deadline.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    // Calculate immediately
    calculateTimeLeft();

    // Update every second
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [status?.deadline]);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-lg shadow-lg">
        <div className="text-center">
          <p className="text-sm font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!status || status.isExpired || status.isSoldOut) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-lg shadow-lg mb-8">
      <div className="text-center mb-4">
        <h3 className="text-2xl font-bold mb-2">🎯 Founders' Circle - Limited Time Offer</h3>
        <p className="text-sm opacity-90">
          Only {status.spotsRemaining} of {status.totalSpots} spots remaining!
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/20 rounded-full h-3 mb-4 overflow-hidden">
        <div
          className="bg-white h-full rounded-full transition-all duration-500 shadow-lg"
          style={{ width: `${status.percentageClaimed}%` }}
        />
      </div>

      {/* Countdown Timer */}
      {timeLeft && (
        <div className="grid grid-cols-4 gap-4 mb-4">
          <TimeUnit value={timeLeft.days} label="Days" />
          <TimeUnit value={timeLeft.hours} label="Hours" />
          <TimeUnit value={timeLeft.minutes} label="Minutes" />
          <TimeUnit value={timeLeft.seconds} label="Seconds" />
        </div>
      )}

      {/* Benefits */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
        <Benefit icon="✨" text="Lifetime Discount" />
        <Benefit icon="⚡" text="Priority Support" />
        <Benefit icon="🚀" text="Early Access" />
        <Benefit icon="👑" text="Founder Badge" />
      </div>
    </div>
  );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
      <div className="text-3xl font-bold mb-1">
        {value.toString().padStart(2, '0')}
      </div>
      <div className="text-xs uppercase opacity-75">{label}</div>
    </div>
  );
}

function Benefit({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-1 bg-white/10 rounded px-2 py-1 backdrop-blur-sm">
      <span>{icon}</span>
      <span className="text-xs">{text}</span>
    </div>
  );
}
