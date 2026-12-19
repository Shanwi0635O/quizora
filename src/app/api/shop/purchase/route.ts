import { NextRequest, NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const body = await request.json();
    const hatId = typeof body?.hatId === 'string' ? body.hatId : '';

    if (!hatId) {
      return NextResponse.json({ error: 'hatId is required.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin.rpc('purchase_hat', {
      p_user_id: user.id,
      p_hat_id: hatId,
    });

    if (error) {
      const msg = error.message || 'Purchase failed';
      const status = msg.includes('Insufficient') || msg.includes('already own') ? 400 : 500;
      return NextResponse.json({ error: msg }, { status });
    }

    const result = Array.isArray(data) ? data[0] : data;

    return NextResponse.json({
      purchased: true,
      newBalance: result?.new_balance ?? 0,
      hatName: result?.hat_name ?? 'Hat',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Purchase failed' },
      { status: 500 }
    );
  }
}
