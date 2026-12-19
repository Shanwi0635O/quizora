import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET() {
  try {
    const admin = createAdminClient();
    const { user, profile } = await getCurrentUserWithProfile();

    const { data: hats, error } = await admin
      .from('hats')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let ownedHatIds: string[] = [];
    let balance = 0;

    if (user && profile) {
      const [{ data: inventory }, { data: wallet }] = await Promise.all([
        admin.from('user_inventory').select('hat_id').eq('user_id', user.id),
        admin.rpc('ensure_user_wallet', { p_user_id: user.id }),
      ]);
      ownedHatIds = (inventory ?? []).map((item) => item.hat_id);
      balance = wallet?.balance ?? profile.coin_balance ?? 0;
    }

    return NextResponse.json({
      hats: hats ?? [],
      ownedHatIds,
      equippedHatId: profile?.equipped_hat_id ?? null,
      balance,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load shop' },
      { status: 500 }
    );
  }
}
