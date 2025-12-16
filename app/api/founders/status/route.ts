import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(req: NextRequest) {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Use the SQL function to get founders status
    const { data, error } = await supabase.rpc('get_founders_status');

    if (error) {
      console.error('Error fetching founders status:', error);
      return NextResponse.json(
        { error: 'Failed to fetch founders status' },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: 'Founders program not configured' },
        { status: 404 }
      );
    }

    const status = data[0];
    const percentageClaimed = Math.round((status.spots_claimed / status.total_spots) * 100);

    return NextResponse.json({
      totalSpots: status.total_spots,
      spotsClaimed: status.spots_claimed,
      spotsRemaining: status.spots_remaining,
      percentageClaimed,
      isActive: status.is_active && !status.is_expired && !status.is_sold_out,
      deadline: status.deadline,
      timeRemaining: status.time_remaining,
      isExpired: status.is_expired,
      isSoldOut: status.is_sold_out,
    });
  } catch (error) {
    console.error('Error in founders status API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
