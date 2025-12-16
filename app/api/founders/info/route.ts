import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get founder info using SQL function
    const { data, error } = await supabase.rpc('get_founder_info', {
      p_profile_id: user.id,
    });

    if (error) {
      console.error('Error fetching founder info:', error);
      return NextResponse.json(
        { error: 'Failed to fetch founder info' },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json({
        isFounder: false,
        founderNumber: null,
        claimedAt: null,
        perks: null,
      });
    }

    const info = data[0];

    return NextResponse.json({
      isFounder: info.is_founder,
      founderNumber: info.founder_number,
      claimedAt: info.claimed_at,
      perks: info.perks,
    });
  } catch (error) {
    console.error('Error in founder info API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
