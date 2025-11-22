import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(req: NextRequest) {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from('founders_config')
      .select('total_spots, spots_claimed, is_active')
      .eq('is_active', true)
      .single();

    if (error) {
      console.error('Error fetching founders config:', error);
      return NextResponse.json(
        { error: 'Failed to fetch founders status' },
        { status: 500 }
      );
    }

    const spotsRemaining = data.total_spots - data.spots_claimed;
    const percentageClaimed = Math.round((data.spots_claimed / data.total_spots) * 100);

    return NextResponse.json({
      totalSpots: data.total_spots,
      spotsClaimed: data.spots_claimed,
      spotsRemaining,
      percentageClaimed,
      isActive: data.is_active && spotsRemaining > 0,
    });
  } catch (error) {
    console.error('Error in founders status API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
