import { redirect } from 'next/navigation';
import { getCurrentUserWithProfile } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { AppShell } from '@/components/AppShell';
import { ShopClient } from '@/components/ShopClient';
import type { Hat } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  const admin = createAdminClient();
  let hats: Hat[] = [];
  let ownedIds: string[] = [];

  try {
    const [{ data: hatRows }, { data: invRows }] = await Promise.all([
      admin.from('hats').select('*').order('sort_order', { ascending: true }),
      admin.from('user_inventory').select('hat_id').eq('user_id', user.id),
    ]);
    hats = (hatRows ?? []) as Hat[];
    ownedIds = (invRows ?? []).map((i) => i.hat_id);
  } catch {
    // Graceful fallback if gamification SQL hasn't been executed yet
  }

  return (
    <AppShell
      userName={profile.full_name}
      initialCoins={profile.coin_balance ?? 0}
      equippedHatSlug={profile.equipped_hat_slug ?? null}
    >
      <ShopClient
        userName={profile.full_name}
        initialHats={hats}
        initialOwnedIds={ownedIds}
        initialEquippedHatId={profile.equipped_hat_id ?? null}
        initialBalance={profile.coin_balance ?? 0}
      />
    </AppShell>
  );
}
