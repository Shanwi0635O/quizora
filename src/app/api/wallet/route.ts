import { NextResponse } from 'next/server';
import { requireApiUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  try {
    const { user, errorResponse } = await requireApiUser();
    if (errorResponse || !user) return errorResponse!;

    const admin = createAdminClient();

    const { data: wallet, error: walletError } = await admin.rpc('ensure_user_wallet', {
      p_user_id: user.id,
    });

    if (walletError) {
      return NextResponse.json({ error: walletError.message }, { status: 500 });
    }

    const { data: transactions } = await admin
      .from('coin_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    return NextResponse.json({
      wallet,
      transactions: transactions ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load wallet' },
      { status: 500 }
    );
  }
}
