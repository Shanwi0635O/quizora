import { cache } from 'react';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Profile } from '@/types/database';

/**
 * Memoized per-request helper that fetches auth user, profile (+ joined hat slug),
 * and wallet balance in parallel to minimize Supabase round-trips.
 */
export const getCurrentUserWithProfile = cache(async (): Promise<{
  user: { id: string; email: string } | null;
  profile: (Profile & { equipped_hat_slug?: string | null; coin_balance?: number }) | null;
}> => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, profile: null };
  }

  const admin = createAdminClient();

  // Parallelize profile (with hat slug join) and wallet balance lookup
  const [{ data: profile }, { data: walletRow }] = await Promise.all([
    admin
      .from('profiles')
      .select('*, hats(slug)')
      .eq('id', user.id)
      .maybeSingle(),
    admin
      .from('user_wallets')
      .select('balance')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  let resolvedProfile: Profile | null = null;
  let equippedHatSlug: string | null = null;

  if (profile) {
    const hatJoin = profile.hats as unknown as { slug?: string } | null;
    equippedHatSlug = hatJoin?.slug ?? null;
    const { hats: _unused, ...rest } = profile as Record<string, unknown>;
    void _unused;
    resolvedProfile = rest as unknown as Profile;
  } else {
    const fallbackName =
      (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
      user.email?.split('@')[0] ||
      'Student';

    const { data: createdProfile } = await admin
      .from('profiles')
      .upsert(
        {
          id: user.id,
          full_name: fallbackName,
          role: 'student',
        },
        { onConflict: 'id' }
      )
      .select('*')
      .maybeSingle();

    resolvedProfile = (createdProfile as Profile | null) ?? {
      id: user.id,
      full_name: fallbackName,
      role: 'student',
      equipped_hat_id: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  let coinBalance = typeof walletRow?.balance === 'number' ? walletRow.balance : 0;

  if (!walletRow) {
    try {
      const { data: createdWallet } = await admin.rpc('ensure_user_wallet', {
        p_user_id: user.id,
      });
      if (createdWallet && typeof createdWallet.balance === 'number') {
        coinBalance = createdWallet.balance;
      }
    } catch {
      // Graceful fallback if gamification SQL is unavailable
    }
  }

  return {
    user: { id: user.id, email: user.email ?? '' },
    profile: {
      ...resolvedProfile,
      equipped_hat_slug: equippedHatSlug,
      coin_balance: coinBalance,
    },
  };
});

export async function requireApiUser() {
  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    return {
      user: null,
      profile: null,
      errorResponse: NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 }),
    };
  }
  return { user, profile, errorResponse: null };
}
